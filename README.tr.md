# Pixel Ofis

[English](README.md)

![Pixel Ofis ile Boğaz’da yağmurlu gece](screenshots/bogaz-gece-tr.png)

Pixel Ofis, yapay zekâ liderlerini ve alt ajanlarını çalışırken canlı bir piksel ofiste gösterir. Yerel bir olay günlüğünü okur ve **sıfıra yakın yapay zekâ token’ı** harcar. Claude Code ve Codex, etkinliklerini hook’larla bildirebilir. Codex ve Antigravity komutlarını `ofis_run.py` ile de takip edebilirsiniz. Sarmalayıcıyla çalışan ajanlar, kendi CLI’larının hesap ve kullanım sınırlarına tabidir.

Gündüz, gece, otomatik ışık veya yılbaşı görünümünü seçebilirsiniz. Hava durumunu elle ayarlayabilir veya bir şehrin gerçek hava durumuna bakabilirsiniz. Ortam sesi ve pikabın ses seviyeleri ayrı ayrı ayarlanabilir. **TR/EN** düğmesi arayüz dilini değiştirir.

![Pixel Ofis, açık havada gündüz](screenshots/gunduz-acik-tr.png)

![Pixel Ofis, karlı yılbaşı gecesi](screenshots/yilbasi-gece-tr.png)

## Desteklenen ortamlar

| Ortam | Destek |
| --- | --- |
| Claude Code CLI | Evet, yerel hook’larla |
| Claude Code masaüstü uygulaması | Evet, yerel hook’larla |
| Codex CLI | Evet, yerel hook’larla veya sarmalayıcıyla |
| Codex masaüstü uygulaması | Evet, yerel hook’larla |
| ChatGPT masaüstü uygulamasındaki yerel Codex | Evet, yerel hook’larla |
| VS Code’da Codex | Test edilmedi |
| ChatGPT web / Codex bulut görevleri | Hayır. Bulut oturumları bilgisayarınızdaki yerel hook’lara erişemez. |
| Antigravity CLI | Evet, sarmalayıcıyla |

## Kurulum, başlatma ve kaldırma

Repoyu indirin veya klonlayın ve ana klasöründe bir terminal açın. Python 3.11 veya üzeri ve güncel bir tarayıcı gerekir. Pixel Ofis, Python standart kütüphanesini kullanır. Hook komutları mutlak dosya yolları kullandığı için aşağıdaki komutları projeyi saklayacağınız klasörden çalıştırın.

| İşlem | Windows | macOS ve Linux |
| --- | --- | --- |
| Hook değişikliklerini önizle | `python -m ofis.install --dry-run` | `python3 -m ofis.install --dry-run` |
| İki aracın hook’larını kur | `python -m ofis.install` | `python3 -m ofis.install` |
| Sunucuyu başlat ve ofisi aç | `python -m ofis.open` | `python3 -m ofis.open` |
| İki aracın hook’larını kaldır | `python -m ofis.install --uninstall` | `python3 -m ofis.install --uninstall` |

Windows’ta Python başlatıcısı kurulumunuzu bulabiliyorsa `py -3` de çalışır. Tek bir entegrasyonu seçmek için kurulum komutuna `--claude` veya `--codex` ekleyin. Kurulum mevcut ayarlarla birleştirilir ve değişen her dosyanın `.bak-<zaman-damgası>` uzantılı yedeği alınır. Bu repoya ait hook’ları kaldırmak için kaldırma komutunu aynı repo klasöründe çalıştırın. Yerel olay geçmişiniz saklanır.

- **Codex** — Uygulamada **Settings > Hooks** bölümünü açın veya CLI’da `/hooks` komutunu çalıştırın ve Pixel Ofis hook’larına güvenin. `hooks.json` her değiştiğinde güven ayarı sıfırlanır.
- **Claude Code** — Güncellenen hook’ların yüklenmesi için açık oturumları yeniden başlatın.

