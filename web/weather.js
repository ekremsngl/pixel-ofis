"use strict";

(() => {
  const select = document.getElementById("weather");
  const form = document.getElementById("city-search");
  const input = document.getElementById("weather-city");
  const cities = document.getElementById("cities");
  const caption = document.getElementById("weather-status");
  const query = new URLSearchParams(location.search);
  const cloud = '<path d="M5 12a3.5 3.5 0 0 1-.3-7 5.5 5.5 0 0 1 10.5 1A3 3 0 1 1 15 12Z"/>';
  const icons = {
    bulutlu:cloud,
    acik:'<path d="M6 10a4 4 0 1 1 7-3M8 1v1M2 7H1m2-5 1 1m10-1-1 1"/><path d="M6 17a3 3 0 0 1 0-6 4.5 4.5 0 0 1 8.6 0A3 3 0 1 1 15 17Z" fill="#e3f2f3"/>',
    yagmur:cloud+'<path stroke="#437ca0" d="m6 15-1 2m6-2-2 4m7-4-1 2"/>',
    kar:'<path stroke="#407999" d="M10 1v18M2 6l16 8M2 14l16-8M7 3l3 2 3-2M7 17l3-2 3 2M3 3l1 4-3 1m18 4-3 1 1 4M1 12l3 1-1 4M17 3l-1 4 3 1"/>',
    sis:'<path d="M4 4h11M1 8h9m3 0h5M3 12h4m3 0h9M5 16h10"/>',
    firtina:cloud+'<path d="m10 9-3 5h3l-1 5 6-7h-4l2-3Z" fill="#ffd377" stroke-width="1.2"/>'
  };
  const kinds = new Set([...select.options].map(option => option.value));
  // Mock and QA runs never send city searches or overwrite the live preferences.
  const preview = query.get("mock") === "1" || query.has("weathercode") || kinds.has(query.get("weather"));
  const prefix = preview ? "pixel-ofis.mock." : "pixel-ofis.";
  const interval = 30 * 60 * 1000;
  const live = () => select.value === "gercek";

  function read(key) {
    try { return JSON.parse(localStorage.getItem(prefix+key)); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(prefix+key, JSON.stringify(value)); } catch { /* Session only. */ }
  }
  const validCity = place => typeof place?.name === "string" && place.name.trim() &&
    (preview || (Number.isFinite(place.latitude) && Number.isFinite(place.longitude)));
  const savedCity = read("city");
  let city = validCity(savedCity) ? savedCity : null;
  let defaultCity, captionNote;
  const cityName = () => city?.name || defaultCity || I18n.text("istanbul");
  let report = read("weather-report");
  if (preview || !city || !kinds.has(report?.kind) || report.kind === "gercek") report = null;

  function condition(code) {
    if (code === 2 || code === 3) return "bulutlu";
    if (code === 45 || code === 48) return "sis";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "yagmur";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "kar";
    if (code >= 95 && code <= 99) return "firtina";
    return "acik"; // 0–3 or unknown
  }

  let flashTimer;
  function lightning() {
    clearTimeout(flashTimer);
    document.body.classList.remove("lightning");
    if (document.body.dataset.weather !== "firtina" || Ambient.motion.matches || document.hidden) return;
    flashTimer = setTimeout(() => {
      document.body.classList.add("lightning");
      flashTimer = setTimeout(lightning, 280);
    }, 6000 + Math.random()*8700);
  }
  Ambient.motion.addEventListener("change", lightning);

  function captionLabel() {
    const kind = document.body.dataset.weather;
    const name = report?.name || cityName();
    const displayName = ["Istanbul", "İstanbul"].includes(name) ? I18n.text("istanbul") : name;
    const parts = [displayName, I18n.text("weather."+kind), report?.time, I18n.text(captionNote)];
    caption.textContent = parts.filter(Boolean).join(" · ");
  }

  function show(note = "") {
    const kind = live() ? report?.kind || "acik" : select.value;
    const body = document.body;
    body.dataset.weather = kind;
    body.classList.toggle("holiday-snow", select.value === "acik");
    captionNote = note;
    captionLabel();
    document.getElementById("weather-icon").innerHTML = icons[kind];
    lightning();
  }

  async function request(url, signal) {
    const response = await fetch(url, {
      credentials:"omit", referrerPolicy:"no-referrer", redirect:"error",
      signal:AbortSignal.any([signal, AbortSignal.timeout(10000)])
    });
    if (!response.ok) throw new Error("Weather unavailable");
    return response.json();
  }

  async function lookup(name, signal) {
    if (preview) return [{name, label:name}];
    const data = await request("https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(name) + "&count=5&language=" + I18n.language + "&format=json", signal);
    return (data.results || []).filter(validCity).map(({name,latitude,longitude,admin1,country}) => ({
      name, latitude, longitude, label:[...new Set([name,admin1,country].filter(Boolean))].join(", ")
    }));
  }

  // Keep the same deadline across tab switches, skipping missed intervals.
  let forecast, refreshTimer, due;
  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    if (document.hidden || !live()) return;
    if (Date.now() >= due) refresh();
    else refreshTimer = setTimeout(refresh, due-Date.now());
  }
  async function refresh() {
    forecast?.abort();
    forecast = new AbortController();
    const {signal} = forecast;
    due = Date.now() + interval;
    scheduleRefresh();
    show("weatherLoading");
    try {
      await I18n.ready;
      if (signal.aborted) return;
      if (!preview && !validCity(city)) {
        const [resolved] = await lookup(cityName(), signal);
        if (signal.aborted) return;
        if (!resolved) throw new Error("City unavailable");
        city = resolved;
        save("city", city);
        if (document.activeElement !== input) input.value = city.name;
      }
      const {latitude, longitude} = city || {};
      const {current} = preview
        ? {current:{weather_code:Number(query.get("weathercode")), time:"2026-12-12T20:15"}}
        : await request("https://api.open-meteo.com/v1/forecast?latitude="+latitude+
          "&longitude="+longitude+"&current=weather_code,is_day&timezone=auto", signal);
      if (signal.aborted) return;
      if (!Number.isInteger(current.weather_code)) throw new Error("Missing weather code");
      // Open-Meteo already returns the observation in the city's local time.
      report = {name:cityName(), kind:condition(current.weather_code), time:current.time?.slice(11,16)};
      if (!preview) save("weather-report", report);
      show(preview && !query.has("weathercode") ? "weatherSample" : "");
    } catch {
      if (!signal.aborted) show("weatherOffline");
    }
  }

  // An unfinished search should not interrupt refreshes for the selected city.
  let search, debounce, suggestions = [];
  function cancelSearch() {
    clearTimeout(debounce);
    search?.abort();
    suggestions = [];
    cities.replaceChildren();
  }
  function choose(place) {
    cancelSearch();
    city = place;
    input.value = city.name;
    save("city", city);
    refresh();
  }
  async function find(name, submit) {
    search = new AbortController();
    const {signal} = search;
    try {
      const matches = await lookup(name, signal);
      if (signal.aborted) return;
      if (submit) {
        if (matches.length) choose(matches[0]);
        else show("cityMissing");
        return;
      }
      suggestions = matches;
      cities.replaceChildren(...matches.map(place => new Option(place.label, place.label)));
    } catch {
      if (!signal.aborted) show("weatherOffline");
    }
  }
  input.addEventListener("focus", () => input.select());
  input.addEventListener("input", () => {
    const name = input.value.trim();
    const selected = suggestions.find(place => place.label === name);
    if (selected) return choose(selected);
    cancelSearch();
    if (name.length >= 2) debounce = setTimeout(() => find(name, false), 350);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = input.value.trim();
    if (!name) return;
    const selected = suggestions.find(place => place.label === name || place.name === name);
    if (selected) return choose(selected);
    cancelSearch();
    if (name === cityName()) refresh();
    else find(name, true);
  });
  document.addEventListener("visibilitychange", () => {
    lightning();
    scheduleRefresh();
  });

  function apply() {
    clearTimeout(refreshTimer);
    forecast?.abort();
    cancelSearch();
    form.hidden = !live();
    input.value = cityName();
    if (live()) refresh();
    else show();
  }
  select.value = [query.get("weather"), query.has("weathercode") && "gercek", read("weather"), "acik"]
    .find(value => kinds.has(value));
  select.addEventListener("change", () => {
    save("weather", select.value);
    apply();
  });
  function showDefaultCity() {
    if (!city && document.activeElement !== input) input.value = cityName();
    captionLabel();
  }
  I18n.onChange(showDefaultCity);
  I18n.ready.then(config => {
    defaultCity = preview ? undefined : config.weather_city;
    showDefaultCity();
  });
  apply();
})();
