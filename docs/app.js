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

let sentCount = 0;

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

wish.addEventListener("input", () => {
  count.textContent = wish.value.length;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;

  // Spam guard 1: hidden field that real people never fill in
  if (form.website.value) { form.hidden = true; thanks.hidden = false; return; }

  // Spam guard 2: short cooldown per browser
  const last = Number(localStorage.getItem("lastWish") || 0);
  if (Date.now() - last < COOLDOWN_MS) {
    showError("Please wait a few seconds before sending another wish.");
    return;
  }

  // At least one price must be chosen
  if (!form.pay.value && !form.pay_group.value) {
    showError("Please choose a price per person, for the whole group, or both.");
    form.pay.focus();
    return;
  }

  const data = {
    wish: wish.value.trim(),
    place: form.place.value,
    time_of_day: form.time.value,
    group_size: form.group.value,
    pay_band: form.pay.value || null,
    pay_group_band: form.pay_group.value || null,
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
    localStorage.setItem("lastWish", String(Date.now()));
    sentCount += 1;
    thanksCount.textContent = sentCount === 1
      ? "You have sent 1 wish."
      : `You have sent ${sentCount} wishes. Thank you!`;
    form.hidden = true;
    thanks.hidden = false;
  } catch (err) {
    console.error(err);
    showError("Sorry, your wish did not send. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send my wish";
  }
});

anotherBtn.addEventListener("click", () => {
  const keepGroup = form.group.value; // same group, so keep it
  form.reset();
  form.group.value = keepGroup;
  count.textContent = "0";
  errorBox.hidden = true;
  thanks.hidden = true;
  form.hidden = false;
  wish.focus();
});