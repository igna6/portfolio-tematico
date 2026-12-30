import React from 'react';
import { Stage, Layer, Flame, Motes, bump, ridgePath, seeded, useStageView } from './stage';

/* ═══════════════ COTAS ═══════════════ */
const FLOOR = 800;
const goldY = (x) => 852 - bump(x, 1230, 250, 40) - bump(x, 170, 220, 46) + Math.sin(x / 37) * 3 + Math.sin(x / 90) * 4;

const PEAK = { x: 940, y: 392 };
const LAKE = 752;

/* ═══════════════ SALA DEL TRONO ═══════════════ */
function HallPillar({ x }) {
    return (
        <g>
            <path d={`M${x - 34} 250 H${x + 34} V${FLOOR - 30} H${x - 34} Z`} fill="url(#er-pillar)" />
            <path d={`M${x - 14} 262 V${FLOOR - 40} M${x + 14} 262 V${FLOOR - 40}`} stroke="#e5b869" strokeOpacity="0.4" strokeWidth="2" />
            <path d={`M${x - 64} 176 H${x + 64} V200 L${x + 38} 252 H${x - 38} L${x - 64} 200 Z`} fill="#4a3216" stroke="#e5b869" strokeOpacity="0.75" strokeWidth="2" />
            <path d={`M${x - 50} ${FLOOR} V${FLOOR - 16} L${x - 38} ${FLOOR - 34} H${x + 38} L${x + 50} ${FLOOR - 16} V${FLOOR} Z`} fill="#4a3216" stroke="#e5b869" strokeOpacity="0.75" strokeWidth="2" />
            {[340, 470, 600].map((y) => (
                <path key={y} d={`M${x} ${y} L${x + 16} ${y + 28} L${x} ${y + 56} L${x - 16} ${y + 28} Z`} fill="#2a1c0d" stroke="#ffcf73" strokeOpacity="0.8" strokeWidth="1.8" />
            ))}
        </g>
    );
}

function RoyalBrazier({ x, fast }) {
    return (
        <g transform={`translate(${x} ${FLOOR})`}>
            <circle cy="-118" r="170" fill="url(#er-glow)" className="rig-glow" />
            <path d="M-26 0 L-7 -84 M26 0 L7 -84 M0 0 V-84" stroke="#a8792f" strokeWidth="5.5" strokeLinecap="round" />
            <g transform="translate(0 -102)"><Flame scale={1.35} fast={fast} /></g>
            <path d="M-38 -110 H38 L22 -80 H-22 Z" fill="#5a3d18" stroke="#ffcf73" strokeWidth="2.2" />
        </g>
    );
}

/** Piedra del Arca, engarzada en la clave del arco. Todo gira alrededor de su propio centro. */
const ARKENSTONE = (
    <g transform="translate(720 116)">
        <circle r="150" fill="url(#er-ark)" className="rig-glow" />
        <g className="rig-spin-slow">
            <path d="M0 -46 L33 -33 L46 0 L33 33 L0 46 L-33 33 L-46 0 L-33 -33 Z" stroke="#ffcf73" strokeOpacity="0.8" strokeWidth="1.6" />
            {[0, 90, 180, 270].map((a) => <circle key={a} cy="-46" r="3" transform={`rotate(${a})`} fill="#ffe9b0" />)}
        </g>
        <g className="rig-float">
            <path d="M0 -28 L20 -14 V14 L0 28 L-20 14 V-14 Z" fill="#dff3ff" />
            <path d="M0 -28 L20 -14 L0 -8 L-20 -14 Z" fill="#ffffff" />
            <path d="M0 -8 L20 -14 V14 L0 28 Z" fill="#a9d4f0" />
            <path d="M0 -8 L-20 -14 V14 L0 28 Z" fill="#fff0c8" />
        </g>
    </g>
);

