import React from 'react';
import {
    RotateCw,
    Compass,
    ArrowUpRight,
    AirVent,
    Bike,
    Flag,
    MessageCircle,
    Refrigerator,
    Search,
    ShoppingCart
} from 'lucide-react';

/**
 * 1. Vista previa viva: KICK Chat Giveaway (WebSockets real-time stream Engine)
 */
export function KickGiveawayPreview() {
    const messages = [
        { user: 'aragorn_dev', cmd: '!participar', time: '00:01s', color: '#53fc18' },
        { user: 'legolas_ws', cmd: '!participar', time: '00:02s', color: '#34d399' },
        { user: 'gimli_forge', cmd: '!participar', time: '00:03s', color: '#ff9a3c' },
        { user: 'frodo_ring', cmd: '!participar', time: '00:04s', color: '#f3d9b1' },
    ];

    return (
        <div className="relative w-full aspect-[16/10] rounded-2xl lotr-glass overflow-hidden p-4 md:p-5 flex flex-col justify-between select-none">
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 82% 18%, rgba(83, 252, 24, 0.14) 0%, transparent 58%), radial-gradient(circle at 15% 85%, rgba(255, 154, 60, 0.08) 0%, transparent 55%)'
                }}
            />

            {/* Top window bar */}
            <div className="relative z-10 flex items-center justify-between border-b border-[#f3d9b1]/10 pb-2.5">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#53fc18] shadow-[0_0_8px_#53fc18]" />
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#f3d9b1]/90">
                        WS://KICK-STREAM · EN VIVO
                    </span>
                </div>
                <span className="font-mono-tech text-[10px] text-[#53fc18] bg-[#53fc18]/10 border border-[#53fc18]/30 px-2 py-0.5 rounded">
                    1,428 ENTRADAS
                </span>
            </div>

            {/* Split dashboard preview */}
            <div className="relative z-10 grid grid-cols-12 gap-3 my-auto py-2">
                <div className="col-span-7 flex flex-col gap-1.5 bg-black/55 border border-[#f3d9b1]/10 rounded-xl p-2.5">
                    <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#a19078]">
                        Ingesta WebSockets (OAuth 2.1)
                    </span>
                    {messages.map((m) => (
                        <div key={m.user} className="flex items-center justify-between text-[11px] font-mono-tech py-0.5 border-b border-white/[0.04] last:border-none">
                            <span className="truncate" style={{ color: m.color }}>@{m.user}</span>
                            <span className="text-[#f5efe6]/80">{m.cmd}</span>
                        </div>
                    ))}
                </div>

                <div className="col-span-5 flex flex-col items-center justify-center bg-black/55 border border-[#53fc18]/25 rounded-xl p-2.5 text-center">
                    <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#a19078] mb-1">
                        Sorteo Activo
                    </span>
                    <div className="w-11 h-11 rounded-full border-2 border-[#53fc18]/70 flex items-center justify-center bg-[#53fc18]/10 mb-1.5">
                        <span className="font-mono-tech text-xs font-medium text-[#53fc18]">0.4ms</span>
                    </div>
                    <span className="font-editorial text-[11px] font-semibold text-[#f5efe6]">
                        Alta Concurrencia
                    </span>
                </div>
            </div>

            {/* Bottom status + replay badge */}
            <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] text-[#a19078] tracking-wider">
                    REACT · NODE.JS · WEBSOCKETS
                </span>
                <span className="w-7 h-7 rounded-full border border-[#f3d9b1]/20 bg-black/60 flex items-center justify-center text-[#f3d9b1]/80">
                    <RotateCw className="w-3 h-3" />
                </span>
            </div>
        </div>
    );
}

/**
 * 2. Vista previa viva: InnovaTrade Simulator (Python Pandas + Yahoo Finance Pipeline)
 */
