import msvcrt
import os
import re
from pathlib import Path
from tempfile import NamedTemporaryFile


OUTPUTS_DIR = Path(__file__).resolve().parent.parent / "data" / "outputs"
RUN_ID = re.compile(r"[A-Za-z0-9_-]{1,64}")
KEEP_OUTPUTS = 200
HOOK_OUTPUT_LIMIT = 200 * 1024


def save_output(run_id, write):
    if not RUN_ID.fullmatch(run_id):
        raise ValueError("Invalid output run ID")

    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    destination = OUTPUTS_DIR / f"{run_id}.txt"
    with NamedTemporaryFile(dir=OUTPUTS_DIR.parent, delete=False) as staged:
        temporary = Path(staged.name)
    try:
        with temporary.open("wb") as output:
            write(output)

        # Serialize pruning and publishing so concurrent runs share the same limit.
        with OUTPUTS_DIR.with_suffix(".lock").open("a+b") as lock:
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
            try:
                previous = sorted(
                    (p for p in OUTPUTS_DIR.glob("*.txt") if p != destination and p.is_file()),
                    key=lambda p: (p.stat().st_mtime_ns, p.name),
                    reverse=True,
                )
                for old in previous[KEEP_OUTPUTS - 1:]:
                    old.unlink(missing_ok=True)
                os.utime(temporary)
                os.replace(temporary, destination)
            finally:
                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
    finally:
        temporary.unlink(missing_ok=True)
    return destination.name