/** Smaug dormido: el cuerpo queda detrás del oro y la cabeza apoyada encima. */
const SMAUG_ASLEEP = (
    <g transform="translate(1168 806)">
        <g className="rig-breathe">
            <path d="M20 40 C44 -40 100 -86 176 -84 C250 -80 300 -40 340 50 Z" fill="#7a2418" />
            <path d="M52 -14 L50 -40 L74 -40 L80 -64 L102 -58 L116 -84 L134 -76 L156 -100 L170 -84 L198 -100 L206 -80 L236 -86 L238 -64 L266 -62 L264 -40 L290 -30 L290 0 Z" fill="#a83a1f" />
            <path d="M110 40 C120 -26 170 -62 236 -46 C206 -36 190 -10 190 40 Z" fill="#5a1812" />
            <path d="M126 40 C136 -14 176 -46 222 -42 M156 40 C160 0 186 -30 214 -36" stroke="#a83a1f" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g transform="translate(0 14)">
            <path d="M-88 8 C-94 -8 -76 -18 -54 -20 C-40 -38 -14 -44 8 -38 L44 -62 L30 -32 L62 -38 L36 -14 C50 -4 54 8 48 18 H-80 Z" fill="#94301d" />
            <path d="M-88 8 C-60 4 -34 6 -6 12" stroke="#4a130d" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="-76" cy="-6" r="2.6" fill="#4a130d" />
            <g transform="translate(-20 -20)">
                <circle r="20" fill="url(#er-glow)" />
                <path d="M-11 2 Q0 -10 12 -1 Q0 7 -11 2 Z" fill="#ffd24a" />
                <path d="M0 -6 V5" stroke="#2b0a06" strokeWidth="2.6" />
                <g className="rig-lid"><path d="M-13 3 Q0 -14 14 -1 Q0 9 -13 3 Z" fill="#94301d" /><path d="M-12 3 Q0 9 13 0" stroke="#4a130d" strokeWidth="2" /></g>
            </g>
            <g transform="translate(-80 -10)">
                <g className="rig-smoke"><path d="M0 0 C-12 -14 4 -26 -6 -42 C-12 -56 2 -64 -2 -78" stroke="#ffe3c0" strokeOpacity="0.45" strokeWidth="4.5" strokeLinecap="round" /></g>
            </g>
        </g>
    </g>
);

const coin = seeded(88);
const GOLD = (
    <>
        <path d={ridgePath(goldY, { step: 8 })} fill="url(#er-gold)" />
        {Array.from({ length: 260 }, (_, i) => {
            const x = -20 + coin() * 1480;
            const y = goldY(x) + 1 + coin() * coin() * 60;
            return <ellipse key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} rx="6.4" ry={(2 + coin() * 2).toFixed(1)} fill={['#ffdf7e', '#f0b43c', '#c98a24', '#fff0b0'][i % 4]} stroke="#7a4d12" strokeWidth="0.7" />;
        })}
        {/* Copas y gemas clavadas en el montículo */}
        {[[120, -14], [430, 10], [1016, -8]].map(([x, r]) => (
            <g key={x} transform={`translate(${x} ${goldY(x) + 6}) rotate(${r})`}>
                <path d="M-13 -40 H13 C13 -24 6 -18 2 -17 V-6 L9 0 H-9 L-2 -6 V-17 C-6 -18 -13 -24 -13 -40 Z" fill="#ffd05a" stroke="#7a4d12" strokeWidth="1.6" />
                <circle cy="-31" r="3" fill="#c8323a" />
            </g>
        ))}
        {[[210, '#3fae7a'], [330, '#c8323a'], [560, '#4a8fd6'], [880, '#3fae7a'], [1090, '#c8323a'], [1400, '#4a8fd6']].map(([x, c]) => (
            <path key={x} transform={`translate(${x} ${goldY(x) - 2})`} d="M-10 0 L-5 -8 H5 L10 0 L0 11 Z" fill={c} stroke="#fff4d0" strokeOpacity="0.7" strokeWidth="1.2" />
        ))}
        {[80, 250, 400, 610, 790, 960, 1120, 1330].map((x, i) => (
            <g key={x} transform={`translate(${x} ${goldY(x) + 4})`}>
                <path className="rig-twinkle" style={{ animationDelay: `${-i * 0.6}s` }} d="M0 -13 L2.4 -2.4 L13 0 L2.4 2.4 L0 13 L-2.4 2.4 L-13 0 L-2.4 -2.4 Z" fill="#fffbe0" />
            </g>
        ))}
    </>
);

