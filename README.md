# Pixel Ofis

![Pixel Ofis ile Boğaz’da yağmurlu gece](screenshots/bogaz-gece.png)

İstanbul manzarasında gündüz, gece ve otomatik saat seçenekleri bulunur. Açık, bulutlu, yağmurlu, karlı, sisli veya fırtınalı havayı seçebilir, gerçek hava için şehir arayabilirsin. Hava geçişleri ve kar birikimi birkaç saniye sürer.

**Ortam sesi** düğmesi deniz, rüzgâr, yağmur ve vapur seslerini açar. Ses düzeyini pikaptan bağımsız ayarlayabilirsin. Pikapta çalma listeleri, tüm parçalar ve plak çıtırtısı bulunur.


Pixel Ofis, yerel `data/events.jsonl` günlüğünü okuyup ajanların görevlerini canlı bir piksel ofiste gösterir. Görüntüleyici çevrimdışı çalışır ve AI token harcamaz. Sarmalayıcıyla başlattığınız ajanlar kendi CLI'larının kullanım koşullarına tabidir.

Claude Code alt ajanları (hook'larla), Codex CLI ve Antigravity CLI (`ofis_run.py` sarmalayıcısıyla) ofiste karakter olarak görünür.

![Pixel Ofis, yılbaşı gece görünümü](screenshots/env-worn.png)

## Gereksinimler ve varsayımlar

Proje şu an tek bir kurulum için yazıldı ve aşağıdaki varsayımlara dayanıyor. Farklı bir ortamda kullanacaksanız önce bunlara bakın.

- **İşletim sistemi: yalnızca Windows.** `ofis/log_event.py`, `ofis/outputs.py` ve `ofis/claude_hook.py` dosya kilidi için Windows'a özel `msvcrt` modülünü kullanır; sunucu da bu modülleri yükler. macOS ve Linux'ta sunucu, sarmalayıcı ve hook çalışmaz. Bu sistemlerde yalnızca örnek mod (`web/index.html?mock=1` dosyasını tarayıcıda açmak) çalışır. `ofis-ac.ps1` kısayolu da PowerShell ve Windows `py` başlatıcısını kullanır.
- **Python 3.11 veya üstü**, yalnızca standart kütüphane. Ek paket kurulmaz.
- **Güncel bir tarayıcı** (Edge, Chrome veya Firefox). Sayfa çevrimdışı çalışır; internete yalnızca "Gerçek hava" seçiliyken, şehir adı ve koordinatlarla Open-Meteo'ya bağlanır.
- **Desteklenen ajanlar:**
  - **Claude Code alt ajanları ve lider tur:** `~/.claude/settings.json` içindeki hook'larla otomatik görünür. Alt ajan çıktısını okuma, Claude Code masaüstü uygulamasının alt ajan kayıt dosyası biçimine dayanır; başka bir istemcide veya sürümde çıktı satırları boş kalabilir.
  - **Codex CLI ve Antigravity CLI:** yalnızca `ofis_run.py` sarmalayıcısıyla başlatıldıklarında görünür. Codex için çıktıdan cevap ayıklama, Codex CLI'ın `codex exec` çıktı biçimine dayanır.
  - **Diğer CLI'lar:** `ofis_run.py` her komutu sarabilir, ama ofiste karakteri olan ajan türleri sabittir: `lead`, `codex`, `antigravity`, `claude`. Başka bir ajan için bu türlerden birini seçmeniz ya da yeni karakter eklemeniz gerekir.
- **Yerel kullanım:** Sunucu yalnızca `127.0.0.1` üzerinde dinler ve kimlik doğrulaması yoktur; ağa açmak için tasarlanmadı. Çıktılardaki dosyalar yalnızca kullanıcı klasörünüz (`~`) altındaysa sunulur.
- **Kişisel veriler:** Ajan olayları ve çıktıları `data/` klasöründe tutulur ve `.gitignore` ile repoya girmez.

## Başlatma

En kolay yol: masaüstündeki **Pixel Ofis** kısayoluna çift tıklayın. Kısayol `ofis-ac.ps1` betiğini çalıştırır: sunucu kapalıysa onu küçültülmüş bir pencerede başlatır, sonra ofisi varsayılan tarayıcıda açar. Sunucuyu durdurmak için o küçültülmüş pencereyi kapatın.

Elle başlatmak için: Python 3.11 yüklü bir Windows terminalinde proje klasöründen sunucuyu başlatın.

```powershell
py -3 server.py
```

Tarayıcıda [Pixel Ofis’i açın](http://127.0.0.1:8765). Başka bir terminalde örnek görevleri çalıştırın.

```powershell
py -3 demo.py --fast
```

Normal demo yaklaşık bir dakika sürer. `--loop` senaryoyu `Ctrl+C` ile durdurana kadar tekrarlar. Portu değiştirmek için `py -3 server.py --port 8766` komutunu kullanabilirsiniz.

## Ajan çalıştırma

Ajanın normal komutunu ve argümanlarını `--` işaretinden sonra yazın. Sarmalayıcı komutu aynı terminalde çalıştırır ve başlangıcı, sonucu ve varsa hata kodunu günlüğe ekler.

```powershell
py -3 ofis_run.py --agent codex --model gpt-6.2-sol --role implementer --task "Ofis sayfasını yaz" -- codex.cmd exec "Ofis sayfasını yaz"
```

`--name` ile görünen adı değiştirebilirsiniz. Örneğin aynı anda çalışan iki Claude oturumuna farklı adlar verebilirsiniz. Başlangıç ve bitiş olaylarını elle yazmak için aynı `--run-id` değerini kullanın.

```powershell
py -3 ofis/log_event.py --run-id ornek-1 --agent claude --name Claude --model haiku --role researcher --task "Notları tara" --status start
py -3 ofis/log_event.py --run-id ornek-1 --agent claude --name Claude --model haiku --role researcher --task "Notları tara" --status end
```

## Claude Code hook kurulumu

Kullanıcı düzeyindeki `~/.claude/settings.json` dosyasına aşağıdaki `hooks` ayarlarını ekleyin. `C:/yol/pixel-ofis` kısmını projenin kendi bilgisayarınızdaki yoluyla değiştirin. **Mevcut ayarları ve hook'ları koruyun.** `hooks` zaten varsa, aşağıdaki kayıtları ilgili olayların mevcut listeleriyle birleştirin.

```json
{
  "hooks": {
    "PreToolUse": [{
      "matcher": "Agent",
      "hooks": [{"type": "command", "command": "py -3 C:/yol/pixel-ofis/ofis/claude_hook.py", "async": true}]
    }],
    "SubagentStart": [{
      "hooks": [{"type": "command", "command": "py -3 C:/yol/pixel-ofis/ofis/claude_hook.py", "async": true}]
    }],
    "SubagentStop": [{
      "hooks": [{"type": "command", "command": "py -3 C:/yol/pixel-ofis/ofis/claude_hook.py", "async": true}]
    }],
    "UserPromptSubmit": [{
      "hooks": [{"type": "command", "command": "py -3 C:/yol/pixel-ofis/ofis/claude_hook.py", "async": true}]
    }],
    "Stop": [{
      "hooks": [{"type": "command", "command": "py -3 C:/yol/pixel-ofis/ofis/claude_hook.py", "async": true}]
    }]
  }
}
```

Hook'lar asenkron çalışır ve ana ajanın istem metnini kaydetmez. Ofiste görünen lider modelinin adı ortamda `PIXEL_OFIS_LEAD_MODEL` ile ayarlanabilir.

## Ajan çıktılarını okuma

Son olaylar listesindeki ▸ düğmesi, varsa ajanın çıktısını açar. Claude alt ajanının son yanıtı, en fazla 200 KB UTF-8 metin olarak kaydedilir. Sarmalayıcı standart çıktıyı terminale canlı iletir ve aynı baytları yerel dosyaya kaydeder. Sarmalayıcı bir Codex çıktısında tek başına duran `codex` satırını bulursa son böyle satırdan `tokens used` satırına kadar olan yanıtı tam çıktının önüne ekler.

Çıktılar `data/outputs/` altında tutulur. Yeni çıktı kaydedildiğinde en yeni 200 dosya saklanır. Sayfa bu dosyaları yerel sunucudan okur ve AI token harcamaz. Metinde geçen, kullanıcı klasörünüzün (`~`) altında bulunan dosyalar listelenir. Görseller önizlenir, diğer dosyalar yeni sekmede açılır. Sunucu sadece çıktıdaki dosyaları sıra numarasıyla sunar. Görseller ve PDF kendi türleriyle, diğer dosyalar düz metin olarak iletilir.

## Olay şeması

Her satır UTF-8 kodlu bir JSON nesnesidir. Bütün alanlar metindir.

| Alan | Değer |
| --- | --- |
| `ts` | Saat dilimi farkını içeren ISO 8601 yerel zaman damgası. Otomatik eklenir. |
| `run_id` | Görevin olaylarını birleştiren kimlik. Sarmalayıcı her çalıştırmada üretir. |
| `agent` | `lead`, `codex`, `antigravity` veya `claude` |
| `name` | Görev tablosunda görünen ajan adı |
| `model` | Model adı |
| `role` | `lead`, `researcher`, `implementer`, `reviewer` veya `tester` |
| `task` | Kısa görev açıklaması |
| `status` | `start`, `end`, `error` veya `stopped` |
| `detail` | İsteğe bağlı ayrıntı. Örneğin hata çıkış kodu. |
| `output` | İsteğe bağlı çıktı dosyası adı. Biçimi `<run_id>.txt`. |

Sunucu ofis ve görev tablosu için son 500 günlük satırına bakar. Tamamlanan görevler 90 saniye görünür. İki saati aşan açık görevler ofisten ve tablodan düşer. Başlangıç olayı son 500 satırın dışındaysa süre `—` olarak görünür. Lider ofiste görünür. Son olaylar gerektiğinde günlüğün daha eski satırlarını tarayarak lider dışındaki son 12 olayı gösterir.

## Dosyalar

- `ofis/log_event.py` — Günlüğe olay ekleyen fonksiyon ve komut satırı aracı.
- `ofis/outputs.py` — Yerel çıktıları kaydeder ve 200 dosya sınırını uygular.
- `ofis_run.py` — Ajan komutunu çalıştıran ve durumunu kaydeden sarmalayıcı.
- `server.py` — `127.0.0.1` üzerinde çalışan web sunucusu ve durum API'si.
- `demo.py` — Gerçek ajan çalıştırmadan örnek olaylar üreten senaryo.
- `web/index.html` — Ofis tuvali, görev tablosu ve son olaylar listesi.
- `web/style.css` — Ofisin sayfa düzeni ve piksel ölçeklendirmesi.
- `web/office.js` — Ofis çizimi, ajan animasyonları ve durum sorguları.
- `web/sprites.js` — Piksel karakter çizimleri ve isteğe bağlı PNG yükleme.
- `data/events.jsonl` — İlk olayla oluşturulan yerel günlük.
- `data/outputs/` — İlk çıktı kaydedildiğinde oluşturulan yerel klasör.
- `README.md` — Kurulum ve kullanım rehberi.
