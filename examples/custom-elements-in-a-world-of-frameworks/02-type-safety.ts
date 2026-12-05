type Variant = "tile" | "section";

export interface CardElement extends HTMLElement {
  variant: Variant;
}

export class Card extends HTMLElement implements CardElement {
  #variant: Variant = "tile";

  get variant() {
    return this.#variant;
  }

  set variant(variant: Variant) {
    this.#variant = variant;
  }
}