const DEFS = (
    <defs>
        <radialGradient id="er-hall" cx="50%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#4a3014" />
            <stop offset="55%" stopColor="#24170b" />
            <stop offset="100%" stopColor="#0c0805" />
        </radialGradient>
        <radialGradient id="er-glow">
            <stop offset="0%" stopColor="#ffc861" stopOpacity="0.5" />
            <stop offset="45%" stopColor="#f08a2a" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#f08a2a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="er-ark">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="40%" stopColor="#bfe4ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#bfe4ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="er-pillar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1f1409" />
            <stop offset="65%" stopColor="#5a3d1a" />
            <stop offset="100%" stopColor="#2a1c0d" />
        </linearGradient>
        <linearGradient id="er-gold" x1="0" y1="800" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e0a030" />
            <stop offset="100%" stopColor="#6a4110" />
        </linearGradient>
        <linearGradient id="er-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080c18" />
            <stop offset="42%" stopColor="#1c2036" />
            <stop offset="68%" stopColor="#6a3b34" />
            <stop offset="84%" stopColor="#d9833c" />
        </linearGradient>
        <linearGradient id="er-mount" x1="0" y1={PEAK.y} x2="0" y2={LAKE} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4a3a48" />
            <stop offset="100%" stopColor="#1d1620" />
        </linearGradient>
        <linearGradient id="er-lake" x1="0" y1={LAKE} x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b56a3a" />
            <stop offset="35%" stopColor="#3a2a38" />
            <stop offset="100%" stopColor="#0a0c16" />
        </linearGradient>
        <path id="er-verse" d="M-176 0 A176 176 0 1 1 176 0 A176 176 0 1 1 -176 0" />
    </defs>
);

const PILLARS = [122, 1318];
const HALL = (
    <>
        <rect x="-200" y="-100" width="1840" height="1100" fill="url(#er-hall)" />
        {/* Arcos en chevrón: arrancan en los capiteles y se cruzan en la Piedra del Arca */}
        {[[122, 1318, 0.75, 3.4], [-60, 1500, 0.4, 2.6]].map(([a, b, o, w]) => (
            <path key={a} d={`M${a} 176 L720 ${a === 122 ? 74 : 20} L${b} 176`} stroke="#e5b869" strokeOpacity={o} strokeWidth={w} />
        ))}
        {[400, 520, 640, 800, 920, 1040].map((x) => (
            <path key={x} d={`M${x} ${176 - (102 * (598 - Math.abs(720 - x))) / 598} V${FLOOR}`} stroke="#e5b869" strokeOpacity="0.1" strokeWidth="14" />
        ))}
        <rect x="-200" y={FLOOR} width="1840" height="220" fill="#1a1008" />
        <path d={`M-200 ${FLOOR} H1640`} stroke="#e5b869" strokeOpacity="0.6" strokeWidth="2" />
        {PILLARS.map((x) => <HallPillar key={x} x={x} />)}
        <RoyalBrazier x={36} />
        <RoyalBrazier x={1404} fast />
        {SMAUG_ASLEEP}
        {GOLD}
        <Motes n={18} seed={53} kind="ember" box={[80, 560, 1280, 260]} color={['#ffdf7e', '#ffb057']} r={1.7} />
    </>
);

/* ═══════════════ FINALE: LA MONTAÑA SOLITARIA Y EL LAGO LARGO ═══════════════ */
const RING = (
    <>
        <circle r="250" fill="url(#er-glow)" />
        <circle r="150" fill="#ffe2a0" fillOpacity="0.1" />
        <g className="rig-spin-slow">
            <circle r="196" stroke="#ffcf73" strokeOpacity="0.85" strokeWidth="2.4" />
            <circle r="160" stroke="#ff9d4d" strokeOpacity="0.6" strokeWidth="1.5" />
            <text fill="#ffcf73" fillOpacity="0.95" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" textLength="1085" lengthAdjust="spacing">
                <textPath href="#er-verse">Ash nazg durbatulûk · ash nazg gimbatul · ash nazg thrakatulûk · agh burzum-ishi krimpatul ·</textPath>
            </text>
        </g>
        <g className="rig-spin-rev">
            <path d="M0 -140 L15 -15 L140 0 L15 15 L0 140 L-15 15 L-140 0 L-15 -15 Z" stroke="#f3d9b1" strokeOpacity="0.5" strokeWidth="1.4" fill="#ffcf73" fillOpacity="0.06" />
            <circle r="104" stroke="#e5b869" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="4 6" />
        </g>
    </>
);