export function InnovaTradePreview() {
    return (
        <div className="relative w-full aspect-[16/10] rounded-2xl lotr-glass overflow-hidden p-4 md:p-5 flex flex-col justify-between select-none">
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 80% 22%, rgba(255, 154, 60, 0.16) 0%, transparent 60%), radial-gradient(circle at 20% 80%, rgba(56, 189, 248, 0.10) 0%, transparent 55%)'
                }}
            />

            <div className="relative z-10 flex items-center justify-between border-b border-[#f3d9b1]/10 pb-2.5">
                <div className="flex items-center gap-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#f3d9b1]">
                        INNOVATRADE · YFINANCE PIPELINE
                    </span>
                </div>
                <span className="font-mono-tech text-[10px] text-[#ff9a3c] bg-[#ff9a3c]/10 border border-[#ff9a3c]/30 px-2 py-0.5 rounded">
                    +14.82% ROI
                </span>
            </div>

            {/* Gráfico financiero SVG + Métricas Pandas */}
            <div className="relative z-10 my-auto py-2">
                <div className="bg-black/55 border border-[#f3d9b1]/10 rounded-xl p-3">
                    <div className="flex items-baseline justify-between mb-1">
                        <div>
                            <span className="font-mono-tech text-[9px] text-[#a19078] block">PORTFOLIO SIMULADO · PANDAS</span>
                            <span className="font-editorial text-lg font-semibold text-[#f5efe6] tabular-nums">$128,450.00</span>
                        </div>
                        <div className="flex gap-2 font-mono-tech text-[9px] text-[#a19078]">
                            <span className="text-[#ff9a3c]">MA(20)</span>
                            <span>1D</span>
                            <span>1M</span>
                            <span className="text-[#f3d9b1]">1Y</span>
                        </div>
                    </div>

                    <svg viewBox="0 0 320 82" className="w-full h-16 overflow-visible" fill="none">
                        <defs>
                            <linearGradient id="trade-area" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#ff9a3c" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#ff9a3c" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        <line x1="0" y1="20" x2="320" y2="20" stroke="rgba(243,217,177,0.07)" strokeDasharray="3 3" />
                        <line x1="0" y1="45" x2="320" y2="45" stroke="rgba(243,217,177,0.07)" strokeDasharray="3 3" />
                        <line x1="0" y1="70" x2="320" y2="70" stroke="rgba(243,217,177,0.07)" strokeDasharray="3 3" />

                        <path
                            d="M0,68 L28,61 L56,64 L85,48 L114,52 L145,35 L176,39 L208,24 L240,28 L272,14 L320,9 L320,78 L0,78 Z"
                            fill="url(#trade-area)"
                        />
                        <path
                            d="M0,68 L28,61 L56,64 L85,48 L114,52 L145,35 L176,39 L208,24 L240,28 L272,14 L320,9"
                            stroke="#ff9a3c"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <circle cx="320" cy="9" r="3.5" fill="#f3d9b1" />
                    </svg>
                </div>
            </div>

            <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] text-[#a19078] tracking-wider">
                    PYTHON · PANDAS · SQL · FLASK
                </span>
                <span className="w-7 h-7 rounded-full border border-[#f3d9b1]/20 bg-black/60 flex items-center justify-center text-[#f3d9b1]/80">
                    <RotateCw className="w-3 h-3" />
                </span>
            </div>
        </div>
    );
}

/**
 * Vista previa: ElectroMundo (tienda online real, con sus colores y categorías)
 */
export function ElectroMundoPreview() {
    const products = [
        { name: 'Climatización', Icon: AirVent },
        { name: 'Electrodomésticos', short: 'Electro', Icon: Refrigerator },
        { name: 'Bicicletas', Icon: Bike },
    ];

    return (
        <div className="relative w-full aspect-[16/10] rounded-2xl lotr-glass overflow-hidden p-4 md:p-5 flex flex-col justify-between gap-2 select-none">
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 18% 12%, rgba(0, 184, 204, 0.24) 0%, transparent 60%), radial-gradient(circle at 88% 88%, rgba(249, 160, 27, 0.16) 0%, transparent 55%)'
                }}
            />

            <div className="relative z-10 flex items-center gap-2.5 border-b border-[#f3d9b1]/10 pb-2.5">
                <span className="font-editorial text-xs font-bold text-white shrink-0">
                    Electro<span className="text-[#ffb02e]">Mundo</span>
                </span>
                <span className="flex-1 min-w-0 flex items-center justify-between rounded-md bg-white/90 pl-2 overflow-hidden">
                    <span className="font-editorial text-[10px] text-slate-600 truncate">Buscar productos</span>
                    <span className="bg-[#f9a01b] p-1.5 text-white shrink-0"><Search className="w-3 h-3" /></span>
                </span>
                <ShoppingCart className="w-4 h-4 text-white shrink-0" />
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-2 my-auto">
                {products.map(({ name, short, Icon }) => (
                    <div key={name} className="min-w-0 rounded-xl bg-black/50 border border-[#00b8cc]/30 p-2 flex flex-col items-center gap-1.5 text-center">
                        <span className="w-full flex justify-center rounded-lg bg-[#00b8cc]/15 py-2 sm:py-3">
                            <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-[#7fe9f5]" strokeWidth={1.5} />
                        </span>
                        <span className="w-full font-editorial text-[9px] sm:text-[11px] text-[#f5efe6] truncate"><span className="sm:hidden">{short || name}</span><span className="hidden sm:inline">{name}</span></span>
                        <span className="w-full rounded bg-[#f9a01b] py-0.5 font-editorial text-[9px] sm:text-[10px] font-semibold text-[#1c1204]">
                            Agregar
                        </span>
                    </div>
                ))}
            </div>

            <div className="relative z-10 hidden sm:flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[10px] text-[#a19078] tracking-wider truncate">
                    VILLA RAMALLO · BUENOS AIRES
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#25d366] px-2 py-1 font-editorial text-[10px] font-semibold text-[#04210f] shrink-0">
                    <MessageCircle className="w-3 h-3" /> WhatsApp
                </span>
            </div>
        </div>
    );
}

