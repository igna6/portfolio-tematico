import React, { useState, useEffect, useRef } from 'react';
import { scrollStore } from '../3d/scrollStore';
import { CHAPTERS, MAP_END } from '../3d/timeline';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import mapBg from '../../assets/map-bg.webp';

const PINS = [
    {
        id: 'shire',
        label: 'Punto de Partida',
        name: 'La Comarca · Hobbiton',
        desc: 'Presentación, perfil profesional y comienzo del viaje.',
        color: '#f59e0b',
        glow: 'rgba(245,158,11,0.55)',
        left: '30%',
        top: '50%',
        pulse: true
    },
    {
        id: 'forest',
        label: 'Capítulo II',
        name: 'El Bosque',
        desc: 'Galería de proyectos full stack y desarrollos destacados.',
        color: '#34d399',
        glow: 'rgba(52,211,153,0.5)',
        left: '54%',
        top: '42%'
    },
    {
        id: 'moria',
        label: 'Capítulo III',
        name: 'Minas de Moria',
        desc: 'Forja de habilidades técnicas, stack y herramientas.',
        color: '#f97316',
        glow: 'rgba(249,115,22,0.5)',
        left: '43%',
        top: '63%'
    },
    {
        id: 'erebor',
        label: 'Capítulo IV',
        name: 'Erebor',
        desc: 'Salón del Trono, contacto directo y cierre de travesía.',
        color: '#facc15',
        glow: 'rgba(250,204,21,0.5)',
        left: '72%',
        top: '35%'
    }
];

