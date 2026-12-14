"use strict";

const I18n = (() => {
  const messages = {
    language: ["Switch to Turkish", "İngilizceye geç"],
    workspace: ["Agent workspace", "Ajan çalışma alanı"],
    connecting: ["Connecting", "Bağlanıyor"],
    online: ["Live connection", "Canlı bağlantı"],
    offline: ["Disconnected", "Bağlantı yok"],
    mock: ["Sample data", "Örnek veri"],
    officeView: ["Office view", "Ofis görünümü"],
    agentWorking: ["1 agent working", "1 ajan çalışıyor"],
    agentsWorking: ["{count} agents working", "{count} ajan çalışıyor"],
    leadWorking: ["Lead working", "Lider çalışıyor"],
    officeIdle: ["Office on break", "Ofis molada"],
    stage: ["Isometric office floor", "İzometrik ofis katı"],
    floor: ["FLOOR 01", "KAT 01"],
    environment: ["Environment", "Ortam"],
    day: ["Day", "Gündüz"], night: ["Night", "Gece"],
    auto: ["Auto", "Otomatik"], holiday: ["Holidays", "Yılbaşı"],
    weather: ["Weather", "Hava"],
    "weather.acik": ["Clear", "Açık"], "weather.bulutlu": ["Cloudy", "Bulutlu"],
    "weather.yagmur": ["Rainy", "Yağmurlu"], "weather.kar": ["Snowy", "Karlı"],
    "weather.sis": ["Foggy", "Sisli"], "weather.firtina": ["Stormy", "Fırtınalı"],
    "weather.gercek": ["Live weather", "Gerçek hava"],
    city: ["City", "Şehir"], searchCity: ["Search for a city", "Şehir ara"],
    istanbul: ["Istanbul", "İstanbul"],
    weatherLoading: ["loading…", "yükleniyor…"], weatherSample: ["sample", "örnek"],
    weatherOffline: ["offline", "çevrimdışı"], cityMissing: ["city not found", "şehir bulunamadı"],
    ambience: ["Ambient sound", "Ortam sesi"], ambienceOn: ["Sound on", "Ses açık"],
    toggleAmbience: ["Toggle ambient sound", "Ortam seslerini aç veya kapat"],
    ambienceVolume: ["Ambient sound volume", "Ortam sesi seviyesi"],
    showBubbles: ["Show task bubbles", "Görev balonlarını göster"],
    toggleBubbles: ["Show or hide task bubbles", "Görev balonlarını göster veya gizle"],
    fullscreen: ["Full screen", "Tam ekran"], exitFullscreen: ["Exit full screen", "Tam ekrandan çık"],
    officeArt: ["Office with a glass-walled lead room, desks, a library and a coffee corner",
                "Camlı lider odası, çalışma masaları, kütüphane ve kahve köşesi bulunan ofis"],
    legend: ["Status colors", "Durum renkleri"],
    "status.working": ["Working", "Çalışıyor"], "status.done": ["Done", "Bitti"],
    "status.error": ["Error", "Hata"], "status.stopped": ["Stopped", "Durduruldu"],
    stoppedShort: ["Stopped", "Durdu"],
    "event.start": ["started", "başladı"], "event.end": ["finished", "bitirdi"],
    "event.error": ["hit an error", "hata aldı"], "event.stopped": ["stopped", "durduruldu"],
    "role.lead": ["Lead", "Lider"], "role.researcher": ["Researcher", "Araştırmacı"],
    "role.implementer": ["Implementer", "Geliştirici"], "role.reviewer": ["Reviewer", "İnceleyen"],
    "role.tester": ["Tester", "Testçi"],
    planning: ["Planning", "Planlıyor"], subagent: ["Subagent", "Alt ajan"],
    "activity.test": ["Test command", "Test komutu"], "activity.edit": ["File edit", "Dosya değişikliği"],
    "activity.search": ["Web search", "Web araması"], "activity.command": ["Terminal", "Terminal"],
    "activity.tool": ["Tool call", "Araç çağrısı"],
    tasks: ["Tasks", "Görevler"], agentModel: ["Agent / Model", "Ajan / Model"],
    task: ["Task", "Görev"], duration: ["Duration", "Süre"], status: ["Status", "Durum"],
    noTasks: ["No open tasks yet.", "Henüz açık görev yok."],
    recent: ["Recent events", "Son olaylar"], noEvents: ["No events yet.", "Henüz olay yok."],
    overflow: ["Extra workspace", "Ek çalışma alanı"],
    outputLabel: ["{name} output — {task}", "{name} çıktısı — {task}"],
    outputLoading: ["Loading output…", "Çıktı yükleniyor…"],
    outputError: ["Could not load output.", "Çıktı yüklenemedi."],
    outputEmpty: ["This run has no output.", "Bu çalıştırmanın çıktısı boş."],
    outputAnswer: ["=== Answer ===", "=== Cevap ==="], outputFull: ["=== Full output ===", "=== Tam çıktı ==="],
    openImage: ["Open image: {name}", "Görseli aç: {name}"], closeImage: ["Close image", "Görseli kapat"],
    turntable: ["Turntable", "Pikap"], closeTurntable: ["Close turntable", "Pikabı kapat"],
    shuffle: ["Shuffle", "Karıştır"], previousTrack: ["Previous track", "Önceki parça"],
    play: ["Play", "Çal"], pause: ["Pause", "Duraklat"], nextTrack: ["Next track", "Sonraki parça"],
    repeatPlaylist: ["Repeat playlist", "Listeyi tekrarla"], volume: ["Volume", "Ses"],
    trackList: ["Track list", "Parça listesi"], playlist: ["Playlist", "Çalma listesi"],
    allTracks: ["All tracks", "Tüm şarkılar"], classics: ["Classics and Lo-fi", "Klasikler ve Lo-fi"],
    vinyl: ["Vinyl effect", "Plak efekti"], vinylIntensity: ["Vinyl effect intensity", "Plak efekti yoğunluğu"],
    vinylOn: ["Vinyl on", "Plak açık"], vinylOff: ["Vinyl off", "Plak kapalı"],
    audioError: ["Could not start audio", "Ses başlatılamadı"], playing: ["Playing", "Çalıyor"],
    tabHidden: ["Tab hidden", "Sekme gizli"], preparing: ["Getting ready", "Hazırlanıyor"],
    readyResume: ["Ready to resume", "Devam etmeye hazır"], readyPlay: ["Ready to play", "Çalmaya hazır"],
    "track.jingle": ["Jingle Bells", "Çanlar Çalıyor"], "track.silent": ["Silent Night", "Sessiz Gece"],
    "track.deck": ["Deck the Halls", "Salonları Süsleyin"],
    "track.wish": ["We Wish You a Merry Christmas", "Mutlu Noeller Dileriz"],
    "track.tree": ["O Christmas Tree (O Tannenbaum)", "Ey Noel Ağacı (O Tannenbaum)"],
    "track.joy-world": ["Joy to the World", "Dünyaya Neşe"],
    "track.gentlemen": ["God Rest Ye Merry Gentlemen", "Tanrı Size Huzur Versin"],
    "track.ode": ["Ode to Joy · Beethoven", "Neşeye Övgü · Beethoven"],
    "track.elise": ["Für Elise · Beethoven", "Elise İçin · Beethoven"],
    "track.canon": ["Canon in D · Pachelbel", "Re Majör Kanon · Pachelbel"],
    "track.mountain": ["In the Hall of the Mountain King · Grieg", "Dağ Kralının Salonunda · Grieg"],
    "track.entertainer": ["The Entertainer · Joplin", "The Entertainer · Joplin"],
    "track.lofi": ["Office Lo-fi", "Ofis Lo-fi"],
    outfits: ["Holiday outfits", "Yılbaşı kıyafetleri"],
    outfitHelp: ["Drag an outfit onto a character. Drag it back to remove it. Double-click a character to remove all outfits.",
                 "Kıyafeti karaktere sürükle. Çıkarmak için geri sürükle. Hepsini çıkarmak için karaktere çift tıkla."],
    "item.santa-hat": ["Santa hat", "Noel şapkası"], "item.antlers": ["Reindeer antlers", "Geyik boynuzları"],
    "item.sweater": ["Holiday sweater", "Yılbaşı kazağı"], "item.scarf": ["Scarf", "Atkı"],
    sheetTitle: ["Pixel Ofis · Sprite sheet", "Pixel Ofis · Karakter panosu"],
    sheet: ["Sprite sheet", "Karakter panosu"], pixels: ["{size} pixels · 2× scale", "{size} piksel · 2× ölçek"],
    backgrounds: ["light and dark backgrounds", "açık ve koyu zemin"],
    workPoses: ["Working poses", "Çalışma pozları"], walkCoffee: ["Walking and coffee breaks", "Yürüyüş ve kahve molası"],
    walkCoffeePoses: ["Walking and coffee break poses", "Yürüyüş ve kahve molası pozları"],
    cat: ["Cat", "Kedi"], outfitExamples: ["Holiday outfits and examples", "Yılbaşı kıyafetleri ve örnekler"],
    character: ["Character", "Karakter"], claudeLead: ["Claude · Lead", "Claude · Lider"],
    outfit: ["Outfit", "Kıyafet"], catHat: ["Saruman · Hat", "Saruman · Şapka"],
    "pose.idle": ["Standing", "Ayakta"], "pose.typingA": ["Typing · 1", "Yazıyor · 1"],
    "pose.typingB": ["Typing · 2", "Yazıyor · 2"], "pose.reading": ["Reading", "Okuyor"],
    "pose.review": ["Reviewing", "İnceliyor"], "pose.pointing": ["Pointing at the board", "Tahtayı gösteriyor"],
    "pose.thumbs": ["Thumbs up", "Başparmak"], "pose.walkA": ["Step · 1", "Adım · 1"],
    "pose.walkB": ["Step · 2", "Adım · 2"], "pose.walkC": ["Step · 3", "Adım · 3"],
    "pose.mug": ["Holding a mug", "Kupayla"], "pose.sip": ["Sipping", "Yudumluyor"],
    "cat.sleep": ["Sleep", "Uyku"], "cat.sleepB": ["Breathing", "Nefes"],
    "cat.stretch": ["Stretching", "Esneme"], "cat.sit": ["Sitting", "Otur"],
    "cat.groom": ["Grooming", "Temizlik"], "cat.flick": ["Tail flick", "Kuyruk"],
    "cat.circle": ["Turning", "Dönüş"], "cat.curl": ["Curling up", "Kıvrılma"],
    front: ["Front", "Ön"], side: ["Side", "Yan"], back: ["Back", "Arka"],
    right: ["right", "sağ"], left: ["left", "sol"], fourSteps: ["four steps", "dört adım"],
    intern: ["Intern", "Stajyer"], demoPlan: ["Delegate tasks", "Görevleri dağıt"],
    demoBuild: ["Build the interface", "Arayüzü geliştir"], demoTest: ["Run the tests", "Testleri çalıştır"],
    demoSources: ["Scan sources", "Kaynakları tara"], demoReview: ["Review the code", "Kodu gözden geçir"],
    demoNotes: ["Organize the notes", "Notları düzenle"], demoVerify: ["Verify output", "Çıktıyı doğrula"],
    demoImage: ["The visual comparison found a difference.\nThe sprite sheet is below.",
                "Görsel karşılaştırmada bir fark bulundu.\nİncelenen sprite sayfası aşağıda."],
    demoMeeting: ["I organized the meeting notes.\n\n• I grouped the decisions by topic.\n• I moved the open questions to the end.",
                  "Toplantı notlarını düzenledim.\n\n• Kararları konuya göre grupladım.\n• Açık soruları listenin sonuna taşıdım."],
    demoReadme: ["The README has example commands.", "Örnek çalıştırma komutları README.md dosyasında."]
  };
  const storageKey = "pixel-ofis.language";
  const browserLanguage = navigator.language?.toLowerCase().startsWith("tr") ? "tr" : "en";
  const valid = value => value === "en" || value === "tr";
  let choice;
  try { choice = localStorage.getItem(storageKey); } catch { /* Session only. */ }
  let language = valid(choice) ? choice : browserLanguage;
  const listeners = new Set();

  function text(key, values = {}) {
    return Object.hasOwn(messages, key) ? messages[key][language === "tr" ? 1 : 0]
      .replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "") : undefined;
  }

  function apply() {
    document.documentElement.lang = language;
    for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = text(el.dataset.i18n);
    for (const attr of ["title", "aria-label", "placeholder"]) {
      for (const el of document.querySelectorAll(`[data-i18n-${attr}]`)) {
        el.setAttribute(attr, text(el.getAttribute(`data-i18n-${attr}`)));
      }
    }
    const toggle = document.getElementById("language-toggle");
    toggle?.setAttribute("aria-label", text("language"));
    toggle?.setAttribute("title", text("language"));
  }
  function set(languageToUse) {
    if (languageToUse === language) return;
    language = languageToUse;
    apply();
    for (const listener of listeners) listener();
  }
  apply();
  document.getElementById("language-toggle")?.addEventListener("click", () => {
    choice = language === "tr" ? "en" : "tr";
    try { localStorage.setItem(storageKey, choice); } catch { /* Session only. */ }
    set(choice);
  });
  const ready = location.protocol === "file:" ? Promise.resolve({}) : fetch("/api/config", {
    signal: AbortSignal.timeout(1500)
  }).then(response => response.ok ? response.json() : {}).catch(() => ({})).then(config => {
    if (!valid(choice) && valid(config.language)) set(config.language);
    return config;
  });
  return {text, ready, get language() { return language; }, onChange(listener) { listeners.add(listener); }};
})();
