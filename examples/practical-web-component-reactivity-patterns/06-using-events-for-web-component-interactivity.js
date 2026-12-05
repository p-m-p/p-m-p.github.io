// #region class
export class PageFlip extends HTMLElement {
  // #endregion
  #activePage = 0;

  // #region class
  //... getter, setters and lifecycle methods

  #setActivePage(pageIndex) {
    // ...animate page into view

    // Store new page index and dispatch event
    this.#activePage = pageIndex;
    this.dispatchEvent(
      new CustomEvent("pagechange", {
        bubbles: true,
        detail: {
          activePage: this.activePage, // the property synced with active-page attribute
          totalPages: this.length, // property that exposes the number of page (children)
        },
      }),
    );
  }
  // #endregion

  get activePage() {
    return this.#activePage;
  }

  set activePage(pageIndex) {
    this.#setActivePage(pageIndex);
  }

  get length() {
    return this.children.length;
  }
  // #region class
}
// #endregion
