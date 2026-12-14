"use strict";

const Environment = (() => {
  const select = document.getElementById("environment");
  const tray = document.getElementById("wardrobe");
  const items = document.getElementById("items");
  const ghost = document.getElementById("drag-item");
  const query = new URLSearchParams(location.search);
  const modeKey = "pixel-ofis.environment", clothesKey = "pixel-ofis.outfits";
  const icons = {
    gunduz:'<circle cx="10" cy="10" r="4"/><path d="M10 1v2m0 14v2M1 10h2m14 0h2M4 4l1 1m10 10 1 1M4 16l1-1M15 5l1-1"/>',
    gece:'<path d="M9 2a8 8 0 1 0 9 10A8 8 0 0 1 9 2Z"/><path d="M15 2v5m-2.5-2.5h5"/>',
    otomatik:'<circle cx="10" cy="10" r="8"/><path d="M10 5v5l3 2"/>',
    yilbasi:'<path stroke="#32745c" fill="#d6ecdf" d="m10 1-5 7h2l-4 7h14l-4-7h2ZM10 15v3"/>'
  };
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Keep working in memory. */ }
  }
  select.value = [query.get("env"), read(modeKey), "otomatik"].find(mode => Object.hasOwn(icons, mode));
  const fakeTime = query.get("clock");
  function checkClock() {
    const hour = /^([01]\d|2[0-3]):[0-5]\d$/.test(fakeTime) ? Number(fakeTime.slice(0,2)) : new Date().getHours();
    const night = select.value === "gece" || (select.value !== "gunduz" && (hour >= 19 || hour < 7));
    document.body.classList.toggle("night", night);
  }
  function scheduleMinute() {
    checkClock();
    setTimeout(scheduleMinute, 60000 - Date.now() % 60000);
  }
  scheduleMinute();
  document.addEventListener("visibilitychange", checkClock);

  const outfits = {};
  const identities = ["lead","codex","antigravity","haiku","sonnet","opus","fable","cat"];
  function accepts(id, item) {
    return identities.includes(id) && Object.hasOwn(Cast.items, item) && (id !== "cat" || item === "santa-hat");
  }
  function equip(id, item) {
    if (!accepts(id, item)) return;
    outfits[id] ??= {};
    outfits[id][Cast.items[item].slot] = item;
  }
  try {
    const saved = JSON.parse(read(clothesKey));
    for (const id of identities) {
      for (const item of Object.values(saved?.[id] || {})) equip(id, item);
    }
  } catch { /* Ignore invalid saved data. */ }
  // A QA preview should not overwrite the user's wardrobe on page load.
  for (const pair of (query.get("wear") || "").split(",")) {
    const [id, item] = pair.split(":");
    equip(id === "gemini" ? "antigravity" : id, item);
  }
  const holiday = () => select.value === "yilbasi";
  const outfit = c => holiday() ? outfits[Cast.identity(c)] : undefined;
  const catHat = () => holiday() && Boolean(outfits.cat?.head);
  let revision = 0;
  let refresh;
  function redraw() {
    revision++;
    refresh();
  }
  function applyMode() {
    document.getElementById("mode-icon").innerHTML = icons[select.value];
    document.body.classList.toggle("holiday", holiday());
    tray.hidden = !holiday();
    checkClock();
  }
  applyMode();
  select.addEventListener("change", () => {
    cancelDrag();
    choose(null);
    save(modeKey, select.value);
    applyMode();
    redraw();
  });

  const buttons = new Map();
  let selected = null, drag = null;
  function choose(item) {
    selected = item;
    for (const [key, button] of buttons) button.setAttribute("aria-pressed", String(key === item));
  }
  for (const id of Object.keys(Cast.items)) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.item = id;
    button.setAttribute("aria-pressed","false");
    const icon = new Image();
    icon.src = Cast.itemIcon(id);
    button.append(icon);
    buttons.set(id, button);
    items.append(button);
    button.addEventListener("click", e => {
      if (e.detail === 0) choose(selected === id ? null : id);
    });
  }
  function nameItems() {
    for (const [id, button] of buttons) {
      button.title = button.firstChild.alt = I18n.text("item."+id);
    }
  }
  nameItems();
  I18n.onChange(nameItems);

  // Look through labels and furniture to find the frontmost sprite under the pointer.
  function wearerAt(e) {
    for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
      const sprite = el.closest("[data-wearer]");
      if (sprite) return sprite;
    }
  }
  function wornItem(sprite, e) {
    const id = sprite.dataset.wearer, worn = outfits[id];
    if (!worn) return;
    // Convert to the sprite's own pixel grid, even in full screen.
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(sprite.getScreenCTM().inverse());
    const collar = Cast.people[id]?.intern || id === "fable" ? -12 : -15;
    if (point.y < collar - 2 && worn.head) return worn.head;
    if (point.y > collar + 2 && worn.body) return worn.body;
    return worn.neck || worn.body || worn.head;
  }
  function cancelDrag() {
    drag?.target?.classList.remove("drop-target");
    tray.classList.remove("returning");
    ghost.hidden = true;
    drag = null;
  }
  function commit() {
    save(clothesKey, JSON.stringify(outfits));
    choose(null);
    redraw();
  }
  document.addEventListener("pointerdown", e => {
    if (!holiday() || e.button !== 0 || !e.isPrimary || drag) return;
    const button = e.target.closest("#items button");
    const sprite = e.target.closest("#office, #extra-seats svg") ? wearerAt(e) : null;
    if (!button && !sprite) return;
    const item = button ? button.dataset.item : wornItem(sprite, e);
    drag = {pointer:e.pointerId, x:e.clientX, y:e.clientY, item, from:sprite?.dataset.wearer};
    // The outer SVG stays mounted as a walking character changes frames.
    (button || sprite.ownerSVGElement).setPointerCapture(e.pointerId);
  });
  document.addEventListener("pointermove", e => {
    if (!drag || drag.pointer !== e.pointerId || !drag.item) return;
    if (!drag.moved && Math.hypot(e.clientX-drag.x, e.clientY-drag.y) < 4) return;
    if (!drag.moved) {
      drag.moved = true;
      ghost.src = buttons.get(drag.item).firstChild.src;
      ghost.hidden = false;
    }
    ghost.style.left = e.clientX + "px";
    ghost.style.top = e.clientY + "px";
    drag.target?.classList.remove("drop-target");
    if (drag.from) {
      tray.classList.toggle("returning", tray.contains(document.elementFromPoint(e.clientX,e.clientY)));
    } else {
      drag.target = wearerAt(e);
      if (accepts(drag.target?.dataset.wearer, drag.item)) drag.target.classList.add("drop-target");
    }
  });
  document.addEventListener("pointerup", e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const {from, item, moved} = drag;
    cancelDrag();
    if (!moved && !from) return choose(selected === item ? null : item);
    if (moved && from) {
      if (!tray.contains(document.elementFromPoint(e.clientX,e.clientY))) return;
      delete outfits[from][Cast.items[item].slot];
    } else {
      const id = from || wearerAt(e)?.dataset.wearer;
      const choice = moved ? item : selected;
      if (!accepts(id, choice)) return;
      equip(id, choice);
    }
    commit();
  });
  document.addEventListener("dblclick", e => {
    if (!holiday() || !e.target.closest("#office, #extra-seats svg")) return;
    const id = wearerAt(e)?.dataset.wearer;
    if (outfits[id]) {
      delete outfits[id];
      commit();
    }
  });
  document.addEventListener("pointercancel", cancelDrag);
  window.addEventListener("blur", cancelDrag);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { cancelDrag(); choose(null); }
  });
  return {outfit, catHat, get revision() { return revision; }, onChange(fn) { refresh = fn; }};
})();