export const MapIntro = React.memo(function MapIntro() {
    const shouldReduceMotion = useReducedMotion();
    const [hoveredPin, setHoveredPin] = useState(null);

    // Coordenadas en píxeles para mover la linterna 100% en GPU (translate3d, 0 repaints de CSS background)
    const pointerPxX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth * 0.5 : 600);
    const pointerPxY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400);
    const normX = useMotionValue(0.5);
    const normY = useMotionValue(0.5);

    const springConfig = { stiffness: 130, damping: 22, mass: 0.5 };
    const smoothPxX = useSpring(pointerPxX, springConfig);
    const smoothPxY = useSpring(pointerPxY, springConfig);
    const smoothNormX = useSpring(normX, springConfig);
    const smoothNormY = useSpring(normY, springConfig);

    const parallaxX = useTransform(smoothNormX, (x) => (shouldReduceMotion ? 0 : (x - 0.5) * -16));
    const parallaxY = useTransform(smoothNormY, (y) => (shouldReduceMotion ? 0 : (y - 0.5) * -10));
    const lanternX = useTransform(smoothPxX, (x) => x - 340);
    const lanternY = useTransform(smoothPxY, (y) => y - 340);

    // El zoom del mapa se escribe directo en el DOM: scrollear no vuelve a renderizar React
    const [isVisible, setIsVisible] = useState(true);
    const rootRef = useRef(null);
    const zoomRef = useRef(null);
    useEffect(() => scrollStore.subscribe((u) => {
        const z = Math.min(1, Math.max(0, u / MAP_END));
        setIsVisible(z < 0.995);
        if (!rootRef.current || !zoomRef.current) return;
        rootRef.current.style.opacity = 1 - z * z;
        rootRef.current.style.setProperty('--map-ui', Math.max(0, 1 - z * 3.5));
        rootRef.current.inert = z > 0.25;
        zoomRef.current.style.transform = shouldReduceMotion ? 'none' : `scale3d(${1 + z * 0.75}, ${1 + z * 0.75}, 1)`;
    }), [shouldReduceMotion, isVisible]);

    useEffect(() => {
        if (shouldReduceMotion || !isVisible) return;
        let vw = window.innerWidth || 1;
        let vh = window.innerHeight || 1;

        const handleResize = () => {
            vw = window.innerWidth || 1;
            vh = window.innerHeight || 1;
        };
        const handleMove = (e) => {
            pointerPxX.set(e.clientX);
            pointerPxY.set(e.clientY);
            normX.set(e.clientX / vw);
            normY.set(e.clientY / vh);
        };

        window.addEventListener('resize', handleResize, { passive: true });
        window.addEventListener('pointermove', handleMove, { passive: true });
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('pointermove', handleMove);
        };
    }, [pointerPxX, pointerPxY, normX, normY, shouldReduceMotion, isVisible]);

    if (!isVisible) return null;

    return (
        <div
            className="absolute inset-0 z-50 overflow-hidden select-none pointer-events-none"
            ref={rootRef}
        >
            <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                ref={zoomRef}
                style={{ transformOrigin: '30% 50%' }}
            >
                {/* Mapa dimensionado a 105vw/105vh y sin filter CSS en vivo (ahorra ~50% de fill-rate en GPU) */}
                <motion.img
                    src={mapBg}
                    alt="Mapa de la Tierra Media"
                    decoding="async"
                    className="w-[106vw] h-[106vh] object-cover max-w-none"
                    style={{
                        x: parallaxX,
                        y: parallaxY,
                    }}
                    draggable={false}
                />

                {/* Tinte cálido estático + viñeta oscura (0 repaints al mover el mouse) */}
                <div
                    className="pointer-events-none absolute inset-0 z-10"
                    style={{
                        background: 'radial-gradient(circle at 50% 50%, rgba(28,19,8,0.28) 0%, rgba(6,8,13,0.82) 100%)'
                    }}
                />

                {/* 🔥 Linterna acelerada 100% por GPU con translate3d (cero recalculo de background) */}
                {!shouldReduceMotion && (
                    <motion.div
                        className="pointer-events-none fixed top-0 left-0 w-[680px] h-[680px] rounded-full z-10"
                        style={{
                            x: lanternX,
                            y: lanternY,
                            background: 'radial-gradient(circle, rgba(251,191,36,0.20) 0%, rgba(245,158,11,0.07) 42%, transparent 70%)',
                            willChange: 'transform'
                        }}
                    />
                )}

                {/* Ruta punteada de la travesía entre los 4 capítulos */}
                <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full z-15"
                    style={{ opacity: 'calc(var(--map-ui, 1) * 0.65)' }}
                >
                    <path
                        d="M 30 50 Q 42 40 54 42 Q 51 54 43 63 Q 58 52 72 35"
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="0.22"
                        strokeDasharray="0.9 0.9"
                        strokeLinecap="round"
                    />
                </svg>

                <div
                    className="pointer-events-none absolute inset-x-0 top-20 md:top-22 z-20 flex flex-col items-center text-center px-4"
                    style={{ opacity: 'var(--map-ui, 1)' }}
                >
                    <span className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.28em] text-amber-300/90 mb-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                        Travesía Interactiva 3D · Tierra Media
                    </span>
                    <h2 className="font-cinzel text-xl md:text-3xl font-bold bg-gradient-to-b from-amber-50 via-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)]">
                        Selecciona un Destino o Desliza para Viajar
                    </h2>
                </div>

                <div className="absolute inset-0 w-full h-full pointer-events-none z-20" style={{ opacity: 'var(--map-ui, 1)' }}>
                    {PINS.map((pin) => {
                        const isHovered = hoveredPin === pin.id;
                        return (
                            <button
                                key={pin.id}
                                type="button"
                                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group pointer-events-auto cursor-pointer focus:outline-none active:scale-[0.97]"
                                style={{
                                    left: pin.left,
                                    top: pin.top,
                                    transition: 'transform 160ms var(--ease-out)'
                                }}
                                onMouseEnter={() => setHoveredPin(pin.id)}
                                onMouseLeave={() => setHoveredPin(null)}
                                onFocus={() => setHoveredPin(pin.id)}
                                onBlur={() => setHoveredPin(null)}
                                onClick={() => {
                                    scrollStore.goTo(CHAPTERS.find((c) => c.id === pin.id).stop);
                                }}
                            >
                                {pin.pulse && !shouldReduceMotion && (
                                    <span
                                        className="absolute top-0 w-9 h-9 -translate-y-2.5 rounded-full animate-pulse"
                                        style={{ background: pin.glow }}
                                    />
                                )}
                                <div
                                    className="relative w-4 h-4 rounded-full border-2 border-white/90 flex items-center justify-center z-10"
                                    style={{
                                        background: `radial-gradient(circle, white 20%, ${pin.color} 80%)`,
                                        boxShadow: `0 0 ${isHovered ? '22px' : '12px'} ${pin.glow}`,
                                        transform: `scale(${isHovered ? 1.32 : 1})`,
                                        transition: 'transform 180ms var(--ease-out), box-shadow 180ms var(--ease-out)'
                                    }}
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-stone-950" />
                                </div>
                                <div
                                    className="mt-2.5 px-3.5 py-2.5 fantasy-card border rounded-2xl text-center z-10 sm:w-[178px] md:w-[210px]"
                                    style={{
                                        transformOrigin: 'top center',
                                        borderColor: pin.color + (isHovered ? 'bb' : '50'),
                                        transform: `scale(${isHovered ? 1.03 : 0.97}) translateY(${isHovered ? -2 : 0}px)`,
                                        transition: 'transform 200ms var(--ease-out), opacity 180ms var(--ease-out), border-color 180ms var(--ease-out)',
                                        opacity: isHovered ? 1 : pin.pulse ? 0.96 : 0.86
                                    }}
                                >
                                    <span className="text-[9px] font-sans uppercase tracking-[0.2em] hidden sm:block font-bold mb-0.5" style={{ color: pin.color }}>
                                        {pin.label}
                                    </span>
                                    <span className="text-xs font-cinzel font-bold text-amber-100 block whitespace-nowrap leading-tight">
                                        {pin.name}
                                    </span>
                                    <span className="text-[11px] font-sans text-slate-300/95 hidden sm:block mt-1 leading-snug">
                                        {pin.desc}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
});
