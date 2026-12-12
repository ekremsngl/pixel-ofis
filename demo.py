import argparse
import time
from uuid import uuid4

from ofis.log_event import log_event


def scenario(speed):
    active = {}

    def start(key, agent, name, model, role, task):
        fields = dict(run_id=uuid4().hex[:8], agent=agent, name=name, model=model, role=role, task=task)
        log_event(**fields, status="start")
        active[key] = fields

    def finish(key, status="end", **extra):
        log_event(**active.pop(key), status=status, **extra)

    def wait(seconds):
        time.sleep(seconds * speed)

    try:
        start("plan", "lead", "Lider", "sonnet", "lead", "İş planını çıkarıyor")
        wait(5)
        start("page", "codex", "Codex", "gpt-6.2-sol", "implementer", "Sayfa iskeleti")
        wait(5)
        start("sources", "antigravity", "Gemini", "gemini", "researcher", "Arayüz örneklerini tarıyor")
        start("notes", "claude", "Claude · Araştırma", "haiku", "researcher", "Kullanım notlarını derliyor")
        wait(8)
        finish("plan")
        start("tests", "claude", "Claude · Test", "sonnet", "tester", "Test yazıyor")
        wait(8)
        finish("notes")
        start("api", "codex", "Codex · API", "gpt-6.2-sol", "implementer", "Durum sorgusu")
        wait(8)
        finish("sources")
        finish("api", "error", detail="1")
        wait(6)
        start("review", "claude", "Claude · İnceleme", "sonnet", "reviewer", "Sayfa akışını inceliyor")
        wait(8)
        finish("tests")
        wait(6)
        finish("review")
        wait(6)
        finish("page")
    except KeyboardInterrupt:
        for fields in active.values():
            log_event(**fields, status="stopped")
        raise


def main():
    parser = argparse.ArgumentParser(description="Pixel Ofis için örnek olaylar yaz.")
    parser.add_argument("--fast", action="store_true", help="Beklemeleri kısalt.")
    parser.add_argument("--loop", action="store_true", help="Senaryoyu tekrarla.")
    args = parser.parse_args()
    speed = 0.12 if args.fast else 1
    try:
        while True:
            scenario(speed)
            if not args.loop:
                break
            time.sleep(5 * speed)
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
