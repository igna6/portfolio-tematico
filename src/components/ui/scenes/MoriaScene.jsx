import React from 'react';
import { Stage, Layer, Flame, Motes, useStageView } from './stage';

/* ═══════════════ COTAS DE LA SALA ═══════════════ */
const FLOOR = 800; // piso de las cornisas: columnas, braseros y puente apoyan acá
const LEDGE_L = 330;
const LEDGE_R = 1110;

/** Columna enana: capitel contra la bóveda y basa sobre el piso. */
function Pillar({ x, w, top, floor, fill, edge, rune = false }) {
    const h = w / 2;
    return (
        <g>
            <path d={`M${x - h} ${top + 70} H${x + h} V${floor - 34} H${x - h} Z`} fill={fill} />
            <path d={`M${x + h * 0.45} ${top + 70} H${x + h} V${floor - 34} H${x + h * 0.45} Z`} fill={edge} fillOpacity="0.28" />
            <path d={`M${x - h * 2.1} ${top - 40} H${x + h * 2.1} V${top} L${x + h * 1.15} ${top + 70} H${x - h * 1.15} L${x - h * 2.1} ${top} Z`} fill={fill} stroke={edge} strokeOpacity="0.4" strokeWidth="1.5" />
            <path d={`M${x - h * 1.6} ${top + 14} L${x} ${top + 52} L${x + h * 1.6} ${top + 14}`} stroke={edge} strokeOpacity="0.6" strokeWidth="2" />
            <path d={`M${x - h * 1.5} ${floor} V${floor - 16} L${x - h * 1.1} ${floor - 38} H${x + h * 1.1} L${x + h * 1.5} ${floor - 16} V${floor} Z`} fill={fill} stroke={edge} strokeOpacity="0.4" strokeWidth="1.5" />
            {rune && [0, 1, 2, 3].map((i) => {
                const y = top + 150 + i * 120;
                return (
                    <g key={i} className="rig-glow" style={{ animationDelay: `${-i * 1.1}s` }} stroke="#ff9d4d" strokeWidth="2.4" strokeLinecap="round">
                        <path d={`M${x} ${y} L${x + 14} ${y + 24} L${x} ${y + 48} L${x - 14} ${y + 24} Z`} strokeOpacity="0.8" />
                        <path d={[`M${x} ${y + 12} v24`, `M${x - 6} ${y + 24} h12`, `M${x - 5} ${y + 17} l10 14`, `M${x + 5} ${y + 17} l-10 14`][i]} />
                    </g>
                );
            })}
        </g>
    );
}

function gearPoints(teeth, outer, inner) {
    const pts = [];
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
        [[-0.3, inner], [-0.18, outer], [0.18, outer], [0.3, inner]].forEach(([k, r]) => {
            const a = (i + k) * step;
            pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
        });
    }
    return pts.join(' ');
}

function Gear({ teeth, outer, inner }) {
    return (
        <>
            <polygon points={gearPoints(teeth, outer, inner)} fill="#5a3820" stroke="#c9813c" strokeWidth="1.8" strokeLinejoin="round" />
            <circle r={inner * 0.72} fill="#1d120d" />
            <path d={`M${-inner * 0.8} 0 H${inner * 0.8} M0 ${-inner * 0.8} V${inner * 0.8}`} stroke="#7a4d2a" strokeWidth={inner * 0.18} />
            <circle r={inner * 0.28} fill="#c9813c" />
            <circle r={inner * 0.12} fill="#1d120d" />
        </>
    );
}

/** Brasero colgante: la cadena nace en la viga (0, 0). */
function HangingBrazier({ x, y, len, alt }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <g className={alt ? 'rig-heavy-chain-alt' : 'rig-heavy-chain'}>
                <circle cy={len + 10} r="150" fill="url(#mo-glow)" />
                <path d={`M0 0 V${len}`} stroke="#a47a4c" strokeWidth="4" strokeDasharray="9 4" />
                <path d={`M0 ${len} L-30 ${len + 40} M0 ${len} L30 ${len + 40}`} stroke="#a47a4c" strokeWidth="2.6" />
                <g transform={`translate(0 ${len + 44})`}><Flame scale={1.15} fast={alt} /></g>
                <path d={`M-36 ${len + 40} H36 L24 ${len + 72} H-24 Z`} fill="#3a2316" stroke="#d98a3d" strokeWidth="2" />
                <path d={`M-13 ${len + 72} H13 L0 ${len + 92} Z`} fill="#5a3820" />
            </g>
        </g>
    );
}

