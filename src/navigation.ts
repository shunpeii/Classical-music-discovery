// Only entries created during this app session are eligible for an in-app Back.
const session = Math.random().toString(36).slice(2);
const key = 'preludeNavigation';
export function navigate(route: string) {
  if ((window.location.hash.slice(1) || 'home') === route) return;
  const previous = history.state?.[key];
  const depth = previous?.session === session ? previous.depth : 0;
  history.pushState({ [key]: { session, depth: depth + 1 } }, '', '#' + route);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
export function goBack(fallback: string) {
  const entry = history.state?.[key];
  if (entry?.session === session && entry.depth > 0) history.back();
  else {
    history.replaceState(null, '', '#' + fallback);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}
