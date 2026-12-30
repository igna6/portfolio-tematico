import { PROJECTS_DATA } from '../../data/portfolioData';

/**
 * Única fuente de verdad del recorrido. Las unidades son pantallas de scroll:
 * la cámara, las luces, las tarjetas, el mapa y la navegación leen de acá.
 */
const perProject = 1.05;
const forestLen = 0.7 + PROJECTS_DATA.length * perProject;

const forestFrom = 3.2;
const moriaFrom = forestFrom + forestLen;
const ereborFrom = moriaFrom + 2.1;
export const TRAVEL = ereborFrom + 1.5;
export const PAGES = TRAVEL + 1;
export const FADE = 0.2;

// from/to: tramo del bioma · ui: tramo en que se ve su tarjeta · stop: destino de la navegación
export const CHAPTERS = [
    { id: 'shire', label: 'I · Inicio', from: 0, to: forestFrom, ui: [1.35, forestFrom - 0.32], stop: 2.2 },
    { id: 'forest', label: 'II · Proyectos', from: forestFrom, to: moriaFrom, ui: [forestFrom + 0.32, moriaFrom - 0.3], stop: forestFrom + 0.35 + perProject * 0.5 },
    { id: 'moria', label: 'III · Skills', from: moriaFrom, to: ereborFrom, ui: [moriaFrom + 0.4, ereborFrom - 0.3], stop: moriaFrom + 1.2 },
    { id: 'erebor', label: 'IV · Contacto', from: ereborFrom, to: TRAVEL + 0.01, ui: [ereborFrom + 0.5, TRAVEL + 1], stop: TRAVEL },
];
export const MAP_END = 0.9;

export const projectStop = (i) => forestFrom + 0.35 + (i + 0.5) * perProject;
export const projectAt = (u) => Math.min(PROJECTS_DATA.length - 1, Math.max(0, Math.floor((u - forestFrom - 0.35) / perProject)));
export const chapterAt = (u) => {
    for (let i = CHAPTERS.length - 1; i > 0; i--) if (u >= CHAPTERS[i].from) return i;
    return 0;
};
/** Tramo local en el que la cámara se detiene frente al proyecto i */
export const projectLocal = (i) => (projectStop(i) - forestFrom) / forestLen;
export const projectSpan = perProject / forestLen;
