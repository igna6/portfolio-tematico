import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
    ArrowUpRight,
    ArrowRight,
    ArrowUp,
    Copy,
    Check,
    Maximize2,
    Minimize2,
    Mail,
    Compass,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { PROFILE_DATA } from '../../data/portfolioData';
import { TechIcon } from './TechIcon';
import {
    MiddleEarthPreloader,
    ProceduralShireWorld,
    ProceduralLothlorienWorld,
    ProceduralMoriaWorld,
    ProceduralEreborWorld,
    EditorialClickFXCanvas
} from './LotrScenesCanvas';
import {
    KickGiveawayPreview,
    InnovaTradePreview,
    MiddleEarth3DPreview,
    OtherProjectsListPanel
} from './ProjectMockupPreviews';
import { HobbitTraveler2D } from './HobbitTraveler2D';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
};

// ═══════════════ ARSENAL TÉCNICO (STACK EN 4 CATEGORÍAS) ═══════════════
const STACK_CATEGORIES = [
    {
        label: 'FRONTEND',
        items: [
            { name: 'JavaScript', icon: 'javascript' },
            { name: 'TypeScript', icon: 'typescript' },
            { name: 'React 19', icon: 'react' },
            { name: 'Vite', icon: 'vite' },
            { name: 'HTML5', icon: 'html5' },
            { name: 'Tailwind CSS', icon: 'tailwind' },
            { name: 'CSS3', icon: 'css3' },
        ],
    },
    {
        label: 'BACKEND',
        items: [
            { name: 'Node.js / Express', icon: 'nodejs' },
            { name: 'Python', icon: 'python' },
            { name: 'Flask', icon: 'flask' },
            { name: 'WebSockets / REST', icon: 'websockets' },
            { name: 'PostgreSQL', icon: 'postgresql' },
            { name: 'MySQL', icon: 'mysql' },
            { name: 'MongoDB', icon: 'mongodb' },
        ],
    },
    {
        label: '3D Y DATOS',
        items: [
            { name: 'Three.js / R3F', icon: 'threejs' },
            { name: 'Pandas', icon: 'pandas' },
            { name: 'OpenCV / NumPy', icon: 'opencv' },
            { name: 'C++ / POO', icon: 'cpp' },
            { name: 'IA & Pipelines', icon: 'ai' },
        ],
    },
    {
        label: 'HERRAMIENTAS',
        items: [
            { name: 'Git', icon: 'git' },
            { name: 'GitHub', icon: 'github' },
            { name: 'VS Code', icon: 'vscode' },
        ],
    },
];

const NAV_CHAPTERS = [
    { id: 'sobre-mi', label: 'Sobre mí', realm: 'La Comarca' },
    { id: 'proyectos', label: 'Proyectos', realm: 'Lothlórien' },
    { id: 'cronicas', label: 'Crónicas', realm: 'Khazad-dûm' },
    { id: 'contacto', label: 'Contacto', realm: 'Erebor' },
];

function buildCommitHeatmap() {
    let seed = 3019;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
    const cols = 38;
    const rows = 7;
    const grid = [];
    for (let c = 0; c < cols; c++) {
        const col = [];
        const wave = Math.sin((c / cols) * Math.PI) * 0.32;
        for (let r = 0; r < rows; r++) {
            const v = rand() + wave;
            let level = 0;
            if (v > 1.05) level = 4;
            else if (v > 0.82) level = 3;
            else if (v > 0.58) level = 2;
            else if (v > 0.36) level = 1;
            col.push(level);
        }
        grid.push(col);
    }
    return grid;
}

// Emblema del Anillo Único & Árbol Blanco para el Header
function OneRingCrestLogo() {
    return (
        <svg viewBox="0 0 34 34" className="w-7 h-7 shrink-0 text-[#e5b869]" fill="none" aria-hidden="true">
            <circle cx="17" cy="17" r="14.5" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="17" cy="17" r="11.5" stroke="#ff9a3c" strokeWidth="0.8" strokeDasharray="2.5 3" />
            <path
                d="M17 24.5 V13.5 M17 18.5 Q12.5 16 10.5 13 M17 18.5 Q21.5 16 23.5 13 M17 15.5 Q14 13 13 10.5 M17 15.5 Q20 13 21 10.5"
                stroke="#f5efe6"
                strokeWidth="1.2"
                strokeLinecap="round"
            />
        </svg>
    );
}

// Arco grabado en Ithildin de Las Puertas de Durin ("Habla, amigo, y entra")
function DoorsOfDurinHalf({ side = 'left' }) {
    const isLeft = side === 'left';
    return (
        <svg
            viewBox={isLeft ? '0 0 200 440' : '200 0 200 440'}
            className="w-full max-w-[210px] sm:max-w-[250px] h-[340px] sm:h-[410px] text-[#bae6fd] drop-shadow-[0_0_12px_rgba(125,211,252,0.55)]"
            fill="none"
            aria-hidden="true"
        >
            {/* Arco gemelo de Ithildin */}
            <path
                d="M36 425 V190 Q36 46 200 32 Q364 46 364 190 V425"
                stroke="currentColor"
                strokeWidth="2.2"
            />
            <path
                d="M52 425 V195 Q52 66 200 52 Q348 66 348 195 V425"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeDasharray="4 4"
                opacity="0.8"
            />
            {/* Inscripción élfica curvada bajo el arco */}
            <path
                d="M74 185 Q200 84 326 185"
                stroke="#e5b869"
                strokeWidth="1.2"
                strokeDasharray="2 4"
                opacity="0.85"
            />
            {/* Siete Estrellas y Corona de Durin en el centro */}
            {[130, 152, 175, 200, 225, 248, 270].map((sx, idx) => {
                const sy = 132 - Math.sin((idx / 6) * Math.PI) * 28;
                return (
                    <g key={sx} transform={`translate(${sx} ${sy})`}>
                        <polygon points="0,-6 1.5,-1.5 6,0 1.5,1.5 0,6 -1.5,1.5 -6,0 -1.5,-1.5" fill="currentColor" />
                    </g>
                );
            })}
            {/* Yunque/Corona central */}
            <path d="M182 152 L190 140 L200 148 L210 140 L218 152 Z" stroke="#e5b869" strokeWidth="1.3" />
            {/* Los Dos Árboles flanqueando la puerta */}
            <path d="M92 415 V245 M92 295 Q122 272 142 248 M92 272 Q72 252 64 232" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M308 415 V245 M308 295 Q278 272 258 248 M308 272 Q328 252 336 232" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            {/* Estrella de Fëanor en la unión central */}
            <polygon points="200,238 205,255 222,260 205,265 200,282 195,265 178,260 195,255" stroke="currentColor" strokeWidth="1.4" fill="rgba(186,230,253,0.15)" />
        </svg>
    );
}

