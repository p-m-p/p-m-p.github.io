interface Price {
  price: number;
  bid: number;
  offer: number;
}

export declare function subscribe(
  instrument: string,
  onPrice: (price: Price) => void,
): void;
