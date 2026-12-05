// #region class
class Pagination extends HTMLElement {
  // Page selection indicator
  #selectionIndicator;

  // Animation container reference
  #animationContainer;

  // Mutation observer reference
  #observer;

  constructor() {
    super();

    // On mutations update the selected page status
    this.#observer = new MutationObserver(() => {
      this.#setSelectedPage();
    });
  }

  // Update the page status using the page flip component state
  #setSelectedPage() {
    const page = this.#animationContainer.activePage + 1;
    const totalPages = this.#animationContainer.length;

    this.#selectionIndicator.textContent = `Page ${page} of ${totalPages}`;
  }

  connectedCallback() {
    // ...attach shadow root, apply the template and add button event listeners to set activePage

    // Store a reference to the selected page indicator
    this.#selectionIndicator = this.shadowRoot.querySelector("#status");

    // Listen for slot changes to store reference to the page flip component
    // and observe for mutations within it
    this.shadowRoot
      .querySelector("slot")
      .addEventListener("slotchange", (event) => {
        // Remove any previous observations
        this.#observer.disconnect();

        this.#animationContainer = event.target.assignedElements()[0];
        // Add the element to the observer for active-page attribute
        // and child list updates
        this.#observer.observe(this.#animationContainer, {
          attributes: true,
          attributeFilter: ["active-page"],
          childList: true,
        });

        this.#setSelectedPage();
      });
  }
}
// #endregion

customElements.define("my-pagination-observer", Pagination);
