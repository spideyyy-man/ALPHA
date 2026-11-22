/// <reference types="vite/client" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

interface AlphaDebugApi {
  goTo: (id: string, opts?: { immediate?: boolean }) => void;
  focusProduct: (id: string) => void;
}

interface Window {
  __alpha?: AlphaDebugApi;
  lenis?: {
    scrollTo: (target: string | number | HTMLElement, options?: Record<string, unknown>) => void;
    stop: () => void;
    start: () => void;
  };
}
