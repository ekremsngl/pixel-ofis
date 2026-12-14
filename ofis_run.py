import argparse
import json
import os
import re
import time
import shutil
import signal
import subprocess
import sys
from contextlib import contextmanager, suppress
from tempfile import TemporaryFile
from uuid import uuid4

from ofis.log_event import AGENTS, add_run_arguments, log_event
from ofis.outputs import save_output
from ofis.paths import OUTPUTS_DIR


def write_capture(capture, output, agent):
    capture.seek(0)
    if agent == "codex":
        answer_start = answer_end = None
        while line := capture.readline():
            marker = line.removesuffix(b"\n").removesuffix(b"\r")
            if marker == b"codex":
                answer_start, answer_end = capture.tell(), None
            elif marker == b"tokens used" and answer_start is not None and answer_end is None:
                answer_end = capture.tell() - len(line)
        if answer_start is not None:
            remaining = (capture.tell() if answer_end is None else answer_end) - answer_start
            capture.seek(answer_start)
            output.write("=== Cevap ===\n".encode("utf-8"))
            chunk = b"\n"
            while remaining:
                chunk = capture.read(min(remaining, 65536))
                output.write(chunk)
                remaining -= len(chunk)
            if not chunk.endswith(b"\n"):
                output.write(b"\n")
            output.write("=== Tam çıktı ===\n".encode("utf-8"))
        capture.seek(0)
    shutil.copyfileobj(capture, output)


class Activity:
    """Best effort only. Do not store command lines, paths, or tool arguments."""
    def __init__(self, fields):
        self.fields = fields
        self.tail = b""
        self.last = -100
        self.kind = None

    def feed(self, chunk):
        lines = (self.tail + chunk).split(b"\n")
        self.tail = lines.pop()
        if len(self.tail) > 65536:
            self.tail = b""
        for line in lines:
            if not line.startswith(b"{") or len(line) > 65536:
                continue
            with suppress(ValueError, TypeError, AttributeError, OSError, RecursionError):
                event = json.loads(line)
                item = event.get("item", {})
                name = item.get("type")
                if event.get("type") not in ("item.started", "item.completed"):
                    continue
                kind = {"file_change":"edit", "web_search":"search",
                        "mcp_tool_call":"tool", "command_execution":"command"}.get(name)
                if kind == "command" and re.search(r"\b(pytest|vitest|jest|unittest|test)\b", item.get("command",""), re.I):
                    kind = "test"
                now = time.monotonic()
                if kind and now-self.last >= (8 if kind == self.kind else 1):
                    log_event(**self.fields, status="activity", activity=kind)
                    self.last, self.kind = now, kind


@contextmanager
def posix_child(command):
    parent_group = os.getpgrp()
    terminal = sys.stdin.fileno()
    foreground = False
    with suppress(OSError):
        foreground = os.tcgetpgrp(terminal) == parent_group

    child = None
    pending = []

    def forward(signum, _frame):
        if child is None:
            pending.append(signum)
        else:
            with suppress(ProcessLookupError):
                os.killpg(child.pid, signum)

    watched = (signal.SIGINT, signal.SIGTERM, signal.SIGHUP)
    previous = {signum: signal.signal(signum, forward) for signum in watched}
    try:
        with subprocess.Popen(command, stdout=subprocess.PIPE, process_group=0) as process:
            child = process
            for signum in pending:
                forward(signum, None)
            previous_ttou = None
            try:
                if foreground:
                    # The child must own the terminal to read inherited interactive stdin.
                    # Keep the wrapper's stdout usable even when the terminal has TOSTOP set.
                    previous_ttou = signal.signal(signal.SIGTTOU, signal.SIG_IGN)
                    try:
                        os.tcsetpgrp(terminal, child.pid)
                    except OSError:
                        if child.poll() is None:
                            raise
                    else:
                        forward(signal.SIGCONT, None)  # Resume any read stopped before handoff.
                yield child
            except BaseException:
                forward(signal.SIGKILL, None)
                raise
            finally:
                if previous_ttou is not None:
                    try:
                        with suppress(OSError):
                            os.tcsetpgrp(terminal, parent_group)
                    finally:
                        signal.signal(signal.SIGTTOU, previous_ttou)
    finally:
        for signum, handler in previous.items():
            signal.signal(signum, handler)


def run_command(command, fields):
    activity = Activity(fields) if fields["agent"] == "codex" and "--json" in command else None
    capture = None
    with suppress(OSError):
        capture = TemporaryFile(dir=OUTPUTS_DIR.parent)
    capture_ok = capture is not None
    try:
        # Only stdout is piped. The child inherits stdin and stderr.
        process = subprocess.Popen(command, stdout=subprocess.PIPE) if os.name == "nt" else posix_child(command)
        with process as child:
            while chunk := child.stdout.read1(65536):
                sys.stdout.buffer.write(chunk)
                sys.stdout.buffer.flush()
                if activity:
                    activity.feed(chunk)
                if capture_ok:
                    try:
                        capture.write(chunk)
                        capture.flush()
                    except OSError:
                        capture_ok = False
            return child.wait()
    finally:
        if capture is not None:
            try:
                if capture_ok:
                    with suppress(OSError):
                        fields["output"] = save_output(
                            fields["run_id"],
                            lambda output: write_capture(capture, output, fields["agent"]),
                        )
            finally:
                with suppress(OSError):
                    capture.close()


def main():
    parser = argparse.ArgumentParser(description="Bir komut çalıştır ve Ofis günlüğüne yaz.")
    add_run_arguments(parser)
    parser.add_argument("command", nargs=argparse.REMAINDER)
    fields = vars(parser.parse_args())
    command = fields.pop("command")
    if len(command) < 2 or command[0] != "--":
        parser.error("Komutu -- işaretinden sonra yazın.")

    if fields["name"] is None:
        fields["name"] = AGENTS[fields["agent"]]
    fields["run_id"] = uuid4().hex[:8]
    log_event(**fields, status="start")
    # Ctrl+C reaches the agent too. Ignore it here so the agent can handle it itself
    # (subprocess.run would kill it after a quarter of a second).
    if os.name == "nt":
        old_handler = signal.signal(signal.SIGINT, signal.SIG_IGN)
    try:
        # which() finds codex.cmd when the user typed just "codex".
        code = run_command([shutil.which(command[1]) or command[1], *command[2:]], fields)
    except OSError as error:
        log_event(**fields, status="error", detail=str(error))
        print(f"Komut başlatılamadı: {error}", file=sys.stderr)
        return 127 if isinstance(error, FileNotFoundError) else 1
    finally:
        if os.name == "nt":
            signal.signal(signal.SIGINT, old_handler)

    if os.name != "nt" and code < 0:
        code = 128 - code  # Shell convention for a process terminated by a signal.
    stopped_codes = (130, 0xC000013A, -1073741510) if os.name == "nt" else (129, 130, 143)
    if code in stopped_codes:
        log_event(**fields, status="stopped")
        return code

    if code == 0:
        log_event(**fields, status="end")
    else:
        log_event(**fields, status="error", detail=str(code))
    return code


if __name__ == "__main__":
    sys.exit(main())
