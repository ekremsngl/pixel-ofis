import json
import os
import sys
import time
from pathlib import Path


PROJECT_DIR = Path(__file__).parent.parent
DATA_DIR = PROJECT_DIR / "data"
PENDING_PATH = DATA_DIR / "pending_agents.json"
RUN_FIELDS = ("agent", "name", "model", "role", "task")


def update_pending(*, entry=None, agent_type=None):
    import msvcrt

    DATA_DIR.mkdir(exist_ok=True)
    # Lock a separate path so the lock stays in place when the queue is replaced.
    with PENDING_PATH.with_suffix(".lock").open("a+b") as lock:
        lock.seek(0)
        for attempt in range(20):
            try:
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
                break
            except PermissionError:
                if attempt == 19:
                    raise
                time.sleep(0.01)
        try:
            try:
                previous = json.loads(PENDING_PATH.read_text(encoding="utf-8"))
            except (FileNotFoundError, ValueError):
                previous = []  # A damaged queue must not break the hook forever.
            if not isinstance(previous, list):
                previous = []
            previous = [item for item in previous if isinstance(item, dict)
                        and isinstance(item.get("ts"), (int, float))
                        and isinstance(item.get("subagent_type"), str)]

            now = time.time()
            pending = [item for item in previous if item["ts"] >= now - 600]
            matched = None
            if entry is not None:
                pending.append({**entry, "ts": now})
            elif pending:
                index = next((i for i, item in enumerate(pending)
                              if item["subagent_type"] == agent_type), 0)
                matched = pending.pop(index)
            pending = pending[-20:]

            if pending != previous:
                temp_path = PENDING_PATH.with_suffix(".json.tmp")
                try:
                    temp_path.write_text(json.dumps(pending, ensure_ascii=False), encoding="utf-8")
                    os.replace(temp_path, PENDING_PATH)
                finally:
                    temp_path.unlink(missing_ok=True)
            return matched
        finally:
            msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)


def agent_role(agent_type, description):
    context = f"{agent_type} {description}".casefold()
    if "review" in context or "incele" in context:
        return "reviewer"
    if "test" in context:
        return "tester"
    if any(word in context for word in ("explore", "research", "guide", "arastir")):
        return "researcher"
    return "implementer"


def text_field(payload, key, *, allow_empty=False):
    value = payload[key]
    if not isinstance(value, str) or (not value and not allow_empty):
        raise ValueError(f"Invalid text in {key}")
    return value


def start_fields(agent_type, pending=None):
    description = pending["description"] if pending else agent_type
    subagent_type = pending["subagent_type"] if pending else agent_type
    model = pending["model"] if pending else None
    return {
        "agent": "claude",
        "name": "Claude",
        "model": model or "claude",
        "role": agent_role(subagent_type, description),
        "task": (description or subagent_type)[:60],
    }


def stop_fields(path, run_id, agent_type):
    from server import read_events

    for event, _ in reversed(list(read_events(path))):
        if event["run_id"] == run_id and event["status"] == "start":
            return {key: event[key] for key in RUN_FIELDS}
    # No start: the desktop app's own helper agents (e.g. reply suggestions)
    # send only SubagentStop. They are not part of the user's work.
    return None


def claude_model(model):
    if isinstance(model, str) and model.casefold().startswith("claude-") and len(model) <= 64:
        return model
    return None


def full_model(payload):
    """The exact Claude model id Claude Code sends (e.g. 'claude-haiku-5-5'), or None."""
    return claude_model(payload.get("model"))


def lead_model(payload, tail_bytes=262144):
    """The lead's model: from the payload, else from its latest reply in the transcript.

    UserPromptSubmit and Stop carry no model, so without this the lead shows as 'claude'.
    """
    model = full_model(payload)
    if model:
        return model
    path = payload.get("transcript_path")
    if not isinstance(path, str):
        return None
    allowed = Path.home() / ".claude" / "projects"
    try:
        transcript = Path(path).resolve(strict=True)
        transcript.relative_to(allowed.resolve())
        with transcript.open("rb") as file:
            # The main transcript can be large; its tail is enough.
            file.seek(max(0, file.seek(0, os.SEEK_END) - tail_bytes))
            lines = file.read().decode("utf-8", errors="replace").splitlines()
    except (OSError, ValueError):
        return None
    for line in reversed(lines):
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        message = entry.get("message") if isinstance(entry, dict) else None
        if isinstance(message, dict) and message.get("role") == "assistant":
            model = claude_model(message.get("model"))
            if model:
                return model
    return None


