let isOpen = false;

export function isConcreteConfigOpen() {
  return isOpen;
}

export function setConcreteConfigOpen(open: boolean) {
  isOpen = open;
}