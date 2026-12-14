const ticket = document.querySelector("#ticket");
const button = ticket.querySelector("button");
const status = ticket.querySelector("output");
const port = { submitBid: async () => {} };

function isBidValid(bid) {
  return bid.quantity > 0;
}

// #region feedback
button.addEventListener("click", async () => {
  button.disabled = true;
  status.textContent = "Submitting…";
  // Lets the button's new state paint before the bid is checked and sent
  await scheduler.yield();
  const bid = { instrument: ticket.dataset.instrument, quantity: 1_000_000 };
  if (isBidValid(bid)) {
    await port.submitBid(bid);
  }
});
// #endregion