def report_from_transcript(path, max_lines=400):
    """Return the subagent's final report from its JSONL transcript, or None."""
    if not isinstance(path, str):
        return None
    transcript = Path(path)
    # Only read Claude Code's own transcript folder.
    allowed = Path.home() / ".claude" / "projects"
    try:
        transcript = transcript.resolve(strict=True)
        transcript.relative_to(allowed.resolve())
        lines = transcript.read_text(encoding="utf-8", errors="replace").splitlines()[-max_lines:]
    except (OSError, ValueError):
        return None
    last_text = None
    for line in reversed(lines):
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        message = entry.get("message") if isinstance(entry, dict) else None
        if not isinstance(message, dict) or message.get("role") != "assistant":
            continue
        content = message.get("content")
        if not isinstance(content, list):
            continue
        for block in content:
            if not isinstance(block, dict):
                continue
            if block.get("type") == "tool_use" and block.get("name") == "SubagentHandback":
                report = (block.get("input") or {}).get("message")
                if isinstance(report, str) and report.strip():
                    return report
            if block.get("type") == "text" and last_text is None and block.get("text", "").strip():
                last_text = block["text"]
    return last_text


def codex_model(payload):
    """Codex sends the active model slug (e.g. 'gpt-6.2-sol') in every hook."""
    model = payload.get("model")
    if isinstance(model, str) and model.strip() and len(model) <= 64:
        return model.strip()
    return None


def codex_task_name(path, max_bytes=8 * 1024 * 1024):
    """The task name Codex gave a subagent (e.g. 'hesap' from '/root/hesap'), or None.

    A subagent's transcript starts with a copy of the lead's history, which can hold
    messages to earlier subagents; only messages after the "newly spawned child agent"
    note belong to this one. The task text itself is encrypted; only the name is plain.
    Reads the local transcript file; no model call, no tokens.
    """
    if not isinstance(path, str):
        return None
    allowed = Path.home() / ".codex" / "sessions"
    try:
        transcript = Path(path).resolve(strict=True)
        transcript.relative_to(allowed.resolve())
        if transcript.stat().st_size > max_bytes:
            return None
        lines = transcript.read_text(encoding="utf-8", errors="replace").splitlines()
    except (OSError, ValueError):
        return None
    name, own = None, False
    for line in lines:
        try:
            item = json.loads(line).get("payload")
        except (ValueError, AttributeError):
            continue
        if not isinstance(item, dict):
            continue
        if item.get("type") == "message" and item.get("role") == "developer":
            text = "".join(part.get("text", "") for part in item.get("content") or []
                           if isinstance(part, dict))
            if text.startswith("You are now a newly spawned child agent"):
                own, name = True, None
        elif own and item.get("type") == "agent_message":
            recipient = item.get("recipient")
            if isinstance(recipient, str) and recipient.strip("/"):
                name = recipient.rstrip("/").rsplit("/", 1)[-1]
    return name.replace("_", " ").replace("-", " ")[:60] if name else None


