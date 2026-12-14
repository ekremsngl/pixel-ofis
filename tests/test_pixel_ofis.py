import base64
import json
import os
import queue
import shlex
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path
from urllib.request import ProxyHandler, build_opener
from unittest.mock import patch

from ofis.config import load_config
from ofis.install import CLAUDE_EVENTS, CODEX_EVENTS, POWERSHELL, SCRIPT, hook_command
from ofis.locking import exclusive_lock
from ofis.open import launch, server_answers
from ofis.paths import PROJECT_DIR


class IsolatedTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix="pixel-ofis-tests-")
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.data = self.root / "isolated" / "data"
        self.home = self.root / "home"
        self.env = {**os.environ, "PIXEL_OFIS_DATA_DIR": str(self.data),
                    "PIXEL_OFIS_HOME": str(self.home), "PYTHONIOENCODING": "utf-8"}

    def run_python(self, *args, input=None, cwd=PROJECT_DIR):
        return subprocess.run([sys.executable, *args], cwd=cwd, env=self.env, input=input,
                              capture_output=True, text=True, encoding="utf-8", timeout=15, check=True)

    def events(self):
        return [json.loads(line) for line in (self.data / "events.jsonl").read_text(encoding="utf-8").splitlines()]


class HookTests(IsolatedTest):
    def send(self, event, *, codex=False, **fields):
        payload = {"hook_event_name": event, "session_id": "12345678-session-123456789012",
                   "cwd": str(self.root), **fields}
        flags = ("--codex",) if codex else ()
        result = self.run_python(str(SCRIPT), *flags, input=json.dumps(payload), cwd=self.root)
        self.assertEqual(result.stdout + result.stderr, "")
        errors = self.data / "hook_errors.log"
        self.assertFalse(errors.exists(), errors.read_text(encoding="utf-8") if errors.exists() else "")

    def test_claude_lead_and_subagent(self):
        self.send("UserPromptSubmit", model="claude-sonnet-example", prompt="private prompt")
        self.send("PreToolUse", tool_name="Agent", tool_input={
            "subagent_type": "researcher", "description": "Read the notes", "model": "haiku"})
        self.send("SubagentStart", agent_id="claude-child", agent_type="researcher")
        self.send("SubagentStop", agent_id="claude-child", agent_type="researcher",
                  last_assistant_message="Résumé", model="claude-haiku-example")
        self.send("Stop", model="claude-sonnet-example")

        lead, start, stop, end = self.events()
        self.assertEqual([(e["agent"], e["status"]) for e in (lead, start, stop, end)],
                         [("lead", "start"), ("claude", "start"), ("claude", "end"), ("lead", "end")])
        self.assertEqual(lead["task"], "Planlıyor")
        self.assertNotIn("private prompt", json.dumps(lead))
        self.assertEqual(lead["run_id"], "lead-12345678")
        self.assertEqual(end["run_id"], lead["run_id"])
        self.assertEqual(start["parent"], lead["run_id"])
        self.assertEqual(start["project"], lead["project"])
        self.assertEqual((start["task"], start["role"], start["model"]), ("Read the notes", "researcher", "haiku"))
        self.assertEqual((stop["run_id"], stop["task"], stop["model"]),
                         (start["run_id"], start["task"], "claude-haiku-example"))
        self.assertEqual((self.data / "outputs" / stop["output"]).read_text(encoding="utf-8"), "Résumé")
        self.assertEqual(json.loads((self.data / "pending_agents.json").read_text(encoding="utf-8")), [])

    def test_codex_lead_and_subagent(self):
        fields = {"codex": True, "model": "gpt-example", "transcript_path": str(self.root / "unused.jsonl")}
        self.send("UserPromptSubmit", **fields)
        self.send("SubagentStart", agent_id="codex-child", agent_type="tester", **fields)
        self.send("SubagentStop", agent_id="codex-child", agent_type="tester", last_assistant_message="Passed", **fields)
        self.send("Stop", **fields)
        lead, start, stop, end = self.events()
        self.assertEqual([(e["agent"], e["status"]) for e in (lead, start, stop, end)],
                         [("lead", "start"), ("codex", "start"), ("codex", "end"), ("lead", "end")])
        self.assertEqual(lead["run_id"], "lead-123456789012")
        self.assertEqual(end["run_id"], lead["run_id"])
        self.assertEqual((start["parent"], start["role"], start["model"]), (lead["run_id"], "tester", "gpt-example"))
        self.assertEqual(stop["run_id"], start["run_id"])
        self.assertEqual((self.data / "outputs" / stop["output"]).read_text(encoding="utf-8"), "Passed")

    def test_helper_session_and_subagent_stop_without_start(self):
        self.send("UserPromptSubmit", codex=True)
        self.send("Stop", codex=True)
        for codex in (False, True):
            self.send("SubagentStop", codex=codex, agent_id="helper", agent_type="default",
                      last_assistant_message="Ignore")
        self.assertFalse(self.data.exists())


