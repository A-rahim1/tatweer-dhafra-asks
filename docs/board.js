const SUPABASE_URL = "https://lstftqihuzwihbxljtbx.supabase.co";
const SUPABASE_KEY = "sb_publishable_R74aRznf_KZTC_x3T6CcRQ_EP4b_U9p";

const DEMO = new URLSearchParams(location.search).get("demo") === "1";
if (DEMO) document.title = "SAMPLE | " + document.title;

const SLOTS = ["morning", "afternoon", "evening", "night", "anytime"];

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
                 "AED 150 to 400", "AED 300 to 500", "More than AED 500", "Not sure"],
};

const WHY = { not_available: "Nothing available", did_not_know_where: "Hard to find",
              too_expensive: "Too expensive", too_far: "Too far away", fully_booked: "Fully booked or closed" };
const TRIP = { day_trip: "Day trip", overnight: "Overnight stay", resident: "Local resident" };
const GAP_HINT = {
  not_available: "Visitors found nothing on offer. A new service could fill this gap.",
  did_not_know_where: "Something may already exist but is hard to find. Better visibility could help.",
  too_expensive: "Price was the barrier. A cheaper option or a bundle could help.",
  too_far: "Distance was the barrier. A closer or mobile option could help.",
  fully_booked: "Demand was higher than capacity. More capacity could help.",
};

const state = {
  data: null,
  kits: null,
  opps: null,
  kitLang: "en",
  view: "detailed",
  pageSize: 10,
  page: 0,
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
ICONS.tag = ["M3.5 12.5V4.5h8l9 9-8 8-9-9z", "M7.5 8.5h.01"];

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

function priceText(w) {
  const parts = [];
  if (w.price_person && w.price_person !== "Not sure") parts.push(`${w.price_person} per person`);
  if (w.price_group && w.price_group !== "Not sure") parts.push(`${w.price_group} per group`);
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

const TAG_ICON = {
  farm_visits: "🌴", home_food_and_bnb: "🍲", cultural_food: "🍽️", cafe_and_coffee: "☕",
  restaurant_and_catering: "🍴", local_products: "🍯", tour_guide: "🧭", desert_activities: "🏜️",
  camping_and_camps: "⛺", accommodation: "🛏️", equipment_rental: "🧰", transport_and_driver: "🚙",
  photography_and_media: "📷", crafts_and_souvenirs: "🧺", heritage_and_storytelling: "📜",
  events_and_entertainment: "🎪", kids_and_family: "👨‍👩‍👧", wellness_and_quiet: "🌙",
  visitor_information: "🗺️", public_service: "🏛️", other: "✨",
};

function tagIcon(key) {
  const i = el("span", "tag-ico", TAG_ICON[key] || TAG_ICON.other);
  i.setAttribute("aria-hidden", "true");
  return i;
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
        state.page = 0;
        render();
      });
      label.append(input, tagIcon(key), el("span", "", `${labels[key] || key} (${count})`));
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
      state.page = 0;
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
  if (w.offers_existing) pills.appendChild(el("span", "pill kind", `${w.offers_existing} already offer${w.offers_existing === 1 ? "s" : ""} it`));
  if (w.offers_could_start) pills.appendChild(el("span", "pill kind", `${w.offers_could_start} could start`));
  box.append(el("span", "os-num", String(w.offers)),
             el("span", "os-label", w.offers === 1 ? "business could offer this" : "businesses could offer this"),
             pills);
  return box;
}

