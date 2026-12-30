import React from 'react';
import { Stage, Layer, Motes, bump, ridgePath, seeded, useStageView } from './stage';

/* ═══════════════ RELIEVES ═══════════════ */
const farBank = (x) => 742 + Math.sin(x / 140) * 5;
const bank = (x) => 792 + Math.sin(x / 190 + 1) * 6 - bump(x, 60, 200, 34) - bump(x, 1380, 210, 36);
const WATER_Y = 812;

const GOLD = ['#d9a441', '#f0c566', '#b9822f', '#e8b552'];

/** Mallorn: tronco plateado cuyas raíces nacen exactamente en el relieve que recibe. */
function Mallorn({ x, w, ground, fill, light, roots = true }) {
    const y = ground(x) + 8;
    return (
        <g>
            <path
                d={`M${x - w * 1.7} ${y + 6} Q${x - w * 0.7} ${y - 18} ${x - w * 0.55} ${y - 130} Q${x - w * 0.4} 380 ${x - w * 0.55} -20
                    H${x + w * 0.55} Q${x + w * 0.4} 380 ${x + w * 0.55} ${y - 130} Q${x + w * 0.7} ${y - 18} ${x + w * 1.7} ${y + 6} Z`}
                fill={fill}
            />
            <path d={`M${x + w * 0.34} -20 Q${x + w * 0.22} 380 ${x + w * 0.36} ${y - 120} Q${x + w * 0.5} ${y - 20} ${x + w * 1.2} ${y + 2}`} stroke={light} strokeOpacity="0.4" strokeWidth={Math.max(1.4, w * 0.07)} />
            {roots && (
                <path d={`M${x - w * 0.2} ${y - 90} Q${x - w * 0.3} ${y - 20} ${x - w * 0.8} ${y + 4} M${x + w * 0.05} ${y - 70} Q${x} ${y - 20} ${x + w * 0.2} ${y + 6}`} stroke="#04110d" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
            )}
        </g>
    );
}

/** Talan élfico: plataforma que abraza el tronco, con pabellón iluminado. */
function Talan({ x, y, s = 1 }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <circle cy="-22" r="80" fill="url(#lo-lamp)" opacity="0.5" />
            <path d="M-70 0 Q0 22 70 0 L44 26 Q0 36 -44 26 Z" fill="#1c443a" />
            <path d="M-46 -2 V-34 Q-30 -56 -14 -34 V2 M14 2 V-34 Q30 -56 46 -34 V-2" fill="#ffdf94" fillOpacity="0.55" stroke="#d9e8dc" strokeWidth="2.2" />
            <path d="M-58 -34 Q-30 -76 0 -86 Q30 -76 58 -34 Q30 -52 0 -54 Q-30 -52 -58 -34 Z" fill="#2c5d4e" stroke="#e9c777" strokeOpacity="0.8" strokeWidth="1.6" />
            <path d="M0 -86 V-104" stroke="#e9c777" strokeWidth="2" />
            <path d="M-74 -2 Q0 20 74 -2" stroke="#e9c777" strokeWidth="3" strokeLinecap="round" />
            <path d="M-70 -14 Q-60 -10 -52 -8 M70 -14 Q60 -10 52 -8 M-70 -14 V0 M70 -14 V0" stroke="#d9e8dc" strokeOpacity="0.7" strokeWidth="1.6" />
        </g>
    );
}

/** Puente colgante: une los bordes de dos talans. */
function HangingBridge({ x1, y1, x2, y2, sag = 26 }) {
    const at = (t) => ({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + sag * 4 * t * (1 - t) });
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2 + sag * 2;
    return (
        <g>
            <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} stroke="#8fb5a3" strokeWidth="4" />
            <path d={`M${x1} ${y1 - 18} Q${cx} ${cy - 18} ${x2} ${y2 - 18}`} stroke="#e9c777" strokeOpacity="0.7" strokeWidth="1.4" />
            {Array.from({ length: 13 }, (_, i) => at((i + 0.5) / 13)).map((p) => (
                <path key={p.x} d={`M${p.x.toFixed(1)} ${p.y.toFixed(1)} v-18`} stroke="#8fb5a3" strokeOpacity="0.7" strokeWidth="1.1" />
            ))}
        </g>
    );
}

function ElvenLamp({ x, y, len = 50, alt = false }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <g className={alt ? 'rig-pendulum-alt' : 'rig-pendulum'}>
                <circle cy={len + 20} r="62" fill="url(#lo-lamp)" />
                <path d={`M0 0 V${len}`} stroke="#d9e8dc" strokeOpacity="0.8" strokeWidth="1.4" />
                <path d={`M0 ${len} L13 ${len + 17} L0 ${len + 46} L-13 ${len + 17} Z`} fill="#c9ffe6" fillOpacity="0.5" stroke="#eafff4" strokeWidth="1.5" />
                <circle cy={len + 18} r="5" fill="#ffffff" />
            </g>
        </g>
    );
}