/**
 * Vista previa: Maratón 42K Tracker (plan real de 26 semanas en 4 fases, con cuenta regresiva viva)
 */
const RACE_DAY = Date.UTC(2027, 5, 27);
const PLAN_PHASES = [
    { name: 'F1', weeks: 'S1–6', from: 27, to: 40, color: '#7d9bc1' },
    { name: 'F2', weeks: 'S7–14', from: 42, to: 55, color: '#6ee7b7' },
    { name: 'F3', weeks: 'S15–23', from: 55, to: 65, color: '#ff9a3c' },
    { name: 'F4', weeks: 'S24–26', from: 45, to: 25, color: '#f3d9b1' },
];

function daysToRace() {
    const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' })
        .format(new Date())
        .split('-')
        .map(Number);
    return Math.max(0, Math.round((RACE_DAY - Date.UTC(y, m - 1, d)) / 86400000));
}

export function MarathonTrackerPreview() {
    const days = daysToRace();
    return (
        <div className="relative w-full aspect-[16/10] rounded-2xl lotr-glass overflow-hidden p-4 md:p-5 flex flex-col justify-between gap-2 select-none">
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 80% 15%, rgba(125, 155, 193, 0.24) 0%, transparent 60%), radial-gradient(circle at 15% 90%, rgba(255, 154, 60, 0.10) 0%, transparent 55%)'
                }}
            />

            <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#f3d9b1]/10 pb-2.5">
                <span className="font-editorial text-xs font-bold text-white">
                    MARATÓN <span className="text-[#9db8d9]">42K</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-[#c9dbf0] bg-[#7d9bc1]/15 border border-[#7d9bc1]/40 px-2 py-0.5 rounded">
                    <Flag className="w-3 h-3" /> 27 JUN 2027
                </span>
            </div>

            <div className="relative z-10 flex items-stretch gap-3 my-auto">
                <div className="shrink-0 flex flex-col justify-center rounded-xl bg-black/50 border border-[#7d9bc1]/30 px-3 sm:px-4 text-center">
                    <span className="font-editorial text-3xl sm:text-4xl font-bold leading-none text-white tabular-nums">{days}</span>
                    <span className="font-editorial text-[11px] text-[#c9dbf0] mt-1">días</span>
                </div>
                <div className="flex-1 min-w-0 grid grid-cols-4 gap-1.5 rounded-xl bg-black/50 border border-[#f3d9b1]/10 p-2.5">
                    {PLAN_PHASES.map((f) => (
                        <div key={f.name} className="min-w-0 flex flex-col gap-1">
                            <svg viewBox="0 0 40 68" preserveAspectRatio="none" className="w-full h-12 sm:h-[72px]" aria-hidden="true">
                                <path d={`M0 68 V${68 - f.from} L40 ${68 - f.to} V68 Z`} fill={f.color} fillOpacity="0.45" />
                                <path d={`M0 ${68 - f.from} L40 ${68 - f.to}`} stroke={f.color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                            </svg>
                            <span className="font-editorial text-[10px] font-semibold text-[#f5efe6]">{f.name}</span>
                            <span className="hidden sm:block font-mono-tech text-[9px] text-[#a19078] whitespace-nowrap">{f.weeks}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="relative z-10 hidden sm:flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[10px] text-[#a19078] tracking-wider truncate">26 SEMANAS · KM POR FASE</span>
                <span className="font-mono-tech text-[10px] text-[#c9dbf0] shrink-0">.FIT · COROS</span>
            </div>
        </div>
    );
}

/**
 * 3. Vista previa interactiva: Travesía Tierra Media 3D (Lanza directamente el mundo Three.js)
 */
export function MiddleEarth3DPreview({ onEnter3D, onPrefetch3D }) {
    const realms = [
        { code: 'I', name: 'Hobbiton', tint: '#ff9a3c' },
        { code: 'II', name: 'Bosque', tint: '#34d399' },
        { code: 'III', name: 'Moria', tint: '#f97316' },
        { code: 'IV', name: 'Erebor', tint: '#f3d9b1' },
    ];

    return (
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
            className="group/preview relative w-full aspect-[16/10] rounded-2xl lotr-glass overflow-hidden p-4 md:p-5 flex flex-col justify-between cursor-pointer select-none hover:border-[#e5b869]/60 transition-colors duration-200"
        >
            {/* Mapa cartográfico vectorial animado en oro y obsidiana (0 imágenes estáticas) */}
            <svg
                viewBox="0 0 420 260"
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
                fill="none"
                aria-hidden="true"
            >
                <rect width="420" height="260" fill="#090705" />
                {/* Curvas topográficas y cordilleras de la Tierra Media */}
                <path
                    d="M-10 198 Q85 162 164 176 L212 128 L244 152 L286 98 L328 148 Q376 158 430 184"
                    stroke="#e5b869"
                    strokeOpacity="0.28"
                    strokeWidth="1.3"
                />
                <path
                    d="M20 68 Q110 42 195 72 T390 58"
                    stroke="#c79a4b"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                    strokeDasharray="6 4"
                />
                {/* Astrolabio dorado girando en el centro */}
                <g transform="translate(210, 130)">
                    <g className="astrolabe-cw">
                        <circle cx="0" cy="0" r="88" stroke="#e5b869" strokeOpacity="0.32" strokeWidth="1.1" strokeDasharray="5 5" />
                        <circle cx="0" cy="0" r="64" stroke="#ff9a3c" strokeOpacity="0.24" strokeWidth="0.9" />
                    </g>
                </g>
            </svg>
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 50% 48%, rgba(18, 12, 7, 0.25) 0%, rgba(8, 6, 4, 0.85) 85%)'
                }}
            />

            <div className="relative z-10 flex items-center justify-between border-b border-[#f3d9b1]/10 pb-2.5">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#f3d9b1]">
                    WEBGL · REACT THREE FIBER · SHADERS
                </span>
                <span className="font-mono-tech text-[10px] text-black bg-[#f3d9b1] px-2 py-0.5 rounded font-medium">
                    INTERACTIVO 3D
                </span>
            </div>

            <div className="relative z-10 my-auto flex flex-col items-center text-center py-2">
                <div className="w-11 h-11 rounded-full border border-[#ff9a3c]/60 bg-[#ff9a3c]/15 flex items-center justify-center mb-2.5 group-hover/preview:scale-110 transition-transform duration-200">
                    <Compass className="w-5 h-5 text-[#f3d9b1]" />
                </div>
                <span className="font-cinzel text-sm md:text-base font-bold text-[#f5efe6] tracking-wider">
                    4 Biomas 3D en Tiempo Real
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                    {realms.map((r) => (
                        <span
                            key={r.code}
                            className="font-mono-tech text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-black/65 border border-[#f3d9b1]/15 text-[#f3d9b1]/90"
                        >
                            <span style={{ color: r.tint }}>{r.code}</span> · {r.name}
                        </span>
                    ))}
                </div>
            </div>

            <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] text-[#ff9a3c] tracking-wider">
                    CLIC PARA ABRIR MOTOR 3D ↗
                </span>
                <span className="w-7 h-7 rounded-full border border-[#f3d9b1]/25 bg-black/60 flex items-center justify-center text-[#f3d9b1]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
            </div>
        </div>
    );
}

