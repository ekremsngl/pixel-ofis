import os
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = (PROJECT_DIR / (os.environ.get("PIXEL_OFIS_DATA_DIR") or "data")).resolve()
EVENTS_PATH = DATA_DIR / "events.jsonl"
OUTPUTS_DIR = DATA_DIR / "outputs"