class LockTests(IsolatedTest):
    def test_exclusive_retry_and_release(self):
        path = self.root / "example.lock"
        script = (
            "import sys\nfrom ofis.locking import exclusive_lock\n"
            "with open(sys.argv[1], 'r+b') as file:\n"
            "    try:\n"
            "        with exclusive_lock(file, offset=2, attempts=2):\n"
            "            print('acquired')\n"
            "    except OSError:\n"
            "        print('busy')\n"
        )
        path.write_bytes(b"lock")
        with path.open("r+b") as file:
            with self.assertRaisesRegex(RuntimeError, "release"):
                with exclusive_lock(file, offset=2, attempts=2):
                    self.assertEqual(self.run_python("-c", script, str(path)).stdout.strip(), "busy")
                    raise RuntimeError("release")
            self.assertEqual(self.run_python("-c", script, str(path)).stdout.strip(), "acquired")


class InstallerTests(IsolatedTest):
    def install(self, *args):
        return self.run_python("-m", "ofis.install", *args)

    def test_merge_replace_and_remove_only_ours(self):
        claude = self.home / ".claude" / "settings.json"
        codex = self.home / ".codex" / "hooks.json"
        stranger = {"type": "command", "command": f'"{SCRIPT.as_posix()}.backup"'}
        external = {"type": "command", "command": "another-tool"}
        legacy_path = (str(SCRIPT.as_posix()) if os.name == "nt" else shlex.quote(str(SCRIPT)))
        legacy = {"type": "command", "command": f"legacy-launcher {legacy_path}"}
        previous = {"type": "command", "commandWindows": hook_command(
            self.root / "Older Python", SCRIPT, codex=True, windows=True)}
        originals = {
            claude: {"other": {"nested": True}, "hooks": {
                "PreToolUse": [{"matcher": "Agent", "hooks": [legacy, stranger]},
                               {"matcher": "Bash", "hooks": [external]}],
                "Notification": [{"matcher": "", "hooks": [external]}]}},
            codex: {"other": 17, "hooks": {"Stop": [{"hooks": [external, previous]}]}},
        }
        if os.name == "nt":
            legacy["command"] = f'legacy-launcher "{legacy_path}"'
        for path, original in originals.items():
            path.parent.mkdir(parents=True)
            path.write_text(json.dumps(original), encoding="utf-8")

        dry = self.install("--dry-run").stdout
        self.assertIn("Would back up", dry)
        for path, original in originals.items():
            self.assertEqual(json.loads(path.read_text(encoding="utf-8")), original)
            self.assertEqual(list(path.parent.glob("*.bak-*")), [])

        result = self.install()
        self.assertIn("Trust is reset whenever hooks.json changes.", result.stdout)
        self.assertIn("Claude Code: restart open sessions.", result.stdout)
        installed = {path: json.loads(path.read_text(encoding="utf-8")) for path in originals}
        for path, selected, events in ((claude, False, CLAUDE_EVENTS), (codex, True, CODEX_EVENTS)):
            command = hook_command(sys.executable, SCRIPT, windows=os.name == "nt", codex=selected)
            self.assertEqual(installed[path]["other"], originals[path]["other"])
            for event in events:
                group = installed[path]["hooks"][event][-1]
                expected = {"type": "command", "command": command}
                if selected:
                    expected.update(commandWindows=command, timeout=10)
                else:
                    expected["async"] = True
                self.assertEqual(group["hooks"], [expected])
                self.assertEqual(group.get("matcher"), "Agent" if event == "PreToolUse" else None)
            backups = list(path.parent.glob(path.name + ".bak-*"))
            self.assertEqual(len(backups), 1)
            self.assertEqual(backups[0].read_bytes(), json.dumps(originals[path]).encode("utf-8"))

        self.assertEqual(installed[claude]["hooks"]["PreToolUse"][:2],
                         [{"matcher":"Agent", "hooks":[stranger]}, {"matcher":"Bash", "hooks":[external]}])
        self.assertEqual(installed[codex]["hooks"]["Stop"][0], {"hooks": [external]})
        self.assertEqual(self.install().stdout.count("No changes needed"), 2)
        for path, content in installed.items():
            self.assertEqual(len(list(path.parent.glob(path.name + ".bak-*"))), 1)
            self.assertEqual(json.loads(path.read_text(encoding="utf-8")), content)

        self.install("--uninstall")
        originals[claude]["hooks"]["PreToolUse"][0]["hooks"].remove(legacy)
        originals[codex]["hooks"]["Stop"][0]["hooks"].remove(previous)
        for path, original in originals.items():
            self.assertEqual(json.loads(path.read_text(encoding="utf-8")), original)
            self.assertEqual(len(list(path.parent.glob(path.name + ".bak-*"))), 2)

    def test_select_one_tool_and_create_only_on_install(self):
        self.install("--codex", "--dry-run")
        self.install("--uninstall")
        self.assertFalse(self.home.exists())
        self.install("--codex")
        self.assertTrue((self.home / ".codex" / "hooks.json").is_file())
        self.assertFalse((self.home / ".claude").exists())
        self.install("--claude")
        self.assertTrue((self.home / ".claude" / "settings.json").is_file())

    def test_malformed_settings_are_left_intact(self):
        path = self.home / ".claude" / "settings.json"
        path.parent.mkdir(parents=True)
        path.write_bytes(b"{ invalid JSON")
        result = subprocess.run([sys.executable, "-m", "ofis.install", "--claude"],
                                cwd=PROJECT_DIR, env=self.env, capture_output=True, timeout=10)
        self.assertEqual(result.returncode, 1)
        self.assertEqual(path.read_bytes(), b"{ invalid JSON")
        self.assertEqual(list(path.parent.iterdir()), [path])

    def test_command_quoting(self):
        python = r"C:\Some Dir\Team's Python\python.exe"
        script = r"D:\Project Dir\Team's Office\ofis\claude_hook.py"
        command = hook_command(python, script, windows=True, codex=True)
        powershell, no_profile, noninteractive, flag, encoded = command.split()
        self.assertEqual((powershell, no_profile, noninteractive, flag),
                         (POWERSHELL, "-NoProfile", "-NonInteractive", "-EncodedCommand"))
        self.assertEqual(base64.b64decode(encoded).decode("utf-16le"),
                         r"& 'C:\Some Dir\Team''s Python\python.exe' 'D:\Project Dir\Team''s Office\ofis\claude_hook.py'"
                         " --codex; exit $LASTEXITCODE")
        self.assertEqual(hook_command(python, script, windows=True, codex=False),
                         '"C:/Some Dir/Team\'s Python/python.exe" "D:/Project Dir/Team\'s Office/ofis/claude_hook.py"')
        python = "/Example Space/Team's Python/bin/python"
        script = "/Example Space/Team's Office/ofis/claude_hook.py"
        self.assertEqual(shlex.split(hook_command(python, script, windows=False, codex=True)),
                         [python, script, "--codex"])