/**
 * 4. Tarjeta "Otros proyectos & experimentos" (Lista de 6 filas separadas por hairlines 1px, idéntica a jhongdlp.com)
 */
export function OtherProjectsListPanel() {
    const archiveRows = [
        { name: 'Shaders GLSL & Lava FBM', desc: ' Domain warping volcánico y cielo procedural', tag: 'GLSL' },
        { name: 'Vision3D Pipeline', desc: 'Procesamiento de imágenes con OpenCV y NumPy', tag: 'PYTHON' },
        { name: 'Core Algorithms & POO', desc: 'Estructuras de datos y optimización en C++', tag: 'C++' },
        { name: 'Realtime Sync Engine', desc: 'Arquitectura orientada a eventos con REST & WS', tag: 'NODE' },
        { name: 'Relational & NoSQL Schemas', desc: 'Modelado híbrido PostgreSQL, MySQL y MongoDB', tag: 'DATA' },
        { name: 'Instanced GLB Renderer', desc: 'Batching GPU de mallas 3D en 1 draw call', tag: 'R3F' },
    ];

    return (
        <div className="relative w-full aspect-[16/10] rounded-2xl lotr-glass overflow-hidden px-4 py-3.5 md:px-5 md:py-4 flex flex-col justify-between">
            <div className="divide-y divide-[#f3d9b1]/12 my-auto">
                {archiveRows.map((row) => (
                    <div
                        key={row.name}
                        className="py-1.5 md:py-2 flex items-center justify-between gap-3 text-left group/row"
                    >
                        <div className="min-w-0 flex items-baseline gap-2">
                            <span className="font-editorial text-xs md:text-[13px] font-medium text-[#f5efe6] group-hover/row:text-[#ff9a3c] transition-colors truncate">
                                {row.name}
                            </span>
                            <span className="hidden sm:inline font-editorial text-[11px] text-[#a19078] truncate">
                                — {row.desc}
                            </span>
                        </div>
                        <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[#a19078] shrink-0">
                            {row.tag}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
