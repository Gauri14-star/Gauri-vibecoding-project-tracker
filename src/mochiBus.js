// Tiny event bus so any part of the app can tell Mochi what just happened.
// Usage: mochi('done', { title }) -> Mochi reacts (animation + sound + speech bubble).
export function mochi(type, detail = {}) {
  window.dispatchEvent(new CustomEvent('mochi', { detail: { type, ...detail } }));
}

export function onMochi(handler) {
  const fn = (e) => handler(e.detail);
  window.addEventListener('mochi', fn);
  return () => window.removeEventListener('mochi', fn);
}
