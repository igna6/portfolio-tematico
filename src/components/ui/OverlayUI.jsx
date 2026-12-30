import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useScroll } from '@react-three/drei';
import { scrollStore } from '../3d/scrollStore';
import { MapIntro } from './MapIntro';
import { TechIcon } from './TechIcon';
import {
    SKILLS_DATA,
    SKILL_FILTERS,
    PROJECTS_DATA
} from '../../data/portfolioData';
import {
    CardFiligreeCorners,
    ChapterOrnamentRule
} from './FantasyOrnaments';
import { motion, useReducedMotion } from 'framer-motion';
import {
    ExternalLink,
    ChevronDown,
    Mail,
    MapPin,
    Compass,
    Feather
} from 'lucide-react';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0, edge1, x) => {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
};

// Hook que lee scrollStore.progress (fuente única sin carrera con Drei)
function useDreiOffset() {
    const [offset, setOffset] = useState(0);

    useEffect(() => {
        let animationFrameId;
        let lastSent = 0;

        const loop = () => {
            const next = scrollStore.progress;
            if (Math.abs(next - lastSent) > 0.0008) {
                lastSent = next;
                setOffset(next);
            }
            animationFrameId = requestAnimationFrame(loop);
        };
        loop();
        return () => cancelAnimationFrame(animationFrameId);
    }, []);

    return offset;
}

/**
 * Contenedor de acto scroll-craft: calcula progreso local normalizado `p` (0..1)
 * y garantiza centrado simétrico en el área útil debajo de la barra de navegación.
 */
const ScrollStage = ({ progress, start, end, keepVisible = false, alignClass = 'justify-center pt-20 pb-8 px-4 md:px-8', children }) => {
    const rawP = clamp01((progress - start) / (end - start));
    const enterT = smoothstep(0, 0.18, rawP);
    // Salida asimétrica más rápida que la entrada (Emil)
    const exitT = keepVisible ? 1 : 1 - smoothstep(0.87, 1.0, rawP);
    const opacity = progress >= start && (keepVisible || progress <= end) ? enterT * exitT : 0;

    if (opacity <= 0.01) return null;

    return (
        <section
            data-sc-p={rawP.toFixed(3)}
            style={{ '--sc-p': rawP }}
            className={`absolute inset-0 flex flex-col items-center pointer-events-none ${alignClass}`}
        >
            <div
                className="w-full max-w-5xl mx-auto flex flex-col items-center pointer-events-none"
                style={{ opacity }}
            >
                {children(rawP, enterT, exitT)}
            </div>
        </section>
    );
};

// 📌 BOTÓN DE NAVEGACIÓN ENTRE CAPÍTULOS CON SHIMMER Y FEEDBACK TÁCTIL (EMIL)
const ScrollToChapterBtn = ({ targetPage, label = 'CONTINUAR TRAVESÍA', color = 'amber' }) => {
    const scroll = useScroll();
    const scrollToPage = () => {
        if (scroll && scroll.el) {
            scroll.el.scrollTo({ top: (scroll.el.scrollHeight / 8) * targetPage, behavior: 'smooth' });
        }
    };
    const colorMap = {
        amber: 'bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 text-slate-950 border-amber-200/80 shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:shadow-[0_0_34px_rgba(245,158,11,0.65)]',
        emerald: 'bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 text-slate-950 border-emerald-200/80 shadow-[0_0_25px_rgba(52,211,153,0.4)] hover:shadow-[0_0_34px_rgba(52,211,153,0.65)]',
        orange: 'bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 text-slate-950 border-orange-200/80 shadow-[0_0_25px_rgba(249,115,22,0.4)] hover:shadow-[0_0_34px_rgba(249,115,22,0.65)]',
    };
    return (
        <button
            type="button"
            onClick={scrollToPage}
            className={`btn-shimmer ui-pressable ui-hover-lift relative overflow-hidden px-7 py-3.5 font-bold font-cinzel text-xs md:text-sm tracking-[0.18em] rounded-xl border cursor-pointer pointer-events-auto inline-flex items-center gap-2.5 group ${colorMap[color]}`}
        >
            <span className="relative z-10">{label}</span>
            <ChevronDown className="w-4 h-4 stroke-[2.5] relative z-10 transition-transform duration-150 ease-[var(--ease-out)] group-hover:translate-y-0.5" />
        </button>
    );
};

