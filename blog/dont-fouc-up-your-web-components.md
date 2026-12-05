---
title: Don't FOUC up your web components
description:
  A flash of unstyled content (FOUC) doesn't just look bad, it could be hurting
  your core web vital score. Let's look at how to use progressive enhancement in
  web components to prevent such a FOUC up.
date: 2024-12-20
social_card: dont-fouc-up-your-web-components.jpg
tags:
  - posts
  - web components
  - javascript
  - html
---

## What is FOUC and how does it apply to web components?

A [flash of unstyled content][fouc] (FOUC) occurs when content on a web page is
visible before it has had styling applied to it. This can happen for a few
reasons, often while loading images used in the site layout, using web fonts
that either don't appear until loaded or show differently or more commonly with
JavaScript that applies styling to content already visible in the page. Web
components are susceptible to all these and introduce even more opportunity to
FOUC things up, especially with the use of Shadow DOM and slots.

I recently built the share button for my website&mdash;up in the header, feel
free to use it&mdash;that presented me with an opportunity to think about and
deal with a flash of unstyled content _and_ a [cumulative layout shift][cls].

Here's how I prevented both.

## The share button web component

The share button is a small web component that attempts to use the [native share
functionality][navigator-share] in the browser. At the time of writing this
feature has good support across browsers but I wanted to also provide a fallback
list of links as the initial content of the component. Once the share button
element upgrades, a single share button replaces the list of links.

{% example "dont-fouc-up-your-web-components/01-the-share-button-web-component.html" %}

Even after applying some styles to the list you can probably see that the share
button will take up less vertical space. When the button replaces the links the
page beneath the header will shift upwards and cause a cumulative layout shift.

<copy-to-clipboard data-url="/img/blog/dont-fouc-up-your-web-components/cls-comparison.png" class="ctc-image">
  <figure>
    <img src="/img/blog/dont-fouc-up-your-web-components/cls-comparison.png" alt="Diagram that shows how the layout shift between the list of links and share button makes the page content move upwards">
    <figcaption>
      Cumulative layout shift between the fallback links and share button
    </figcaption>
  </figure>
</copy-to-clipboard>

### How to fix cumulative layout shift

To avoid the layout shift entirely the list of fallback links needs to occupy
the same amount of vertical space as the share button. I could have tried to
display the list items inline but that wouldn't go any way to resolving a flash
of unstyled content, the links swapping to the button. To solve both issues I
made the fallback work in a similar way to the share button by using a popover
to display the links with a button as the trigger.

{% exampleDiff "dont-fouc-up-your-web-components/01-the-share-button-web-component.html", "dont-fouc-up-your-web-components/02-how-to-fix-cumulative-layout-shift.html" %}

Now if for some reason the browser doesn't support the native share
functionality or the web component isn't yet connected, clicking the button
displays the popover with the fallback list of links. The only issue now is that
the fallback content duplicates the button in the web component, let's fix it.

### Using a named slot to share the button

I could have shared the CSS to style both buttons but it seemed better yet to
share the button itself. To share the button I added a shadow root to the
component with a single named slot in which to place the button.

{% example "dont-fouc-up-your-web-components/03-using-a-named-slot-to-share.js", "class" %}

Add the slot attribute to the button.

{% exampleDiff "dont-fouc-up-your-web-components/02-how-to-fix-cumulative-layout-shift.html", "dont-fouc-up-your-web-components/04-using-a-named-slot-to-share.html" %}

Now when the `share-button` element upgrades, clicking the button no longer
displays the popover and only uses the native share functionality.

I've packaged the share button into a [shared component][package] you can easily
use in your own website.

## Handling FOUC without a fallback

The approach used to build the share button is one of [progressive
enhancement][progressive-enhancement]. If the component does not have
appropriate fallback or initial content then other options can prevent the flash
of unstyled content.

### Hiding undefined elements

A quick search, or prompt to your _trusted_ AI, on this subject will likely lead
you to the `:defined` CSS selector.

{% example "dont-fouc-up-your-web-components/05-hiding-elements-until-they-are-defined.css" %}

It's a valid approach but the potential for a cumulative layout shift is still
present. You could toggle the `visibility` or `opacity` of the component instead
but if the dimensions change when it becomes defined it will probably still
cause a significant layout shift.

### Declarative Shadow DOM

With [Declarative Shadow DOM][declarative-shadow-dom] you can render the
component from a template that the browser attaches to the element's shadow root
when it parses the component HTML. Taking the share button example, the
component could encapsulate the fallback content and button styling. The
component can then replace the button functionality with the native share API
call or do nothing and maintain the fallback.

{% example "dont-fouc-up-your-web-components/06-declarative-shadow-dom.html" %}

This approach is probably more useful for content that is important for SEO as
you can render it in HTML but only display it once the component upgrades. There
won't be any issue with FOUC (unless the browser doesn't support Declarative
Shadow DOM) but you still need to consider the potential for CLS.

[fouc]: https://en.wikipedia.org/wiki/Flash_of_un-styled_content
[navigator-share]:
  https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share
[cls]: https://web.dev/articles/cls
[popover]:
  https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/popover
[progressive-enhancement]:
  https://www.gov.uk/service-manual/technology/using-progressive-enhancement
[defined]: https://developer.mozilla.org/en-US/docs/Web/CSS/:defined
[declarative-shadow-dom]: https://web.dev/articles/declarative-shadow-dom
[package]: https://github.com/p-m-p/parsonic?tab=readme-ov-file#share-button
