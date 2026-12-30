/**
 * Estado del viaje fuera de React: el scroll no provoca renders.
 * u = pantallas de scroll recorridas (ver timeline.js).
 */
const listeners = new Set();

export const scrollStore = {
    u: 0,
    goTo: () => {},
    subscribe(fn) {
        listeners.add(fn);
        fn(scrollStore.u);
        return () => listeners.delete(fn);
    },
    set(u) {
        if (Math.abs(u - scrollStore.u) < 0.0004) return;
        scrollStore.u = u;
        listeners.forEach((fn) => fn(u));
    },
};
