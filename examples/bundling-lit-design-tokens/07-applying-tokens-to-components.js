import { LitElement, css } from "lit";
import { hostProperties, primaryBackground } from "./styles/button.js";

export class Button extends LitElement {
  static styles = [
    hostProperties,
    css`
      .primary {
        background-color: ${primaryBackground};
      }
    `,
  ];
}
