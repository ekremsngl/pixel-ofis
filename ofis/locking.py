import errno
import os
import time
from contextlib import contextmanager

if os.name == "nt":
    import msvcrt
else:
    import fcntl


@contextmanager
def exclusive_lock(file, *, offset=0, attempts=None, delay=0.01):
    """Lock a Windows byte or a POSIX file, retrying only on contention."""
    fd = file.fileno()
    windows = os.name == "nt"
    if windows:
        file.seek(offset)
    if windows and attempts is None:
        msvcrt.locking(fd, msvcrt.LK_LOCK, 1)
    else:
        retry_count, interval = (11, 1) if attempts is None else (attempts, delay)
        for attempt in range(retry_count):
            try:
                if windows:
                    msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
                else:
                    fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError as error:
                if error.errno not in (errno.EACCES, errno.EAGAIN) or attempt == retry_count - 1:
                    raise
                time.sleep(interval)
    try:
        yield
    finally:
        if windows:
            file.seek(offset)
            msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
        else:
            fcntl.flock(fd, fcntl.LOCK_UN)
