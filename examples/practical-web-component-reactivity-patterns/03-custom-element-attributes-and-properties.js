// #region class
class PageFlip extends HTMLElement {
  // Observe changes to active-page attribute
  static observedAttributes = ["active-page"];

  // Initialize the state with a default value
  #activePage = 1;

  #setActivePage(pageIndex) {
    // ...run animation so show page
    this.#activePage = pageIndex;
  }

  // Getter for the active page property
  get activePage() {
    return this.#activePage;
  }

  // Setter for the active page
  set activePage(pageIndex) {
    // If the attribute is set update it and let callback update state
    if (this.hasAttribute("active-page")) {
      this.setAttribute("active-page", pageIndex);
    }
    // No attribute set so just update state directly
    else {
      this.#setActivePage(pageIndex);
    }
  }

  // Update the value of the property when the attribute value changes
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "active-page" && oldValue !== newValue) {
      this.#setActivePage(Number(newValue));
    }
  }
}
// #endregion

customElements.define("my-page-flip", PageFlip);
