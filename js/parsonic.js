(()=>{var h=new CSSStyleSheet;h.replaceSync(`:host {
  --button-background: var(--btt-button-background, rgb(0 0 0 / 60%));
  --button-background-hover: var(
    --btt-button-background-hover,
    rgb(0 0 0 / 80%)
  );
  --button-border: var(--btt-button-border, none);
  --button-color: var(--btt-button-color, white);
  --button-inset: var(--btt-button-inset, auto 2rem 2rem auto);
  --button-padding: var(--btt-button-padding, 0.5rem);
  --button-radius: var(--btt-button-radius, 999px);
  --button-size: var(--btt-button-size, 1.5rem);

  inset: var(--button-inset);
  opacity: 0;
  position: fixed;
  transform: scale(0);
  transition:
    transform 200ms,
    opacity 200ms;
  visibility: hidden;
}

:host([data-state='active']) {
  opacity: 1;
  transform: scale(1);
  visibility: visible;
}

button {
  background: var(--button-background);
  border: var(--button-border);
  border-radius: var(--button-radius);
  box-sizing: content-box;
  color: var(--button-color);
  cursor: pointer;
  font-size: var(--button-size);
  height: var(--button-size);
  line-height: 1;
  padding: var(--button-padding);
  transition: background 200ms;
  width: var(--button-size);

  svg {
    position: relative;
    top: -1px;
  }
}

@media (hover: hover) {
  button:hover {
    background: var(--button-background-hover);
  }
}
`);var y=h,b=class extends HTMLElement{static register(t="back-to-top"){customElements.define(t,this)}#t=null;#e=0;#o=500;connectedCallback(){let{buttonLabel:t="Scroll back to top",scrollBehavior:e="auto",scrollContainer:o,threshold:n}=this.dataset,i=document.createElement("template");i.innerHTML=`<slot><button part="button" type="button" aria-label="${t}"><slot name="icon"><svg part="icon" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg></slot></button></slot>`;let a=this.attachShadow({mode:"open"});a.appendChild(i.content.cloneNode(!0)),a.adoptedStyleSheets.push(y);let s=parseInt(n,10);isNaN(s)||(this.#o=s);let l;o&&document.getElementById(o)&&(l=document.getElementById(o)),this.#n(l?.scrollTop??window.scrollY),this.#t=new AbortController;let d=l??window;d.addEventListener("scroll",()=>{this.#n(l?.scrollTop??window.scrollY)},{signal:this.#t.signal}),a.querySelector("slot").addEventListener("click",()=>{let{focusTarget:r}=this.dataset;r&&document.getElementById(r)?.focus({preventScroll:!0}),d.scrollTo({top:0,behavior:e})})}disconnectedCallback(){this.#t?.abort()}#n(t){t>this.#o&&t<this.#e?this.dataset.state="active":this.dataset.state="inactive",this.#e=t}};var p=new CSSStyleSheet;p.replaceSync(`:host {
  --button-background: var(--ctc-button-background, rgb(255 255 255 / 8%));
  --button-border: var(--ctc-button-border, none);
  --button-color: var(--ctc-button-color, inherit);
  --button-icon-size: var(--ctc-button-icon-size, 1rem);
  --button-inset: var(--ctc-button-inset, 0.5rem 0.5rem auto auto);
  --button-padding: var(--ctc-button-padding, 0.5rem);
  --button-radius: var(--ctc-button-radius, 0.5rem);

  display: block;
  position: relative;
}

slot[name='button'] button {
  background: var(--button-background);
  border: var(--button-border);
  border-radius: var(--button-radius);
  box-sizing: content-box;
  color: var(--button-color);
  cursor: pointer;
  font-size: var(--button-icon-size);
  height: var(--button-icon-size);
  line-height: 1;
  padding: var(--button-padding);
  position: relative;
  width: var(--button-icon-size);
}

#button-wrapper {
  inset: var(--button-inset);
  position: absolute;
}

slot[name='done-icon'] > svg,
slot[name='done-icon']::slotted(*) {
  inset: var(--button-padding);
  position: absolute;
  transform: scale(0);
}

#announcement {
  height: 0;
  overflow: clip;
  position: absolute;
  width: 0;
}
`);var E=p,m=class extends HTMLElement{static register(t="copy-to-clipboard"){customElements.define(t,this)}#t=void 0;#e={};get item(){return this.#t}set item(t){this.#t=t}connectedCallback(){let{buttonLabel:t="Copy"}=this.dataset,e=document.createElement("template");e.innerHTML=`<slot></slot><div id="button-wrapper" part="button-wrapper"><slot name="button"><button part="button" type="button" aria-label="${t}"><slot name="copy-icon"><svg aria-hidden="true" part="copy-icon" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M16 4h2a2 2 0 0 1 2 2v4"/><path d="M21 14H11"/><path d="m15 10-4 4 4 4"/></svg></slot><slot name="done-icon"><svg aria-hidden="true" part="done-icon" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></slot></button></slot><span id="announcement" part="announcement" aria-live="polite"></span></div>`;let o=this.attachShadow({mode:"open"});o.appendChild(e.content.cloneNode(!0)),o.adoptedStyleSheets.push(E),this.#o("copy"),this.#o("done");let n=o.querySelector('slot[name="button"]');n.addEventListener("slotchange",()=>{this.#e=null}),n?.addEventListener("click",()=>{let{announcement:i="Copied!",resultEventName:a="copyResult"}=this.dataset,s=new DataTransfer;this.dispatchEvent(new ClipboardEvent("copy",{cancelable:!0,bubbles:!0,clipboardData:s}))&&this.getClipboardData(s).then(async l=>{let d=this.shadowRoot.getElementById("announcement");d.textContent=i,this.#n().then(()=>d.textContent=""),await navigator.clipboard.write([l]),this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:{result:"success",data:l}}))}).catch(l=>{this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:{result:"error",error:l}}))})})}async getClipboardData(t){let e=this.#t;if(t?.getData("text/plain")&&(e=new ClipboardItem({"text/plain":t.getData("text/plain")})),!e)if(this.dataset?.url){let n=await(await fetch(this.dataset.url)).blob();e=new ClipboardItem({[n.type]:n})}else e=new ClipboardItem({"text/plain":this.dataset.text??this.shadowRoot.querySelector("slot")?.assignedNodes().map(o=>o.textContent).join("").trim()});return e}#o(t){this.#e[t]=this.shadowRoot.querySelector(`slot[name="${t}-icon"] > svg`),this.shadowRoot.querySelector(`slot[name="${t}-icon"]`)?.addEventListener("slotchange",e=>{this.#e[t]=e.target.assignedElements()[0],e.stopPropagation()})}async#n(){let t={duration:2400},e=[0,.1,.9];await Promise.all([this.#e?.copy?.animate({opacity:[1,0,0,1],transform:["scale(1)","scale(0)","scale(0)","scale(1)"],offset:e},t).finished,this.#e?.done?.animate({opacity:[0,1,1,0],transform:["scale(0)","scale(1)","scale(1)","scale(0)"],offset:e},t).finished])}};function u(t,e){return document.querySelector(`meta[property='og:${t}']`)?.getAttribute("content")??e}var v=class g extends HTMLElement{static register(e="share-button"){"share"in navigator&&customElements.define(e,g)}connectedCallback(){let e=document.createElement("button");e.textContent=this.dataset.buttonLabel??"Share",e.setAttribute("part","button");let o=document.createElement("slot");o.setAttribute("name","button"),o.appendChild(e),this.attachShadow({mode:"open"}).appendChild(o),o.addEventListener("click",()=>{let{url:i=u("url",location.href),title:a=u("title",document.title),text:s=u("description"),shareEventName:l="share",resultEventName:d="shareResult"}=this.dataset,r={url:i,text:s,title:a};navigator.canShare(r)&&this.dispatchEvent(new CustomEvent(l,{cancelable:!0,bubbles:!0,detail:r}))&&navigator.share(r).then(()=>{this.dispatchEvent(new CustomEvent(d,{bubbles:!0,detail:{result:"success",data:r}}))}).catch(c=>{this.dispatchEvent(new CustomEvent(d,{bubbles:!0,detail:{result:"error",data:r,error:c}}))})})}};var w=new CSSStyleSheet;w.replaceSync(`:host {
  --bar-background: var(
    --ts-button-bar-background,
    light-dark(rgb(0 0 0 / 80%), rgb(255 255 255 / 20%))
  );
  --bar-radius: var(--ts-button-bar-border-radius, var(--lozenge-radius));

  --lozenge-background: var(--ts-lozenge-background, rgb(255 255 255 / 20%));
  --lozenge-duration: var(--ts-lozenge-transition-duration, 300ms);
  --lozenge-inset: var(--ts-lozenge-inset, 0 auto 0 0);
  --lozenge-radius: var(--ts-lozenge-border-radius, 999px);
  --lozenge-size: var(
    --ts-lozenge-size,
    calc(var(--button-icon-size) + calc(var(--button-padding) * 2))
  );

  --button-background: var(--ts-button-background, none);
  --button-border: var(--ts-button-border, none);
  --button-color: var(--ts-button-color, white);
  --button-icon-size: var(--ts-button-icon-size, 1.25rem);
  --button-padding: var(--ts-button-padding, 0.5em);

  display: flex;
}

