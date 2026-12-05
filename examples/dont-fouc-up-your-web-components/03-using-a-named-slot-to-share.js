// #region class
class ShareButton extends HTMLElement {
  connectedCallback() {
    const slot = document.createElement("slot");
    slot.setAttribute("name", "share-btn");

    const shadowRoot = this.attachShadow({ mode: "open" });
    shadowRoot.append(slot);

    // Simplified for brevity
    slot.addEventListener("click", (event) => {
      event.preventDefault();

      navigator.share({
        title: document.title,
        url: location.href,
      });
    });
  }
}
// #endregion

customElements.define("share-button", ShareButton);
