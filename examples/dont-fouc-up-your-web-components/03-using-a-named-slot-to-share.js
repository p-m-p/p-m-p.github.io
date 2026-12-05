class ShareButton extends HTMLElement {
  connectedCallback() {
    const slot = document.createElement("slot");
    slot.setAttribute("name", "share-btn");

    const shadowRoot = this.attachShadow({ mode: "open" });
    shadowRoot.appendChild(slot);

    // Simplified for brevity
    slot.addEventListener("click", (ev) => {
      ev.preventDefault();

      navigator.share({
        title: document.title,
        url: location.href,
      });
    });
  }
}
