import json

from ofis.paths import PROJECT_DIR


def load_config():
    config = {"port": 8765, "weather_city": "", "language": "auto"}
    try:
        saved = json.loads((PROJECT_DIR / "config.json").read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return config
    if not isinstance(saved, dict):
        return config
    port = saved.get("port")
    if type(port) is int and 1 <= port <= 65535:
        config["port"] = port
    city = saved.get("weather_city")
    if isinstance(city, str) and 0 < len(city.strip()) <= 100:
        config["weather_city"] = city.strip()
    if saved.get("language") in ("auto", "en", "tr"):
        config["language"] = saved["language"]
    return config
