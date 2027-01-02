interface Price {
  price: number;
  direction?: "up" | "down";
  bid: number;
  offer: number;
}

export declare function subscribe(
  instrument: string,
  onPrice: (price: Price) => void,
): void;
