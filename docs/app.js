const form = document.getElementById("wish-form");
const wish = document.getElementById("wish");
const count = document.getElementById("count");
const thanks = document.getElementById("thanks");

wish.addEventListener("input", () => {
  count.textContent = wish.value.length;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = {
    wish: wish.value.trim(),
    place: form.place.value,
    time_of_day: form.time.value,
    group_size: form.group.value,
    pay_band: form.pay.value,
    created_at: new Date().toISOString(),
  };
  console.log("Wish (not saved yet, Part 2 will save it):", data);
  form.hidden = true;
  thanks.hidden = false;
});