function useArgentinaClock() {
    const [timeStr, setTimeStr] = useState({ full: '12:00:00', short: '12:00' });

    useEffect(() => {
        const update = () => {
            try {
                const now = new Date();
                const full = new Intl.DateTimeFormat('es-AR', {
                    timeZone: 'America/Argentina/Buenos_Aires',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                }).format(now);
                setTimeStr({ full, short: full.slice(0, 5) });
            } catch {
                // Fallback seguro
            }
        };
        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, []);

    return timeStr;
}

export function LitePortfolio({ onEnter3D, onPrefetch3D }) {
    const clock = useArgentinaClock();
    const heatmap = useMemo(() => buildCommitHeatmap(), []);

    // Referencias a los 4 actos de Scrollytelling fijados
    const act1Ref = useRef(null); // La Comarca (Hero -> Caminata -> Sobre mí & Stack)
    const act2Ref = useRef(null); // Lothlórien (Cortina élfica -> Carrusel 3D Proyectos)
    const act3Ref = useRef(null); // Minas de Moria (Puertas de Durin -> Bento Grid Crónicas)
    const act4Ref = useRef(null); // Erebor (Salón del Trono Contacto -> Finale Mapa & Wordmark)

    // Progresos amortiguados (0..1) por acto para sensación cinematográfica suave (60 FPS)
    const [sc, setSc] = useState({
        p1: 0,
        p2: 0,
        p3: 0,
        p4: 0,
        global: 0,
        activeId: 'sobre-mi',
        showNav: false,
    });

    const [isFullscreen, setIsFullscreen] = useState(false);
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [hoveredTech, setHoveredTech] = useState(null);
    const [formState, setFormState] = useState({ name: '', email: '', message: '', sent: false });

    const projectCards = useMemo(() => [
        {
            id: 'kick',
            category: 'PLATAFORMA EN TIEMPO REAL · WEBSOCKETS',
            title: 'KICK Chat Giveaway',
            subtitle: 'Gestión de sorteos sincronizando el chat en vivo de Kick con alta concurrencia y OAuth 2.1.',
            meta: 'ROSARIO · 2026',
            tint: '#6ee7b7',
            linkLabel: 'Ver código',
            href: PROFILE_DATA.github,
            preview: <KickGiveawayPreview />,
            badgeChar: 'I',
        },
        {
            id: 'innovatrade',
            category: 'SIMULADOR BURSÁTIL · DATA PIPELINE',
            title: 'InnovaTrade Simulator',
            subtitle: 'Análisis de mercado con Python Pandas, ingesta de Yahoo Finance API y persistencia SQL.',
            meta: 'PYTHON · SQL · 2026',
            tint: '#e5b869',
            linkLabel: 'Explorar demo',
            href: PROFILE_DATA.github,
            preview: <InnovaTradePreview />,
            badgeChar: 'II',
        },
        {
            id: 'middle-earth-3d',
            category: 'MUNDO 3D INTERACTIVO · WEBGL & SHADERS',
            title: 'Travesía Tierra Media 3D',
            subtitle: 'Mapa interactivo y los 4 biomas 3D esculpidos en Three.js y React Three Fiber.',
            meta: 'THREE.JS · GLSL · 2026',
            tint: '#ff9a3c',
            linkLabel: 'Entrar al 3D',
            onAction: onEnter3D,
            preview: <MiddleEarth3DPreview onEnter3D={onEnter3D} onPrefetch3D={onPrefetch3D} />,
            badgeChar: 'III',
        },
        {
            id: 'archive',
            category: 'CÓDICES DE INGENIERÍA & OPEN SOURCE',
            title: 'Otros desarrollos',
            subtitle: 'Visión artificial con OpenCV, shaders FBM volcánicos, estructuras en C++ y motores REST.',
            meta: 'GITHUB/IGNA6 · UTN',
            tint: '#f3d9b1',
            linkLabel: 'Ver GitHub',
            href: PROFILE_DATA.github,
            preview: <OtherProjectsListPanel />,
            badgeChar: 'IV',
        },
    ], [onEnter3D, onPrefetch3D]);

    // Motor de Scrollytelling amortiguado (Inercia cinematográfica suave con la rueda del mouse)
    useEffect(() => {
        const targets = { p1: 0, p2: 0, p3: 0, p4: 0, global: 0 };
        const current = { p1: 0, p2: 0, p3: 0, p4: 0, global: 0 };
        let lastSent = { p1: -1, p2: -1, p3: -1, p4: -1, global: -1, activeId: '', showNav: false };
        let rafId;

        const computeStageProgress = (el, vh) => {
            if (!el) return 0;
            const rect = el.getBoundingClientRect();
            const scrollable = Math.max(1, rect.height - vh);
            return clamp01(-rect.top / scrollable);
        };

        const measureTargets = () => {
            const vh = window.innerHeight || 800;
            const maxDoc = Math.max(1, document.documentElement.scrollHeight - vh);
            targets.global = clamp01((window.scrollY || 0) / maxDoc);
            targets.p1 = computeStageProgress(act1Ref.current, vh);
            targets.p2 = computeStageProgress(act2Ref.current, vh);
            targets.p3 = computeStageProgress(act3Ref.current, vh);
            targets.p4 = computeStageProgress(act4Ref.current, vh);
        };

        const tick = () => {
            measureTargets();
            const damp = 0.14;

            current.p1 += (targets.p1 - current.p1) * damp;
            current.p2 += (targets.p2 - current.p2) * damp;
            current.p3 += (targets.p3 - current.p3) * damp;
            current.p4 += (targets.p4 - current.p4) * damp;
            current.global += (targets.global - current.global) * damp;

            const r4top = act4Ref.current?.getBoundingClientRect().top ?? 9999;
            const r3top = act3Ref.current?.getBoundingClientRect().top ?? 9999;
            const r2top = act2Ref.current?.getBoundingClientRect().top ?? 9999;
            const vh = window.innerHeight || 800;

            let activeId = 'sobre-mi';
            if (r4top <= vh * 0.35) activeId = 'contacto';
            else if (r3top <= vh * 0.35) activeId = 'cronicas';
            else if (r2top <= vh * 0.35) activeId = 'proyectos';

            const showNav = (window.scrollY || 0) > vh * 0.22;

            const diff =
                Math.abs(current.p1 - lastSent.p1) +
                Math.abs(current.p2 - lastSent.p2) +
                Math.abs(current.p3 - lastSent.p3) +
                Math.abs(current.p4 - lastSent.p4);

            if (diff > 0.0007 || activeId !== lastSent.activeId || showNav !== lastSent.showNav) {
                lastSent = {
                    p1: current.p1,
                    p2: current.p2,
                    p3: current.p3,
                    p4: current.p4,
                    global: current.global,
                    activeId,
                    showNav,
                };
                setSc(lastSent);
            }

            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, []);

    useEffect(() => {
        const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', onFsChange);
        return () => document.removeEventListener('fullscreenchange', onFsChange);
    }, []);

    // Saltos exactos al punto cumbre de cada acto de Scrollytelling
    const scrollToActPhase = useCallback((actRef, phaseRatio = 0) => {
        if (!actRef?.current) return;
        const vh = window.innerHeight || 800;
        const top = actRef.current.offsetTop;
        const scrollable = Math.max(0, actRef.current.offsetHeight - vh);
        window.scrollTo({
            top: top + scrollable * phaseRatio,
            behavior: 'smooth',
        });
    }, []);

    const handleNavigate = useCallback((target) => {
        if (target === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'sobre-mi') {
            scrollToActPhase(act1Ref, 0.64);
        } else if (target === 'proyectos') {
            scrollToActPhase(act2Ref, 0.22);
        } else if (target === 'cronicas') {
            scrollToActPhase(act3Ref, 0.56);
        } else if (target === 'contacto') {
            scrollToActPhase(act4Ref, 0.20);
        }
    }, [scrollToActPhase]);

    const jumpToProjectCard = useCallback((cardIndex) => {
        const total = projectCards.length;
        const cardT = total > 1 ? cardIndex / (total - 1) : 0;
        // En Acto II el carrusel corre entre p2 = 0.18 y p2 = 0.90
        const targetPhase = 0.18 + cardT * 0.72;
        scrollToActPhase(act2Ref, targetPhase);
    }, [projectCards.length, scrollToActPhase]);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
            document.exitFullscreen?.().catch(() => {});
        }
    };

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText(PROFILE_DATA.email);
        } catch {
            // Fallback silencioso
        }
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2400);
    };

    const handleContactSubmit = (e) => {
        e.preventDefault();
        const subject = encodeURIComponent(`Mensaje desde Portfolio — ${formState.name || 'Proyecto'}`);
        const body = encodeURIComponent(
            `Nombre: ${formState.name}\nEmail: ${formState.email}\n\n${formState.message}`
        );
        window.location.href = `mailto:${PROFILE_DATA.email}?subject=${subject}&body=${body}`;
        setFormState((prev) => ({ ...prev, sent: true }));
        setTimeout(() => setFormState((prev) => ({ ...prev, sent: false })), 4000);
    };

    // ═══════════════ DERIVACIONES CINEMATOGRÁFICAS POR ACTO ═══════════════
    // ACTO I: La Comarca (0..0.30 Portada Shire -> 0.28..0.50 Caminata -> 0.44..0.94 Sobre mí -> 0.94..1.00 Cierre)
    const heroFade = 1 - smoothstep(0.08, 0.34, sc.p1);
    const hobbitWalkT = smoothstep(0.0, 0.42, sc.p1);
    const aboutEnter = smoothstep(0.36, 0.56, sc.p1);
    const aboutExit = 1 - smoothstep(0.91, 0.99, sc.p1);
    const aboutOpacity = aboutEnter * aboutExit;
    const shireDarkScrim = smoothstep(0.28, 0.54, sc.p1) * 0.84;
    const act1CurtainEnd = smoothstep(0.92, 1.0, sc.p1);

    // ACTO II: Lothlórien (0..0.16 Cortina horizontal élfica que se abre con clip-path -> 0.16..0.92 Carrusel 3D Proyectos)
    const forestCurtainOpen = smoothstep(0.01, 0.17, sc.p2);
    const forestInsetPct = (1 - forestCurtainOpen) * 49.6; // 49.6% arriba y abajo = hendidura fina de luz
    const carouselT = clamp01((sc.p2 - 0.18) / 0.72);
    const activeCardFloat = carouselT * (projectCards.length - 1);
    const activeCardRound = Math.round(activeCardFloat);
    const forestExitDark = smoothstep(0.92, 1.0, sc.p2);

    // ACTO III: Minas de Moria (0..0.24 Las Puertas de Durin se parten a izquierda y derecha -> 0.20..0.92 Bento Grid)
    const durinOpenT = smoothstep(0.05, 0.26, sc.p3);
    const durinDoorsFade = 1 - smoothstep(0.22, 0.34, sc.p3);
    const bentoMasterOpacity = smoothstep(0.18, 0.34, sc.p3) * (1 - smoothstep(0.92, 1.0, sc.p3));
    const moriaExitDark = smoothstep(0.92, 1.0, sc.p3);

    // ACTO IV: Erebor (0..0.48 Contacto en el Salón del Trono -> 0.48..1.00 Mapa Dorado + Finale Wordmark letra por letra)
    const contactOpacity = smoothstep(0.0, 0.12, sc.p4) * (1 - smoothstep(0.42, 0.56, sc.p4));
    const contactY = (1 - smoothstep(0.0, 0.12, sc.p4)) * 28 - smoothstep(0.42, 0.56, sc.p4) * 46;
    const finaleEnter = smoothstep(0.50, 0.68, sc.p4);

    return (
        <div className="relative w-full bg-[#060504] text-[#f5efe6] font-editorial selection:bg-[#e5b869]/30 selection:text-[#f3d9b1]">
            <MiddleEarthPreloader />
            <EditorialClickFXCanvas />

            {/* ══════════════════════════ HEADER FIJO + HILO DORADO DE TRAVESÍA ══════════════════════════ */}
            <header className="fixed top-0 inset-x-0 z-50 px-5 sm:px-8 md:px-12 py-4 md:py-5 flex items-center justify-between pointer-events-none">
                {/* Esquina superior izquierda: Emblema del Anillo & Árbol Blanco + IB. */}
                <button
                    type="button"
                    onClick={() => handleNavigate('top')}
                    aria-label="Ir al inicio — Ignacio Bruzzesi"
                    className="ui-pressable pointer-events-auto inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#0b0907]/65 backdrop-blur-md border border-[#e5b869]/20 hover:border-[#e5b869]/60 cursor-pointer group"
                >
                    <OneRingCrestLogo />
                    <span className="font-cinzel text-xs sm:text-sm font-bold tracking-[0.14em] text-[#f3d9b1] group-hover:text-white transition-colors">
                        IB<span className="text-[#e5b869]">.</span>
                    </span>
                </button>

                {/* Centro: Capítulos de la Tierra Media (emergen durante el viaje) */}
                <nav
                    aria-label="Capítulos de la Travesía"
                    className={`hidden lg:flex items-center gap-6 px-6 py-2 rounded-full bg-[#0a0806]/78 backdrop-blur-md border border-[#e5b869]/22 shadow-[0_10px_30px_rgba(0,0,0,0.65)] transition-[opacity,transform] duration-300 ease-[var(--ease-out)] ${
                        sc.showNav
                            ? 'opacity-100 translate-y-0 pointer-events-auto'
                            : 'opacity-0 -translate-y-2 pointer-events-none'
                    }`}
                >
                    {NAV_CHAPTERS.map((item) => {
                        const isCurrent = sc.activeId === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleNavigate(item.id)}
                                className={`relative py-0.5 text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                                    isCurrent ? 'text-[#f3d9b1]' : 'text-[#a19078] hover:text-[#f5efe6]'
                                }`}
                            >
                                <span>{item.label}</span>
                                <span
                                    className={`absolute left-0 right-0 -bottom-1 h-[1.5px] bg-[#e5b869] transition-transform duration-200 origin-left ${
                                        isCurrent ? 'scale-x-100' : 'scale-x-0'
                                    }`}
                                />
                            </button>
                        );
                    })}
                </nav>

                {/* Derecha: Selector MUNDO 3D ✦ + Píldora dorada HABLEMOS ↗ */}
                <div className="pointer-events-auto flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={onEnter3D}
                        onMouseEnter={onPrefetch3D}
                        onFocus={onPrefetch3D}
                        className="ui-pressable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#e5b869]/35 bg-[#0b0907]/75 backdrop-blur-md hover:border-[#ff9a3c] font-mono-tech text-[10px] sm:text-[11px] tracking-[0.12em] uppercase cursor-pointer"
                        title="Cargar experiencia 3D WebGL completa"
                    >
                        <Compass className="w-3.5 h-3.5 text-[#e5b869]" />
                        <span className="text-[#f3d9b1] font-medium">MUNDO 3D</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleNavigate('contacto')}
                        className="cta-dual ui-pressable inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#e8c88d] hover:bg-[#f5dcb0] text-[#0c0906] font-editorial font-semibold text-[11px] tracking-[0.12em] uppercase shadow-[0_0_20px_rgba(229,184,105,0.28)] cursor-pointer"
                    >
                        <span>HABLEMOS</span>
                        <span className="dual-icon-box dir-diag">
                            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.2] icon-primary" />
                            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.2] icon-clone" />
                        </span>
                    </button>
                </div>
            </header>

            {/* Riel lateral derecho de progreso de la Travesía (4 Reinos) */}
            <aside
                aria-label="Progreso por la Tierra Media"
                className="hidden md:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3 pointer-events-auto"
            >
                {NAV_CHAPTERS.map((ch) => {
                    const active = sc.activeId === ch.id;
                    return (
                        <button
                            key={ch.id}
                            type="button"
                            onClick={() => handleNavigate(ch.id)}
                            title={`${ch.realm} · ${ch.label}`}
                            className="group relative flex items-center justify-center p-1 cursor-pointer"
                        >
                            <span
                                className={`block rotate-45 transition-all duration-200 ${
                                    active
                                        ? 'w-2.5 h-2.5 bg-[#e5b869] shadow-[0_0_10px_#e5b869]'
                                        : 'w-1.5 h-1.5 bg-[#f3d9b1]/30 group-hover:bg-[#f3d9b1]/80'
                                }`}
                            />
                            <span className="pointer-events-none absolute right-6 whitespace-nowrap px-2 py-0.5 rounded bg-[#0c0906]/90 border border-[#e5b869]/25 font-mono-tech text-[9px] uppercase tracking-widest text-[#f3d9b1] opacity-0 group-hover:opacity-100 transition-opacity">
                                {ch.realm}
                            </span>
                        </button>
                    );
                })}
                <div className="w-px h-14 bg-[#f3d9b1]/15 relative overflow-hidden mt-1">
                    <div
                        className="w-full bg-[#e5b869] origin-top"
                        style={{ height: `${(sc.global * 100).toFixed(1)}%` }}
                    />
                </div>
            </aside>

            {/* ═══════════════════════════════════════════════════════════════════════════════════════
                ACTO I · LA COMARCA (380vh Pinned Scrollytelling: Portada -> Caminata -> #sobre-mi)
            ═══════════════════════════════════════════════════════════════════════════════════════ */}
            <section ref={act1Ref} id="sobre-mi" className="relative w-full h-[380vh]">
                <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#0c0a07]">

                    {/* Mundo generado 2D en movimiento de La Comarca (cielo, río, colinas, Smial, molino, farol y aves) */}
                    <ProceduralShireWorld scrollProgress={sc.p1} />

                    {/* Viñeta cinematográfica suave permanente en bordes para profundidad */}
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(180deg, rgba(10,8,5,0.48) 0%, rgba(10,8,5,0.06) 38%, rgba(10,8,5,0.34) 78%, rgba(8,6,4,0.82) 100%)'
                        }}
                    />

                    {/* Viajero Hobbit 2D parado sobre la lomada vectorial de primer plano */}
                    {hobbitWalkT < 0.99 && (
                        <div
                            className="pointer-events-none absolute right-[8%] sm:right-[12%] md:right-[14.5%] bottom-[7.5%] sm:bottom-[9.5%] z-10 origin-bottom will-change-transform"
                            style={{
                                opacity: 1 - hobbitWalkT,
                                transform: `translate3d(${(hobbitWalkT * 115).toFixed(1)}px, ${(hobbitWalkT * 28 - Math.abs(Math.sin(hobbitWalkT * Math.PI * 5.5)) * 6).toFixed(1)}px, 0) scale(${(1 + hobbitWalkT * 0.28).toFixed(3)})`,
                            }}
                        >
                            <HobbitTraveler2D walkProgress={hobbitWalkT} />
                        </div>
                    )}

                    {/* BEAT 1A (p: 0.00 -> 0.32): Portada Épica sobre La Comarca */}
                    <div
                        className="absolute inset-0 z-20 flex flex-col justify-between px-6 sm:px-10 md:px-16 pt-28 pb-9"
                        style={{
                            opacity: heroFade,
                            transform: `translate3d(0, ${((1 - heroFade) * -26).toFixed(1)}px, 0)`,
                            pointerEvents: heroFade > 0.2 ? 'auto' : 'none',
                            visibility: heroFade < 0.02 ? 'hidden' : 'visible',
                        }}
                    >
                        <div className="max-w-3xl my-auto">
                            <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-[#120e09]/75 backdrop-blur-md border border-[#e5b869]/35 mb-5">
                                <span className="w-1.5 h-1.5 rotate-45 bg-[#e5b869] shadow-[0_0_8px_#e5b869]" />
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#f3d9b1]">
                                    ACTO I · LA COMARCA · INICIO DEL VIAJE
                                </span>
                            </div>

                            <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl font-black tracking-wide text-[#fff8eb] drop-shadow-[0_6px_28px_rgba(0,0,0,0.92)] leading-[1.06]">
                                Ignacio Bruzzesi
                            </h1>

                            <p className="font-editorial text-base sm:text-lg md:text-xl font-light text-[#f3d9b1] max-w-xl mt-4 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] leading-relaxed">
                                Ingeniería en Sistemas de Información <strong className="font-semibold text-white">(UTN Rosario)</strong> · Desarrollador Full Stack &amp; Arquitecturas Interactivas.
                            </p>
                        </div>

                        {/* Pie de portada estilo firma + botón pantalla completa */}
                        <div className="w-full flex items-end justify-between gap-4">
                            <div>
                                <p className="font-cinzel text-lg sm:text-xl font-bold text-[#f3d9b1] tracking-wider">
                                    Bruzzesi<span className="text-[#e5b869]">®</span>
                                </p>
                                <p className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#d6c3a5]/85 mt-0.5">
                                    Crónicas de la Tierra Media · Deslizá para adentrarte en el valle
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={toggleFullscreen}
                                aria-label="Pantalla completa"
                                title="Pantalla completa"
                                className="ui-pressable w-10 h-10 rounded-full border border-[#e5b869]/35 bg-[#0e0b07]/75 backdrop-blur-md hover:border-[#e5b869] flex items-center justify-center text-[#f3d9b1] cursor-pointer"
                            >
                                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Velo cálido de cuero/obsidiana que entra gradualmente para legibilidad de #sobre-mi */}
                    <div
                        className="pointer-events-none absolute inset-0 z-15"
                        style={{
                            opacity: shireDarkScrim,
                            background:
                                'linear-gradient(90deg, rgba(10,8,5,0.88) 0%, rgba(10,8,5,0.92) 50%, rgba(8,6,4,0.96) 100%)',
                        }}
                    />

                    {/* BEAT 1B (p: 0.36 -> 0.94): #sobre-mi + Arsenal Stack coreografiado en el mismo frame fijado */}
                    <div
                        className="absolute inset-0 z-20 flex items-center px-6 sm:px-10 md:px-16 pt-16 overflow-y-auto md:overflow-visible"
                        style={{
                            opacity: aboutOpacity,
                            pointerEvents: aboutOpacity > 0.25 ? 'auto' : 'none',
                            visibility: aboutOpacity < 0.02 ? 'hidden' : 'visible',
                        }}
                    >
                        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center py-6">

                            {/* Columna Izquierda: Stack categorizado con aparición escalonada por scroll */}
                            <div
                                className="lg:col-span-6 space-y-5 sm:space-y-6"
                                style={{
                                    transform: `translate3d(0, ${((1 - aboutEnter) * 34).toFixed(1)}px, 0)`,
                                }}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#e5b869]">
                                        ARSENAL DEL VIAJERO · STACK
                                    </span>
                                    <span className="font-mono-tech text-[11px] text-[#f3d9b1] h-4">
                                        {hoveredTech || ''}
                                    </span>
                                </div>

                                {STACK_CATEGORIES.map((cat, idx) => {
                                    const rowReveal = smoothstep(0.38 + idx * 0.04, 0.56 + idx * 0.04, sc.p1);
                                    return (
                                        <div
                                            key={cat.label}
                                            className="space-y-2.5"
                                            style={{
                                                opacity: rowReveal,
                                                transform: `translate3d(${((1 - rowReveal) * -18).toFixed(1)}px, 0, 0)`,
                                            }}
                                        >
                                            <div className="flex items-center gap-3.5">
                                                <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#c7b394] shrink-0">
                                                    {cat.label}
                                                </span>
                                                <span className="h-px flex-1 bg-gradient-to-r from-[#e5b869]/35 to-transparent" />
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                {cat.items.map((tech) => (
                                                    <button
                                                        key={tech.name}
                                                        type="button"
                                                        onMouseEnter={() => setHoveredTech(tech.name)}
                                                        onMouseLeave={() => setHoveredTech(null)}
                                                        onFocus={() => setHoveredTech(tech.name)}
                                                        onBlur={() => setHoveredTech(null)}
                                                        title={tech.name}
                                                        aria-label={tech.name}
                                                        className="lotr-tile-icon ui-pressable w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center cursor-pointer group"
                                                    >
                                                        <TechIcon
                                                            name={tech.icon}
                                                            className="w-5 h-5 opacity-90 group-hover:opacity-100 transition-opacity"
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Columna Derecha: Bio editorial en contraste 300/600 + Metadatos Rosario en vivo */}
                            <div
                                className="lg:col-span-6 space-y-6"
                                style={{
                                    transform: `translate3d(0, ${((1 - smoothstep(0.42, 0.62, sc.p1)) * 38).toFixed(1)}px, 0)`,
                                }}
                            >
                                <div className="space-y-4 sm:space-y-5">
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#e5b869] block">
                                        SOBRE MÍ · BOLSÓN CERRADO A PRODUCCIÓN
                                    </span>

                                    <h2 className="font-editorial text-2xl sm:text-4xl md:text-[40px] leading-[1.18] tracking-tight">
                                        <span className="font-light text-[#f3d9b1]/85">
                                            Forjo sistemas escalables,{' '}
                                        </span>
                                        <span className="font-semibold text-[#fff8eb]">
                                            del concepto a la producción.
                                        </span>
                                    </h2>

                                    <p className="font-editorial text-sm sm:text-base font-normal text-[#f5efe6]/90 leading-relaxed">
                                        Soy <strong className="font-semibold text-[#e5b869]">Ignacio Bruzzesi</strong>, estudiante de Ingeniería en Sistemas de Información en la UTN Rosario y desarrollador Full Stack enfocado en JavaScript, React y Node.js.
                                    </p>

                                    <p className="font-editorial text-xs sm:text-[15px] font-light text-[#c4b299] leading-relaxed">
                                        Uno pipelines analíticos en Python con experiencias interactivas 3D inspiradas en la obra de Tolkien, bajo la premisa de{' '}
                                        <span className="underline decoration-[#e5b869] underline-offset-4 text-[#f3d9b1]">
                                            «forjar software memorable en la web»
                                        </span>
                                        .
                                    </p>
                                </div>

                                <div className="pt-5 border-t border-[#e5b869]/20 font-mono-tech text-[11px] sm:text-xs text-[#c4b299] space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[#fff8eb]">Rosario, Argentina</span>
                                        <span className="tracking-wider">32°56&apos;S 60°38&apos;O</span>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="tabular-nums text-[#e5b869]">{clock.full} GMT-3</span>
                                        <span className="inline-flex items-center gap-2 text-[#fff8eb]">
                                            Disponible para proyectos
                                            <span className="w-2 h-2 rounded-full bg-[#34d399] shadow-[0_0_10px_#34d399]" />
                                        </span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Telón de sombra hacia el Bosque Élfico */}
                    <div
                        className="pointer-events-none absolute inset-0 z-30 bg-[#040907]"
                        style={{ opacity: act1CurtainEnd }}
                    />
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════════════════════════════
                ACTO II · EL BOSQUE DE LOTHLÓRIEN (480vh Pinned: Cortina Élfica -> Carrusel 3D Proyectos)
            ═══════════════════════════════════════════════════════════════════════════════════════ */}
            <section ref={act2Ref} id="proyectos" className="relative w-full h-[460vh] bg-[#040907]">
                <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#040907]">

                    {/* Hendidura luminosa élfica horizontal antes de que la cortina se abra por completo */}
                    <div
                        className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
                        style={{ opacity: 1 - smoothstep(0.12, 0.24, sc.p2) }}
                    >
                        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-[#6ee7b7] to-transparent shadow-[0_0_28px_#34d399]" />
                    </div>

                    {/* Escenario del Bosque Élfico que se descubre verticalmente con clip-path guiado por el scroll */}
                    <div
                        className="absolute inset-0 w-full h-full will-change-[clip-path]"
                        style={{
                            clipPath: `inset(${forestInsetPct.toFixed(2)}% 0% ${forestInsetPct.toFixed(2)}% 0%)`,
                        }}
                    >
                        {/* Mundo generado 2D en movimiento del Bosque de Lothlórien (Mallorns, Talans, Río Celebrant y Barca de Cisne) */}
                        <ProceduralLothlorienWorld scrollProgress={carouselT} />

                        {/* Velo esmeralda sutil para contraste de tarjetas */}
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'radial-gradient(circle at 50% 45%, rgba(4, 18, 13, 0.24) 0%, rgba(3, 9, 7, 0.72) 100%)',
                            }}
                        />

                        {/* Contenido del Carrusel Horizontal 3D impulsado por el scroll */}
                        <div className="relative z-20 w-full h-full flex flex-col justify-center pt-14">
                            {/* Cabecera del Acto II */}
                            <div className="max-w-6xl mx-auto w-full px-6 sm:px-10 md:px-16 mb-5 sm:mb-7 flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#6ee7b7] block mb-1">
                                        ACTO II · EL BOSQUE DE LOTHLÓRIEN
                                    </span>
                                    <h2 className="font-cinzel text-2xl sm:text-3xl md:text-4xl font-bold text-[#fff8eb] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                                        Obras &amp; Proyectos Forjados
                                    </h2>
                                </div>

                                {/* Controles e indicador 01 / 04 sincronizados con el scroll */}
                                <div className="flex items-center gap-2.5">
                                    <span className="font-mono-tech text-xs tabular-nums text-[#f3d9b1]/85 mr-1">
                                        0{activeCardRound + 1} / 0{projectCards.length}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => jumpToProjectCard(Math.max(0, activeCardRound - 1))}
                                        aria-label="Proyecto anterior"
                                        className="ui-pressable w-9 h-9 rounded-full border border-[#e5b869]/30 bg-black/50 hover:border-[#6ee7b7] flex items-center justify-center text-[#f3d9b1] cursor-pointer"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => jumpToProjectCard(Math.min(projectCards.length - 1, activeCardRound + 1))}
                                        aria-label="Siguiente proyecto"
                                        className="ui-pressable w-9 h-9 rounded-full border border-[#e5b869]/30 bg-black/50 hover:border-[#6ee7b7] flex items-center justify-center text-[#f3d9b1] cursor-pointer"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Track Horizontal 3D (funciona como Scrollytelling tanto en Desktop como en Mobile) */}
                            <div
                                className="relative w-full flex items-center overflow-visible"
                                style={{ perspective: '1300px' }}
                            >
                                <div
                                    className="lotr-carousel-track flex items-stretch will-change-transform"
                                    style={{
                                        paddingLeft: 'calc(50vw - min(42vw, 245px))',
                                        paddingRight: 'calc(50vw - min(42vw, 245px))',
                                        transform: `translate3d(calc(${-activeCardFloat.toFixed(4)} * (min(84vw, 490px) + var(--track-gap))), 0, 0)`,
                                    }}
                                >
                                    {projectCards.map((card, idx) => {
                                        const rel = idx - activeCardFloat;
                                        const clampedRel = Math.max(-1.6, Math.min(1.6, rel));
                                        const rotY = clampedRel * -14;
                                        const scale = 1 - Math.min(0.13, Math.abs(clampedRel) * 0.07);
                                        const opacity = 1 - Math.min(0.58, Math.abs(clampedRel) * 0.34);

                                        return (
                                            <article
                                                key={card.id}
                                                style={{
                                                    width: 'min(84vw, 490px)',
                                                    transform: `rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                                                    opacity,
                                                }}
                                                className="shrink-0 flex flex-col bg-[#080d0b]/82 backdrop-blur-md border border-[#e5b869]/22 rounded-3xl p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                                            >
                                                {card.preview}

                                                <div className="pt-4 px-1 flex flex-col flex-1 justify-between">
                                                    <div>
                                                        <span
                                                            className="font-mono-tech text-[10px] uppercase tracking-[0.2em] block mb-1"
                                                            style={{ color: card.tint }}
                                                        >
                                                            {card.category}
                                                        </span>
                                                        <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#fff8eb]">
                                                            {card.title}
                                                        </h3>
                                                        <p className="font-editorial text-xs sm:text-sm font-light text-[#c9d5ce] mt-1 line-clamp-2">
                                                            {card.subtitle}
                                                        </p>
                                                    </div>

                                                    <div className="mt-4 pt-3 border-t border-[#e5b869]/18 flex items-center justify-between gap-3">
                                                        <div className="flex items-center gap-2.5">
                                                            <span
                                                                className="w-6 h-6 rounded-md flex items-center justify-center font-cinzel text-[10px] font-bold text-[#080b09]"
                                                                style={{ backgroundColor: card.tint }}
                                                            >
                                                                {card.badgeChar}
                                                            </span>
                                                            <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#a9bab0]">
                                                                {card.meta}
                                                            </span>
                                                        </div>

                                                        {card.onAction ? (
                                                            <button
                                                                type="button"
                                                                onClick={card.onAction}
                                                                onMouseEnter={onPrefetch3D}
                                                                className="cta-dual inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#f3d9b1] hover:text-[#6ee7b7] cursor-pointer"
                                                            >
                                                                <span>{card.linkLabel}</span>
                                                                <span className="dual-icon-box dir-diag">
                                                                    <ArrowUpRight className="w-3.5 h-3.5 icon-primary" />
                                                                    <ArrowUpRight className="w-3.5 h-3.5 icon-clone" />
                                                                </span>
                                                            </button>
                                                        ) : (
                                                            <a
                                                                href={card.href}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="cta-dual inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#f3d9b1] hover:text-[#6ee7b7]"
                                                            >
                                                                <span>{card.linkLabel}</span>
                                                                <span className="dual-icon-box dir-diag">
                                                                    <ArrowUpRight className="w-3.5 h-3.5 icon-primary" />
                                                                    <ArrowUpRight className="w-3.5 h-3.5 icon-clone" />
                                                                </span>
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Telón de piedra oscura hacia las Minas de Moria */}
                    <div
                        className="pointer-events-none absolute inset-0 z-30 bg-[#070606]"
                        style={{ opacity: forestExitDark }}
                    />
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════════════════════════════
                ACTO III · MINAS DE MORIA (350vh Pinned: Las Puertas de Durin se abren -> Bento Grid)
            ═══════════════════════════════════════════════════════════════════════════════════════ */}
            <section ref={act3Ref} id="cronicas" className="relative w-full h-[350vh] bg-[#070606]">
                <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#070606]">

                    {/* Mundo generado 2D en movimiento de Khazad-dûm (Columnas enanas, Puente sobre el abismo, Magma y Engranajes) */}
                    <ProceduralMoriaWorld scrollProgress={sc.p3} />

                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'radial-gradient(circle at 55% 55%, rgba(16, 10, 7, 0.28) 0%, rgba(7, 6, 6, 0.78) 100%)',
                        }}
                    />

                    {/* BEAT 3B: Grilla Bento Asimétrica 0px revelada baldosa por baldosa al abrirse las Puertas */}
                    <div
                        className="absolute inset-0 z-20 flex flex-col justify-center px-4 sm:px-8 md:px-14 pt-14 overflow-y-auto lg:overflow-visible"
                        style={{
                            opacity: bentoMasterOpacity,
                            pointerEvents: bentoMasterOpacity > 0.35 ? 'auto' : 'none',
                            visibility: bentoMasterOpacity < 0.02 ? 'hidden' : 'visible',
                        }}
                    >
                        <div className="max-w-5xl mx-auto w-full py-4">
                            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                                <div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#fb923c] block mb-1">
                                        ACTO III · KHAZAD-DÛM · MINAS DE MORIA
                                    </span>
                                    <h2 className="font-cinzel text-2xl sm:text-3xl md:text-4xl font-bold text-[#fff8eb]">
                                        Crónicas de la Forja &amp; Actividad
                                    </h2>
                                </div>
                                <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#d6c3a5]/80">
                                    ARCHIVOS ENANOS · 2026
                                </span>
                            </div>

                            <div className="lotr-bento-grid shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
                                {/* TILE A: Portal visual con arte de los reinos hacia la Travesía 3D */}
                                <div
                                    onClick={onEnter3D}
                                    onMouseEnter={onPrefetch3D}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            onEnter3D?.();
                                        }
                                    }}
                                    style={{
                                        opacity: smoothstep(0.20, 0.36, sc.p3),
                                        transform: `translate3d(0, ${((1 - smoothstep(0.20, 0.36, sc.p3)) * 22).toFixed(1)}px, 0)`,
                                    }}
                                    className="bento-a group relative bg-[#0c0907] p-6 flex flex-col justify-between min-h-[240px] overflow-hidden cursor-pointer"
                                >
                                    {/* Escena vectorial animada de Erebor y el Anillo (0 imágenes estáticas) */}
                                    <svg
                                        viewBox="0 0 360 320"
                                        preserveAspectRatio="xMidYMid slice"
                                        className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <rect width="360" height="320" fill="#0b0806" />
                                        <g transform="translate(180, 128)">
                                            <g className="astrolabe-cw">
                                                <circle cx="0" cy="0" r="86" stroke="#e5b869" strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="6 4" />
                                                <circle cx="0" cy="0" r="62" stroke="#ff9a3c" strokeOpacity="0.25" strokeWidth="1" />
                                            </g>
                                        </g>
                                        <path
                                            d="M-10 250 L80 206 L124 222 L180 156 L236 218 L278 198 L370 246 V330 H-10 Z"
                                            fill="#19110a"
                                            stroke="#ff9a3c"
                                            strokeOpacity="0.48"
                                            strokeWidth="1.5"
                                        />
                                    </svg>
                                    <div
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            background: 'linear-gradient(180deg, rgba(10,8,6,0.2) 0%, rgba(8,6,5,0.9) 100%)',
                                        }}
                                    />

                                    <div className="relative z-10 flex items-center justify-between">
                                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#ff9a3c] bg-black/75 border border-[#ff9a3c]/40 px-2.5 py-1">
                                            TRAVESÍA 3D · WEBGL
                                        </span>
                                        <Compass className="w-4 h-4 text-[#f3d9b1] group-hover:rotate-45 transition-transform duration-300" />
                                    </div>

                                    <div className="relative z-10 mt-auto pt-10">
                                        <h3 className="font-cinzel text-xl md:text-2xl font-bold text-[#fff8eb] group-hover:text-[#ff9a3c] transition-colors">
                                            Recorré la Tierra Media en 3D
                                        </h3>
                                        <p className="font-editorial text-xs font-light text-[#e7d7be]/85 mt-1">
                                            Hobbiton, El Bosque, el río de lava de Moria y el Trono de Erebor en tiempo real.
                                        </p>
                                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#e5b869] mt-3">
                                            ABRIR MOTOR 3D <ArrowUpRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </div>

                                {/* TILE B: UTN Rosario */}
                                <div
                                    style={{
                                        opacity: smoothstep(0.24, 0.40, sc.p3),
                                        transform: `translate3d(0, ${((1 - smoothstep(0.24, 0.40, sc.p3)) * 22).toFixed(1)}px, 0)`,
                                    }}
                                    className="bento-b relative bg-[#0e0b09]/92 backdrop-blur-md p-5 flex flex-col justify-between"
                                >
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#c7b394]">
                                        FORMACIÓN UNIVERSITARIA
                                    </span>
                                    <div className="my-2">
                                        <p className="font-cinzel text-base md:text-lg font-bold text-[#fff8eb] leading-snug">
                                            Ingeniería en Sistemas de Información
                                        </p>
                                        <p className="font-editorial text-xs font-light text-[#c4b299] mt-1">
                                            UTN · Facultad Regional Rosario
                                        </p>
                                    </div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e5b869]">
                                        ROSARIO · ARGENTINA
                                    </span>
                                </div>

                                {/* TILE C: Crónica de Arquitectura Tiempo Real + Árbol Blanco */}
                                <a
                                    href={PROFILE_DATA.github}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        opacity: smoothstep(0.28, 0.44, sc.p3),
                                        transform: `translate3d(0, ${((1 - smoothstep(0.28, 0.44, sc.p3)) * 22).toFixed(1)}px, 0)`,
                                    }}
                                    className="bento-c group relative bg-[#120d09]/92 backdrop-blur-md p-6 flex flex-col justify-between overflow-hidden"
                                >
                                    <svg
                                        viewBox="0 0 200 240"
                                        className="pointer-events-none absolute -right-4 -bottom-4 w-40 h-48 opacity-[0.12] text-[#e5b869]"
                                        fill="none"
                                    >
                                        <path d="M100 210 V95 M100 145 Q65 125 45 95 M100 145 Q135 125 155 95 M100 118 Q75 96 62 72 M100 118 Q125 96 138 72" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                        <circle cx="100" cy="44" r="5" fill="currentColor" />
                                    </svg>

                                    <span className="relative z-10 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#fb923c]">
                                        FORJA DE ARQUITECTURA · 2026
                                    </span>

                                    <div className="relative z-10 my-4">
                                        <p className="font-editorial text-base md:text-lg font-light text-[#fff8eb] leading-relaxed">
                                            Sistemas distribuidos con{' '}
                                            <em className="italic font-normal text-[#ff9a3c]">
                                                WebSockets en tiempo real
                                            </em>{' '}
                                            y gráficos 3D instanciados en GPU.
                                        </p>
                                    </div>

                                    <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[#e5b869]/18 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#f3d9b1]">
                                        <span>CÓDIGO FUENTE</span>
                                        <span className="inline-flex items-center gap-1 group-hover:text-[#ff9a3c] transition-colors">
                                            EXPLORAR <ArrowUpRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </a>

                                {/* TILE D: Data Wrangling & Python */}
                                <div
                                    style={{
                                        opacity: smoothstep(0.32, 0.48, sc.p3),
                                        transform: `translate3d(0, ${((1 - smoothstep(0.32, 0.48, sc.p3)) * 22).toFixed(1)}px, 0)`,
                                    }}
                                    className="bento-d relative bg-[#0e0b09]/92 backdrop-blur-md p-5 flex flex-col justify-between"
                                >
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#c7b394]">
                                        PIPELINES &amp; ANÁLISIS
                                    </span>
                                    <div className="my-2">
                                        <p className="font-cinzel text-base md:text-lg font-bold text-[#fff8eb] leading-snug">
                                            Data Wrangling &amp; Visión
                                        </p>
                                        <p className="font-editorial text-xs font-light text-[#c4b299] mt-1">
                                            Python, Pandas, OpenCV, NumPy y motores SQL.
                                        </p>
                                    </div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#fb923c]">
                                        PYTHON · PANDAS · SQL
                                    </span>
                                </div>

                                {/* TILE E: Perfil Full Stack ancho */}
                                <a
                                    href={PROFILE_DATA.linkedin}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        opacity: smoothstep(0.36, 0.52, sc.p3),
                                        transform: `translate3d(0, ${((1 - smoothstep(0.36, 0.52, sc.p3)) * 22).toFixed(1)}px, 0)`,
                                    }}
                                    className="bento-e group relative bg-[#0c110f]/92 backdrop-blur-md p-6 flex flex-col justify-between"
                                >
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#6ee7b7]">
                                        HERMANDAD FULL STACK · PERFIL
                                    </span>

                                    <p className="font-editorial text-sm md:text-lg font-light text-[#fff8eb] my-2 max-w-xl leading-relaxed">
                                        Desarrollo de punta a punta con{' '}
                                        <em className="italic font-normal text-[#e5b869]">
                                            React 19, TypeScript, Node.js y bases relacionales o NoSQL
                                        </em>
                                        .
                                    </p>

                                    <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#f3d9b1]">
                                        <span>CONECTAR</span>
                                        <span className="inline-flex items-center gap-1 group-hover:text-[#6ee7b7] transition-colors">
                                            LINKEDIN <ArrowUpRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </a>

                                {/* TILE F: Mapa de calor de Forja en GitHub */}
                                <a
                                    href={PROFILE_DATA.github}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        opacity: smoothstep(0.40, 0.56, sc.p3),
                                        transform: `translate3d(0, ${((1 - smoothstep(0.40, 0.56, sc.p3)) * 22).toFixed(1)}px, 0)`,
                                    }}
                                    className="bento-f group relative bg-[#0d0a08]/95 backdrop-blur-md p-5 flex flex-col justify-between overflow-hidden"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="font-cinzel text-2xl md:text-3xl font-bold text-[#fff8eb] tabular-nums block leading-none">
                                                15+
                                            </span>
                                            <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#c7b394] mt-1.5 block">
                                                TECNOLOGÍAS EN LA FRAGUA
                                            </span>
                                        </div>
                                        <span className="font-mono-tech text-[10px] text-[#e5b869] group-hover:text-[#ff9a3c] inline-flex items-center gap-1">
                                            github/igna6 <ArrowUpRight className="w-3 h-3" />
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between gap-[2px] overflow-hidden" aria-hidden="true">
                                        {heatmap.map((col, ci) => (
                                            <div key={ci} className="flex flex-col gap-[2px]">
                                                {col.map((lvl, ri) => {
                                                    const bg =
                                                        lvl === 4
                                                            ? 'bg-[#fde68a]'
                                                            : lvl === 3
                                                                ? 'bg-[#fb923c]'
                                                                : lvl === 2
                                                                    ? 'bg-[#b45309]'
                                                                    : lvl === 1
                                                                        ? 'bg-[#451a03]'
                                                                        : 'bg-[#1c1410]';
                                                    return <span key={ri} className={`w-[5px] h-[5px] ${bg}`} />;
                                                })}
                                            </div>
                                        ))}
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* BEAT 3A (PUERTAS DE DURIN): Hojas de piedra grabadas en Ithildin que se abren físicamente con el scroll */}
                    {durinDoorsFade > 0.01 && (
                        <div
                            className="pointer-events-none absolute inset-0 z-30 flex overflow-hidden"
                            style={{ opacity: durinDoorsFade }}
                        >
                            {/* Hoja Izquierda de la Puerta de Moria */}
                            <div
                                className="w-1/2 h-full bg-[#090809] border-r border-[#7dd3fc]/40 flex flex-col items-end justify-center pr-0 will-change-transform shadow-[12px_0_40px_rgba(0,0,0,0.95)]"
                                style={{
                                    transform: `translate3d(${(-durinOpenT * 102).toFixed(2)}%, 0, 0)`,
                                }}
                            >
                                <DoorsOfDurinHalf side="left" />
                                <span className="font-cinzel text-[11px] tracking-[0.35em] text-[#bae6fd]/80 pr-4 mt-3 uppercase">
                                    Habla, amigo,
                                </span>
                            </div>

                            {/* Hoja Derecha de la Puerta de Moria */}
                            <div
                                className="w-1/2 h-full bg-[#090809] border-l border-[#7dd3fc]/40 flex flex-col items-start justify-center pl-0 will-change-transform shadow-[-12px_0_40px_rgba(0,0,0,0.95)]"
                                style={{
                                    transform: `translate3d(${(durinOpenT * 102).toFixed(2)}%, 0, 0)`,
                                }}
                            >
                                <DoorsOfDurinHalf side="right" />
                                <span className="font-cinzel text-[11px] tracking-[0.35em] text-[#bae6fd]/80 pl-4 mt-3 uppercase">
                                    y entra · Mellon
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Telón hacia el Salón del Trono de Erebor */}
                    <div
                        className="pointer-events-none absolute inset-0 z-35 bg-[#080604]"
                        style={{ opacity: moriaExitDark }}
                    />
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════════════════════════════
                ACTO IV · EL SALÓN DE EREBOR & MAPA DORADO (380vh Pinned: #contacto -> Finale Épico)
            ═══════════════════════════════════════════════════════════════════════════════════════ */}
            <section ref={act4Ref} id="contacto" className="relative w-full h-[380vh] bg-[#080604]">
                <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#080604]">

                    {/* Mundo generado 2D en movimiento: Salón Real de Erebor -> Horizonte de la Montaña Solitaria y Astrolabio del Anillo */}
                    <ProceduralEreborWorld scrollProgress={sc.p4} finaleProgress={finaleEnter} />

                    {/* BEAT 4A (p: 0.00 -> 0.52): #contacto dentro del Salón del Trono de Erebor */}
                    <div
                        className="absolute inset-0 z-20 flex items-center px-6 sm:px-10 md:px-16 pt-14"
                        style={{
                            opacity: contactOpacity,
                            transform: `translate3d(0, ${contactY.toFixed(1)}px, 0)`,
                            pointerEvents: contactOpacity > 0.25 ? 'auto' : 'none',
                            visibility: contactOpacity < 0.02 ? 'hidden' : 'visible',
                        }}
                    >
                        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

                            {/* Izquierda: Titular apilado + Píldora copiar correo */}
                            <div className="lg:col-span-5 space-y-5">
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e5b869] block">
                                    ACTO IV · LA MONTAÑA SOLITARIA · EREBOR
                                </span>

                                <h2 className="font-cinzel text-3xl sm:text-5xl md:text-[52px] font-bold leading-[1.08] text-[#fff8eb] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                                    <span className="block font-normal text-[#f3d9b1]/85">Forjemos</span>
                                    <span className="block font-normal text-[#f3d9b1]/85">tu próximo</span>
                                    <span className="block text-[#e5b869]">proyecto.</span>
                                </h2>

                                <p className="font-editorial text-xs sm:text-[15px] font-light text-[#d8c7ad] leading-relaxed max-w-sm">
                                    La travesía llega al Salón del Trono. Si buscás sumar un desarrollador Full Stack a tu equipo o iniciar una idea ambiciosa, escribime.
                                </p>

                                <div className="pt-1">
                                    <button
                                        type="button"
                                        onClick={handleCopyEmail}
                                        className="ui-pressable inline-flex items-center justify-between gap-3 pl-4 pr-1.5 py-1.5 rounded-full border border-[#e5b869]/35 bg-[#0e0a07]/85 backdrop-blur-md hover:border-[#e5b869] max-w-full cursor-pointer"
                                    >
                                        <span className="font-mono-tech text-xs text-[#fff8eb] truncate">
                                            {PROFILE_DATA.email}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#e8c88d] text-[#0c0906] font-mono-tech text-[10px] font-semibold uppercase tracking-wider shrink-0">
                                            {copiedEmail ? (
                                                <>
                                                    <Check className="w-3 h-3" />
                                                    <span>COPIADO</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3 h-3" />
                                                    <span>COPIAR</span>
                                                </>
                                            )}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Derecha: Formulario tallado en obsidiana y oro */}
                            <div className="lg:col-span-7">
                                <form
                                    onSubmit={handleContactSubmit}
                                    className="bg-[#0c0907]/82 backdrop-blur-xl border border-[#e5b869]/28 rounded-2xl p-5 sm:p-8 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.9)]"
                                >
                                    <div>
                                        <label
                                            htmlFor="lotr-name"
                                            className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#d6c3a5] mb-1.5"
                                        >
                                            NOMBRE
                                        </label>
                                        <input
                                            id="lotr-name"
                                            type="text"
                                            required
                                            value={formState.name}
                                            onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                                            placeholder="Tu nombre o compañía"
                                            className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-black/60 border border-[#e5b869]/20 focus:border-[#e5b869] focus:outline-none text-sm text-[#fff8eb] placeholder:text-[#786a58] transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="lotr-email"
                                            className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#d6c3a5] mb-1.5"
                                        >
                                            CORREO ELECTRÓNICO
                                        </label>
                                        <input
                                            id="lotr-email"
                                            type="email"
                                            required
                                            value={formState.email}
                                            onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                                            placeholder="tu@correo.com"
                                            className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-black/60 border border-[#e5b869]/20 focus:border-[#e5b869] focus:outline-none text-sm text-[#fff8eb] placeholder:text-[#786a58] transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="lotr-msg"
                                            className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#d6c3a5] mb-1.5"
                                        >
                                            MENSAJE
                                        </label>
                                        <textarea
                                            id="lotr-msg"
                                            rows={3}
                                            required
                                            value={formState.message}
                                            onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                                            placeholder="Contame sobre tu proyecto, propuesta o desafío..."
                                            className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-black/60 border border-[#e5b869]/20 focus:border-[#e5b869] focus:outline-none text-sm text-[#fff8eb] placeholder:text-[#786a58] transition-colors resize-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="cta-dual ui-pressable w-full flex items-center justify-between pl-6 pr-2 py-2 rounded-full bg-gradient-to-r from-[#f3d9b1] via-[#e5b869] to-[#ff9a3c] text-[#0c0906] font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                                    >
                                        <span>{formState.sent ? 'PREPARANDO MENSAJE...' : 'ENVIAR MENSAJE'}</span>
                                        <span className="w-9 h-9 rounded-full bg-[#0c0906] text-[#f3d9b1] flex items-center justify-center">
                                            <span className="dual-icon-box dir-right">
                                                <ArrowRight className="w-4 h-4 icon-primary" />
                                                <ArrowRight className="w-4 h-4 icon-clone" />
                                            </span>
                                        </span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* BEAT 4B (p: 0.52 -> 1.00): FINALE HORIZONTE DE EREBOR (Sin el wordmark gigante BRUZZESI®) */}
                    <div
                        className="absolute inset-0 z-25 flex flex-col justify-between px-6 sm:px-10 md:px-16 pt-24 pb-8"
                        style={{
                            opacity: finaleEnter,
                            pointerEvents: finaleEnter > 0.35 ? 'auto' : 'none',
                            visibility: finaleEnter < 0.02 ? 'hidden' : 'visible',
                        }}
                    >
                        {/* Directorio superior de 3 columnas (Navegación, Redes, Hora Local Rosario) */}
                        <div className="relative z-10 w-full max-w-xl grid grid-cols-2 sm:grid-cols-3 gap-8 md:gap-12">
                            <div>
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#c7b394] block mb-3.5">
                                    TRAVESÍA
                                </span>
                                <ul className="space-y-1.5 text-sm text-[#fff8eb]">
                                    {[
                                        { id: 'top', label: 'La Comarca' },
                                        { id: 'sobre-mi', label: 'Sobre mí' },
                                        { id: 'proyectos', label: 'Lothlórien' },
                                        { id: 'cronicas', label: 'Khazad-dûm' },
                                        { id: 'contacto', label: 'Erebor' },
                                    ].map((link) => (
                                        <li key={link.id}>
                                            <button
                                                type="button"
                                                onClick={() => handleNavigate(link.id)}
                                                className="clip-nav-link text-left text-[#f5efe6]/90 hover:text-[#e5b869] cursor-pointer"
                                            >
                                                <span>{link.label}</span>
                                                <span className="text-[#ff9a3c]" aria-hidden="true">{link.label}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#c7b394] block mb-3.5">
                                    ALIANZAS
                                </span>
                                <div className="flex flex-col gap-2.5">
                                    <a
                                        href={PROFILE_DATA.github}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="GitHub"
                                        className="ui-pressable w-10 h-10 rounded-full border border-[#e5b869]/30 bg-black/60 hover:border-[#e5b869] flex items-center justify-center text-[#fff8eb]"
                                    >
                                        <TechIcon name="github" className="w-4 h-4" />
                                    </a>
                                    <a
                                        href={PROFILE_DATA.linkedin}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="LinkedIn"
                                        className="ui-pressable w-10 h-10 rounded-full border border-[#e5b869]/30 bg-black/60 hover:border-[#e5b869] flex items-center justify-center text-[#fff8eb]"
                                    >
                                        <TechIcon name="linkedin" className="w-4 h-4" />
                                    </a>
                                    <a
                                        href={`mailto:${PROFILE_DATA.email}`}
                                        aria-label="Correo"
                                        className="ui-pressable w-10 h-10 rounded-full border border-[#e5b869]/30 bg-black/60 hover:border-[#e5b869] flex items-center justify-center text-[#fff8eb]"
                                    >
                                        <Mail className="w-4 h-4" />
                                    </a>
                                    <button
                                        type="button"
                                        onClick={onEnter3D}
                                        onMouseEnter={onPrefetch3D}
                                        aria-label="Abrir Mundo 3D"
                                        title="Entrar a la versión 3D completa"
                                        className="ui-pressable w-10 h-10 rounded-full border border-[#ff9a3c]/50 bg-black/60 hover:border-[#ff9a3c] flex items-center justify-center text-[#ff9a3c] cursor-pointer"
                                    >
                                        <Compass className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="col-span-2 sm:col-span-1">
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#c7b394] block mb-3.5">
                                    HORA LOCAL · ROSARIO
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <span className="font-cinzel text-2xl md:text-3xl font-bold tabular-nums text-[#fff8eb]">
                                        {clock.short}
                                    </span>
                                    <span className="font-mono-tech text-xs text-[#c7b394] tracking-wider">
                                        GMT-3
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Barra final con línea de oro 1px y retorno a La Comarca */}
                        <div className="relative z-10 w-full pt-4 mt-auto border-t border-[#e5b869]/25 flex flex-wrap items-center justify-between gap-4">
                            <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#c7b394]">
                                © 2026 IGNACIO BRUZZESI · TIERRA MEDIA
                            </span>

                            <button
                                type="button"
                                onClick={() => handleNavigate('top')}
                                className="cta-dual ui-pressable inline-flex items-center gap-4 pl-5 pr-1.5 py-1.5 rounded-full border border-[#e5b869]/35 bg-[#0c0906]/85 hover:border-[#e5b869] font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#fff8eb] cursor-pointer"
                            >
                                <span>VOLVER A LA COMARCA</span>
                                <span className="w-7 h-7 rounded-full bg-[#e8c88d] text-[#0c0906] flex items-center justify-center">
                                    <span className="dual-icon-box dir-up">
                                        <ArrowUp className="w-3.5 h-3.5 stroke-[2.2] icon-primary" />
                                        <ArrowUp className="w-3.5 h-3.5 stroke-[2.2] icon-clone" />
                                    </span>
                                </span>
                            </button>
                        </div>
                    </div>

                </div>
            </section>
        </div>
    );
}
