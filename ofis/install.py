import argparse
import base64
import copy
import json
import os
import re
import shlex
import stat
import sys
from datetime import datetime, timezone
from pathlib import Path
from tempfile import NamedTemporaryFile

from ofis.paths import PROJECT_DIR


SCRIPT = PROJECT_DIR / "ofis" / "claude_hook.py"
POWERSHELL = "C:/WINDOWS/System32/WindowsPowerShell/v1.0/powershell.exe"
CODEX_EVENTS = ("UserPromptSubmit", "Stop", "SubagentStart", "SubagentStop")
CLAUDE_EVENTS = ("PreToolUse", *CODEX_EVENTS)


def hook_command(python, script, *, codex, windows):
    if windows:
        if codex:
            python, script = (str(path).replace("'", "''") for path in (python, script))
            text = f"& '{python}' '{script}' --codex; exit $LASTEXITCODE"
            encoded = base64.b64encode(text.encode("utf-16le")).decode("ascii")
            return f"{POWERSHELL} -NoProfile -NonInteractive -EncodedCommand {encoded}"
        python, script = (str(path).replace("\\", "/") for path in (python, script))
        return f'"{python}" "{script}"'
    command = shlex.join([str(python), str(script)])
    return command + " --codex" if codex else command


def invokes_script(command, script):
    if not isinstance(command, str):
        return False
    expected = os.path.normcase(str(script))
    encoded = re.search(r"\s-EncodedCommand\s+([\w+/=]+)(?=\s|$)", command, re.I)
    if encoded:
        try:
            command = base64.b64decode(encoded[1], validate=True).decode("utf-16le")
        except ValueError:
            return False
        paths = (match.replace("''", "'") for match in re.findall(r"'((?:[^']|'')*)'", command))
        if any(os.path.normcase(path) == expected for path in paths):
            return True

    for posix in (True, False):
        try:
            words = shlex.split(command, posix=posix)
        except ValueError:
            continue
        if any(os.path.normcase(word.strip('"')) == expected for word in words):
            return True
    return False


def is_ours(hook, script):
    return isinstance(hook, dict) and hook.get("type") == "command" and any(
        invokes_script(hook.get(key), script) for key in ("command", "commandWindows")
    )


def merge_hooks(settings, *, codex, uninstall, python, script, windows):
    merged = copy.deepcopy(settings)
    events = CODEX_EVENTS if codex else CLAUDE_EVENTS
    if uninstall and "hooks" not in merged:
        return merged
    hooks = merged.setdefault("hooks", {})
    if not isinstance(hooks, dict):
        raise ValueError("Expected a JSON object for hooks")

    for event, groups in list(hooks.items()):
        if not isinstance(groups, list):
            if event in events and not uninstall:
                raise ValueError(f"Expected a list of hook groups for {event}")
            continue
        kept = []
        for group in groups:
            entries = group.get("hooks") if isinstance(group, dict) else None
            if not isinstance(entries, list):
                kept.append(group)
                continue
            remaining = [hook for hook in entries if not is_ours(hook, script)]
            if remaining == entries:
                kept.append(group)
            elif remaining or group.keys() - {"matcher", "hooks"}:
                kept.append({**group, "hooks": remaining})
        if kept or kept == groups:
            hooks[event] = kept
        else:
            del hooks[event]

    if not uninstall:
        command = hook_command(python, script, codex=codex, windows=windows)
        entry = {"type": "command", "command": command}
        if codex:
            entry.update(commandWindows=command, timeout=10)
        else:
            entry["async"] = True
        for event in events:
            group = {"hooks": [entry]}
            if event == "PreToolUse":
                group["matcher"] = "Agent"
            hooks.setdefault(event, []).append(group)
    return merged


def install_hooks(path, *, codex, uninstall, dry_run):
    path = path.resolve()
    try:
        original = path.read_bytes()
    except FileNotFoundError:
        original = None
    settings = {} if original is None else json.loads(original.decode("utf-8-sig"))
    if not isinstance(settings, dict):
        raise ValueError("Expected a JSON object")
    merged = merge_hooks(settings, codex=codex, uninstall=uninstall,
                         python=Path(sys.executable).absolute(), script=SCRIPT, windows=os.name == "nt")
    if settings == merged:
        print(f"No changes needed for {path}")
        return

    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    backup = path.with_name(f"{path.name}.bak-{stamp}")
    if dry_run:
        old_hooks = settings.get("hooks", {})
        new_hooks = merged.get("hooks", {})
        events = sorted(event for event in old_hooks.keys() | new_hooks.keys()
                        if old_hooks.get(event) != new_hooks.get(event))
        action = "remove" if uninstall else "install or replace"
        print(f"Would {action} Pixel Ofis hooks for {', '.join(events)} in {path}")
        if original is not None:
            print(f"Would back up {path} to {backup}")
        else:
            print(f"Would create {path} and any missing parent folders")
        if not uninstall:
            print(hook_command(Path(sys.executable).absolute(), SCRIPT, codex=codex, windows=os.name == "nt"))
        return

    path.parent.mkdir(parents=True, exist_ok=True)
    staged = None
    try:
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as file:
            staged = Path(file.name)
            json.dump(merged, file, ensure_ascii=False, indent=2)
            file.write("\n")
        if original is not None:
            mode = stat.S_IMODE(path.stat().st_mode)
            if path.read_bytes() != original:
                raise ValueError("File changed during installation. Run the installer again.")
            staged.chmod(mode)
            backup_fd = os.open(backup, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            with os.fdopen(backup_fd, "wb") as file:
                file.write(original)
            backup.chmod(mode)
        elif path.exists():
            raise ValueError("File appeared during installation. Run the installer again.")
        os.replace(staged, path)
    finally:
        if staged is not None:
            staged.unlink(missing_ok=True)
    print(f"{'Created' if original is None else 'Updated'} {path}")
    if original is not None:
        print(f"Backup saved to {backup}")


def main():
    parser = argparse.ArgumentParser(description="Manage the local Pixel Ofis hooks.")
    parser.add_argument("--claude", action="store_true", help="Manage Claude Code hooks.")
    parser.add_argument("--codex", action="store_true", help="Manage Codex hooks.")
    parser.add_argument("--dry-run", action="store_true", help="Preview without writing files.")
    parser.add_argument("--uninstall", action="store_true", help="Remove Pixel Ofis hooks.")
    args = parser.parse_args()
    both = not (args.claude or args.codex)
    home = Path(os.environ.get("PIXEL_OFIS_HOME") or Path.home()).expanduser()
    targets = []
    if both or args.claude:
        targets.append((home / ".claude" / "settings.json", False))
    if both or args.codex:
        targets.append((home / ".codex" / "hooks.json", True))

    failed = False
    for path, codex in targets:
        try:
            install_hooks(path, codex=codex, uninstall=args.uninstall, dry_run=args.dry_run)
        except (OSError, ValueError) as error:
            print(f"{path}: {error}", file=sys.stderr)
            failed = True
    if (both or args.codex) and not args.uninstall:
        print("Codex: open Settings > Hooks in the app (or /hooks in the CLI) and trust the Pixel Ofis hooks. "
              "Trust is reset whenever hooks.json changes.")
    if both or args.claude:
        print("Claude Code: restart open sessions.")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
