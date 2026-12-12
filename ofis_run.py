import argparse
import shutil
import signal
import subprocess
import sys
from contextlib import suppress
from tempfile import TemporaryFile
from uuid import uuid4

from ofis.log_event import AGENTS, add_run_arguments, log_event
from ofis.outputs import OUTPUTS_DIR, save_output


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


def run_command(command, fields):
    capture = None
    with suppress(OSError):
        capture = TemporaryFile(dir=OUTPUTS_DIR.parent)
    capture_ok = capture is not None
    try:
        # Only stdout is piped. The child inherits stdin and stderr.
        with subprocess.Popen(command, stdout=subprocess.PIPE) as child:
            while chunk := child.stdout.read1(65536):
                sys.stdout.buffer.write(chunk)
                sys.stdout.buffer.flush()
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
    old_handler = signal.signal(signal.SIGINT, signal.SIG_IGN)
    try:
        # which() finds codex.cmd when the user typed just "codex".
        code = run_command([shutil.which(command[1]) or command[1], *command[2:]], fields)
    except OSError as error:
        log_event(**fields, status="error", detail=str(error))
        print(f"Komut başlatılamadı: {error}", file=sys.stderr)
        return 127 if isinstance(error, FileNotFoundError) else 1
    finally:
        signal.signal(signal.SIGINT, old_handler)

    if code in (130, 0xC000013A, -1073741510):  # Ended by Ctrl+C
        log_event(**fields, status="stopped")
        return code

    if code == 0:
        log_event(**fields, status="end")
    else:
        log_event(**fields, status="error", detail=str(code))
    return code


if __name__ == "__main__":
    sys.exit(main())
