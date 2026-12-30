import React, { useEffect, useRef, useState } from 'react';

/**
 * ESCENARIO 2D COMPARTIDO
 * Cada reino se dibuja en UN solo SVG con un único sistema de coordenadas (1440 x 900).
 * - Los objetos se apoyan en el terreno con las funciones de relieve de cada escena, no con
 *   porcentajes de pantalla: así siguen alineados en cualquier resolución.
 * - El encuadre siempre conserva el suelo (y = 900). En pantallas angostas recorta alrededor
 *   de `focalX` en lugar de cortar por el centro.
 */
export const STAGE_W = 1440;
export const STAGE_H = 900;

function computeView(focalX, portraitZoom) {
    const aspect = (window.innerWidth || STAGE_W) / (window.innerHeight || STAGE_H);
    if (aspect >= STAGE_W / STAGE_H) {
        const h = STAGE_W / aspect;
        return { x: 0, y: STAGE_H - h, w: STAGE_W, h, portrait: false };
    }
    // En vertical se aleja la cámara: queda cielo libre arriba para el texto.
    const portrait = aspect < 0.8;
    const h = STAGE_H * (portrait ? portraitZoom : 1);
    const w = h * aspect;
    const x = Math.max(0, Math.min(STAGE_W - w, focalX - w / 2));
    return { x, y: STAGE_H - h, w, h, portrait };
}

export function useStageView(focalX = STAGE_W / 2, portraitZoom = 1) {
    const [view, setView] = useState(() => computeView(focalX, portraitZoom));
    useEffect(() => {
        const onResize = () => setView(computeView(focalX, portraitZoom));
        onResize();
        window.addEventListener('resize', onResize, { passive: true });
        return () => window.removeEventListener('resize', onResize);
    }, [focalX, portraitZoom]);
    return view;
}

/** Contenedor de la escena: aplica el encuadre y pausa las animaciones fuera de pantalla. */
export function Stage({ view, background, children }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        if (!ref.current || typeof IntersectionObserver === 'undefined') return undefined;
        const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
            rootMargin: '10% 0px',
        });
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${visible ? '' : 'stage-paused'}`}
            style={{ background }}
            aria-hidden="true"
        >
            <svg
                viewBox={`${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`}
                preserveAspectRatio="xMidYMax slice"
                className="absolute inset-0 w-full h-full"
                fill="none"
            >
                {children}
            </svg>
        </div>
    );
}

/** Capa de paralaje: todo lo que contiene se mueve junto, con su propio terreno. */
export function Layer({ x = 0, y = 0, opacity, children }) {
    return (
        <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} opacity={opacity}>
            {children}
        </g>
    );
}

/** Convierte una función de relieve y(x) en un polígono de terreno cerrado (o solo su cresta). */
export function ridgePath(fn, { from = -160, to = 1600, step = 16, base = 1000, open = false } = {}) {
    let d = '';
    for (let x = from; x <= to; x += step) d += `${d ? 'L' : 'M'}${x} ${fn(x).toFixed(1)} `;
    return open ? d : `${d}V${base} H${from} Z`;
}

/** Franja entre dos relieves (senderos, cornisas). */
export function bandPath(top, bottom, { from = -160, to = 1600, step = 16 } = {}) {
    let d = '';
    for (let x = from; x <= to; x += step) d += `${d ? 'L' : 'M'}${x} ${top(x).toFixed(1)} `;
    for (let x = to; x >= from; x -= step) d += `L${x} ${bottom(x).toFixed(1)} `;
    return `${d}Z`;
}

/** Campana suave para levantar una loma de alto `h` centrada en `c`. */
export const bump = (x, c, w, h) => h * Math.exp(-(((x - c) / w) ** 2));

/** Números pseudoaleatorios estables, para que la escena sea idéntica en cada render. */
export function seeded(seed) {
    let s = seed;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

/** Partículas vivas (luciérnagas, chispas, hojas) distribuidas dentro de una caja. */
export function Motes({ n, seed, box, color, r = 2, kind = 'firefly' }) {
    const rand = seeded(seed);
    return (
        <g>
            {Array.from({ length: n }, (_, i) => {
                const x = box[0] + rand() * box[2];
                const y = box[1] + rand() * box[3];
                const size = r * (0.6 + rand() * 0.8);
                const dur = (kind === 'leaf' ? 11 : 5) + rand() * 7;
                const style = { animationDuration: `${dur.toFixed(1)}s`, animationDelay: `${(-rand() * 18).toFixed(1)}s` };
                const fill = Array.isArray(color) ? color[i % color.length] : color;
                return (
                    <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                        <g className={`rig-mote-${kind}`} style={style}>
                            {kind === 'leaf' ? (
                                <path d={`M0 0 Q${size * 2} ${-size * 1.6} ${size * 4} 0 Q${size * 2} ${size * 1.6} 0 0 Z`} fill={fill} />
                            ) : (
                                <>
                                    <circle r={size * 3.2} fill={fill} opacity="0.16" />
                                    <circle r={size} fill={fill} />
                                </>
                            )}
                        </g>
                    </g>
                );
            })}
        </g>
    );
}

/** Llama en dos tonos con su base en (0, 0). */
export function Flame({ scale = 1, fast = false }) {
    return (
        <g transform={`scale(${scale})`}>
            <g className={fast ? 'rig-flame-fast' : 'rig-flame'}>
                <path d="M-13 0 C-18 -17 -5 -25 -2 -44 C8 -33 18 -17 13 0 Z" fill="#ea6a1a" />
                <path d="M-8 0 C-10 -12 -2 -18 0 -30 C6 -21 11 -11 8 0 Z" fill="#fbbf24" />
                <path d="M-4 0 C-5 -7 -1 -10 0 -16 C3 -11 5 -6 4 0 Z" fill="#fff3c8" />
            </g>
        </g>
    );
}
