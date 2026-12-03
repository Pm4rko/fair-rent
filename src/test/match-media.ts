/** Replaces window.matchMedia (missing in jsdom) with fixed answers per query; unknown queries do not match. */
export function mockMatchMedia(answers: Record<string, boolean> = {}) {
  window.matchMedia = (query: string) =>
    ({
      matches: answers[query] ?? false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
