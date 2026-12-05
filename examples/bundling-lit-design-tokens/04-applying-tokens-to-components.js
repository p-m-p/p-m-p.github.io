import { LitElement, css, unsafeCSS } from "lit";
import { primaryBackground } from "styles/button.js";

export class Button extends LitElement {
  // Background color is generated as the raw color value #00ff00
  static styles = css`
    button {
      background-color: ${unsafeCSS(primaryBackground)};
    }
  `;
}