const NAV_ITEMS = [
    { id: 'map', label: 'Mapa', offset: 0, min: 0, max: 0.125, activeClass: 'text-amber-200', pillBg: 'bg-amber-500/20 border-amber-400/50' },
    { id: 'shire', label: 'I · Inicio', offset: 0.22, min: 0.125, max: 0.355, activeClass: 'text-amber-200', pillBg: 'bg-amber-500/20 border-amber-400/50' },
    { id: 'forest', label: 'II · Proyectos', offset: 0.47, min: 0.355, max: 0.605, activeClass: 'text-emerald-200', pillBg: 'bg-emerald-500/20 border-emerald-400/50' },
    { id: 'moria', label: 'III · Skills', offset: 0.72, min: 0.605, max: 0.855, activeClass: 'text-orange-200', pillBg: 'bg-orange-500/20 border-orange-400/50' },
    { id: 'erebor', label: 'IV · Contacto', offset: 0.96, min: 0.855, max: 1.01, activeClass: 'text-amber-200', pillBg: 'bg-amber-500/20 border-amber-400/50' },
];

// Navbar memoizada: Framer Motion layoutId solo recalcula cuando cambia el capítulo activo
const ChapterNavbar = React.memo(function ChapterNavbar({ activeIdx, shouldReduceMotion, onSelect }) {
    return (
        <div className="flex items-center gap-1 md:gap-1.5 overflow-x-auto">
            {NAV_ITEMS.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelect(item.offset)}
                        className={`ui-pressable relative px-2.5 md:px-3.5 py-1.5 rounded-xl font-cinzel text-[10px] md:text-xs font-semibold tracking-wider whitespace-nowrap cursor-pointer ${
                            isActive
                                ? item.activeClass
                                : 'text-slate-300/85 hover:text-amber-100'
                        }`}
                    >
                        {isActive && (
                            <motion.span
                                layoutId="nav-active-pill"
                                transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                                className={`absolute inset-0 rounded-xl border ${item.pillBg} -z-0`}
                            />
                        )}
                        <span className="relative z-10">{item.label}</span>
                    </button>
                );
            })}
        </div>
    );
});

