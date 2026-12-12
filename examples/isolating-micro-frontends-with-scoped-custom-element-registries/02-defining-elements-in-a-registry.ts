// An element's class, with the tag name it's defined as and the elements it
// renders
export interface ElementClass extends CustomElementConstructor {
  tagName: string;
  dependencies?: ElementClass[];
}

export function defineElements(
  registry: CustomElementRegistry,
  elements: ElementClass[],
) {
  for (const element of elements) {
    if (!registry.get(element.tagName)) {
      registry.define(element.tagName, element);
    }
    defineElements(registry, element.dependencies ?? []);
  }
}
