type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * Opens the language sheet. It lives at the root of the app, above the
 * navigator: a new language rebuilds every screen, and a sheet on one of them
 * would go with it.
 */
export function requestOpenLanguageSheet() {
  listeners.forEach((listener) => listener());
}

export function subscribeOpenLanguageSheet(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
