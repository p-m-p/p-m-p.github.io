export class PageFlip extends HTMLElement {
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
}