#switch {
  display: flex;
  background: var(--bar-background);
  border-radius: var(--bar-radius);
  font-size: var(--button-icon-size);
  position: relative;

  &::before {
    background: var(--lozenge-background);
    border-radius: var(--lozenge-radius);
    content: ' ';
    display: block;
    height: var(--lozenge-size);
    inset: var(--lozenge-inset);
    position: absolute;
    transition: translate var(--lozenge-duration);
    width: var(--lozenge-size);
  }
}

button {
  align-items: center;
  background: var(--button-background);
  border: var(--button-border);
  color: var(--button-color);
  cursor: pointer;
  display: inline-flex;
  font-size: inherit;
  padding: var(--button-padding);
  position: relative;
  transition-duration: var(--lozenge-duration);
  transition-property: opacity, color;
}

.icon-slot::slotted(*) {
  width: 1em;
  height: 1em;
  pointer-events: none;
}

#dark {
  opacity: 0.5;
}

#light {
  opacity: 1;
}

:host([data-theme='dark']) {
  #switch::before {
    translate: 100%;
  }

  #dark {
    opacity: 1;
  }

  #light {
    opacity: 0.5;
  }
}
`);var x=w,f=class extends HTMLElement{static register(t="theme-switch"){customElements.define(t,this)}#t=[];connectedCallback(){let{darkLabel:t="Dark",label:e="Theme mode",lightLabel:o="Light"}=this.dataset,n=this.#e();this.dataset.theme=n;let i=n==="dark"?"true":"false",a=n==="light"?"true":"false",s=document.createElement("template");s.innerHTML=`<slot><div id="switch" part="button-bar" role="group" aria-label="${e}"><button id="light" part="button light-button" type="button" aria-label="${o}" aria-pressed="${a}" value="light"><slot name="light-icon" class="icon-slot"><svg aria-hidden="true" part="icon light-icon" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg></slot></button> <button id="dark" part="button dark-button" type="button" aria-label="${t}" aria-pressed="${i}" value="dark"><slot name="dark-icon" class="icon-slot"><svg aria-hidden="true" part="icon dark-icon" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></slot></button></div></slot>`;let l=this.attachShadow({mode:"open"});l.appendChild(s.content.cloneNode(!0)),l.adoptedStyleSheets.push(x);let d=this.shadowRoot.querySelector("slot");this.#t=Array.from(d.querySelectorAll("button[value]")),d.addEventListener("slotchange",r=>{this.#t=r.target.assignedElements().flatMap(c=>c instanceof HTMLButtonElement&&c.value!==void 0?[c]:Array.from(c.querySelectorAll("button[value]")))}),d.addEventListener("click",r=>this.#o(r)),d.addEventListener("change",r=>this.#o(r))}disconnectedCallback(){this.#t.length=0}#e(){let{theme:t}=this.dataset;return t||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"")}#o(t){let{strategy:e,eventName:o="themeSwitch"}=this.dataset,n=t.target instanceof HTMLButtonElement?t.target:t.target.closest("button"),i=t.target.value??n?.value;if(i&&i!==this.dataset.theme&&this.dispatchEvent(new CustomEvent(o,{bubbles:!0,cancelable:!0,detail:{theme:i}}))){let a=n??t.target;this.#a()?document.startViewTransition(()=>this.#n(e,i)).ready.then(()=>this.#i(a)).catch(()=>{}):this.#n(e,i)}}#n(t,e){t==="class"?(document.documentElement.classList.contains(this.dataset.theme)&&document.documentElement.classList.remove(this.dataset.theme),document.documentElement.classList.add(e)):t==="attribute"&&(document.documentElement.dataset.theme=e),this.dataset.theme=e,this.#t.length>1&&this.#t.forEach(o=>o.setAttribute("aria-pressed",o.value===e))}#a(){return this.dataset.transition!==void 0&&typeof document.startViewTransition=="function"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}#r(){let t=getComputedStyle(this).getPropertyValue("--ts-transition-duration").trim(),e=parseFloat(t);return Number.isNaN(e)?500:t.endsWith("ms")?e:e*1e3}#i(t){let{left:e,top:o,width:n,height:i}=t.getBoundingClientRect(),a=e+n/2,s=o+i/2,l=Math.hypot(Math.max(a,window.innerWidth-a),Math.max(s,window.innerHeight-s)),d={duration:this.#r(),easing:"ease-out"},r={opacity:[1,1],mixBlendMode:["normal","normal"]};document.documentElement.animate(r,{...d,pseudoElement:"::view-transition-old(root)"}),document.documentElement.animate({clipPath:[`circle(0 at ${a}px ${s}px)`,`circle(${l}px at ${a}px ${s}px)`],...r},{...d,pseudoElement:"::view-transition-new(root)"})}};function k(t){let e="";t&&(e=t.endsWith("-")?t:`${t}-`),b.register(`${e}back-to-top`),m.register(`${e}copy-to-clipboard`),v.register(`${e}share-button`),f.register(`${e}theme-switch`)}k();})();
//# sourceMappingURL=min.js.map
