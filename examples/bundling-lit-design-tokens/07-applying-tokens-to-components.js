import { props, primaryBackground } from "./styles/button.js";

export class Button extends LitElement {
  static styles = [
    props,
    css`
      .primary {
        background-color: ${primaryBackground};
      }
    `,
  ];
}