export const OverlayUI = ({ onExit3D }) => {
    const scroll = useScroll();
    const progress = useDreiOffset();
    const shouldReduceMotion = useReducedMotion();
    const [skillFilter, setSkillFilter] = useState('all');

    const filteredSkills = useMemo(() => {
        if (skillFilter === 'all') return SKILLS_DATA;
        return SKILLS_DATA.filter((s) => s.group === skillFilter);
    }, [skillFilter]);

    const scrollToOffset = React.useCallback((targetOffset) => {
        if (scroll && scroll.el) {
            const maxScroll = Math.max(1, scroll.el.scrollHeight - scroll.el.clientHeight);
            scroll.el.scrollTo({ top: maxScroll * targetOffset, behavior: 'smooth' });
        }
    }, [scroll]);

    const handleReturnToMap = () => {
        scrollToOffset(0);
    };

    const activeNavIdx = NAV_ITEMS.findIndex((item) => progress >= item.min && progress < item.max);

    if (!scroll || !scroll.fixed) return null;

    return createPortal(
        <div className="absolute inset-0 w-full h-full pointer-events-none select-none text-amber-100 overflow-hidden">

            {/* 👑 LOGO IB. - FIJO EN TODA LA NAVEGACIÓN (Lleva al mapa) */}
            <button
                type="button"
                onClick={handleReturnToMap}
                className="ui-pressable ui-hover-lift fixed top-5 left-4 md:top-6 md:left-6 z-[100] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center fantasy-card border border-amber-500/35 rounded-2xl hover:border-amber-400/85 hover:shadow-[0_0_24px_rgba(245,158,11,0.38)] group cursor-pointer pointer-events-auto"
                aria-label="Volver al mapa"
                title="Volver al Mapa"
            >
                <span className="font-cinzel text-amber-200 font-bold text-base md:text-lg tracking-wider group-hover:text-amber-400 transition-colors duration-150 ease-[var(--ease-out)]">
                    IB.
                </span>
            </button>

            {/* 🧭 NAVBAR FLOTANTE CON PILL DESLIZANTE Y LÍNEA DE PROGRESO */}
            <nav
                aria-label="Navegación de capítulos"
                className="fixed top-5 right-4 md:right-auto md:left-1/2 md:-translate-x-1/2 md:top-6 z-[100] flex flex-col p-1.5 rounded-2xl fantasy-card border border-amber-500/30 pointer-events-auto max-w-[calc(100vw-4.75rem)] overflow-hidden"
            >
                <ChapterNavbar
                    activeIdx={activeNavIdx === -1 ? 0 : activeNavIdx}
                    shouldReduceMotion={shouldReduceMotion}
                    onSelect={scrollToOffset}
                />
                {/* Hilo de progreso continuo vinculado al scroll */}
                <div className="w-full h-[2px] bg-slate-800/70 rounded-full mt-1 overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-400 origin-left"
                        style={{ transform: `scaleX(${clamp01(progress)})` }}
                    />
                </div>
            </nav>

            {/* 🪶 BOTÓN PARA VOLVER A LA VERSIÓN LIVIANA (2D) */}
            {onExit3D && (
                <button
                    type="button"
                    onClick={onExit3D}
                    className="ui-pressable ui-hover-lift fixed bottom-4 right-4 md:bottom-auto md:top-6 md:right-6 z-[100] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl fantasy-card border border-amber-500/35 hover:border-amber-400/80 text-amber-200 hover:text-amber-100 font-cinzel font-semibold text-[10px] md:text-xs tracking-wider cursor-pointer pointer-events-auto"
                    title="Volver a la versión liviana 2D"
                >
                    <Feather className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>VERSIÓN LIVIANA</span>
                </button>
            )}

            <MapIntro scrollProgress={progress} />

            {/* 🌻 CAPÍTULO I: LA COMARCA — TARJETA HERO CENTRADA CON ENCUADRE EDITORIAL */}
            <ScrollStage
                progress={progress}
                start={0.135}
                end={0.335}
                alignClass="justify-end pt-20 pb-7 md:pb-10 px-4 md:px-8"
            >
                {(p, enterT) => {
                    const yOffset = shouldReduceMotion ? 0 : (1 - enterT) * 18 - p * 8;
                    const scale = shouldReduceMotion ? 1 : 0.96 + enterT * 0.04;
                    return (
                        <div className="w-full flex flex-col items-center gap-4">
                            <article
                                className="pointer-events-auto text-center max-w-2xl w-full mx-auto fantasy-card px-6 py-6 md:px-10 md:py-8 rounded-3xl border border-amber-500/40 relative overflow-hidden"
                                style={{
                                    transform: `translate3d(0, ${yOffset}px, 0) scale(${scale})`,
                                    transformOrigin: 'bottom center'
                                }}
                            >
                                <CardFiligreeCorners colorClass="text-amber-400/55" />
                                <div className="absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-amber-400/90 to-transparent" />
                                <div className="absolute bottom-0 inset-x-16 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
                                <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-44 bg-amber-500/14 rounded-full blur-3xl pointer-events-none" />

                                <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/35 mb-3">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                                    <span className="font-sans text-amber-200 text-[11px] tracking-[0.22em] uppercase font-semibold">
                                        Capítulo I · La Comarca de Hobbiton
                                    </span>
                                </div>

                                <h1
                                    className="font-cinzel text-3xl md:text-5xl font-black bg-gradient-to-b from-amber-50 via-amber-200 to-amber-500 bg-clip-text text-transparent tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]"
                                    style={{
                                        transform: shouldReduceMotion ? 'none' : `translate3d(0, ${(1 - enterT) * 8}px, 0)`
                                    }}
                                >
                                    Ignacio Bruzzesi
                                </h1>

                                <ChapterOrnamentRule colorClass="text-amber-400/70" />

                                <div className="inline-flex items-center justify-center gap-2 text-xs font-sans text-amber-200/90 tracking-wide">
                                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    <span>UTN Rosario · Ingeniería en Sistemas de Información</span>
                                </div>

                                <p className="font-sans text-slate-200/90 text-sm md:text-base mt-3 max-w-xl mx-auto leading-relaxed">
                                    Desarrollador Full Stack enfocado en arquitecturas escalables con JavaScript, React y Node.js, integrando visualización de datos y experiencias 3D interactivas.
                                </p>

                                <div className="mt-5 pt-4 border-t border-amber-500/15 flex flex-wrap items-center justify-center gap-2.5">
                                    <a
                                        href="https://www.linkedin.com/in/ignaciobruzzesi/"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="ui-pressable ui-hover-lift inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900/85 border border-slate-700/75 hover:border-sky-400/70 text-slate-100 hover:text-sky-200 text-xs font-medium"
                                    >
                                        <TechIcon name="linkedin" className="w-4 h-4 text-sky-400" />
                                        <span>LinkedIn</span>
                                    </a>
                                    <a
                                        href="https://github.com/igna6"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="ui-pressable ui-hover-lift inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900/85 border border-slate-700/75 hover:border-amber-400/70 text-slate-100 hover:text-amber-200 text-xs font-medium"
                                    >
                                        <TechIcon name="github" className="w-4 h-4" />
                                        <span>GitHub</span>
                                    </a>
                                    <a
                                        href="mailto:ignacio6bruzzesi@gmail.com"
                                        className="ui-pressable ui-hover-lift inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900/85 border border-slate-700/75 hover:border-amber-400/70 text-slate-100 hover:text-amber-200 text-xs font-medium"
                                    >
                                        <Mail className="w-3.5 h-3.5 text-amber-400" />
                                        <span>ignacio6bruzzesi@gmail.com</span>
                                    </a>
                                </div>
                            </article>

                            <ScrollToChapterBtn targetPage={3} label="CONTINUAR TRAVESÍA" color="amber" />
                        </div>
                    );
                }}
            </ScrollStage>

            {/* 🌲 CAPÍTULO II: EL BOSQUE — TARJETAS DE PROYECTOS CENTRADAS Y SIMÉTRICAS */}
            <ScrollStage
                progress={progress}
                start={0.385}
                end={0.575}
                alignClass="justify-center pt-20 pb-8 px-4 md:px-8"
            >
                {(p) => (
                    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
                        <header className="text-center mb-6 max-w-xl mx-auto">
                            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-300/90 block mb-1.5">
                                Capítulo II · El Bosque del Conocimiento
                            </span>
                            <h2 className="font-cinzel text-2xl md:text-4xl bg-gradient-to-b from-amber-50 via-emerald-100 to-emerald-300 bg-clip-text text-transparent font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
                                Proyectos &amp; Desarrollos
                            </h2>
                            <ChapterOrnamentRule colorClass="text-emerald-400/70" />
                            <p className="font-sans text-xs md:text-sm text-slate-300/90">
                                Sistemas en tiempo real y pipelines de datos diseñados para alta concurrencia y análisis preciso.
                            </p>
                        </header>

                        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                            {PROJECTS_DATA.map((project, idx) => {
                                const cardReveal = smoothstep(idx * 0.08, 0.28 + idx * 0.08, p);
                                const driftX = shouldReduceMotion ? 0 : (idx === 0 ? -1 : 1) * (1 - cardReveal) * 14;
                                const driftY = shouldReduceMotion ? 0 : (1 - cardReveal) * 12;
                                return (
                                    <div
                                        key={project.title}
                                        style={{
                                            transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(${shouldReduceMotion ? 1 : 0.96 + cardReveal * 0.04})`,
                                            opacity: cardReveal
                                        }}
                                        className="flex justify-center"
                                    >
                                        <article className="pointer-events-auto ui-hover-lift group relative flex flex-col justify-between w-full max-w-md md:max-w-none fantasy-card-emerald rounded-3xl border border-emerald-500/35 hover:border-emerald-400/80 hover:shadow-[0_18px_48px_rgba(16,185,129,0.22)] transition-[transform,border-color,box-shadow] duration-200 ease-[var(--ease-out)] overflow-hidden text-center">
                                            <CardFiligreeCorners colorClass="text-emerald-400/45" />
                                            <div className={`h-1.5 w-full bg-gradient-to-r ${project.bannerGradient}`} />
                                            <div className="p-6 md:p-7 flex flex-col justify-between flex-1 items-center">
                                                <div className="w-full flex flex-col items-center">
                                                    <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                                                        <span className="text-[10px] font-sans font-bold text-emerald-200 uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-400/40">
                                                            {project.badge}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-200 bg-slate-900/90 px-2.5 py-1 rounded-full border border-slate-700/70">
                                                            <span className={`w-1.5 h-1.5 rounded-full ${project.statusDot}`} />
                                                            {project.status} · {project.year}
                                                        </span>
                                                    </div>

                                                    <h3 className="font-cinzel text-xl md:text-2xl font-bold text-amber-100 group-hover:text-emerald-300 transition-colors duration-150 ease-[var(--ease-out)]">
                                                        {project.title}
                                                    </h3>
                                                    <p className="font-sans text-slate-300/95 text-xs md:text-sm leading-relaxed mt-3 max-w-sm">
                                                        {project.desc}
                                                    </p>
                                                </div>

                                                <div className="w-full mt-6 pt-4 border-t border-emerald-500/15 flex flex-col items-center gap-3.5">
                                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                                        {project.techs.map((t) => (
                                                            <span
                                                                key={t.label}
                                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono rounded-lg border ${t.style}`}
                                                            >
                                                                <TechIcon name={t.icon} className="w-3.5 h-3.5 shrink-0" />
                                                                <span>{t.label}</span>
                                                            </span>
                                                        ))}
                                                    </div>

                                                    <a
                                                        href={project.href}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="ui-pressable group/link inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/28 border border-emerald-400/45 text-xs font-cinzel font-bold text-emerald-200 hover:text-white tracking-wider w-full sm:w-auto"
                                                    >
                                                        <span>{project.linkLabel}</span>
                                                        <ExternalLink className="w-3.5 h-3.5 transition-transform duration-150 ease-[var(--ease-out)] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                                                    </a>
                                                </div>
                                            </div>
                                        </article>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex justify-center mt-7">
                            <ScrollToChapterBtn targetPage={5} label="FORJAR HABILIDADES" color="emerald" />
                        </div>
                    </div>
                )}
            </ScrollStage>

            {/* 🕯️ CAPÍTULO III: MINAS DE MORIA — GRILLA DE SKILLS SIEMPRE CENTRADA EN CUALQUIER FILTRO */}
            <ScrollStage
                progress={progress}
                start={0.635}
                end={0.825}
                alignClass="justify-center pt-20 pb-6 px-4 md:px-8"
            >
                {(p) => (
                    <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
                        <header className="text-center mb-4">
                            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-orange-300/90 block mb-1">
                                Capítulo III · Las Minas de Moria
                            </span>
                            <h2 className="font-cinzel text-2xl md:text-4xl bg-gradient-to-b from-amber-50 via-orange-100 to-orange-300 bg-clip-text text-transparent font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
                                Habilidades &amp; Forja Técnica
                            </h2>
                            <ChapterOrnamentRule colorClass="text-orange-400/75" />

                            {/* Filtro interactivo centrado con indicador spring (Emil) */}
                            <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1 p-1.5 mt-1 rounded-2xl fantasy-card border border-orange-500/30">
                                {SKILL_FILTERS.map((f) => {
                                    const active = skillFilter === f.id;
                                    return (
                                        <button
                                            key={f.id}
                                            type="button"
                                            onClick={() => setSkillFilter(f.id)}
                                            className={`ui-pressable relative px-3.5 py-1.5 rounded-xl font-sans text-[11px] font-semibold tracking-wide cursor-pointer ${
                                                active ? 'text-orange-100' : 'text-slate-300/80 hover:text-amber-100'
                                            }`}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="skill-filter-pill"
                                                    transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 450, damping: 34 }}
                                                    className="absolute inset-0 rounded-xl bg-orange-500/25 border border-orange-400/55 shadow-[0_0_14px_rgba(249,115,22,0.28)]"
                                                />
                                            )}
                                            <span className="relative z-10">{f.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </header>

                        {/* Flex-wrap centrado: tanto con 15 skills como al filtrar 5 quedan siempre simétricamente centradas */}
                        <div className="w-full flex flex-wrap justify-center gap-2.5 md:gap-3">
                            {filteredSkills.map((skill, idx) => {
                                const delayStart = Math.min(0.24, idx * 0.015);
                                const itemT = smoothstep(delayStart, delayStart + 0.18, p);
                                const forgeFill = shouldReduceMotion ? skill.level : skill.level * smoothstep(delayStart + 0.05, delayStart + 0.42, p);
                                return (
                                    <div
                                        key={skill.title}
                                        style={{
                                            opacity: skillFilter === 'all' ? itemT : 1,
                                            transform: shouldReduceMotion || skillFilter !== 'all'
                                                ? 'none'
                                                : `translate3d(0, ${(1 - itemT) * 12}px, 0) scale(${0.96 + itemT * 0.04})`
                                        }}
                                        className="w-[calc(50%-0.35rem)] sm:w-[calc(33.333%-0.55rem)] lg:w-[calc(20%-0.65rem)] min-w-[148px] max-w-[205px] flex"
                                    >
                                        <article
                                            className={`pointer-events-auto ui-hover-lift group relative w-full overflow-hidden rounded-2xl fantasy-card-forge border border-orange-500/28 px-3.5 py-3 transition-[transform,border-color,box-shadow] duration-200 ease-[var(--ease-out)] ${skill.border} hover:shadow-[0_0_24px_rgba(249,115,22,0.28)] flex flex-col items-center text-center justify-between gap-2`}
                                        >
                                            <div className={`absolute inset-0 bg-gradient-to-br ${skill.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-[var(--ease-out)] pointer-events-none`} />
                                            <div className="absolute top-0 inset-x-6 h-px bg-gradient-to-r from-transparent via-orange-400/45 to-transparent" />

                                            <div className="flex flex-col items-center gap-1.5 relative z-10 w-full">
                                                <div className="w-9 h-9 rounded-xl bg-slate-900/95 border border-slate-700/75 group-hover:border-amber-400/60 flex items-center justify-center shadow-inner transition-colors duration-150 ease-[var(--ease-out)]">
                                                    <TechIcon name={skill.iconName} className="w-4 h-4 md:w-5 md:h-5" />
                                                </div>
                                                <span className="text-[9px] font-mono font-bold tracking-widest text-slate-400 group-hover:text-amber-200 transition-colors duration-150 ease-[var(--ease-out)] uppercase leading-tight">
                                                    {skill.category}
                                                </span>
                                                <h3 className={`font-sans text-xs font-bold ${skill.color} tracking-wide leading-snug`}>
                                                    {skill.title}
                                                </h3>
                                            </div>

                                            <div className="relative z-10 w-full pt-1">
                                                <div className="w-full h-1.5 rounded-full bg-slate-800/95 overflow-hidden border border-slate-700/40">
                                                    <div
                                                        className={`h-full rounded-full bg-gradient-to-r ${skill.bar} opacity-90 group-hover:opacity-100 transition-opacity duration-200`}
                                                        style={{ width: `${forgeFill}%` }}
                                                    />
                                                </div>
                                                <span className="block mt-1 text-[10px] font-mono tabular-nums text-amber-200/80">
                                                    {Math.round(forgeFill)}%
                                                </span>
                                            </div>
                                        </article>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex justify-center mt-5">
                            <ScrollToChapterBtn targetPage={7} label="LLEGAR A EREBOR" color="orange" />
                        </div>
                    </div>
                )}
            </ScrollStage>

            {/* 💎 CAPÍTULO IV: EREBOR — RESOLUCIÓN Y CIERRE REAL CENTRADO */}
            <ScrollStage
                progress={progress}
                start={0.875}
                end={1.00}
                keepVisible={true}
                alignClass="justify-center pt-20 pb-8 px-4 md:px-8"
            >
                {(p, enterT) => {
                    const drawT = shouldReduceMotion ? 1 : smoothstep(0.05, 0.55, p);
                    const dashLength = 200;
                    return (
                        <article
                            className="pointer-events-auto max-w-xl w-full mx-auto text-center fantasy-card p-8 md:p-10 rounded-3xl border border-amber-400/45 relative overflow-hidden"
                            style={{
                                transform: shouldReduceMotion ? 'none' : `scale(${0.96 + enterT * 0.04})`,
                                transformOrigin: 'center'
                            }}
                        >
                            <CardFiligreeCorners colorClass="text-amber-300/65" />
                            <div className="absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                            <div className="absolute bottom-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-amber-500/70 to-transparent" />
                            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 bg-amber-400/12 rounded-full blur-3xl pointer-events-none" />

                            {/* Ornamento SVG dorado que se traza con el scroll */}
                            <svg viewBox="0 0 180 20" className="w-44 h-5 mx-auto mb-3 text-amber-400/90" fill="none">
                                <path
                                    d="M5 10h62l8-6 15 12 15-12 8 6h62"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeDasharray={dashLength}
                                    strokeDashoffset={dashLength * (1 - drawT)}
                                />
                                <circle cx="90" cy="10" r="2.6" fill="currentColor" style={{ opacity: drawT }} />
                            </svg>

                            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-amber-300/90 block mb-2">
                                Capítulo IV · La Montaña Solitaria
                            </span>

                            <h2 className="font-cinzel text-3xl md:text-5xl bg-gradient-to-b from-amber-50 via-amber-200 to-amber-500 bg-clip-text text-transparent font-black mb-3 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
                                El Salón del Trono
                            </h2>

                            <p className="font-sans text-slate-200/90 text-sm md:text-base mb-7 max-w-md mx-auto leading-relaxed">
                                La travesía ha llegado a su destino. ¿Tienes un proyecto, desafío técnico o idea ambiciosa para forjar juntos?
                            </p>

                            <div className="flex flex-col items-center gap-3 w-full max-w-sm mx-auto">
                                <a
                                    href="mailto:ignacio6bruzzesi@gmail.com"
                                    className="btn-shimmer amber-glow-idle ui-pressable ui-hover-lift relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 text-slate-950 font-bold font-cinzel text-xs md:text-sm tracking-[0.15em] rounded-xl border border-amber-200 cursor-pointer w-full"
                                >
                                    <span>INICIAR CONVERSACIÓN</span>
                                    <Mail className="w-4 h-4 stroke-[2.5]" />
                                </a>

                                <div className="grid grid-cols-2 gap-3 w-full">
                                    <a
                                        href="https://www.linkedin.com/in/ignaciobruzzesi/"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="ui-pressable ui-hover-lift inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-sky-400/70 text-slate-100 hover:text-sky-200 font-cinzel font-semibold text-xs tracking-widest w-full"
                                    >
                                        <TechIcon name="linkedin" className="w-4 h-4 text-sky-400" />
                                        <span>LINKEDIN</span>
                                    </a>

                                    <a
                                        href="https://github.com/igna6"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="ui-pressable ui-hover-lift inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-amber-400/70 text-slate-100 hover:text-amber-200 font-cinzel font-semibold text-xs tracking-widest w-full"
                                    >
                                        <TechIcon name="github" className="w-4 h-4" />
                                        <span>GITHUB</span>
                                    </a>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleReturnToMap}
                                className="ui-pressable mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-sans text-slate-400 hover:text-amber-300 cursor-pointer"
                            >
                                <Compass className="w-3.5 h-3.5" />
                                <span>Volver al Mapa de la Tierra Media</span>
                            </button>
                        </article>
                    );
                }}
            </ScrollStage>

        </div>,
        scroll.fixed
    );
};