const boughRand = seeded(23);
/** Rama dorada: hojas y lámparas cuelgan de puntos calculados sobre la propia rama. */
function Bough({ flip = false, lamps }) {
    const at = (t) => {
        const u = 1 - t;
        return {
            x: u * u * -40 + 2 * u * t * 170 + t * t * 380,
            y: u * u * 60 + 2 * u * t * 64 + t * t * 128,
        };
    };
    return (
        <g transform={flip ? 'translate(1440 0) scale(-1 1)' : undefined}>
            <g className="rig-bough">
                <path d="M-40 52 Q170 56 380 128 Q170 78 -40 76 Z" fill="#a9beb2" />
                {Array.from({ length: 34 }, (_, i) => {
                    const p = at(0.05 + (i / 34) * 0.95);
                    const r = -50 + boughRand() * 150;
                    const s = 0.75 + boughRand() * 0.6;
                    return (
                        <path key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${s.toFixed(2)})`} d="M0 0 C10 -10 28 -10 40 0 C28 9 10 9 0 0 Z" fill={GOLD[i % 4]} />
                    );
                })}
                {lamps.map(([t, len], i) => (
                    <ElvenLamp key={t} {...at(t)} len={len} alt={i % 2 === 1} />
                ))}
            </g>
        </g>
    );
}

const crownRand = seeded(61);
const Crown = ({ y, n, r, spread }) => (
    <g>
        {Array.from({ length: n }, (_, i) => {
            const x = -40 + (i * 1520) / n + crownRand() * 40;
            const d = Math.abs(x - 720) / 720;
            return (
                <ellipse key={i} cx={x} cy={y + d * d * spread + crownRand() * 18} rx={r * (0.9 + crownRand() * 0.6)} ry={r * 0.55} fill={['#7d6426', '#94742b', '#66561f', '#a98534'][i % 4]} />
            );
        })}
    </g>
);

const DEFS = (
    <defs>
        <radialGradient id="lo-sky" cx="50%" cy="26%" r="85%">
            <stop offset="0%" stopColor="#3f8f78" />
            <stop offset="38%" stopColor="#1b5447" />
            <stop offset="100%" stopColor="#061812" />
        </radialGradient>
        <radialGradient id="lo-lamp">
            <stop offset="0%" stopColor="#d6ffe9" stopOpacity="0.6" />
            <stop offset="45%" stopColor="#5fe0ae" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#5fe0ae" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lo-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e4fff0" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#8df0c4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lo-far" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1f5145" />
            <stop offset="100%" stopColor="#2f6f5f" />
        </linearGradient>
        <linearGradient id="lo-mid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1a4036" />
            <stop offset="70%" stopColor="#58877a" />
            <stop offset="100%" stopColor="#28594c" />
        </linearGradient>
        <linearGradient id="lo-near" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#13332b" />
            <stop offset="65%" stopColor="#8aa99c" />
            <stop offset="100%" stopColor="#2a5247" />
        </linearGradient>
        <linearGradient id="lo-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3f8b77" />
            <stop offset="100%" stopColor="#0a2a22" />
        </linearGradient>
    </defs>
);

const BACK = (
    <>
        <rect x="-200" y="-100" width="1840" height="1100" fill="url(#lo-sky)" />
        <g className="rig-moonbeam">
            {[[300, 130, 240], [640, 170, 120], [980, 150, 260]].map(([x, w, dx]) => (
                <path key={x} d={`M${x} -40 h${w} l${dx + 90} 860 h${-w - 130} Z`} fill="url(#lo-beam)" />
            ))}
        </g>
    </>
);

const FAR = (
    <>
        {[90, 210, 440, 555, 720, 905, 1010, 1230, 1350].map((x, i) => (
            <Mallorn key={x} x={x} w={20 + (i % 3) * 6} ground={farBank} fill="url(#lo-far)" light="#9fe3c8" roots={false} />
        ))}
        <path d={ridgePath(farBank)} fill="#164539" />
        <Crown y={16} n={26} r={64} spread={60} />
        <g className="rig-mist-drift"><ellipse cx="720" cy="742" rx="760" ry="30" fill="#bff5dc" fillOpacity="0.2" /></g>
    </>
);

const TALANS = [{ x: 318, y: 146, s: 0.72 }, { x: 690, y: 132, s: 0.66 }, { x: 1110, y: 148, s: 0.74 }];
const edge = (t, side) => ({ x: t.x + side * 72 * t.s, y: t.y });

const MID = (
    <>
        {TALANS.map((t, i) => <Mallorn key={t.x} x={t.x} w={38 + i * 2} ground={(x) => farBank(x) + 22} fill="url(#lo-mid)" light="#c9ffe6" />)}
        <HangingBridge x1={edge(TALANS[0], 1).x} y1={TALANS[0].y} x2={edge(TALANS[1], -1).x} y2={TALANS[1].y} />
        <HangingBridge x1={edge(TALANS[1], 1).x} y1={TALANS[1].y} x2={edge(TALANS[2], -1).x} y2={TALANS[2].y} sag={30} />
        {TALANS.map((t) => <Talan key={t.x} {...t} />)}
        <path d={ridgePath((x) => farBank(x) + 22)} fill="#103a2f" />
    </>
);

/** Celebrant: la barca flota sobre WATER_Y y su reflejo nace en la misma línea. */
const WATER = (
    <>
        <rect x="-200" y={WATER_Y - 32} width="1840" height="260" fill="url(#lo-water)" />
        <g className="rig-water">
            <path d="M150 826 h170 M420 850 h120 M640 822 h190 M760 868 h230 M1010 838 h110 M250 878 h200 M1140 872 h160" stroke="#d6ffe9" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
            <path d="M330 838 h70 M880 846 h80 M560 880 h90" stroke="#f0c566" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
        </g>
    </>
);

const hull = 'M-70 -6 C-46 4 44 6 84 -14 C74 14 48 22 0 22 C-44 22 -70 14 -78 -4 C-94 -26 -86 -50 -102 -58 C-108 -60 -114 -56 -122 -52 C-116 -68 -98 -72 -90 -60 C-80 -44 -86 -24 -70 -6 Z';
const SWAN = (
    <g className="rig-swanboat">
        <g transform="scale(1 -0.55) translate(0 -44)" opacity="0.22"><path d={hull} fill="#eafff4" /></g>
        <circle cx="34" cy="-34" r="46" fill="url(#lo-lamp)" />
        <path d={hull} fill="#e3efe8" />
        <path d="M-58 4 C-20 12 40 12 72 -2" stroke="#d9a441" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-46 0 C-30 -30 6 -34 30 -4 C6 -14 -20 -12 -46 0 Z" fill="#ffffff" fillOpacity="0.85" />
        <circle cx="-102" cy="-60" r="1.8" fill="#16302a" />
        <path d="M34 -4 V-44" stroke="#a9beb2" strokeWidth="2.4" />
        <path d="M34 -48 L40 -38 L34 -26 L28 -38 Z" fill="#fff4c9" />
        <path d="M-84 24 H92" stroke="#eafff4" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />
    </g>
);

const nearRand = seeded(19);
const NEAR = (
    <>
        <Mallorn x={44} w={92} ground={bank} fill="url(#lo-near)" light="#eafff4" />
        <Mallorn x={1404} w={96} ground={bank} fill="url(#lo-near)" light="#eafff4" />
        {/* Orillas cercanas: dejan el río abierto en el centro */}
        <path d="M-160 772 C20 742 190 776 268 826 C304 850 300 880 330 960 H-160 Z" fill="#0f3328" />
        <path d="M1600 768 C1420 738 1262 774 1192 826 C1156 852 1160 884 1130 960 H1600 Z" fill="#0f3328" />
        {[20, 74, 128, 176, 222, 1226, 1270, 1322, 1376, 1426].map((x, i) => {
            const y = i < 5 ? 772 + bump(x, 260, 90, 34) : 770 + bump(x, 1196, 90, 34);
            return (
                <g key={x} transform={`translate(${x} ${y + 6})`}>
                    <g className="rig-grass" style={{ animationDelay: `${-i * 0.5}s` }}>
                        {[-34, -14, 6, 26].map((a) => (
                            <path key={a} transform={`rotate(${a})`} d={`M0 0 Q4 -14 0 ${-24 - nearRand() * 10} Q-4 -14 0 0 Z`} fill="#2f6b57" />
                        ))}
                        <circle cx="2" cy="-24" r="3.4" fill={i % 2 ? '#fff4c9' : '#f0c566'} />
                    </g>
                </g>
            );
        })}
        <Bough lamps={[[0.62, 46], [0.93, 26]]} />
        <Bough flip lamps={[[0.6, 34], [0.92, 54]]} />
    </>
);

const LEAVES = <Motes n={22} seed={31} kind="leaf" box={[0, -40, 1440, 520]} color={GOLD} r={3.4} />;
const FIREFLIES = <Motes n={24} seed={13} box={[40, 420, 1360, 420]} color={['#c9ffe6', '#ffe9a8']} r={2.1} />;

/** ACTO II: el paralaje horizontal acompaña el carrusel de proyectos. */
export const LorienScene = React.memo(function LorienScene({ scrollProgress: p = 0 }) {
    const view = useStageView(720);
    const pan = 0.5 - p;
    return (
        <Stage view={view} background="#061812">
            {DEFS}
            {BACK}
            <Layer x={pan * 30}>{FAR}</Layer>
            <Layer x={pan * 64}>{MID}</Layer>
            {WATER}
            <g transform={`translate(${(720 + pan * -760).toFixed(1)} ${WATER_Y + 26})`}>{SWAN}</g>
            <Layer x={pan * 24}>{NEAR}</Layer>
            {LEAVES}
            {FIREFLIES}
        </Stage>
    );
});
