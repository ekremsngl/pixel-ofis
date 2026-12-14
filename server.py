import argparse
import json
import os
import socketserver
import re
import shutil
import stat
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from itertools import islice
from pathlib import Path
from urllib.parse import parse_qs

from ofis.config import load_config
from ofis.log_event import local_now, valid_fields
from ofis.outputs import RUN_ID
from ofis.paths import EVENTS_PATH, OUTPUTS_DIR, PROJECT_DIR


WEB_DIR = PROJECT_DIR / "web"
# Only files under the current user's home folder can be served.
FILE_ROOT = Path.home().resolve()
RUN_STATUS = {"start": "working", "end": "done", "error": "error", "stopped": "stopped"}
IMAGE_TYPES = {
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
    ".gif": "image/gif", ".webp": "image/webp",
}
WINDOWS_PATH = re.compile(r'(?<![\w/\\])(?=([A-Za-z]:[\\/][^<>:"|?*\x00-\x1f\x60]+))')
POSIX_PATH = re.compile(r"(?<![\w/])(?=(" + re.escape(str(FILE_ROOT).rstrip("/"))
                        + r"/[^<>\x00-\x1f\x60]+))")
PATH_END = re.compile(r"[\s)\]},;'\"»”]|[.]+(?=\s|$)")


def reverse_lines(path):
    try:
        log = path.open("rb")
    except FileNotFoundError:
        return

    with log:
        position = log.seek(0, 2)
        remainder = b""
        at_end = True
        while position:
            size = min(8192, position)
            position -= size
            log.seek(position)
            block = log.read(size) + remainder
            if at_end:
                block = block.removesuffix(b"\n")
                at_end = False
            remainder, *lines = block.split(b"\n")
            yield from reversed(lines)
        if remainder:
            yield remainder


def parse_event(line):
    try:
        event = json.loads(line.decode("utf-8"))
        if isinstance(event, dict) and valid_fields(event):
            timestamp = datetime.fromisoformat(event["ts"])
            if timestamp.utcoffset() is not None:
                return event, timestamp
    except (ValueError, KeyError, TypeError, RecursionError):
        pass


def read_events(path):
    for line in reversed(list(islice(reverse_lines(path), 500))):
        if parsed := parse_event(line):
            yield parsed


def get_state(path=EVENTS_PATH):
    events, recent, seen = [], [], set()
    for i, line in enumerate(reverse_lines(path)):
        if parsed := parse_event(line):
            if i < 500:
                events.append(parsed)
            event = parsed[0]
            # A subagent can stop more than once (re-prompted to report);
            # show only the newest row per run and status.
            key = (event["run_id"], event["status"])
            if event["status"] == "activity":
                continue
            if len(recent) < 12 and event["agent"] != "lead" and key not in seen:
                seen.add(key)
                recent.append(event)
        if i >= 499 and len(recent) == 12:
            break

    now = local_now()
    starts = {}
    latest = {}
    activity = {}
    for event, timestamp in reversed(events):
        run_id = event["run_id"]
        if event["status"] == "activity":
            activity[run_id] = event.get("activity"), timestamp
            continue
        if event["status"] == "start":
            activity.pop(run_id, None)
            starts[run_id] = event["ts"], timestamp
        latest.pop(run_id, None)
        latest[run_id] = event, timestamp

    runs, lead = [], []
    for run_id, (event, timestamp) in reversed(latest.items()):
        status = RUN_STATUS[event["status"]]
        working = status == "working"
        age = (now - timestamp).total_seconds()
        if (working and age > 7200) or (not working and age >= 90):
            continue
        started_at, start_time = starts.get(run_id, (None, None))
        duration = None
        if start_time is not None:
            stop_time = now if working else timestamp
            duration = max(0, int((stop_time - start_time).total_seconds()))
        run = {key: event[key] for key in ("run_id", "agent", "name", "model", "role", "task")}
        for key in ("project", "parent"):
            if event.get(key):
                run[key] = event[key]
        if working and run_id in activity:
            kind, when = activity[run_id]
            if kind and (now - when).total_seconds() < 15:
                run["activity"] = kind
        scene_or_table = lead if event["agent"] == "lead" else runs
        scene_or_table.append(dict(run, status=status, started_at=started_at,
                                   ended_at=None if working else event["ts"], duration_s=duration))

    return {"now": now.isoformat(timespec="milliseconds"), "runs": runs,
            "lead": lead, "recent": recent}


