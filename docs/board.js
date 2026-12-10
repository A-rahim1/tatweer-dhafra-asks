const SUPABASE_URL = "https://lstftqihuzwihbxljtbx.supabase.co";
const SUPABASE_KEY = "sb_publishable_R74aRznf_KZTC_x3T6CcRQ_EP4b_U9p";

const FILTERS = [
  { id: "f-place", key: "place" },
  { id: "f-time", key: "time" },
  { id: "f-group", key: "group" },
  { id: "f-price", key: "price_person" },
];
const ORDER = {
  time: ["morning", "afternoon", "evening", "night", "anytime"],
  group: ["Solo", "2", "3 to 5", "6 or more"],
  price_person: ["Free only", "Under AED 50", "AED 50 to 150", "AED 150 to 300",
                 "AED 150 to 400", "AED 300 to 500", "More than AED 500"],
};

const state = {
  data: null,
  kits: null,
  kitLang: "en",
  tags: new Set(),
  filters: { place: "", time: "", group: "", price_person: "" },
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}


const ICONS = {
  place: ["M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z", "M12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"],
  time: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 7.5V12l3 2"],
  group: ["M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M3.5 20c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5",
          "M16 5.5a3 3 0 0 1 0 5.5", "M18.5 14.8c1.6.7 2.5 2.3 2.5 4.2"],
  price: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
          "M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2-.4-2.5-1.2",
          "M12 6.5V8M12 16v1.5"],
};

ICONS.check = ["M5 12.5l4.5 4.5L19 7.5"];

function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "ico");
  svg.setAttribute("aria-hidden", "true");
  ICONS[name].forEach((d) => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  });
  return svg;
}

function fact(name, text, muted) {
  const li = el("li", muted ? "fact muted" : "fact");
  li.append(icon(name), el("span", "", text));
  return li;
}

function evidence(count) {
  if (count >= 10) return "strong";
  if (count >= 3) return "emerging";
  return "early signal";
}

function priceText(w) {
  const parts = [];
  if (w.price_person) parts.push(`${w.price_person} per person`);
  if (w.price_group) parts.push(`${w.price_group} per group`);
    return parts.length ? parts.join(" or ") : "Price not stated";
}

function sortValues(key, values) {
  const order = ORDER[key];
  if (!order) return values.sort();
  return values.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}

function buildTagPicker() {
  const picker = document.getElementById("tag-picker");
  const labels = state.data.tag_labels;
  Object.entries(state.data.by_tag)
    .sort((a, b) => b[1] - a[1])
    .forEach(([key, count]) => {
      const label = el("label", "tag-opt");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = key;
      input.addEventListener("change", () => {
        if (input.checked) state.tags.add(key); else state.tags.delete(key);
        render();
      });
      label.append(input, el("span", "", `${labels[key] || key} (${count})`));
      picker.appendChild(label);
    });
}

function buildFilters() {
  FILTERS.forEach(({ id, key }) => {
    const select = document.getElementById(id);
    const values = sortValues(key, [...new Set(state.data.wishes.map((w) => w[key]).filter(Boolean))]);
    values.forEach((v) => {
      const option = el("option", "", cap(v));
      option.value = v;
      select.appendChild(option);
    });
    select.addEventListener("change", () => {
      state.filters[key] = select.value;
      render();
    });
  });
}

function matches(w) {
  const f = state.filters;
  if (state.tags.size && !w.tags.some((t) => state.tags.has(t))) return false;
  if (f.place && w.place !== f.place) return false;
  if (f.time && w.time !== f.time && w.time !== "anytime") return false;
  if (f.group && w.group !== f.group) return false;
  if (f.price_person && w.price_person !== f.price_person) return false;
  return true;
}

function offeredBefore(ref) {
  try { return (localStorage.getItem("offered") || "").split(",").includes(ref); } catch { return false; }
}
function rememberOffer(ref) {
  try {
    const list = (localStorage.getItem("offered") || "").split(",").filter(Boolean);
    list.push(ref);
    localStorage.setItem("offered", list.join(","));
  } catch { /* ignore */ }
}