function StandingBrazier({ x }) {
    return (
        <g transform={`translate(${x} ${FLOOR})`}>
            <circle cy="-70" r="120" fill="url(#mo-glow)" />
            <path d="M-20 0 L-6 -52 M20 0 L6 -52 M0 0 V-52" stroke="#6a4527" strokeWidth="5" strokeLinecap="round" />
            <g transform="translate(0 -62)"><Flame scale={0.95} fast /></g>
            <path d="M-26 -68 H26 L15 -48 H-15 Z" fill="#3a2316" stroke="#d98a3d" strokeWidth="1.8" />
        </g>
    );
}

const DEFS = (
    <defs>
        <linearGradient id="mo-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#120d12" />
            <stop offset="55%" stopColor="#2a1614" />
            <stop offset="82%" stopColor="#7a2f12" />
            <stop offset="100%" stopColor="#d9601c" />
        </linearGradient>
        <radialGradient id="mo-glow">
            <stop offset="0%" stopColor="#ffb057" stopOpacity="0.5" />
            <stop offset="45%" stopColor="#ea6a1a" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#ea6a1a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mo-far" x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1d1418" />
            <stop offset="100%" stopColor="#5a2614" />
        </linearGradient>
        <linearGradient id="mo-mid" x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#171013" />
            <stop offset="100%" stopColor="#3a1b12" />
        </linearGradient>
        <linearGradient id="mo-near" x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1a1213" />
            <stop offset="70%" stopColor="#2c1a15" />
            <stop offset="100%" stopColor="#3f2016" />
        </linearGradient>
        <linearGradient id="mo-lava" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffc152" />
            <stop offset="35%" stopColor="#f0701f" />
            <stop offset="100%" stopColor="#8a2410" />
        </linearGradient>
    </defs>
);

const BACK = (
    <>
        <rect x="-200" y="-100" width="1840" height="1100" fill="url(#mo-bg)" />
        {[430, 575, 720, 865, 1010].map((x) => (
            <Pillar key={x} x={x} w={34} top={130} floor={760} fill="url(#mo-far)" edge="#e07a35" />
        ))}
        {/* Bóvedas: cada arco va de capitel a capitel */}
        {[430, 575, 720, 865].map((x) => (
            <path key={x} d={`M${x} 92 Q${x + 72.5} 10 ${x + 145} 92`} stroke="#e07a35" strokeOpacity="0.4" strokeWidth="3" />
        ))}
        <rect x="-200" y="758" width="1840" height="260" fill="#4a1c0e" />
        {/* Ojos de trasgos en la penumbra */}
        {[[502, 520], [936, 470], [648, 610], [1084, 590], [360, 560]].map(([x, y], i) => (
            <g key={x} transform={`translate(${x} ${y})`}>
                <g className="rig-blink" style={{ animationDelay: `${-i * 2.3}s` }}>
                    <ellipse cx="-6" rx="3.6" ry="2.4" fill="#ffd166" />
                    <ellipse cx="6" rx="3.6" ry="2.4" fill="#ffd166" />
                </g>
            </g>
        ))}
    </>
);

const LAVA = (
    <>
        <rect x="-200" y="846" width="1840" height="160" fill="url(#mo-lava)" />
        <g className="rig-magma-wave">
            <path d="M-120 850 Q0 838 120 850 T360 850 T600 850 T840 850 T1080 850 T1320 850 T1560 850 V872 H-120 Z" fill="#ffd877" fillOpacity="0.75" />
        </g>
        <g className="rig-magma-wave-rev">
            <path d="M-120 874 Q20 862 160 874 T440 874 T720 874 T1000 874 T1280 874 T1560 874" stroke="#fff0b0" strokeOpacity="0.7" strokeWidth="3" />
            <path d="M380 890 h90 M640 886 h120 M900 892 h80" stroke="#8a2410" strokeWidth="5" strokeLinecap="round" />
        </g>
        <ellipse cx="720" cy="850" rx="640" ry="120" fill="url(#mo-glow)" className="rig-glow" />
    </>
);