Başlatıcı arka planda sunucuyu açar ve varsayılan tarayıcınızda [Pixel Ofis’i](http://127.0.0.1:8765) açar. `Ctrl+C` ile durdurabileceğiniz bir ön plan sunucusu için Windows’ta `python server.py`, macOS ve Linux’ta `python3 server.py` komutunu çalıştırın. Yapılandırılan portu değiştirmek için başlatıcıya veya sunucuya `--port 8766` ekleyin. Windows masaüstü kısayolunu `ofis-ac.ps1` dosyasına da yönlendirebilirsiniz. Bu betik gerekirse sunucuyu küçültülmüş bir pencerede başlatır. O pencereyi kapatınca betiğin başlattığı sunucu durur.

Sahneyi yapay zekâ çalıştırmadan görmek için tarayıcıda `web/index.html?mock=1` dosyasını açın veya ofis adresine `?mock=1` ekleyin. Yerel günlüğe örnek olaylar yazmak için Windows’ta `python demo.py --fast`, macOS ve Linux’ta `python3 demo.py --fast` komutunu çalıştırın. `--fast` olmadan demo yaklaşık bir dakika sürer. `Ctrl+C` ile durdurana kadar tekrar etmesi için `--loop` ekleyin.

## Bir komutu sarmalayıcıyla çalıştırma

Ajan komutunu ve argümanlarını `--` işaretinden sonra yazın. Sarmalayıcı standart çıktıyı canlı iletir, standart girdi ve hata akışlarını terminalden devralır ve başlangıcı, sonucu, varsa hata kodunu günlüğe yazar.

**Windows (PowerShell)**

```powershell
python ofis_run.py --agent codex --model gpt --role implementer --task "Ofis sayfası taslağı yaz" -- codex.cmd exec "Ofis sayfası taslağı yaz"
```

**macOS ve Linux**

```sh
python3 ofis_run.py --agent codex --model gpt --role implementer --task "Ofis sayfası taslağı yaz" -- codex exec "Ofis sayfası taslağı yaz"
```

Codex hook’larınız da etkinse Codex, sarmalayıcı çalışmasının yanında kendi etkinliğini de bildirir. Antigravity için `--agent antigravity`, görünen adı seçmek için `--name` kullanın. Desteklenen karakter türleri `lead`, `claude`, `codex` ve `antigravity`’dir. Olayları elle yazmak için `python -m ofis.log_event --help` komutunu çalıştırın (macOS ve Linux’ta `python3` kullanın). Başlangıç ve bitişe aynı `--run-id` değerini verin.

## Ayarlar

Portu, gerçek hava için varsayılan şehri veya varsayılan dili ayarlamak için `config.example.json` dosyasını `config.json` adıyla kopyalayın. Git, yerel yapılandırma dosyasını yok sayar.

| Anahtar | Varsayılan ve geçerli değerler |
| --- | --- |
| `port` | `8765`. Sunucu ve başlatıcıda `--port` ile değiştirilebilir. |
| `weather_city` | İstanbul. Tarayıcıda seçtiğiniz şehir önceliklidir. |
| `language` | `auto`, tarayıcı dili `tr` ile başlıyorsa Türkçe, diğer durumlarda İngilizce kullanır. `en` veya `tr` seçebilirsiniz. Dil düğmesi seçiminizi tarayıcıda saklar ve bu seçim önceliklidir. |

Farklı bir veri dizini kullanmak için sunucunun, sarmalayıcıların ve hook’ları çalıştıran istemcilerin ortamında `PIXEL_OFIS_DATA_DIR` ayarlayın. Göreli yollar repo kökünden çözümlenir. `PIXEL_OFIS_HOME` ayarlanmadığı sürece kurulum aracı normal kullanıcı klasörünüzü kullanır. Hook veya kayıt dosyasından model bilgisi alınamazsa Claude Code liderinin görünen modelini `PIXEL_OFIS_LEAD_MODEL` ile ayarlayabilirsiniz.

## Gizlilik ve çıktılar

Ajan verileri bilgisayarınızda kalır. Sunucu `127.0.0.1` adresinde dinler ve oturum açma gerektirmez. Görüntüleyici yalnızca gerçek hava seçiliyken Open-Meteo’ya şehir arama ve hava tahmini istekleri gönderir. Bu isteklerde şehir adı veya koordinatlar yer alır.

- `data/events.jsonl` zaman damgalarını, çalışma kimliklerini, adları, modelleri, rolleri, kısa görev açıklamalarını, durumları ve çıktı referanslarını içerir. Hook’lar liderin istem metnini kaydetmez.
- `data/pending_agents.json`, Claude Code alt ajanlarının açıklamalarını ve model bilgilerini eşleşene veya sonraki bir hook çalışmasında temizlenene kadar tutar. `data/hook_errors.log` oluşan hook hatalarını içerir.
- `data/outputs/`, mevcutsa alt ajanların son mesajlarını (mesaj başına en fazla 200 KiB) ve sarmalayıcıyla çalışan komutların standart çıktısını saklar. Pixel Ofis en fazla 200 çıktı dosyası tutar. Desteklenen biçimlerde Claude Code’un eksik son mesajı yerel alt ajan kayıt dosyasından okunabilir.

Bir çıktıyı **Son olaylar** listesindeki açma düğmesiyle görüntüleyin. Sarmalayıcı `codex exec` çıktı biçimini tanırsa Codex’in yanıtı tam çıktının üzerinde gösterilebilir. Görüntüleyici, kullanıcı klasörünüzün altında bulunan ve çıktıda adı geçen görselleri önizler, diğer dosyalara bağlantı verir. Git, varsayılan `data/` dizinini yok sayar.

Ofis ve Görevler tablosu günlüğün en yeni 500 satırına kadarını okur. Tamamlanan görevler 90 saniye görünür ve açık görevler iki saat sonra düşer. Son olaylar, gerektiğinde eski satırlara da bakarak lider dışındaki en fazla 12 olayı gösterir.

## Sorun giderme

- Codex hook’ları çalışmıyorsa **Settings > Hooks** veya `/hooks` üzerinden hook’lara yeniden güven verin. Hook kurduktan veya kaldırdıktan sonra Claude Code oturumlarını yeniden başlatın. Repoyu taşıdıysanız kurulum aracını yeni klasörden çalıştırın ve eski hook komutlarını istemci ayarlarından kaldırın.
- Windows’ta Codex hook’ları PowerShell üzerinden çalıştırır. Kurulum aracı, tırnak içine alınmış Python ve betik yollarını çalıştırıp Python’un çıkış kodunu dönmek için UTF-16LE kodlu `-EncodedCommand` kullanır. Önceden iki tırnaklı yolu komut alanına yapıştırarak bir hook ayarladıysanız kurulum aracını yeniden çalıştırın. Claude Code, tırnak içindeki iki yolu düz eğik çizgilerle kullanır.
- Ofis başlamıyorsa hatayı görmek için ön plan komutunu çalıştırın. Portu başka bir işlemin kullanıp kullanmadığına bakın veya farklı bir port belirleyin.

## Testler

Repo kökünde `python -m unittest discover -s tests` komutunu çalıştırın. Python’u o şekilde başlatıyorsanız macOS ve Linux’ta `python3`, Windows’ta `py -3` kullanın. Testler geçici veri ve kullanıcı dizinleri kullanır. Node.js varsa JavaScript sözdizimini de kontrol eder. GitHub Actions yapılandırması macOS, Ubuntu ve Windows’ta Python 3.11 ve 3.12’yi kapsar. macOS henüz fiziksel bir Mac’te elle test edilmedi.