const mountainPath = `M430 ${LAKE + 6} L560 664 L640 690 L738 560 L790 590 L868 452 L896 470 L${PEAK.x} ${PEAK.y} L990 478 L1016 462 L1092 584 L1140 560 L1236 684 L1310 660 L1440 ${LAKE + 6} Z`;
const starRand = seeded(3);

const MOUNTAIN = (
    <>
        {/* Cordillera lejana */}
        <path d={`M-160 ${LAKE + 6} V690 L20 640 L130 682 L270 622 L400 690 L520 650 L640 700 L1240 700 L1330 636 L1450 688 L1600 640 V${LAKE + 6} Z`} fill="#3a2836" />
        <path d={mountainPath} fill="url(#er-mount)" />
        <path d={`M${PEAK.x} ${PEAK.y} L990 478 L1016 462 L1092 584 L1140 560 L1236 684 L1310 660 L1440 ${LAKE + 6} H1010 L960 640 L984 560 L948 500 Z`} fill="#0f0b12" fillOpacity="0.45" />
        {/* Nieve en la cumbre */}
        <path d={`M868 452 L896 470 L${PEAK.x} ${PEAK.y} L990 478 L974 486 L962 466 L944 492 L926 468 L904 496 L890 480 L874 492 L852 482 Z`} fill="#f3dfd0" fillOpacity="0.85" />
        <path d={mountainPath} stroke="#ffb866" strokeOpacity="0.55" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Puerta Principal: en la raíz de la montaña, de donde nace el Río Rápido */}
        <g transform={`translate(${PEAK.x} 706)`}>
            <circle cy="-14" r="70" fill="url(#er-glow)" className="rig-glow" />
            <path d="M-34 8 V-26 L-20 -44 H20 L34 -26 V8 Z" fill="#33232a" stroke="#e5b869" strokeWidth="2" />
            <path d="M-15 8 V-16 L0 -30 L15 -16 V8 Z" fill="#ffcf73" />
            <path d="M-46 8 V-34 L-40 -42 L-34 -34 V8 Z M34 8 V-34 L40 -42 L46 -34 V8 Z" fill="#4a3338" />
            <path d="M-12 8 C-18 22 14 28 -8 50 H26 C34 28 6 22 12 8 Z" fill="#ffb866" fillOpacity="0.75" />
        </g>
    </>
);

/** Esgaroth: pilotes, casas y reflejos comparten la línea de agua LAKE. */
const houses = [[-120, 40, 30], [-84, 34, 44], [-46, 46, 34], [2, 38, 56], [44, 44, 38], [90, 34, 30]];
const LAKETOWN = (
    <g transform={`translate(520 ${LAKE + 18})`}>
        {houses.map(([x, w, h], i) => (
            <g key={x}>
                <path d={`M${x + 5} 0 V14 M${x + w - 5} 0 V14`} stroke="#120d14" strokeWidth="4" />
                <path d={`M${x} 0 V${-h} L${x + w / 2} ${-h - 20} L${x + w} ${-h} V0 Z`} fill={i % 2 ? '#1a131c' : '#241a24'} />
                <rect x={x + w / 2 - 4} y={-h + 6} width="8" height="10" fill="#ffcf73" className="rig-glow" style={{ animationDelay: `${-i}s` }} />
                <path d={`M${x + w / 2} 18 v${h * 0.5}`} stroke="#ffcf73" strokeOpacity="0.4" strokeWidth="6" strokeDasharray="4 5" />
            </g>
        ))}
        <path d="M-134 0 H140" stroke="#3a2a30" strokeWidth="6" strokeLinecap="round" />
    </g>
);

