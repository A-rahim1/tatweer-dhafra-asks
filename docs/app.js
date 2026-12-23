const SUPABASE_URL = "https://lstftqihuzwihbxljtbx.supabase.co";
const SUPABASE_KEY = "sb_publishable_R74aRznf_KZTC_x3T6CcRQ_EP4b_U9p";
const COOLDOWN_MS = 8000;

const form = document.getElementById("wish-form");
const wish = document.getElementById("wish");
const count = document.getElementById("count");
const thanks = document.getElementById("thanks");
const thanksCount = document.getElementById("thanks-count");
const errorBox = document.getElementById("error");
const anotherBtn = document.getElementById("another");
const submitBtn = form.querySelector("button[type=submit]");
const groupSelect = document.getElementById("group");
const payGroupSelect = document.getElementById("pay_group");
const payGroupNote = document.getElementById("pay-group-note");

let sentCount = 0;

// Some phone and in-app browsers block localStorage, so never let it crash the page
function getLastSent() {
  try { return Number(localStorage.getItem("lastWish") || 0); } catch { return 0; }
}
function setLastSent() {
  try { localStorage.setItem("lastWish", String(Date.now())); } catch { /* ignore */ }
}

// Random anonymous number so one person's wishes can be counted as one visitor
function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === "x" ? r : (r & 3) | 8).toString(16);
  });
}
function getVisitorId() {
  try {
    let id = localStorage.getItem("visitorId");
    if (!id) { id = newId(); localStorage.setItem("visitorId", id); }
    return id;
  } catch { return null; }
}

// Basic device facts that stay the same across browsers and private windows.
// The database turns them into a scrambled code with the network address and does not keep them.
function deviceHint() {
  try {
    const ua = navigator.userAgent;
    const os = /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android"
      : /Windows/.test(ua) ? "windows" : /Mac/.test(ua) ? "mac" : "other";
    const sides = [screen.width, screen.height].sort((a, b) => a - b).join("x");
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return `${os}|${sides}|${zone}`;
  } catch { return null; }
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

// Solo visitors do not need a group price
function syncGroupPrice() {
  const solo = groupSelect.value === "Solo";
  if (solo) payGroupSelect.value = "";
  payGroupSelect.disabled = solo;
  payGroupNote.hidden = !solo;
}
groupSelect.addEventListener("change", syncGroupPrice);

wish.addEventListener("input", () => {
  count.textContent = wish.value.length;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;

  // Spam guard 1: hidden field that real people never fill in
  if (form.website.value) { form.hidden = true; thanks.hidden = false; return; }

  // Spam guard 2: short cooldown per browser
  if (Date.now() - getLastSent() < COOLDOWN_MS) {
    showError("Please wait a few seconds before sending another wish.");
    return;
  }

  if (wish.value.trim().length < 5) {
    showError("Please write at least 5 characters for your wish.");
    wish.focus();
    return;
  }

  // At least one price must be chosen
  if (!form.pay.value && !form.pay_group.value) {
    showError(groupSelect.value === "Solo"
      ? "Please choose a price per person."
      : "Please choose a price per person, for the whole group, or both.");
    form.pay.focus();
    return;
  }

  const contact = form.notify.value.trim();
  const contactOk = form.notify_ok.checked;
  if ((contact && !contactOk) || (contactOk && contact.length < 5)) {
    document.querySelector(".more").open = true;
    showError(contact && !contactOk
      ? "Please tick the box to be contacted, or clear the contact box."
      : "Please add a WhatsApp number or email, or untick the box.");
    return;
  }

  const solo = groupSelect.value === "Solo";
  const data = {
    wish: wish.value.trim(),
    place: form.place.value,
    time_of_day: form.time.value,
    group_size: form.group.value,
    pay_band: form.pay.value || null,
    pay_group_band: solo ? null : (form.pay_group.value || null),
    visitor_id: getVisitorId(),
    device_hint: deviceHint(),
    why_missing: form.why.value || null,
    trip_type: form.trip.value || null,
    notify_contact: contactOk && contact ? contact : null,
    notify_consent: Boolean(contactOk && contact),
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wishes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Server said ${res.status}`);
    setLastSent();
    sentCount += 1;
    thanksCount.textContent = sentCount === 1
      ? "You have sent 1 wish."
      : `You have sent ${sentCount} wishes. Thank you!`;
    form.hidden = true;
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error(err);
    showError(String(err.message).includes("400")
      ? "Your wish could not be saved. Please check it is between 5 and 280 characters and that all choices are filled in."
      : "Sorry, your wish did not send. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send my wish";
  }
});

anotherBtn.addEventListener("click", () => {
  const keepGroup = form.group.value; // same group and trip, so keep them
  const keepTrip = form.trip.value;
  form.reset();
  form.group.value = keepGroup;
  form.trip.value = keepTrip;
  syncGroupPrice();                    // reset() does not trigger the change event
  count.textContent = "0";
  errorBox.hidden = true;
  thanks.hidden = true;
  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelectorAll('input[name="time"]').forEach((radio) => {
  radio.addEventListener("change", () => { document.body.dataset.time = radio.value; });
});
form.addEventListener("reset", () => {
  setTimeout(() => { document.body.dataset.time = "anytime"; });
});