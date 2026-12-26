export function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error("Missing element #" + id);
  }
  return node as T;
}

export function optionalEl<T extends HTMLElement>(id: string): T | null {
  const node = document.getElementById(id);
  if (node === null) return null;
  if (!(node instanceof HTMLElement)) {
    throw new Error("Unexpected element #" + id);
  }
  return node as T;
}

export function inputEl(id: string): HTMLInputElement {
  const node = el<HTMLElement>(id);
  if (!(node instanceof HTMLInputElement)) {
    throw new Error("Expected input #" + id);
  }
  return node;
}

export function closestFromEvent(event: Event, selector: string): Element | null {
  const target = event.target;
  if (!(target instanceof Element)) return null;
  return target.closest(selector);
}

export function attr(element: Element, name: string): string {
  const value = element.getAttribute(name);
  if (value === null) {
    throw new Error("Missing attribute " + name);
  }
  return value;
}