const SMAUG_FLYING = (
    <g className="rig-smaug">
        <g transform="scale(1.15)">
            <g transform="translate(-8 -4) skewX(-14)"><g className="rig-dragon-wing"><path d="M0 0 C-10 -34 2 -66 26 -88 C28 -68 40 -54 58 -48 C48 -38 50 -26 62 -16 C44 -18 34 -10 32 4 Z" fill="#4a130d" /></g></g>
            <path d="M-96 -14 L-80 -23 L-66 -32 L-68 -21 C-54 -20 -44 -10 -26 -8 C-4 -13 22 -9 42 1 C68 13 94 9 122 -9 L138 -20 L133 -4 L143 4 L125 1 C97 23 62 26 34 16 C10 15 -14 13 -32 6 C-48 2 -58 -8 -70 -8 L-92 -8 Z" fill="#8a2a1a" />
            <path d="M-26 8 C-4 15 14 15 34 16 L22 26 L18 17 M-10 12 L-16 24 L-20 10" fill="#8a2a1a" />
            <g transform="translate(-14 -3)"><g className="rig-dragon-wing"><path d="M0 0 C-6 -36 12 -72 42 -92 C42 -72 54 -58 74 -50 C62 -40 64 -26 78 -14 C58 -18 44 -10 40 6 Z" fill="#a83a1f" /><path d="M2 -2 C0 -34 16 -68 42 -92 M4 -2 C20 -20 46 -40 74 -50 M6 0 C26 -8 52 -14 78 -14" stroke="#5a1812" strokeWidth="2" /></g></g>
            <circle cx="-79" cy="-17" r="2" fill="#ffd24a" />
        </g>
    </g>
);

const FINALE = (
    <>
        <rect x="-200" y="-600" width="1840" height="520" fill="#080c18" />
        <rect x="-200" y="-100" width="1840" height="1100" fill="url(#er-night)" />
        {Array.from({ length: 110 }, (_, i) => (
            <circle key={i} cx={(starRand() * 1440).toFixed(0)} cy={(starRand() * 700 - 340).toFixed(0)} r={(0.5 + starRand()).toFixed(1)} fill="#fff4d6" className={i % 4 ? undefined : 'rig-twinkle'} style={i % 4 ? undefined : { animationDelay: `${-i * 0.3}s` }} />
        ))}
    </>
);

const SHORE = (
    <>
        <rect x="-200" y={LAKE} width="1840" height="260" fill="url(#er-lake)" />
        {/* Reflejo de la montaña sobre la misma línea de agua */}
        <g transform={`translate(0 ${LAKE * 2}) scale(1 -1)`} opacity="0.25"><path d={mountainPath} fill="#0a0810" /></g>
        <g className="rig-water">
            <path d="M160 790 h150 M700 776 h240 M860 796 h150 M1100 784 h170 M250 822 h210 M900 826 h100 M640 846 h180" stroke="#ffcf8a" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        {LAKETOWN}
        <g className="rig-mist-drift"><ellipse cx="760" cy={LAKE - 2} rx="700" ry="15" fill="#ffd9a8" fillOpacity="0.2" /></g>
    </>
);

/** ACTO IV: salón del trono (contacto) y, al final, el amanecer sobre la Montaña Solitaria. */
export const EreborScene = React.memo(function EreborScene({ scrollProgress: p = 0, finaleProgress: f = 0 }) {
    const hall = useStageView(720);
    const open = useStageView(PEAK.x, 1.4);
    const view = f > 0.5 ? open : hall;
    return (
        <Stage view={view} background="#0c0805">
            {DEFS}
            {f < 0.99 && (
                <Layer y={p * -14}>
                    {HALL}
                    {!view.portrait && ARKENSTONE}
                </Layer>
            )}
            {f > 0.01 && (
                <g opacity={f}>
                    {FINALE}
                    <g transform={`translate(${PEAK.x} ${(330 + (1 - f) * 90).toFixed(1)})`} opacity={view.portrait ? 0.6 : 1}>{RING}</g>
                    <Layer y={(1 - f) * 40}>
                        {MOUNTAIN}
                        {SHORE}
                    </Layer>
                    <g transform={`translate(${PEAK.x} 470)`}>{SMAUG_FLYING}</g>
                </g>
            )}
        </Stage>
    );
});
