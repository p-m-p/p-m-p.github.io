// #region class
class Pagination extends HTMLElement {
  // Page selection indicator
  #selectionIndicator;

  connectedCallback() {
    // ...attach shadow root, apply the template and add button event listeners to set activePage

    // Store a reference to the selected page indicator
    this.#selectionIndicator = this.shadowRoot.querySelector("#status");

    // Event listener for page change events to update the status indicator
    this.shadowRoot
      .querySelector("slot")
      .addEventListener("pagechange", (event) => {
        const { activePage, totalPages } = event.detail;

        this.#selectionIndicator.textContent = `Page ${activePage + 1} of ${totalPages}`;
      });
  }
}
// #endregion

customElements.define("my-pagination-event", Pagination);
