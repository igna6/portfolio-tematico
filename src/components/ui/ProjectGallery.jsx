import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Galería horizontal fija de proyectos (Acto II, Lothlórien).
 * El scroll vertical enciende la primera pantalla como un televisor antiguo y después
 * desplaza las pantallas en horizontal. Cada una se disuelve en una trama de puntos al salir.
 */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const IGNITE_FROM = 0.08;
const IGNITE_TO = 0.19;
const TRAVEL_FROM = 0.2;
const TRAVEL_LEN = 0.72;
const LAST_DWELL = 0.35; // tramo extra para recorrer la última pantalla
const DOT = 14; // paso de la trama de puntos, en px

// Fase del acto (0..1) en la que el proyecto `index` queda quieto en el centro
export function galleryPhaseFor(index, total) {
    return TRAVEL_FROM + (index / (total - 1 + LAST_DWELL)) * TRAVEL_LEN;
}

function computeLayout() {
    const vw = document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || 800;
    const stacked = vw < 900 && vh > vw;
    const short = vh < 520;
    if (stacked) {
        const screenW = Math.max(220, Math.min(vw - 48, (vh - 424) * 1.6));
        return { stacked, short, screenW, infoW: screenW, inner: 0, gap: 28, left: (vw - screenW) / 2, base: vw < 640 ? 400 : 520 };
    }
    const infoW = Math.max(210, Math.min(330, vw * 0.225));
    const screenW = Math.max(280, Math.min(vw * 0.56, (vh - (short ? 104 : 250)) * 1.6));
    const inner = Math.max(24, vw * 0.03);
    const gap = Math.max(36, vw * 0.05);
    // La pantalla activa y su ficha quedan a la izquierda, con la siguiente asomando
    const left = Math.max(vw * 0.06, (vw - screenW - infoW - inner - gap) / 2 - vw * 0.02);
    return { stacked, short, screenW, infoW, inner, gap, left, base: 520 };
}

