const SUPABASE_URL = "https://lstftqihuzwihbxljtbx.supabase.co";
const SUPABASE_KEY = "sb_publishable_R74aRznf_KZTC_x3T6CcRQ_EP4b_U9p";

const form = document.getElementById("wish-form");
const wish = document.getElementById("wish");
const count = document.getElementById("count");
const thanks = document.getElementById("thanks");
const errorBox = document.getElementById("error");
const submitBtn = form.querySelector("button[type=submit]");

wish.addEventListener("input", () => {
  count.textContent = wish.value.length;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;

  // Spam guard 1: hidden field that real people never fill in
  if (form.website.value) { form.hidden = true; thanks.hidden = false; return; }

  // Spam guard 2: 20 second cooldown per browser
  const last = Number(localStorage.getItem("lastWish") || 0);
  if (Date.now() - last < 20000) {
    errorBox.textContent = "Please wait a few seconds before sending another wish.";
    errorBox.hidden = false;
    return;
  }

  const data = {
    wish: wish.value.trim(),
    place: form.place.value,
    time_of_day: form.time.value,
    group_size: form.group.value,
    pay_band: form.pay.value,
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
    form.hidden = true;
    thanks.hidden = false;
  } catch (err) {
    console.error(err);
    errorBox.textContent = "Sorry, your wish did not send. Please try again.";
    errorBox.hidden = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "Send my wish";
  }
});