function offerArea(w, labels) {
  const wrap = el("div", "offer");
  if (w.offers) wrap.appendChild(offerStatus(w));
  if (w.offers_existing) wrap.appendChild(el("p", "hint",
    "Someone already offers this, so part of the gap may be that visitors cannot find it."));
  else if (w.offers_could_start) wrap.appendChild(el("p", "hint",
    "No one is reported to offer this yet. A business says it could start."));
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

  const stateLabel = el("label", "", "Which is true for you?");
  const statusSel = document.createElement("select");
  [["", "Choose one"], ["existing", "I already offer this"], ["could_start", "I could start offering this"]].forEach(([v, t]) => {
    const o = el("option", "", t);
    o.value = v;
    statusSel.appendChild(o);
  });
  stateLabel.appendChild(statusSel);

  const contactLabel = el("label", "", "WhatsApp, Instagram or email (optional)");
  const contact = document.createElement("input");
  contact.type = "text";
  contact.maxLength = 120;
  contactLabel.appendChild(contact);

  const consentLabel = el("label", "consent");
  const consent = document.createElement("input");
  consent.type = "checkbox";
  consentLabel.append(consent, el("span", "", "You may contact me to confirm, and to tell me when visitors are waiting."));

  const trap = document.createElement("input");
  trap.type = "text";
  trap.className = "hp";
  trap.tabIndex = -1;
  trap.setAttribute("aria-hidden", "true");

  const msg = el("p", "offer-msg");
  msg.hidden = true;
  const send = el("button", "offer-send", "Send");
  send.type = "button";

  form.append(kindLabel, stateLabel, contactLabel,
    el("p", "hint", "Private. Never shown on this site. Used only to confirm your business and to tell you when visitors are waiting. Your contact is never given to visitors without your permission."),
    consentLabel, trap, msg, send);

  open.addEventListener("click", () => { form.hidden = !form.hidden; });

  send.addEventListener("click", async () => {
    msg.hidden = false;
    if (trap.value) { msg.textContent = "Thank you."; return; }
    if (offeredBefore(w.ref)) { msg.textContent = "You have already sent an offer for this wish."; return; }
    if (!statusSel.value) { msg.textContent = "Please say whether you already offer this or could start offering it."; return; }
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
        body: JSON.stringify({ wish_ref: w.ref, tag: kind.value, offer_kind: statusSel.value, contact: c || null, contact_consent: Boolean(c) && consent.checked }),
      });
      if (!res.ok) throw new Error(res.status);
      rememberOffer(w.ref);
      msg.textContent = "Thank you. Your interest is recorded and will appear on the board soon.";
      open.hidden = true;
      kindLabel.hidden = stateLabel.hidden = contactLabel.hidden = consentLabel.hidden = send.hidden = true;
    } catch (err) {
      console.error(err);
      msg.textContent = "Sorry, that did not send. Please try again.";
      send.disabled = false;
    }
  });

  wrap.append(open, form);
  return wrap;
}

