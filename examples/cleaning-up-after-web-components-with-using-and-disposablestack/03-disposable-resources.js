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
    return {
      [Symbol.dispose]() {
        socket.close();
      },
    };
  },
};

class PriceTicker extends HTMLElement {
  #latest;
  #frame;
  #resources;

  connectedCallback() {
    // A stack can only be disposed once, so each connection gets its own
    this.#resources = new DisposableStack();
    this.#resources.defer(() => {
      cancelAnimationFrame(this.#frame);
      this.#frame = undefined;
    });

    // Shows the price as stale while the network is offline
    const { signal } = this.#resources.adopt(
      new AbortController(),
      (listeners) => listeners.abort(),
    );
    window.addEventListener("offline", () => showStale(this, true), { signal });
    window.addEventListener("online", () => showStale(this, false), { signal });

    this.#resources.use(
      prices.subscribe(this.getAttribute("instrument"), (tick) =>
        this.#schedule(tick),
      ),
    );
  }

  disconnectedCallback() {
    this.#resources.dispose();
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
