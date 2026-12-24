import styles from "./trade-size.css" with { type: "css" };

const template = document.querySelector("#trade-size-template");

// #region trade-size
class TradeSize extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [styles];
    root.append(template.content.cloneNode(true));
  }
}

customElements.define("trade-size", TradeSize);
// #endregion