def handle_hook(payload, codex=False):
    """codex=True: the payload comes from Codex hooks (CLI or desktop app).

    Codex uses the same event names as Claude Code. The lead is then Codex and its
    subagents sit at the Codex desks.
    """
    event = text_field(payload, "hook_event_name")
    if not codex and event == "PreToolUse" and payload.get("tool_name") in ("Agent", "Task"):
        tool_input = payload["tool_input"]
        model = tool_input.get("model")
        if model is not None and not isinstance(model, str):
            raise ValueError("Expected text in model")
        description = tool_input.get("description")
        subagent_type = tool_input.get("subagent_type")
        update_pending(entry={
            "description": description if isinstance(description, str) else "",
            # Claude Code may omit subagent_type; then it uses its general-purpose agent.
            "subagent_type": subagent_type if isinstance(subagent_type, str) and subagent_type
                             else "general-purpose",
            "model": model,
        })
        return
    if event not in ("SubagentStart", "SubagentStop", "UserPromptSubmit", "Stop"):
        return

    from ofis.log_event import EVENTS_PATH, log_event, project_id
    project = project_id(payload.get("cwd") if isinstance(payload.get("cwd"), str) else None)
    session = payload.get("session_id")
    # Codex ids are time-ordered UUIDs, so their start repeats; the tail is random.
    short = (lambda value: value[-12:]) if codex else (lambda value: value[:8])
    parent = "lead-" + short(session) if isinstance(session, str) and session else ""

    if event in ("UserPromptSubmit", "Stop"):
        if codex and not isinstance(payload.get("transcript_path"), str):
            return  # Codex's own helper sessions (e.g. titles) have no transcript and never stop.
        run_id = "lead-" + short(text_field(payload, "session_id"))
        log_event(
            run_id=run_id, project=project, agent="lead", name="Lider",
            model=(codex_model(payload) or "codex") if codex else
                  lead_model(payload) or os.environ.get("PIXEL_OFIS_LEAD_MODEL") or "claude",
            role="lead", task="Planlıyor",
            status="start" if event == "UserPromptSubmit" else "end",
        )
        return

    run_id = text_field(payload, "agent_id")
    # Some subagents arrive with an empty agent_type; treat them as general-purpose.
    agent_type = payload.get("agent_type")
    if codex and not isinstance(agent_type, str):
        agent_type = ""
    else:
        agent_type = text_field(payload, "agent_type", allow_empty=True)
    agent_type = agent_type or ("alt ajan" if codex else "general-purpose")
    if event == "SubagentStart" and codex:
        log_event(run_id=run_id, project=project, parent=parent, status="start",
                  agent="codex", name="Codex", model=codex_model(payload) or "codex",
                  role=agent_role(agent_type, ""),
                  task=codex_task_name(payload.get("transcript_path"))
                       or ("alt ajan" if agent_type == "default" else agent_type)[:60])
    elif event == "SubagentStart":
        try:
            pending = update_pending(agent_type=agent_type)
        except Exception:
            pending = None  # Still log the start, just without the task description.
        fields = start_fields(agent_type, pending)
        fields["model"] = full_model(payload) or fields["model"]
        log_event(run_id=run_id, project=project, parent=parent, status="start", **fields)
    else:
        from ofis.outputs import HOOK_OUTPUT_LIMIT, RUN_ID, save_output

        fields = stop_fields(EVENTS_PATH, run_id, agent_type)
        if fields is None:
            return
        # Prefer the exact model id from the payload, e.g. "claude-haiku-5-5".
        if not codex:
            fields["model"] = full_model(payload) or fields.get("model") or "claude"
        elif fields.get("task") in ("alt ajan", agent_type):
            # The name may not have been written yet when the subagent started.
            fields["task"] = codex_task_name(payload.get("agent_transcript_path")) or fields["task"]
        message = payload.get("last_assistant_message")
        # Codex transcripts use another format, so only Claude's are read here.
        if not codex and (not isinstance(message, str) or not message.strip()):
            # In the desktop app subagents report through a handback tool, so the
            # final text is missing here; read it from the subagent's own transcript.
            message = report_from_transcript(payload.get("agent_transcript_path"))
        if isinstance(message, str) and RUN_ID.fullmatch(run_id):
            data = message.encode("utf-8", errors="replace")[:HOOK_OUTPUT_LIMIT]
            # A byte limit can end in the middle of a UTF-8 character.
            data = data.decode("utf-8", errors="ignore").encode("utf-8")
            try:
                fields["output"] = save_output(run_id, lambda output: output.write(data))
            except OSError:
                pass  # Log the end even if the output could not be saved.
        log_event(run_id=run_id, project=project, parent=parent, status="end", **fields)


def main():
    try:
        sys.path.insert(0, str(PROJECT_DIR))
        handle_hook(json.loads(sys.stdin.buffer.read().decode("utf-8")),
                    codex="--codex" in sys.argv[1:])
    except BaseException as error:
        # Even error reporting must stay silent if the data directory is unavailable.
        try:
            DATA_DIR.mkdir(exist_ok=True)
            message = " ".join(str(error).splitlines())[:300]
            with (DATA_DIR / "hook_errors.log").open("a", encoding="utf-8") as log:
                log.write(f"{type(error).__name__}: {message}\n")
        except BaseException:
            pass


if __name__ == "__main__":
    main()