def mentioned_file(candidate):
    # Try the whole path first so spaces and parentheses in file names work.
    ends = [match.start() for match in PATH_END.finditer(candidate)]
    for end in [len(candidate), *reversed(ends)]:
        try:
            path = Path(candidate[:end])
            if not path.is_relative_to(FILE_ROOT):
                continue
            resolved = path.resolve(strict=True)
            if resolved.is_relative_to(FILE_ROOT) and resolved.is_file():
                return resolved
        except (OSError, ValueError, RuntimeError):
            continue


def read_output(run_id):
    path = OUTPUTS_DIR / f"{run_id}.txt"
    if path.resolve(strict=True) != OUTPUTS_DIR.resolve() / path.name or not path.is_file():
        raise FileNotFoundError(path)
    text = path.read_text(encoding="utf-8", errors="replace")
    files, seen = [], set()
    path_pattern = WINDOWS_PATH if os.name == "nt" else POSIX_PATH
    for match in path_pattern.finditer(text):
        if (file := mentioned_file(match[1])) is not None and file not in seen:
            seen.add(file)
            files.append({"path": str(file), "name": file.name,
                          "kind": "image" if file.suffix.lower() in IMAGE_TYPES else "file"})
    return {"text": text, "files": files}


class OfficeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def do_GET(self):
        # Refuse foreign Host names so a web page cannot reach us through DNS rebinding.
        if self.headers.get("Host", "").partition(":")[0] not in ("127.0.0.1", "localhost"):
            return self.send_error(403)
        path, _, query = self.path.partition("?")
        if path == "/api/state":
            return self.send_json(get_state())
        if path == "/api/config":
            config = load_config()
            return self.send_json({key: config[key] for key in ("weather_city", "language")})
        if path.startswith("/api/output/"):
            run_id = path.removeprefix("/api/output/")
            if not RUN_ID.fullmatch(run_id):
                return self.send_error(400)
            try:
                output = read_output(run_id)
            except (OSError, ValueError, RuntimeError):
                return self.send_error(404)
            return self.send_json(output)
        if path == "/api/file":
            return self.send_output_file(parse_qs(query, keep_blank_values=True))
        return super().do_GET()

    def send_json(self, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_output_file(self, query):
        run, index = query.get("run", []), query.get("i", [])
        if (len(run) != 1 or not RUN_ID.fullmatch(run[0])
                or len(index) != 1 or not re.fullmatch(r"[0-9]+", index[0])):
            return self.file_headers(400, "text/plain; charset=utf-8", 0)
        try:
            file = read_output(run[0])["files"][int(index[0])]
            path = Path(file["path"])
            body = path.open("rb")
        except (OSError, IndexError, ValueError, RuntimeError):
            return self.file_headers(404, "text/plain; charset=utf-8", 0)

        with body:
            info = os.fstat(body.fileno())
            if not stat.S_ISREG(info.st_mode):
                return self.file_headers(404, "text/plain; charset=utf-8", 0)
            suffix = path.suffix.lower()
            mime = IMAGE_TYPES.get(suffix, "application/pdf" if suffix == ".pdf" else "text/plain; charset=utf-8")
            self.file_headers(200, mime, info.st_size)
            try:
                shutil.copyfileobj(body, self.wfile)
            except (BrokenPipeError, ConnectionResetError):
                pass

    def file_headers(self, status, mime, size):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(size))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "sandbox")
        self.end_headers()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class OfficeServer(ThreadingHTTPServer):
    # On Windows SO_REUSEADDR lets a second server bind a busy port without error;
    # connections then go to whichever one Windows picks. Fail loudly instead.
    allow_reuse_address = os.name != "nt"

    def server_bind(self):
        # HTTPServer.server_bind calls socket.getfqdn(), a reverse DNS lookup that can
        # take many seconds on macOS. We only serve 127.0.0.1, so skip it.
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = self.server_address[:2]


def main():
    parser = argparse.ArgumentParser(description="Serve Pixel Ofis on this computer.")
    parser.add_argument("--port", type=int, default=load_config()["port"])
    args = parser.parse_args()
    try:
        server = OfficeServer(("127.0.0.1", args.port), OfficeHandler)
    except OSError as error:
        raise SystemExit(f"Port {args.port} is already in use (is Pixel Ofis already running?). "
                         f"Close the other server or use --port. ({error.strerror or error})")
    with server:
        print(f"Pixel Ofis: http://127.0.0.1:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
