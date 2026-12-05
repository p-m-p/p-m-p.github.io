---
title: Practical web component reactivity patterns
description:
  The web platform provides us with all the tools we need to apply reactivity to
  our web components. Let's explore some reactive programming patterns we can
  use in everyday scenarios to build interactive web pages and applications.
date: 2024-11-24
tags:
  - posts
  - web components
  - javascript
  - html
script: /practical-web-component-reactivity-patterns/index.js
social_card: practical-web-component-reactivity-patterns.jpg
---

## Keeping HTML element attributes and properties in sync

If you've worked with HTML elements previously you'll likely be aware that
attributes declared on an element have no default mechanism to reflect their
value to properties on the underlying object in JavaScript. While this [isn't
true for all elements and attributes][reflected-attributes] it makes sense
because object properties can represent any type of data and attributes are
always represented as strings. Let's look at how we can keep attribute and
property values in sync for situations that warrant it.

### The HTMLElement dataset

The element [`dataset`][dataset] allows attributes to be set either from HTML in
the `data-*` format or via the object property in JavaScript. Take the
`activePage` property of the `PageFlip` element that we'll cover later in the
article as an example. We could use the elements `dataset` to store it and
provide an initial value in the HTML declaration.

{% example "practical-web-component-reactivity-patterns/01-the-htmlelement-dataset.html" %}

If we set the value of the active page from JavaScript then it is reflected to
the attribute in the HTML. You'll notice that the conversion between camel
casing and hyphens is handled for us but because the `dataset` is represented as
a `DomStringMap` it doesn't provide us any control over how the values are
stored and exposed&mdash;it's always a string.

{% example "practical-web-component-reactivity-patterns/02-the-htmlelement-dataset.js" %}

This isn't perfect but it works fine for simple scenarios. Let's improve the
solution by defining our own custom attribute and property.

### Custom element attributes and properties

Rather than use the element `dataset` we can implement our own attributes and
provide getter and setter functions to expose them as properties. Doing this
provides us with full control over how the data is stored, provides better
encapsulation and more control over how the element will react to changes. To
implement this reactivity pattern we will observe attributes for changes by
listing them in the static `observedAttributes` property (this could be applied
to `data-*` attributes too). We then implement the
[`attributeChangedCallback`][attribute-changes] method to be notified about
value changes and update the state accordingly.

Here's an example of this in the `PageFlip` element. We only want to update the
attribute value in the HTML if it is already declared by conditionally calling
`setAttribute` from the setter function and letting the callback handle updating
the property value.

{% example "practical-web-component-reactivity-patterns/03-custom-element-attributes-and-properties.js", "class" %}

## Reacting to changes in sub-components

Custom elements ([Web Components][web-components], I'll refer to them as
components for the rest of the article) can define [slots][templates-and-slots]
to inject content into the component tree at specified locations. I won't
include the full implementation of each component here but you can [view the
code][code-examples] for the examples. When the element or elements in the slot
update we may need to react to this change, let's explore some ways to deal with
this reactivity pattern.

