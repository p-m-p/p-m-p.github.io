// #region types
declare global {
  interface HTMLElementTagNameMap {
    "my-card": CardElement;
  }
}

const card = document.createElement("my-card");
// Error: Type '"product"' is not assignable to type 'Variant'
card.variant = "product";

// cards has type HTMLCollectionOf<CardElement>
// eslint-disable-next-line unicorn/prefer-query-selector -- shows its typed result
const cards = document.getElementsByTagName("my-card");

// qCard has type CardElement or null
const qCard = document.querySelector("my-card");

// qCards has type NodeListOf<CardElement>
const qCards = document.querySelectorAll("my-card");
// #endregion

export { cards, qCard, qCards };
