import argparse
import json
import os
import subprocess
import sys
import time
import webbrowser
from http.client import HTTPConnection, HTTPException

from ofis.config import load_config
from ofis.paths import PROJECT_DIR


def server_answers(port):
    connection = HTTPConnection("127.0.0.1", port, timeout=0.5)
    try:
        connection.request("GET", "/api/state")
        with connection.getresponse() as response:
            if response.status != 200:
                return False
            state = json.load(response)
            return isinstance(state, dict) and {"now", "runs", "lead", "recent"} <= state.keys()
    except (HTTPException, OSError, ValueError):
        return False
    finally:
        connection.close()


def launch(port):
    url = f"http://127.0.0.1:{port}"
    if not server_answers(port):
        detach = ({"creationflags": subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP}
                  if os.name == "nt" else {"start_new_session": True})
        subprocess.Popen(
            [sys.executable, str(PROJECT_DIR / "server.py"), "--port", str(port)],
            cwd=PROJECT_DIR, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, **detach,
        )
        until = time.monotonic() + 5
        while not server_answers(port):
            if time.monotonic() >= until:
                raise OSError(f"Pixel Ofis did not start at {url}. Check the port by running server.py --port {port}.")
            time.sleep(0.1)
    if not webbrowser.open(url):
        print(f"Open Pixel Ofis in your browser at {url}")


def main():
    parser = argparse.ArgumentParser(description="Open Pixel Ofis in your browser.")
    parser.add_argument("--port", type=int, default=load_config()["port"])
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("--port must be between 1 and 65535")
    try:
        launch(args.port)
    except OSError as error:
        print(error, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