We'll implement a pagination component that provides controls for navigating
through a list of pages. It'll need a template that defines the structure of the
component with a default slot (the one that isn't named) to hold the pages,
buttons to navigate to the next and previous page and a status indicator that
displays the active page number alongside the total number of pages.

{% example "practical-web-component-reactivity-patterns/04-reacting-to-changes-in-sub-components.html" %}

The component needs to react to changes in the default slot to set the total
number of pages in the status label. It also needs to set and show the active
page when pressing the buttons to navigate.

### Using the slotchange event to react to updates

Whenever elements are assigned to a slot a `slotchange` event is dispatched. By
adding an event listener for these we can update the status indicator to show
the total number of pages. This may only happen once when the document is first
loaded or multiple times depending on how the pages are displayed.

Let's start with a basic implementation of the pagination component. We'll add
an event listener for the slot change and display the active page by setting the
CSS display property of the pages.

{% example "practical-web-component-reactivity-patterns/05-using-the-slotchange-event-to-react.js", "class" %}

<div class="code-demo">
  <my-pagination class="pagination" aria-roledescription="carousel" aria-label="Example pagination container">
    <div class="page" role="group">Page one</div>
    <div class="page" role="group">Page two</div>
    <div class="page" role="group">Page three</div>
  </my-pagination>
</div>

This already works well to update the status indicator and display the active
page. Next we'll add a component that animates the page changes and look at how
we handle inter-component reactivity.

### Using events for web component interactivity

If we move the responsibility of displaying the active page with an animation to
a new `PageFlip` component we'll need it to provide a way to notify the
`Pagination` component of changes to update the status indicator.

The `PageFlip` component will expose an `activePage` property (we saw this
earlier) to control the visible page when the navigation buttons are clicked.
For the reactivity pattern we'll use a [custom event][custom-event] named
`pagechange` that is dispatched when the active page or total number of pages
changes. The event is set to bubble so we can apply the listener to the slot
element and not to the `PageFlip` component directly.

{% example "practical-web-component-reactivity-patterns/06-using-events-for-web-component-interactivity.js", "class" %}

Adding the page flip means the default slot now plays host to this component and
the slot change event we used previously will be dispatched only when this
element is assigned.

{% example "practical-web-component-reactivity-patterns/07-using-events-for-web-component-interactivity.html" %}

We'll update the `Pagination` component to remove the page display functionality
and add the `pagechange` event listener. This component is simpler now and only
responsible for navigating pages and setting the status indicator label.

{% example "practical-web-component-reactivity-patterns/08-using-events-for-web-component-interactivity.js", "class" %}

<my-pagination-event class="pagination" aria-roledescription="carousel" aria-label="Example pagination container with animation">
  <my-page-flip active-page="0">
    <div class="page" role="group">Page one</div>
    <div class="page" role="group">Page two</div>
    <div class="page" role="group">Page three</div>
  </my-page-flip>
</my-pagination-event>

Events are fundamental to how we build user interfaces on the web with all kinds
of existing events. By applying this pattern to our own components we are able
to split our applications into discrete parts that can be combined together to
create rich user experiences.

### Using a MutationObserver to react to sub component updates

Sometimes, we might not have an event like `pagechange` available. Maybe we have
to deal with integrating a new feature into a legacy codebase or use a third
party library we have no control over. In these scenarios we can achieve a
similar result with a [`MutationObserver`][mutation-observer] to observe changes
to the attributes and children of the element.

This approach here will rely on the `active-page` attribute correctly reflecting
the `activePage` property value and some confidence that the list of pages are
the elements direct children (although, we could also apply the observer to the
entire element subtree).

Here's what the `Pagination` component would look like if we updated it to use a
`MutationObserver` to control the status indicator instead of the `pagechange`
event.

{% example "practical-web-component-reactivity-patterns/09-using-a-mutationobserver-to-react-to.js", "class" %}

## Takeaway

Custom events are a power tool for implementing components that both work in
isolation and can be combined to create dynamic applications for the web.
Consider also the encapsulation of state through the use of custom property
getters and setters and a pragmatic approach of reflecting this to attribute
values and we have some solid patterns for adding reactivity to our component
development.

[reflected-attributes]:
  https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes#content_versus_idl_attributes
[attribute-changes]:
  https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements#responding_to_attribute_changes
[templates-and-slots]:
  https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_templates_and_slots
[dataset]: https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
[code-examples]:
  https://github.com/p-m-p/p-m-p.github.io/tree/main/js/practical-web-component-reactivity-patterns
[web-components]:
  https://developer.mozilla.org/en-US/docs/Web/API/Web_components
[custom-event]: https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent
[mutation-observer]:
  https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver

<style>
.pagination {
  height: 300px;
  margin: 0 0 1rem;
  &:not(:defined) {
    display: none;
  }
}
.page {
  align-items: center;
  background: white;
  border: solid 2px gray;
  color: black;
  font-weight: bold;
  inset: 0;
  justify-content: center;
  padding: 1rem;
  position: absolute;
  z-index; 1;
  &:nth-child(1) {
    z-index: 2;
  }
}
my-page-flip {
  display: block;
  overflow: hidden;
  position: relative;
  width: 100%;
  height: 100%;
}
</style>
<template id="pagination-tmpl">
  <style>
    :host {
      display: grid;
      grid-template:
        "pages pages" 1fr
        "status controls" auto;
      gap:0.5rem;
    }
    #pages {
      grid-area: pages;
      position: relative;
    }
    #status {
      align-self: center;
      font-size: 0.875rem;
      grid-area: status;
      justify-self: left;
    }
    #controls {
      grid-area: controls;
      justify-self: right;
    }
    button {
      background: light-dark(rgb(255 255 255 / 50%), rgb(255 255 255 / 10%));
      border: solid 1px light-dark(rgb(0 0 0 / 20%), rgb(255 255 255 / 20%));
      border-radius: 0.25rem;
      color: inherit;
      font-size: 0.875rem;
      font-weight: 500;
      margin: 0 0 0 0.5rem;
      padding: 0.5rem 1rem;
    }
  </style>
  <div id="pages">
    <slot></slot>
  </div>
  <div id="status"><!-- Page 1 of n --></div>
  <div id="controls">
    <button id="prev" aria-controls="pages">Previous</button>
    <button id="next" aria-controls="pages">Next</button>
  </div>
</template>