function topOf(items, pick) {
  const counts = {};
  items.forEach((w) => { const v = pick(w); if (v) counts[v] = (counts[v] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || null;
}

function tile(label, value, sub) {
  const t = el("div", "tile");
  t.append(el("div", "tile-k", label), el("div", "tile-v", value), el("div", "tile-s", sub));
  return t;
}

function renderInsights(list) {
  const box = document.getElementById("insights");
  box.replaceChildren();
  if (!list.length) { box.appendChild(el("p", "hint", "No wishes match these choices yet.")); return; }

  const time = topOf(list, (w) => w.time);
  const place = topOf(list, (w) => w.place);
  const price = topOf(list, (w) => (w.price_person === "Not sure" ? null : w.price_person));
  const known = list.filter((w) => w.vh);
  const visitors = new Set(known.map((w) => w.vh)).size;
  const tiles = el("div", "tiles");
  tiles.append(
    tile("Wishes", String(list.length), "matching your choices"),
    tile("Peak time", time ? cap(time[0]) : "None", time ? `${time[1]} of ${list.length} wishes` : ""),
    tile("Main place", place ? place[0] : "None", place ? `${place[1]} of ${list.length} wishes` : ""),
    tile("Common price", price ? price[0] : "Not stated", price ? `per person, ${price[1]} wishes` : ""),
    tile("Visitors counted", String(visitors),
         known.length ? `${known.length} of ${list.length} wishes carry a visitor number` : "older wishes have no visitor number"),
    tile("Waiting", String(list.filter((w) => w.notify).length), "asked to be told if offered"),
  );
  box.appendChild(tiles);

  const gap = {};
  list.forEach((w) => { if (w.why) gap[w.why] = (gap[w.why] || 0) + 1; });
  const gapRows = Object.entries(gap).sort((a, b) => b[1] - a[1]);
  const answered = gapRows.reduce((sum, [, n]) => sum + n, 0);
  const block = el("div", "ins-block");
  block.appendChild(el("h3", "", "What kind of gap is it?"));
  if (!answered) {
    block.appendChild(el("p", "hint",
      "Not enough answers yet. Visitors can optionally say why they could not find something, which shows whether a service is missing, hard to find, too expensive, too far or full."));
  } else {
    gapRows.forEach(([k, n]) => {
      const row = el("div", "ins-row");
      const bar = el("div", "bar");
      const fill = el("span", "fill");
      fill.style.width = `${Math.round((n / answered) * 100)}%`;
      bar.appendChild(fill);
      row.append(el("span", "", WHY[k] || k), bar, el("span", "ins-n", String(n)));
      block.appendChild(row);
    });
    block.appendChild(el("p", "hint", `${answered} of ${list.length} wishes answered this optional question (added 12 Dec).`));
    block.appendChild(el("p", "suggest",
      GAP_HINT[gapRows[0][0]] + (answered < 5 ? " Based on very few answers so far." : "")));
  }
  box.appendChild(block);

  const trips = {};
  list.forEach((w) => { if (w.trip) trips[w.trip] = (trips[w.trip] || 0) + 1; });
  const tripRows = Object.entries(trips).sort((a, b) => b[1] - a[1]);
  if (tripRows.length) {
    const mix = el("div", "ins-block");
    mix.appendChild(el("h3", "", "Who is asking"));
    const chips = el("div", "mix");
    tripRows.forEach(([k, n]) => chips.appendChild(el("span", "chip", `${TRIP[k] || k}: ${n}`)));
    mix.appendChild(chips);
    if (trips.resident) {
      mix.appendChild(el("p", "hint", "Wishes from local residents may point to demand outside festival visits."));
    }
    box.appendChild(mix);
  }
}

function selectCell(place, slot) {
  state.filters.place = place;
  state.filters.time = slot;
  document.getElementById("f-place").value = place;
  document.getElementById("f-time").value = slot;
  state.page = 0;
  render();
  document.getElementById("wishes-top").scrollIntoView({ behavior: "smooth", block: "start" });
}

function clearCell() {
  state.filters.place = "";
  state.filters.time = "";
  document.getElementById("f-place").value = "";
  document.getElementById("f-time").value = "";
  state.page = 0;
  render();
}

function renderHeat() {
  const box = document.getElementById("heat");
  box.replaceChildren();
  const f = state.filters;
  const list = state.data.wishes.filter((w) =>
    (!state.tags.size || w.tags.some((t) => state.tags.has(t))) &&
    (!f.group || w.group === f.group) &&
    (!f.price_person || w.price_person === f.price_person));
  if (!list.length) { box.appendChild(el("p", "hint", "No wishes match these choices yet.")); return; }

  const grid = {};
  const slotTotals = {};
  list.forEach((w) => {
    const row = grid[w.place] || (grid[w.place] = { total: 0 });
    row[w.time] = (row[w.time] || 0) + 1;
    row.total += 1;
    slotTotals[w.time] = (slotTotals[w.time] || 0) + 1;
  });
  const places = Object.keys(grid).sort((a, b) => grid[b].total - grid[a].total);
  let max = 1;
  places.forEach((p) => SLOTS.forEach((s) => { max = Math.max(max, grid[p][s] || 0); }));

  const table = el("table", "heat");
  table.appendChild(el("caption", "sr", "Wishes by place and time of day"));
  const thead = el("thead");
  const hr = el("tr");
  hr.appendChild(el("th", "", "Place"));
  SLOTS.forEach((s) => hr.appendChild(el("th", "", cap(s))));
  hr.appendChild(el("th", "", "All"));
  thead.appendChild(hr);
  table.appendChild(thead);

  const body = el("tbody");
  places.forEach((p) => {
    const tr = el("tr");
    const th = el("th", "rowh", p);
    th.scope = "row";
    tr.appendChild(th);
    SLOTS.forEach((s) => {
      const n = grid[p][s] || 0;
      const td = el("td");
      const cls = "cell" + (n ? "" : " zero") + (n / max > 0.55 ? " hi" : "") +
                  (f.place === p && f.time === s ? " sel" : "");
      const b = el("button", cls, n ? String(n) : "–");
      b.type = "button";
      b.style.setProperty("--i", n ? Math.max(0.15, n / max).toFixed(2) : "0");
      if (!n) {
        b.disabled = true;
      } else {
        b.setAttribute("aria-label", `${p}, ${s}: ${n} wish${n === 1 ? "" : "es"}`);
        b.addEventListener("click", () => selectCell(p, s));
      }
      td.appendChild(b);
      tr.appendChild(td);
    });
    tr.appendChild(el("td", "tot", String(grid[p].total)));
    body.appendChild(tr);
  });
  table.appendChild(body);

  const tfoot = el("tfoot");
  const fr = el("tr");
  fr.appendChild(el("th", "rowh", "All places"));
  SLOTS.forEach((s) => fr.appendChild(el("td", "tot", String(slotTotals[s] || 0))));
  fr.appendChild(el("td", "tot", String(list.length)));
  tfoot.appendChild(fr);
  table.appendChild(tfoot);

  const wrap = el("div", "heat-wrap");
  wrap.appendChild(table);
  box.appendChild(wrap);

  const timed = SLOTS.filter((s) => s !== "anytime").sort((a, b) => (slotTotals[b] || 0) - (slotTotals[a] || 0));
  const topSlot = timed[0];
  let msg = `${cap(places[0])} has the most wishes (${grid[places[0]].total} of ${list.length} in this view)`;
  if (slotTotals[topSlot]) msg += `, and ${topSlot} is the most requested time (${slotTotals[topSlot]}).`; else msg += ".";
  if (list.length < 10) msg += " Very few wishes in this view, so read this as a hint only.";
  box.appendChild(el("p", "heat-note", msg));

  const tools = el("div", "heat-tools");
  tools.appendChild(el("span", "hint", "Wishes marked Anytime are included when you pick a time."));
  if (f.place || f.time) {
    const clear = el("button", "seg", "Clear place and time");
    clear.type = "button";
    clear.addEventListener("click", clearCell);
    tools.appendChild(clear);
  }
  box.appendChild(tools);
}

function buildControls() {
  const box = document.getElementById("controls");
  const seg = el("div", "kit-lang");
  [["detailed", "Details"], ["compact", "One line each"]].forEach(([code, name]) => {
    const b = el("button", "seg", name);
    b.type = "button";
    b.dataset.view = code;
    b.addEventListener("click", () => { state.view = code; render(); });
    seg.appendChild(b);
  });
  const sizeLabel = el("label", "size-label", "Per page");
  const select = el("select", "size-select");
  [["10", "10"], ["15", "15"], ["25", "25"], ["50", "50"], ["0", "All"]].forEach(([v, name]) => {
    const o = el("option", "", name);
    o.value = v;
    select.appendChild(o);
  });
  select.value = String(state.pageSize);
  select.addEventListener("change", () => { state.pageSize = Number(select.value); state.page = 0; render(); });
  sizeLabel.appendChild(select);
  const showing = el("span", "showing");
  showing.id = "showing";
  box.append(seg, sizeLabel, showing);
}

function render() {
  const list = state.data.wishes.filter(matches);
  const labels = state.data.tag_labels;
  const chosen = [...state.tags].map((t) => labels[t] || t);
  renderKits();
  document.querySelectorAll("#controls .seg").forEach((b) => b.classList.toggle("on", b.dataset.view === state.view));

  document.getElementById("summary").textContent =
    `${list.length} of ${state.data.total} wishes match` + (chosen.length ? ` for: ${chosen.join(", ")}` : "");
  document.getElementById("note").textContent =
    `${state.data.note} A wish can appear under more than one tag. Wishes marked Anytime match every time of day.`;

  const counts = {};
  list.forEach((w) => { counts[w.theme] = (counts[w.theme] || 0) + 1; });
  const themeBox = document.getElementById("themes");
  themeBox.replaceChildren();
  const meta = Object.fromEntries(state.data.themes.map((t) => [t.title, t]));
  const ranked = Object.entries(counts).sort(([a, ca], [b, cb]) => {
    const ma = meta[a] || {}, mb = meta[b] || {};
    return ((mb.met || 0) - (ma.met || 0)) || ((mb.visitors || 0) - (ma.visitors || 0)) || (cb - ca);
  });
  const max = ranked.reduce((m, [, c]) => Math.max(m, c), 1);
  const visibleThemes = state.showAllThemes ? ranked : ranked.slice(0, 5);
  visibleThemes.forEach(([theme, count]) => {
    const m = meta[theme] || {};
    const tier = m.evidence || "early signal";
    const row = el("div", "theme-row");
    const head = el("div", "theme-head");
    head.append(el("span", "theme-name", theme),
                el("span", "badge", `${m.met || 0} of 5 checks · ${tier} · ${count} wish${count === 1 ? "" : "es"} in view`));
    const bar = el("div", "bar");
    const fill = el("span", "fill " + tier.replace(" ", "-"));
    fill.style.width = `${Math.max(8, Math.round(((m.met || 0) / 5) * 100))}%`;
    bar.appendChild(fill);
    row.append(head, bar);
    if (m.checks) {
      const ul = el("ul", "criteria");
      const item = (ok, text) => {
        const li = el("li", ok ? "ok" : "");
        if (ok) li.appendChild(icon("check")); else li.appendChild(el("span", "dash", "–"));
        li.appendChild(el("span", "", text));
        ul.appendChild(li);
      };
      const star = m.wishes_with_visitor < m.count ? "*" : "";
      item(m.checks.volume, `${m.count} wishes (needs 5)`);
      item(m.checks.visitors, `${m.visitors} different visitors${star} (needs 3)`);
      item(m.checks.days, `seen on ${m.days} day${m.days === 1 ? "" : "s"} (needs 2)`);
      item(m.checks.price, `${m.priced} of ${m.count} would pay (needs half)`);
      const kinds = [m.offers_existing ? `${m.offers_existing} already offer it` : "", m.offers_could_start ? `${m.offers_could_start} could start` : ""].filter(Boolean).join(", ");
      item(m.checks.offers, `${m.offers} business${m.offers === 1 ? "" : "es"} interested (needs 1)` + (kinds ? `: ${kinds}` : ""));
      row.appendChild(ul);
    }
    if (m.waiting) row.appendChild(el("p", "waiting",
      `${m.waiting} visitor${m.waiting === 1 ? "" : "s"} asked to be told when this is offered (not used in the rank)`));
    themeBox.appendChild(row);
  });
  if (ranked.length > 5) {
    const more = el("button", "seg more", state.showAllThemes ? "Show fewer themes" : `Show all ${ranked.length} themes`);
    more.type = "button";
    more.addEventListener("click", () => { state.showAllThemes = !state.showAllThemes; render(); });
    themeBox.appendChild(more);
  }
  if (ranked.length) themeBox.appendChild(el("p", "foot",
    "The bar shows checks met out of 5, not the number of wishes. Rank and evidence use every wish in a theme, not only those in view. * Earlier wishes have no visitor number, so they are not counted as separate visitors."));

  renderInsights(list);
  renderHeat();

  const box = document.getElementById("results");
  const pager = document.getElementById("pager");
  const showing = document.getElementById("showing");
  box.replaceChildren();
  pager.replaceChildren();
  if (!list.length) {
    showing.textContent = "";
    box.appendChild(el("p", "hint", "No wishes match these choices yet. Try removing a filter."));
    return;
  }

  const size = state.pageSize === 0 ? list.length : state.pageSize;
  const pages = Math.max(1, Math.ceil(list.length / size));
  if (state.page >= pages) state.page = pages - 1;
  const start = state.page * size;
  const shown = list.slice(start, start + size);
  showing.textContent = `Showing ${start + 1} to ${start + shown.length} of ${list.length}`;

  shown.forEach((w) => {
    const card = el("details", "wish-card t-" + w.time);
    card.open = state.view === "detailed";
    const line = el("summary", "wish-line");
    line.append(el("span", "wish-text", w.wish), el("span", "wish-mini", `${w.place} · ${cap(w.time)}`));
    card.appendChild(line);
    const facts = el("ul", "facts");
    const price = priceText(w);
    facts.append(fact("place", w.place), fact("time", cap(w.time)),
                 fact("group", w.group === "Solo" ? "Solo" : `Group of ${w.group}`),
                 fact("price", price, price === "Price not stated"));
    card.appendChild(facts);
    if (w.why || w.trip || w.notify) {
      const kv = el("div", "kvs");
      const add = (k, v) => {
        const item = el("span", "kv " + k.toLowerCase());
        item.append(el("b", "", k), el("span", "", v));
        kv.appendChild(item);
      };
      if (w.why) add("Gap", WHY[w.why] || w.why);
      if (w.trip) add("Visit", TRIP[w.trip] || w.trip);
      if (w.notify) add("Alert", "Wants to be told if offered");
      card.appendChild(kv);
    }
    const tagRow = el("div", "tagrow");
    w.tags.forEach((t) => {
      const chip = el("span", "chip tag");
      chip.append(tagIcon(t), el("span", "", labels[t] || t));
      tagRow.appendChild(chip);
    });
    card.appendChild(tagRow);
    card.appendChild(offerArea(w, labels));
    box.appendChild(card);
  });

  if (pages > 1) {
    const go = (delta) => {
      state.page += delta;
      render();
      document.getElementById("wishes-top").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const prev = el("button", "seg", "Previous");
    prev.type = "button";
    prev.disabled = state.page === 0;
    prev.addEventListener("click", () => go(-1));
    const next = el("button", "seg", "Next");
    next.type = "button";
    next.disabled = state.page === pages - 1;
    next.addEventListener("click", () => go(1));
    pager.append(prev, el("span", "pager-info", `Page ${state.page + 1} of ${pages}`), next);
  }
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

// Licensing and funding steps are written and sourced by hand, never by the AI
function addRoutes(box, kit, lang) {
  const data = state.routes;
  if (!data) return;
  const rows = data.routes.filter((r) => !r.tags.length || r.tags.some((t) => kit.tags.includes(t)));
  const list = el("ul", "kit-steps");
  rows.forEach((r) => {
    const li = el("li", "", r[lang] + " ");
    const a = el("a", "", r.source);
    a.href = r.url;
    a.target = "_blank";
    a.rel = "noopener";
    li.appendChild(a);
    list.appendChild(li);
  });
  box.append(el("h4", "", lang === "ar" ? "الخطوات الرسمية في أبوظبي" : "Official steps in Abu Dhabi"), list,
    el("p", "hint", lang === "ar"
      ? `تم التحقق من المصادر في ${data.checked}. القواعد قد تتغير، فتأكد من الجهة المختصة.`
      : `Sources checked on ${data.checked}. Rules change, so confirm with the authority.`));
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
                el("span", "badge", t.count(k.count)));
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
    addRoutes(d, k, lang);
    box.appendChild(d);
  });
}

function fmtDate(d) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00");
  return isNaN(dt) ? d : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function renderJourney() {
  const card = document.getElementById("journey-card");
  const cfg = state.opps;
  if (!cfg || !cfg.opportunities.length) { card.hidden = true; return; }
  card.hidden = false;
  document.getElementById("journey-demo").hidden = !DEMO;
  const box = document.getElementById("journey");
  box.replaceChildren();
  const stages = cfg.stages;

  cfg.opportunities.forEach((op) => {
    const wishes = state.data.wishes.filter((w) => w.tags.some((t) => op.tags.includes(t)));
    const visitors = new Set(wishes.filter((w) => w.vh).map((w) => w.vh)).size;
    const offers = wishes.reduce((n, w) => n + w.offers, 0);
    const confirmed = wishes.reduce((n, w) => n + (w.offers_verified || 0), 0);
    const waiting = wishes.filter((w) => w.notify).length;
    const dates = wishes.map((w) => w.date).filter(Boolean).sort();

    const reached = {};
    if (wishes.length >= 3) {
      reached[stages[0]] = { date: dates[2], note: `${wishes.length} wishes match`, auto: true };
    }
    if (offers >= 1) {
      reached[stages[1]] = { date: "", auto: true,
        note: `${offers} offer${offers === 1 ? "" : "s"}` + (confirmed ? `, ${confirmed} confirmed` : ", not yet confirmed") };
    }
    (op.events || []).forEach((ev) => {
      if (stages.includes(ev.stage)) reached[ev.stage] = { date: ev.date, note: ev.note, auto: false };
    });
    const done = stages.filter((s) => reached[s]).length;

    const art = el("article", "opp");
    const head = el("div", "opp-head");
    head.append(el("h3", "", op.title), el("span", "badge", `${done} of ${stages.length} stages`));
    art.appendChild(head);

    const facts = el("ul", "opp-facts");
    [`${wishes.length} matching wishes`, `${visitors} different visitors (since 12 Dec)`,
     `${offers} business offer${offers === 1 ? "" : "s"}`, `${waiting} waiting for news`]
      .forEach((t) => facts.appendChild(el("li", "", t)));
    art.appendChild(facts);

    const steps = el("ol", "steps");
    stages.forEach((s, i) => {
      const li = el("li", "step" + (reached[s] ? " on" : ""));
      const dot = el("span", "dot");
      if (reached[s]) dot.appendChild(icon("check")); else dot.textContent = String(i + 1);
      li.append(dot, el("span", "step-name", s));
      steps.appendChild(li);
    });
    art.appendChild(steps);

    const log = el("ul", "opp-log");
    stages.forEach((s) => {
      const r = reached[s];
      if (!r) return;
      const li = el("li");
      li.append(el("b", "", s), el("span", "", ` ${r.auto ? "(automatic)" : fmtDate(r.date)}: ${r.note}`));
      log.appendChild(li);
    });
    if (!log.children.length) log.appendChild(el("li", "muted", "No stage reached yet."));
    art.appendChild(log);
    box.appendChild(art);
  });
}

function jumpTo(id, push = true) {
  const t = document.getElementById(id);
  if (!t || t.hidden) return;
  if (t.tagName === "DETAILS") t.open = true;
  t.scrollIntoView({ behavior: "smooth", block: "start" });
  if (push) history.replaceState(null, "", "#" + id);
}

function syncNav() {
  document.querySelectorAll("#jump a").forEach((a) => {
    const t = document.getElementById(a.getAttribute("href").slice(1));
    a.hidden = !t || t.hidden;
  });
}

function updateActive() {
  const nav = document.getElementById("jump");
  const links = [...nav.querySelectorAll("a:not([hidden])")];
  let cur = null;
  links.forEach((a) => {
    const t = document.getElementById(a.getAttribute("href").slice(1));
    if (t && !t.hidden && t.getBoundingClientRect().top <= 140) cur = a;
  });
  links.forEach((a) => a.classList.toggle("on", a === cur));
  if (cur) nav.scrollTo({ left: cur.offsetLeft - nav.clientWidth / 2 + cur.clientWidth / 2, behavior: "smooth" });
  document.getElementById("totop").classList.toggle("show", window.scrollY > 700);
}

function buildNav() {
  document.querySelectorAll("#jump a").forEach((a) => {
    a.addEventListener("click", (e) => { e.preventDefault(); jumpTo(a.getAttribute("href").slice(1)); });
  });
  document.getElementById("totop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateActive(); });
  }, { passive: true });
  window.addEventListener("hashchange", () => jumpTo(location.hash.slice(1), false));
  syncNav();
  updateActive();
}

function renderGlance() {
  const d = state.data;
  const tile = (n, label) => {
    const t = el("div", "tile");
    t.append(el("b", "", String(n)), el("span", "", label));
    return t;
  };
  document.getElementById("glance-tiles").replaceChildren(
    tile(d.total, "wishes"),
    tile(d.visitor_stats.visitors, "visitor numbers"),
    tile(d.offers_total, "business offers"),
    tile(d.themes.length, "themes"));
  const when = new Date(d.generated_at);
  document.getElementById("glance-date").textContent = isNaN(when) ? "" :
    "Board updated " + when.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + ".";
}

function renderPublic() {
  const rows = state.data.public_requests || [];
  const box = document.getElementById("sec-public");
  box.hidden = !rows.length;
  if (!rows.length) return;
  document.getElementById("public-count").textContent =
    `${rows.length} wish${rows.length === 1 ? "" : "es"} about public services or event rules`;
  document.getElementById("public-list").replaceChildren(
    ...rows.map((r) => el("li", "", `${r.wish} (${r.place})`)));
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
  try {
    const rr = await fetch("data/routes.json?t=" + Date.now());
    if (rr.ok) state.routes = await rr.json();
  } catch (err) {
    console.error(err);
  }
  try {
    const orr = await fetch(`data/${DEMO ? "sample-opportunities" : "opportunities"}.json?t=` + Date.now());
    if (orr.ok) state.opps = await orr.json();
  } catch (err) {
    console.error(err);
  }
  buildTagPicker();
  buildFilters();
  buildKitLang();
  buildControls();
  render();
  renderJourney();
  renderGlance();
  renderPublic();
  buildNav();
  if (location.hash.length > 1) setTimeout(() => jumpTo(location.hash.slice(1), false), 300);
}

load();