function offerStatus(w) {
  const box = el("div", "offer-status");
  const confirmed = w.offers_verified || 0;
  const unconfirmed = w.offers - confirmed;
  const pills = el("span", "os-pills");
  if (confirmed) {
    const p = el("span", "pill confirmed");
    p.append(icon("check"), el("span", "", `${confirmed} confirmed`));
    pills.appendChild(p);
  }
  if (unconfirmed) pills.appendChild(el("span", "pill unconfirmed", `${unconfirmed} unconfirmed`));
  box.append(el("span", "os-num", String(w.offers)),
             el("span", "os-label", w.offers === 1 ? "business could offer this" : "businesses could offer this"),
             pills);
  return box;
}

function offerArea(w, labels) {
  const wrap = el("div", "offer");
  if (w.offers) wrap.appendChild(offerStatus(w));
  if (!w.ref) return wrap;

  const open = el("button", "offer-btn", "I could offer this");
  open.type = "button";
  const form = el("div", "offer-form");
  form.hidden = true;

  const kindLabel = el("label", "", "What does your business do?");
  const kind = document.createElement("select");
  w.tags.forEach((t) => {
    const o = el("option", "", labels[t] || t);
    o.value = t;
    kind.appendChild(o);
  });
  kindLabel.appendChild(kind);

  const contactLabel = el("label", "", "WhatsApp, Instagram or email (optional)");
  const contact = document.createElement("input");
  contact.type = "text";
  contact.maxLength = 120;
  contactLabel.appendChild(contact);

  const consentLabel = el("label", "consent");
  const consent = document.createElement("input");
  consent.type = "checkbox";
  consentLabel.append(consent, el("span", "", "You may contact me once to confirm."));

  const trap = document.createElement("input");
  trap.type = "text";
  trap.className = "hp";
  trap.tabIndex = -1;
  trap.setAttribute("aria-hidden", "true");

  const msg = el("p", "offer-msg");
  msg.hidden = true;
  const send = el("button", "offer-send", "Send");
  send.type = "button";

  form.append(kindLabel, contactLabel,
    el("p", "hint", "Private. Never shown on this site. Used only so the builder can confirm you run this business."),
    consentLabel, trap, msg, send);

  open.addEventListener("click", () => { form.hidden = !form.hidden; });

  send.addEventListener("click", async () => {
    msg.hidden = false;
    if (trap.value) { msg.textContent = "Thank you."; return; }
    if (offeredBefore(w.ref)) { msg.textContent = "You have already sent an offer for this wish."; return; }
    const c = contact.value.trim();
    if (c && !consent.checked) {
      msg.textContent = "Please tick the box if you want to be contacted, or clear the contact field.";
      return;
    }
    send.disabled = true;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/offers`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Prefer: "return=minimal" },
        body: JSON.stringify({ wish_ref: w.ref, tag: kind.value, contact: c || null, contact_consent: Boolean(c) && consent.checked }),
      });
      if (!res.ok) throw new Error(res.status);
      rememberOffer(w.ref);
      msg.textContent = "Thank you. Your interest is recorded and will appear on the board soon.";
      open.hidden = true;
      kindLabel.hidden = contactLabel.hidden = consentLabel.hidden = send.hidden = true;
    } catch (err) {
      console.error(err);
      msg.textContent = "Sorry, that did not send. Please try again.";
      send.disabled = false;
    }
  });

  wrap.append(open, form);
  return wrap;
}

function render() {
  const list = state.data.wishes.filter(matches);
  const labels = state.data.tag_labels;
  const chosen = [...state.tags].map((t) => labels[t] || t);
  renderKits();

  document.getElementById("summary").textContent =
    `${list.length} of ${state.data.total} wishes match` + (chosen.length ? ` for: ${chosen.join(", ")}` : "");
  document.getElementById("note").textContent =
    `${state.data.note} A wish can appear under more than one tag. Wishes marked Anytime match every time of day.`;

  const counts = {};
  list.forEach((w) => { counts[w.theme] = (counts[w.theme] || 0) + 1; });
  const themeBox = document.getElementById("themes");
  themeBox.replaceChildren();
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = ranked.length ? ranked[0][1] : 1;
  ranked.forEach(([theme, count]) => {
    const row = el("div", "theme-row");
    const head = el("div", "theme-head");
    head.append(el("span", "theme-name", theme),
                el("span", "badge", `${count} wish${count === 1 ? "" : "es"} · ${evidence(count)}`));
    const bar = el("div", "bar");
    const fill = el("span", "fill " + evidence(count).replace(" ", "-"));
    fill.style.width = `${Math.max(8, Math.round((count / max) * 100))}%`;
    bar.appendChild(fill);
    row.append(head, bar);
    themeBox.appendChild(row);
  });

  const box = document.getElementById("results");
  box.replaceChildren();
  if (!list.length) {
    box.appendChild(el("p", "hint", "No wishes match these choices yet. Try removing a filter."));
    return;
  }
  list.forEach((w) => {
    const card = el("div", "wish-card t-" + w.time);
    card.appendChild(el("p", "", w.wish));
    const facts = el("ul", "facts");
    const price = priceText(w);
    facts.append(fact("place", w.place), fact("time", cap(w.time)),
                 fact("group", w.group === "Solo" ? "Solo" : `Group of ${w.group}`),
                 fact("price", price, price === "Price not stated"));
    card.appendChild(facts);
    const tagRow = el("div");
    w.tags.forEach((t) => tagRow.appendChild(el("span", "chip", labels[t] || t)));
    card.appendChild(tagRow);
    card.appendChild(offerArea(w, labels));
    box.appendChild(card);
  });
}

const KIT_TEXT = {
  en: { want: "What visitors want", start: "Start small", price: "Price idea",
        when: "Best time and place", watch: "Watch out for",
        count: (n) => `${n} wishes`, ev: { "strong": "strong", "emerging": "emerging", "early signal": "early signal" },
        none: "No launch kits match these tags yet." },
  ar: { want: "ما يريده الزوار", start: "ابدأ بخطوات صغيرة", price: "فكرة للسعر",
        when: "أفضل وقت ومكان", watch: "انتبه لـ",
        count: (n) => `${n} أمنيات`, ev: { "strong": "قوي", "emerging": "ناشئ", "early signal": "إشارة مبكرة" },
        none: "لا توجد أدلة مطابقة لاختياراتك بعد." },
};

function buildKitLang() {
  const box = document.getElementById("kit-lang");
  [["en", "English"], ["ar", "العربية"]].forEach(([code, name]) => {
    const b = el("button", "seg", name);
    b.type = "button";
    b.addEventListener("click", () => { state.kitLang = code; renderKits(); });
    box.appendChild(b);
  });
}

function renderKits() {
  const card = document.getElementById("kits-card");
  if (!state.kits || !state.kits.kits.length) { card.hidden = true; return; }
  card.hidden = false;
  const lang = state.kitLang;
  const t = KIT_TEXT[lang];
  document.querySelectorAll("#kit-lang .seg").forEach((b, i) =>
    b.classList.toggle("on", ["en", "ar"][i] === lang));
  document.getElementById("kits-note").textContent = state.kits["notice_" + lang];
  const list = state.kits.kits.filter((k) => !state.tags.size || k.tags.some((x) => state.tags.has(x)));
  const box = document.getElementById("kits");
  box.replaceChildren();
  if (!list.length) { box.appendChild(el("p", "hint", t.none)); return; }
  list.forEach((k) => {
    const s = k[lang];
    const d = el("details", "kit");
    if (lang === "ar") { d.dir = "rtl"; d.lang = "ar"; }
    const head = el("summary");
    head.append(el("span", "kit-title", s.title || k.title),
                el("span", "badge", `${t.count(k.count)} · ${t.ev[k.evidence] || k.evidence}`));
    d.appendChild(head);
    const add = (label, text) => { if (text) d.append(el("h4", "", label), el("p", "kit-text", text)); };
    add(t.want, s.summary);
    d.appendChild(el("h4", "", t.start));
    const ol = el("ol", "kit-steps");
    s.start_small.forEach((step) => ol.appendChild(el("li", "", step)));
    d.appendChild(ol);
    add(t.price, s.price_idea);
    add(t.when, s.best_time_and_place);
    add(t.watch, s.watch_out);
    box.appendChild(d);
  });
}

async function load() {
  try {
    const res = await fetch("data/board.json?t=" + Date.now());
    if (!res.ok) throw new Error(res.status);
    state.data = await res.json();
  } catch (err) {
    console.error(err);
    document.getElementById("summary").textContent = "The board could not load. Please try again later.";
    return;
  }
  try {
    const kr = await fetch("data/kits.json?t=" + Date.now());
    if (kr.ok) state.kits = await kr.json();
  } catch (err) {
    console.error(err);
  }
  buildTagPicker();
  buildFilters();
  buildKitLang();
  render();
}

load();