// #region ticker
function render(element, { price }) {
  element.textContent = price.toFixed(2);
}

function showStale(element, isStale) {
  element.toggleAttribute("stale", isStale);
}

const prices = {
  subscribe(instrumentId, onTick) {
    const socket = new WebSocket(`wss://prices.example.com/${instrumentId}`);
    socket.addEventListener("message", (event) => {
      onTick(JSON.parse(event.data));
    });
    return () => socket.close();
  },
};

class PriceTicker extends HTMLElement {
  #latest;
  #frame;
  #listeners;
  #unsubscribe;

  connectedCallback() {
    // Shows the price as stale while the network is offline
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    window.addEventListener("offline", () => showStale(this, true), { signal });
    window.addEventListener("online", () => showStale(this, false), { signal });

    this.#unsubscribe = prices.subscribe(
      this.getAttribute("instrument"),
      (tick) => this.#schedule(tick),
    );
  }

  disconnectedCallback() {
    this.#unsubscribe();
    this.#listeners.abort();
    cancelAnimationFrame(this.#frame);
    this.#frame = undefined;
  }

  #schedule(tick) {
    // Prices can arrive faster than the screen updates, so only the latest
    // renders, once a frame
    this.#latest = tick;
    this.#frame ??= requestAnimationFrame(() => {
      this.#frame = undefined;
      render(this, this.#latest);
    });
  }
}

customElements.define("price-ticker", PriceTicker);
// #endregion
