import { useEffect, useRef, useState } from 'react';

export function navigate(route: string) {
  window.location.hash = route;
}
const readRoute = () => window.location.hash.slice(1) || 'home';
export function useHashRoute(ready: boolean) {
  const [route, setRoute] = useState(readRoute);
  const positions = useRef(new Map<string, number>());
  const current = useRef(route);
  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    function onHashChange() {
      positions.current.set(current.current, window.scrollY);
      current.current = readRoute();
      setRoute(current.current);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      history.scrollRestoration = previousRestoration;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const frame = requestAnimationFrame(() =>
      window.scrollTo(0, positions.current.get(route) ?? 0),
    );
    return () => cancelAnimationFrame(frame);
  }, [route, ready]);
  return route;
}
