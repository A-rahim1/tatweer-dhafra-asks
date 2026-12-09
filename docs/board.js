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

function render() {
  const list = state.data.wishes.filter(matches);
  const labels = state.data.tag_labels;
  const chosen = [...state.tags].map((t) => labels[t] || t);

  document.getElementById("summary").textContent =
    `${list.length} of ${state.data.total} wishes match` + (chosen.length ? ` for: ${chosen.join(", ")}` : "");
  document.getElementById("note").textContent =
    `${state.data.note} A wish can appear under more than one tag. Wishes marked Anytime match every time of day.`;

  const counts = {};
  list.forEach((w) => { counts[w.theme] = (counts[w.theme] || 0) + 1; });
  const themeBox = document.getElementById("themes");
  themeBox.replaceChildren();
  Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([theme, count]) => {
    const row = el("div", "theme-row");
    row.append(el("span", "", theme),
               el("span", "badge", `${count} wish${count === 1 ? "" : "es"} · ${evidence(count)}`));
    themeBox.appendChild(row);
  });

  const box = document.getElementById("results");
  box.replaceChildren();
  if (!list.length) {
    box.appendChild(el("p", "hint", "No wishes match these choices yet. Try removing a filter."));
    return;
  }
  list.forEach((w) => {
    const card = el("div", "wish-card");
    card.appendChild(el("p", "", w.wish));
    card.appendChild(el("div", "meta",
      [w.place, cap(w.time), `Group: ${w.group}`, priceText(w)].filter(Boolean).join(" · ")));
    const tagRow = el("div");
    w.tags.forEach((t) => tagRow.appendChild(el("span", "chip", labels[t] || t)));
    card.appendChild(tagRow);
    box.appendChild(card);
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
  buildTagPicker();
  buildFilters();
  render();
}

load();