// #region class
class Pagination extends HTMLElement {
  // Currently selected page index
  #selectedPageIndex = 0;

  // Page selection indicator reference
  #selectionIndicator;

  // List of the page elements in the default slot
  #pages;

  #setSelectedPage(pageIndex) {
    // Display only the active page
    this.#pages[this.#selectedPageIndex]?.style.setProperty("display", "none");
    this.#pages[pageIndex]?.style.setProperty("display", "block");

    // Store the new active page index
    this.#selectedPageIndex = pageIndex;

    // Update indicator to show selected page
    this.#selectionIndicator.textContent = `Page ${pageIndex + 1} of ${this.#pages.length}`;
  }

  connectedCallback() {
    // ...attach shadow root, apply the template and add button event listeners

    // Store a reference to the selected page indicator
    this.#selectionIndicator = this.shadowRoot.querySelector("#status");

    // Listen for slot changes to store reference to the pages elements
    // and set the active page
    this.shadowRoot
      .querySelector("slot")
      .addEventListener("slotchange", (event) => {
        this.#pages = event.target.assignedElements();
        // Start by hiding all pages
        for (const page of this.#pages) {
          page.style.setProperty("display", "none");
        }
        this.#setSelectedPage(this.#selectedPageIndex);
      });
  }
}
// #endregion

customElements.define("my-pagination", Pagination);