def read_line(process):
    lines = queue.Queue()
    threading.Thread(target=lambda: lines.put(process.stdout.readline()), daemon=True).start()
    return lines.get(timeout=10).strip()


class RuntimeTests(IsolatedTest):
    def test_config_reads_overrides_and_falls_back_to_defaults(self):
        with patch("ofis.config.PROJECT_DIR", self.root):
            self.assertEqual(load_config(), {"port": 8765, "language": "auto", "weather_city": ""})
            config = self.root / "config.json"
            config.write_text('{"port": 9001, "language": "tr", "weather_city": " Ankara "}', encoding="utf-8")
            self.assertEqual(load_config(), {"port": 9001, "language": "tr", "weather_city": "Ankara"})
            config.write_text('{"port": true, "language": "de", "weather_city": 2}', encoding="utf-8")
            self.assertEqual(load_config(), {"port": 8765, "language": "auto", "weather_city": ""})

    def test_server_on_free_port(self):
        self.run_python("ofis/log_event.py", "--run-id", "server-test", "--agent", "codex", "--name", "Codex",
                        "--model", "test", "--role", "tester", "--task", "Check state", "--status", "start")
        with subprocess.Popen([sys.executable, "server.py", "--port", "0"], cwd=PROJECT_DIR, env=self.env,
                              stdout=subprocess.PIPE, text=True, encoding="utf-8") as process:
            try:
                banner = read_line(process)
                self.assertTrue(banner.startswith("Pixel Ofis: http://127.0.0.1:"), banner)
                url = banner.split(" ")[-1]
                opener = build_opener(ProxyHandler({}))
                with opener.open(url+"/api/state", timeout=5) as response:
                    self.assertEqual(response.status, 200)
                    state = json.load(response)
                self.assertEqual(set(state), {"now", "runs", "lead", "recent"})
                self.assertEqual([(r["run_id"], r["status"]) for r in state["runs"]], [("server-test", "working")])
                self.assertEqual(state["lead"], [])
                with opener.open(url+"/api/config", timeout=5) as response:
                    self.assertEqual(set(json.load(response)), {"language", "weather_city"})
            finally:
                process.terminate()

    def test_launcher_starts_and_reuses_server(self):
        with socket.socket() as reserve:
            reserve.bind(("127.0.0.1", 0))
            port = reserve.getsockname()[1]
        url = f"http://127.0.0.1:{port}"
        children = []
        popen = subprocess.Popen

        def start(*args, **kwargs):
            process = popen(*args, **kwargs, env=self.env)
            children.append(process)
            return process

        try:
            with patch("ofis.open.webbrowser.open", return_value=True) as open_page:
                with patch("ofis.open.subprocess.Popen", side_effect=start):
                    launch(port)
                    launch(port)
                self.assertEqual(open_page.call_count, 2)
                open_page.assert_called_with(url)
            self.assertEqual(len(children), 1)
            self.assertTrue(server_answers(port))
        finally:
            for child in children:
                child.terminate()
                child.wait(timeout=5)

    def wrapper_command(self, code):
        return [sys.executable, "ofis_run.py", "--agent", "codex", "--model", "test", "--role", "tester",
                "--task", "Test wrapper", "--", sys.executable, "-c", code]

    def test_wrapper_forwards_io_and_exit_code(self):
        result = subprocess.run(self.wrapper_command("import sys; print(input()); sys.exit(7)"), cwd=PROJECT_DIR,
                                env=self.env, input="echo\n", capture_output=True, text=True, timeout=10)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (7, "echo\n", ""))
        start, end = self.events()
        self.assertEqual((start["status"], end["status"], end["detail"]), ("start", "error", "7"))
        self.assertEqual((self.data / "outputs" / end["output"]).read_text(encoding="utf-8"), "echo\n")

    @unittest.skipUnless(os.name == "posix", "POSIX process groups and signals")
    def test_wrapper_forwards_posix_signals(self):
        for stopped_signal in (signal.SIGINT, signal.SIGTERM):
            with self.subTest(signal=stopped_signal):
                code = "import os, time; print(int(os.getpgrp() == os.getpid()), flush=True); time.sleep(60)"
                with subprocess.Popen(self.wrapper_command(code), cwd=PROJECT_DIR, env=self.env,
                                      stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, text=True) as process:
                    try:
                        self.assertEqual(read_line(process), "1")
                        process.send_signal(stopped_signal)
                        self.assertEqual(process.wait(timeout=5), 128 + stopped_signal)
                    finally:
                        if process.poll() is None:
                            process.kill()
                self.assertEqual(self.events()[-1]["status"], "stopped")

    @unittest.skipUnless(os.name == "posix", "POSIX controlling terminal")
    def test_wrapper_keeps_interactive_stdin_and_ctrl_c(self):
        import pty
        import select

        master, slave = pty.openpty()
        code = "import time; print('ready', flush=True); print('received: ' + input(), flush=True); time.sleep(60)"
        attach_terminal = "import fcntl, os, sys, termios; fcntl.ioctl(0, termios.TIOCSCTTY, 0); os.execv(sys.argv[1], sys.argv[1:])"
        command = [sys.executable, "-c", attach_terminal, *self.wrapper_command(code)]
        process = None

        def expect_output(marker):
            data = b""
            until = time.monotonic() + 10
            while marker not in data:
                readable, _, _ = select.select([master], [], [], max(0, until - time.monotonic()))
                self.assertTrue(readable, data)
                chunk = os.read(master, 4096)
                self.assertTrue(chunk, data)
                data += chunk

        try:
            process = subprocess.Popen(command, cwd=PROJECT_DIR, env=self.env, start_new_session=True,
                                       stdin=slave, stdout=slave, stderr=slave)
            os.close(slave)
            slave = None
            expect_output(b"ready\r\n")
            os.write(master, b"hello\n")
            expect_output(b"received: hello\r\n")
            os.write(master, b"\x03")
            self.assertEqual(process.wait(timeout=5), 130)
        finally:
            os.close(master)
            if slave is not None:
                os.close(slave)
            if process is not None and process.poll() is None:
                process.kill()
                process.wait(timeout=5)
        self.assertEqual(self.events()[-1]["status"], "stopped")

    @unittest.skipUnless(shutil.which("node"), "node is absent from PATH")
    def test_javascript_syntax(self):
        for path in sorted((PROJECT_DIR / "web").glob("*.js")):
            with self.subTest(path=path.name):
                result = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True, timeout=10)
                self.assertEqual(result.returncode, 0, result.stderr)
