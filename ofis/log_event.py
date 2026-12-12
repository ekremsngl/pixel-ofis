import argparse
import hashlib
import os
import json
import msvcrt
from datetime import datetime
from pathlib import Path


EVENTS_PATH = Path(__file__).resolve().parent.parent / "data" / "events.jsonl"
AGENTS = {"lead": "Lider", "codex": "Codex", "antigravity": "Gemini", "claude": "Claude"}
ROLES = ("lead", "researcher", "implementer", "reviewer", "tester")
STATUSES = ("start", "end", "error", "stopped")
REQUIRED_FIELDS = ("run_id", "agent", "name", "model", "role", "task", "status")
OPTIONAL_FIELDS = ("detail", "output", "project", "parent", "activity")


def project_id(cwd=None):
    """Group worktrees without recording their absolute paths."""
    root = Path(cwd or os.getcwd()).absolute()
    for directory in (root, *root.parents):
        if (directory / ".git").exists():
            root = directory
            break
    return hashlib.sha256(os.path.normcase(str(root)).encode("utf-8")).hexdigest()[:20]


def valid_fields(fields):
    return (
        all(isinstance(fields.get(key), str) for key in REQUIRED_FIELDS)
        and bool(fields["run_id"])
        and fields["agent"] in AGENTS
        and fields["role"] in ROLES
        and fields["status"] in (*STATUSES, "activity")
        and all(isinstance(fields.get(key, ""), str) for key in OPTIONAL_FIELDS)
    )


def local_now():
    return datetime.now().astimezone()


def log_event(**fields):
    if not fields.get("project"):
        fields["project"] = project_id()
    if not valid_fields(fields) or fields.keys() - {*REQUIRED_FIELDS, *OPTIONAL_FIELDS}:
        raise ValueError("Invalid event fields")

    EVENTS_PATH.parent.mkdir(parents=True, exist_ok=True)
    with EVENTS_PATH.open("ab", buffering=0) as log:
        # Lock a byte beyond the log so other writers wait and readers can continue.
        lock_offset = 1 << 40
        log.seek(lock_offset)
        msvcrt.locking(log.fileno(), msvcrt.LK_LOCK, 1)
        try:
            event = {"ts": local_now().isoformat(timespec="milliseconds"), **fields}
            line = json.dumps(event, ensure_ascii=False) + "\n"
            log.write(line.encode("utf-8"))
        finally:
            log.seek(lock_offset)
            msvcrt.locking(log.fileno(), msvcrt.LK_UNLCK, 1)


def add_run_arguments(parser, *, require_name=False):
    parser.add_argument("--agent", required=True, choices=AGENTS)
    parser.add_argument("--name", required=require_name)
    parser.add_argument("--model", required=True)
    parser.add_argument("--role", required=True, choices=ROLES)
    parser.add_argument("--project", default=argparse.SUPPRESS)
    parser.add_argument("--parent", default=argparse.SUPPRESS)
    parser.add_argument("--task", required=True)


def main():
    parser = argparse.ArgumentParser(description="Ofis günlüğüne bir olay yaz.")
    add_run_arguments(parser, require_name=True)
    parser.add_argument("--run-id", required=True)
    parser.add_argument("--status", required=True, choices=STATUSES)
    parser.add_argument("--detail", default=argparse.SUPPRESS)
    parser.add_argument("--output", default=argparse.SUPPRESS)
    log_event(**vars(parser.parse_args()))


if __name__ == "__main__":
    main()
