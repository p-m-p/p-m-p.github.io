declare global {
  interface HTMLElementTagNameMap {
    "my-card": CardElement;
  }
}

const card = document.createElement("my-card");
// Error: Type '"product"' is not assignable to type 'Variant'
card.variant = "product";

// cards has type HTMLCollectionOf<CardElement>
const cards = document.getElementsByTagName("my-card");

// qCard has type CardElement or null
const qCard = document.querySelector("my-card");

// qCards has type NodeListOf<CardElement>
const qCards = document.querySelectorAll("my-card");