function useGalleryLayout() {
    const [layout, setLayout] = useState(computeLayout);
    useEffect(() => {
        const onResize = () => setLayout(computeLayout());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);
    return layout;
}

function useReducedMotion() {
    const query = '(prefers-reduced-motion: reduce)';
    const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const onChange = () => setReduced(mq.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    return reduced;
}

function ElvenCorner({ className }) {
    return (
        <svg viewBox="0 0 48 48" className={`pointer-events-none absolute z-20 w-9 h-9 sm:w-12 sm:h-12 ${className}`} fill="none" aria-hidden="true">
            <path d="M3 46 V18 Q3 3 18 3 H46" stroke="#e5b869" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M9 34 Q8 9 34 9" stroke="#e5b869" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
            <path d="M4 4 Q15 5 18 18 Q5 15 4 4 Z" fill="#0c120e" stroke="#f3d9b1" strokeWidth="1.1" />
            <path d="M5 5 L15 15" stroke="#f3d9b1" strokeOpacity="0.7" strokeWidth="0.8" />
        </svg>
    );
}

function ScreenContent({ card, layout, scrollT }) {
    const { screenW, base } = layout;
    const screenH = screenW / 1.6;
    if (card.shot) {
        const imgH = (screenW * card.shot.height) / card.shot.width;
        return (
            <img
                src={card.shot.src}
                alt={card.shot.alt}
                width={card.shot.width}
                height={card.shot.height}
                draggable="false"
                className="block w-full h-auto max-w-none select-none"
                style={{ transform: `translate3d(0, ${(-Math.max(0, imgH - screenH) * scrollT).toFixed(1)}px, 0)` }}
            />
        );
    }
    // Las vistas dibujadas en código se escalan completas para llenar la pantalla
    return (
        <div className="gallery-mock origin-top-left" style={{ width: base, transform: `scale(${screenW / base})` }}>
            {card.preview}
        </div>
    );
}

function CardLink({ card, onPrefetch3D }) {
    const className =
        'cta-dual inline-flex items-center gap-1.5 min-h-11 font-editorial text-sm font-semibold text-[#fff8eb] hover:text-[#6ee7b7] cursor-pointer';
    const inner = (
        <>
            <span className="whitespace-nowrap">{card.linkLabel}</span>
            <span className="dual-icon-box dir-diag">
                <ArrowUpRight className="w-4 h-4 icon-primary" />
                <ArrowUpRight className="w-4 h-4 icon-clone" />
            </span>
        </>
    );
    return card.onAction ? (
        <button type="button" onClick={card.onAction} onMouseEnter={onPrefetch3D} className={className}>{inner}</button>
    ) : (
        <a href={card.href} target="_blank" rel="noreferrer" className={className}>{inner}</a>
    );
}

export function ProjectGallery({ cards, progress, onJump, onPrefetch3D }) {
    const layout = useGalleryLayout();
    const reduced = useReducedMotion();
    const { stacked, short, screenW, infoW, inner, gap, left } = layout;
    const total = cards.length;
    const screenH = screenW / 1.6;
    const step = stacked ? screenW + gap : screenW + inner + infoW + gap;

    // Recorrido con pausa: cada proyecto se queda quieto un tramo antes de avanzar
    const raw = clamp01((progress - TRAVEL_FROM) / TRAVEL_LEN) * (total - 1 + LAST_DWELL);
    const cell = Math.min(total - 1, Math.floor(raw));
    const moved = cell >= total - 1 ? total - 1 : cell + smoothstep(0.3, 0.88, raw - cell);
    const pos = reduced ? Math.round(moved) : moved;
    const active = Math.round(pos);

    // Encendido: punto de luz -> línea -> barra -> imagen
    const ig = reduced ? 1 : clamp01((progress - IGNITE_FROM) / (IGNITE_TO - IGNITE_FROM));
    const lineT = smoothstep(0, 0.35, ig);
    const openT = smoothstep(0.32, 0.72, ig);
    const flash = 1 - smoothstep(0.5, 0.94, ig);
    const restIn = smoothstep(0.8, 1, ig);

    return (
        <div className="relative z-20 w-full h-full flex flex-col justify-center pt-16" role="region" aria-label="Galería de proyectos">
            {/* Resplandor del color de cada proyecto */}
            {cards.map((card, i) => {
                const near = clamp01(1 - Math.abs(i - pos)) * restIn;
                return near > 0.01 ? (
                    <div
                        key={card.id}
                        className="pointer-events-none absolute inset-0"
                        style={{
                            opacity: near * 0.24,
                            background: `radial-gradient(ellipse 60% 55% at ${stacked ? 50 : 38}% 56%, ${card.tint} 0%, transparent 100%)`,
                        }}
                    />
                ) : null;
            })}

            {!short && (
                <div
                    className="relative flex items-end justify-between gap-4 mb-5 md:mb-7"
                    style={{ marginLeft: left, marginRight: stacked ? left : Math.max(56, left), opacity: restIn }}
                >
                    <div className="min-w-0">
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#6ee7b7] block mb-1">
                            ACTO II · LOTHLÓRIEN
                        </span>
                        <h2 className="font-cinzel text-lg min-[380px]:text-xl sm:text-3xl whitespace-nowrap font-bold text-[#fff8eb]">Obras &amp; Proyectos</h2>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline font-mono-tech text-xs tabular-nums text-[#f3d9b1]/85 mr-1" aria-live="polite">
                            {active + 1} / {total}
                        </span>
                        <button
                            type="button"
                            onClick={() => onJump(Math.max(0, active - 1))}
                            disabled={active === 0}
                            aria-label="Proyecto anterior"
                            className="ui-pressable w-11 h-11 rounded-full border border-[#e5b869]/30 bg-black/50 hover:border-[#6ee7b7] disabled:opacity-35 disabled:cursor-default flex items-center justify-center text-[#f3d9b1] cursor-pointer"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onJump(Math.min(total - 1, active + 1))}
                            disabled={active === total - 1}
                            aria-label="Siguiente proyecto"
                            className="ui-pressable w-11 h-11 rounded-full border border-[#e5b869]/30 bg-black/50 hover:border-[#6ee7b7] disabled:opacity-35 disabled:cursor-default flex items-center justify-center text-[#f3d9b1] cursor-pointer"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            <div
                className="relative flex items-start will-change-transform"
                style={{ gap, paddingLeft: left, width: 'max-content', transform: `translate3d(${(-pos * step).toFixed(2)}px, 0, 0)` }}
            >
                {cards.map((card, i) => {
                    const rel = i - pos;
                    const dist = Math.min(1, Math.abs(rel));
                    const isActive = i === active;
                    const first = i === 0;
                    const on = first ? 1 : restIn;
                    // Al irse hacia la izquierda la imagen se deshace en puntos
                    const dissolve = reduced ? 0 : smoothstep(0.04, 0.62, -rel);
                    const dotR = (1 - dissolve) * DOT * 0.75;
                    const mask =
                        dissolve > 0.001
                            ? `radial-gradient(circle at center, #000 ${dotR.toFixed(2)}px, transparent ${(dotR + 0.7).toFixed(2)}px)`
                            : undefined;
                    const visible = Math.abs(rel) < 1.7;
                    const scrollT = reduced ? 0 : smoothstep(0.03, 0.34, raw - i);

                    return (
                        <article
                            key={card.id}
                            aria-label={card.title}
                            aria-current={isActive ? 'true' : undefined}
                            onClick={isActive ? undefined : () => onJump(i)}
                            className={`shrink-0 flex ${stacked ? 'flex-col' : 'items-center'} ${isActive ? '' : 'cursor-pointer'}`}
                            style={{ gap: stacked ? 30 : inner, visibility: visible ? 'visible' : 'hidden' }}
                        >
                            <div
                                className="relative shrink-0"
                                inert={!isActive}
                                style={{
                                    width: screenW,
                                    height: screenH,
                                    opacity: on * (1 - (rel > 0 ? dist * 0.45 : 0)),
                                    transform: `perspective(1400px) rotateY(${(Math.max(-1, Math.min(1, rel)) * -7).toFixed(2)}deg) scale(${(1 - dist * 0.07).toFixed(3)})`,
                                }}
                            >
                                {/* Halo y marco */}
                                <div
                                    className="absolute -inset-2.5 sm:-inset-3 rounded-[20px] border border-[#e5b869]/30 bg-[#080b09]"
                                    style={{ opacity: first ? restIn : 1, boxShadow: `0 26px 70px rgba(0,0,0,0.8), 0 0 70px -18px ${card.tint}` }}
                                >
                                    <ElvenCorner className="-top-1 -left-1" />
                                    <ElvenCorner className="-top-1 -right-1 -scale-x-100" />
                                    <ElvenCorner className="-bottom-1 -left-1 -scale-y-100" />
                                    <ElvenCorner className="-bottom-1 -right-1 -scale-100" />
                                </div>

                                <div
                                    className="absolute inset-0 overflow-hidden rounded-xl bg-[#050706]"
                                    style={first && ig < 1 ? { clipPath: `inset(${((1 - openT) * 50).toFixed(2)}% 0 round 12px)` } : undefined}
                                >
                                    <div
                                        className="absolute inset-0"
                                        style={mask ? { maskImage: mask, WebkitMaskImage: mask, maskSize: `${DOT}px ${DOT}px`, WebkitMaskSize: `${DOT}px ${DOT}px` } : undefined}
                                    >
                                        <ScreenContent card={card} layout={layout} scrollT={scrollT} />
                                    </div>
                                    <div className="gallery-crt pointer-events-none absolute inset-0" />
                                    {first && flash > 0 && (
                                        <div className="pointer-events-none absolute inset-0 bg-[#fff6e0]" style={{ opacity: flash }} />
                                    )}
                                </div>

                                {/* Línea de luz del televisor */}
                                {first && ig > 0 && flash > 0 && (
                                    <div
                                        className="pointer-events-none absolute inset-x-0 top-1/2 h-[3px] -mt-[1.5px] rounded-full bg-[#fff6e0]"
                                        style={{
                                            transform: `scaleX(${(0.05 + lineT * 0.95).toFixed(3)})`,
                                            opacity: (1 - openT) * smoothstep(0, 0.08, ig),
                                            boxShadow: '0 0 18px 4px rgba(255,226,160,0.85), 0 0 60px 14px rgba(110,231,183,0.4)',
                                        }}
                                    />
                                )}
                            </div>

                            <div
                                className="shrink-0"
                                inert={!isActive}
                                style={{
                                    width: infoW,
                                    opacity: restIn * (1 - smoothstep(0.1, stacked ? 0.7 : 0.95, Math.abs(rel)) * (stacked ? 1 : 0.75)),
                                }}
                            >
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] block mb-2" style={{ color: card.tint }}>
                                    {card.category}
                                </span>
                                <h3 className="font-cinzel text-xl md:text-2xl xl:text-[1.75rem] font-bold leading-tight text-[#fff8eb] text-balance">
                                    {card.title}
                                </h3>
                                <p className={`font-editorial text-sm leading-relaxed text-[#d5dfd9] mt-2.5 ${short ? 'line-clamp-3' : ''}`}>{card.subtitle}</p>
                                <div className="mt-4 pt-2 border-t border-[#e5b869]/25 flex items-center justify-between gap-3">
                                    <CardLink card={card} onPrefetch3D={onPrefetch3D} />
                                    <span
                                        className="w-8 h-8 shrink-0 rotate-45 border flex items-center justify-center"
                                        style={{ borderColor: card.tint, color: card.tint }}
                                        aria-hidden="true"
                                    >
                                        <span className="-rotate-45 font-cinzel text-[11px] font-bold">{ROMAN[i]}</span>
                                    </span>
                                </div>
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#a9bab0]">{card.meta}</span>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
