// Fuente única de verdad para el progreso amortiguado del scroll (0..1).
// Evita condiciones de carrera con el damping interno de ScrollControls de Drei.
export const scrollStore = {
    progress: 0
};
