/** Resolve public assets against Vite's base, including GitHub Pages subdirectories. */
export function assetUrl(path: string): string {
  return new URL(path.replace(/^\/+/, ''), new URL(import.meta.env.BASE_URL, document.baseURI))
    .href;
}
