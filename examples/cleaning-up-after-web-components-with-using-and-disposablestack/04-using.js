// #region ticker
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
    // Disposed when the function exits, unless moved to the element
    using resources = new DisposableStack();
    resources.defer(() => {
      cancelAnimationFrame(this.#frame);
      this.#frame = undefined;
    });

    // Shows the price as stale while the network is offline
    const { signal } = resources.adopt(new AbortController(), (listeners) =>
      listeners.abort(),
    );
    window.addEventListener(
      "offline",
      () => this.toggleAttribute("stale", true),
      { signal },
    );
    window.addEventListener(
      "online",
      () => this.toggleAttribute("stale", false),
      { signal },
    );

    resources.use(
      prices.subscribe(this.getAttribute("instrument"), (tick) =>
        this.#schedule(tick),
      ),
    );

    // Everything is set up, so the element takes over the resources
    this.#resources = resources.move();
  }

  disconnectedCallback() {
    // Setup that failed has nothing left to dispose
    this.#resources?.dispose();
  }

  #schedule(tick) {
    // Prices can arrive faster than the screen updates, so only the latest
    // renders, once a frame
    this.#latest = tick;
    this.#frame ??= requestAnimationFrame(() => {
      this.#frame = undefined;
      this.textContent = this.#latest.price.toFixed(2);
    });
  }
}

customElements.define("price-ticker", PriceTicker);
// #endregion