/** Puente de Khazad-dûm: sus extremos descansan en ambas cornisas, al nivel del piso. */
const BRIDGE = (
    <>
        <path
            d={`M${LEDGE_L - 20} ${FLOOR} Q720 ${FLOOR - 64} ${LEDGE_R + 20} ${FLOOR} V${FLOOR + 40} Q720 ${FLOOR - 28} ${LEDGE_L - 20} ${FLOOR + 40} Z`}
            fill="#3a1f15"
        />
        <path d={`M${LEDGE_L - 20} ${FLOOR} Q720 ${FLOOR - 64} ${LEDGE_R + 20} ${FLOOR}`} stroke="#d98a3d" strokeWidth="3" />
        <path d={`M${LEDGE_L} ${FLOOR + 38} Q720 ${FLOOR - 27} ${LEDGE_R} ${FLOOR + 38}`} stroke="#ffb057" strokeOpacity="0.8" strokeWidth="2.4" />
        {Array.from({ length: 11 }, (_, i) => (i + 1) / 12).map((t) => {
            const x = LEDGE_L - 20 + (LEDGE_R - LEDGE_L + 40) * t;
            const y = FLOOR - 64 * 2 * t * (1 - t);
            return <path key={t} d={`M${x} ${y + 2} v${18 + 8 * Math.abs(t - 0.5)}`} stroke="#1d100b" strokeWidth="2" />;
        })}
    </>
);

const HALL = (
    <>
        {/* Cornisas de roca */}
        <path d={`M-200 ${FLOOR} H${LEDGE_L} L${LEDGE_L - 16} ${FLOOR + 30} L${LEDGE_L - 6} ${FLOOR + 56} L${LEDGE_L - 40} 1000 H-200 Z`} fill="url(#mo-near)" />
        <path d={`M1640 ${FLOOR} H${LEDGE_R} L${LEDGE_R + 16} ${FLOOR + 30} L${LEDGE_R + 6} ${FLOOR + 56} L${LEDGE_R + 40} 1000 H1640 Z`} fill="url(#mo-near)" />
        <path d={`M-200 ${FLOOR} H${LEDGE_L} M${LEDGE_R} ${FLOOR} H1640`} stroke="#d98a3d" strokeWidth="3" />
        <Pillar x={92} w={92} top={36} floor={FLOOR} fill="url(#mo-near)" edge="#e07a35" rune />
        <Pillar x={1348} w={92} top={36} floor={FLOOR} fill="url(#mo-near)" edge="#e07a35" rune />
        {/* Viga de la que cuelgan los braseros */}
        <path d="M-200 -40 H1640 V8 H-200 Z" fill="#120d10" />
        <HangingBrazier x={150} y={6} len={110} />
        <HangingBrazier x={1290} y={6} len={110} alt />
        <StandingBrazier x={180} />
        <StandingBrazier x={1260} />
    </>
);

const SPARKS = <Motes n={26} seed={71} kind="ember" box={[60, 640, 1320, 230]} color={['#ffb057', '#ffd877', '#f0701f']} r={1.9} />;

/** ACTO III: los engranajes giran con el scroll, montados sobre la columna izquierda. */
export const MoriaScene = React.memo(function MoriaScene({ scrollProgress: p = 0 }) {
    const view = useStageView(720);
    const turn = p * 240;
    const weight = 560 + p * 120;
    return (
        <Stage view={view} background="#120d12">
            {DEFS}
            <Layer y={p * -10}>{BACK}</Layer>
            {LAVA}
            {BRIDGE}
            {HALL}
            {/* Tren de engranajes 12:8. Distancia entre ejes = suma de radios medios */}
            <g>
                <path d={`M145 ${540} V${weight}`} stroke="#a47a4c" strokeWidth="3" strokeDasharray="7 3" />
                <path d={`M130 ${weight} H160 L166 ${weight + 34} H124 Z`} fill="#5a3820" stroke="#c9813c" strokeWidth="1.8" />
                <g transform={`translate(70 482) rotate(${turn.toFixed(1)})`}><g className="rig-gear-large"><Gear teeth={12} outer={62} inner={50} /></g></g>
                <g transform={`translate(145 540) rotate(${(22.5 - turn * 1.5).toFixed(1)})`}><g className="rig-gear-small"><Gear teeth={8} outer={43} inner={31} /></g></g>
            </g>
            {SPARKS}
        </Stage>
    );
});
