import React from 'react';
import { HobbitTraveler2D } from '../HobbitTraveler2D';
import { Stage, Layer, Motes, bandPath, bump, ridgePath, seeded, useStageView } from './stage';

/* ═══════════════ RELIEVES DE LA COMARCA (todo objeto se apoya en uno de ellos) ═══════════════ */
const mountains = [
    [-160, 470], [40, 410], [170, 446], [330, 372], [470, 430], [610, 392], [760, 440], [900, 398],
    [1040, 436], [1190, 366], [1330, 424], [1460, 388], [1600, 450],
];
const farY = (x) => 508 - bump(x, 850, 190, 34) - bump(x, 180, 260, 30) - bump(x, 1420, 200, 26);
const midY = (x) => 606 + Math.sin(x / 170) * 5 + bump(x, 560, 120, 34) - bump(x, 1030, 165, 118) - bump(x, 90, 210, 46) - bump(x, 1440, 150, 40);
const nearY = (x) => 768 - bump(x, 1160, 520, 14) + bump(x, 420, 300, 14) + Math.sin(x / 130) * 3;

const HILL_X = 1030;
const DOOR_Y = 566;

/* ═══════════════ PIEZAS ═══════════════ */
function RoundWindow({ x, y, r = 9 }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={r * 2.6} fill="url(#sh-glow)" className="rig-glow" />
            <circle r={r + 3} fill="#5a3a22" />
            <circle r={r} fill="#ffd77a" />
            <path d={`M${-r} 0 H${r} M0 ${-r} V${r}`} stroke="#5a3a22" strokeWidth="1.6" />
        </g>
    );
}

function BagEnd() {
    return (
        <g>
            {/* Roble sobre la cima de la colina */}
            <g transform={`translate(${HILL_X + 34} ${midY(HILL_X + 34) + 6})`}>
                <path d="M-9 4 C-5 -18 -9 -30 -22 -46 M-2 2 C0 -24 4 -36 20 -52 M-4 -14 L-2 -58" stroke="#3a2417" strokeWidth="8" strokeLinecap="round" />
                <g className="rig-sway">
                    <ellipse cx="-32" cy="-58" rx="32" ry="22" fill="#4b5a26" />
                    <ellipse cx="30" cy="-62" rx="34" ry="24" fill="#566528" />
                    <ellipse cx="-2" cy="-80" rx="40" ry="28" fill="#6b7a2e" />
                    <path d="M-30 -92 Q0 -116 34 -90" stroke="#d9b653" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
                </g>
            </g>

            {/* Chimeneas con humo, clavadas en la ladera */}
            {[-66, 108].map((dx, i) => (
                <g key={dx} transform={`translate(${HILL_X + dx} ${midY(HILL_X + dx) + 5})`}>
                    <g className="rig-smoke" style={{ animationDelay: `${-i * 2.4}s` }}>
                        <path d="M0 -28 C-9 -46 9 -56 2 -74 C-4 -90 10 -100 6 -116" stroke="#ffe9c4" strokeOpacity="0.4" strokeWidth="5" strokeLinecap="round" />
                    </g>
                    <rect x="-7" y="-26" width="14" height="28" fill="#7a4a2e" />
                    <rect x="-9" y="-29" width="18" height="5" rx="1.5" fill="#94603c" />
                </g>
            ))}
        </g>
    );
}

function BagEndFront() {
    return (
        <g>
            {/* Fachada de piedra que sigue la curva de la colina */}
            <path d={`M${HILL_X - 128} ${DOOR_Y + 42} Q${HILL_X - 104} ${DOOR_Y - 24} ${HILL_X - 40} ${DOOR_Y - 36} Q${HILL_X} ${DOOR_Y - 48} ${HILL_X + 40} ${DOOR_Y - 36} Q${HILL_X + 104} ${DOOR_Y - 24} ${HILL_X + 128} ${DOOR_Y + 42} Z`} fill="#6e5a3e" />
            <path d={`M${HILL_X - 128} ${DOOR_Y + 42} Q${HILL_X - 104} ${DOOR_Y - 24} ${HILL_X - 40} ${DOOR_Y - 36} Q${HILL_X} ${DOOR_Y - 48} ${HILL_X + 40} ${DOOR_Y - 36} Q${HILL_X + 104} ${DOOR_Y - 24} ${HILL_X + 128} ${DOOR_Y + 42}`} stroke="#93a043" strokeWidth="7" strokeLinecap="round" />
            <RoundWindow x={HILL_X - 82} y={DOOR_Y + 12} r={12} />
            <RoundWindow x={HILL_X + 58} y={DOOR_Y + 8} r={11} />
            <RoundWindow x={HILL_X + 94} y={DOOR_Y + 18} r={9} />

            {/* Puerta redonda verde con su picaporte dorado en el centro */}
            <g transform={`translate(${HILL_X - 14} ${DOOR_Y + 10})`}>
                <circle r="34" fill="#4a2e1a" />
                <circle r="28" fill="#2f7a45" />
                <path d="M-16 -23 V23 M-5.5 -27 V27 M5.5 -27 V27 M16 -23 V23" stroke="#225c34" strokeWidth="1.8" />
                <path d="M-20 -19 A28 28 0 0 1 20 -19" stroke="#7fc08a" strokeOpacity="0.55" strokeWidth="2" />
                <circle r="3.6" fill="#ffd166" />
                <path d="M9 -11 L6 -7 L10 -4 L7 0" stroke="#bdf5c9" strokeOpacity="0.85" strokeWidth="1.4" />
                <path d="M-30 32 H30 L36 41 H-36 Z" fill="#b39a6d" />
            </g>

            {/* Canteros en flor */}
            {[-120, -106, -92, -78, -64, 32, 46, 60, 74, 88, 102, 116].map((dx, i) => (
                <g key={dx} transform={`translate(${HILL_X + dx} ${DOOR_Y + 44})`}>
                    <ellipse rx="9" ry="6" fill={i % 2 ? '#5d6f2b' : '#4c5e25'} />
                    <circle cx="-3" cy="-4" r="2.4" fill={['#f6c453', '#e2725b', '#f3e3c3'][i % 3]} />
                    <circle cx="4" cy="-3" r="2" fill={['#e2725b', '#f3e3c3', '#f6c453'][i % 3]} />
                </g>
            ))}
        </g>
    );
}

function Windmill({ x }) {
    return (
        <g transform={`translate(${x} ${farY(x) + 5})`}>
            <path d="M-19 0 L-12 -62 H12 L19 0 Z" fill="#8a6a47" />
            <path d="M3 -62 H12 L19 0 H7 Z" fill="#6a4d31" />
            <path d="M-15 -61 L0 -82 L15 -61 Z" fill="#59351f" />
            <circle cy="-30" r="5" fill="#ffd77a" stroke="#4a2e1a" strokeWidth="1.6" />
            <path d="M-6 0 V-10 A6 6 0 0 1 6 -10 V0 Z" fill="#3d2717" />
            <g transform="translate(0 -62)">
                <g className="rig-sails">
                    {[0, 90, 180, 270].map((deg) => (
                        <g key={deg} transform={`rotate(${deg})`}>
                            <path d="M0 0 V-52" stroke="#4a2e1a" strokeWidth="2.4" />
                            <path d="M1.5 -50 H12 V-14 H1.5 Z" fill="#f4e0b8" fillOpacity="0.85" stroke="#8a6a47" strokeWidth="1" />
                            <path d="M1.5 -41 H12 M1.5 -32 H12 M1.5 -23 H12" stroke="#8a6a47" strokeWidth="0.9" />
                        </g>
                    ))}
                    <circle r="4" fill="#3d2717" />
                </g>
            </g>
        </g>
    );
}

function Smial({ x, s = 1, color = '#c9902f' }) {
    return (
        <g transform={`translate(${x} ${midY(x) + 16}) scale(${s})`}>
            <path d="M-46 12 Q-34 -26 0 -28 Q34 -26 46 12 Z" fill="#55672a" />
            <path d="M-26 12 Q-20 -14 0 -15 Q20 -14 26 12 Z" fill="#6e5a3e" />
            <circle cy="1" r="11" fill="#4a2e1a" />
            <circle cy="1" r="8.6" fill={color} />
            <circle cy="1" r="1.4" fill="#ffe9b0" />
            <circle cx="-34" cy="4" r="4" fill="#ffd77a" />
            <circle cx="34" cy="4" r="4" fill="#ffd77a" />
        </g>
    );
}

function PartyTree({ x }) {
    const bulbs = [-62, -40, -18, 18, 40, 62];
    return (
        <g transform={`translate(${x} ${midY(x) + 84})`}>
            <ellipse cy="2" rx="60" ry="7" fill="#1f2a12" opacity="0.5" />
            <path d="M-8 2 C-4 -20 -6 -30 -20 -44 M8 2 C4 -20 6 -30 22 -46 M0 0 V-52" stroke="#3a2417" strokeWidth="8" strokeLinecap="round" />
            <g className="rig-sway">
                <ellipse cx="-34" cy="-50" rx="34" ry="22" fill="#47571f" />
                <ellipse cx="34" cy="-52" rx="34" ry="22" fill="#526325" />
                <ellipse cy="-70" rx="44" ry="26" fill="#63742b" />
                <path d="M-66 -40 Q-32 -22 0 -36 Q32 -22 66 -40" stroke="#d9b653" strokeOpacity="0.6" strokeWidth="1.2" />
                {bulbs.map((bx, i) => (
                    <g key={bx} transform={`translate(${bx} ${-33 + (Math.abs(bx) === 40 ? 5 : Math.abs(bx) === 62 ? -5 : 0)})`}>
                        <circle r="8" fill="url(#sh-glow)" className="rig-glow" style={{ animationDelay: `${-i * 0.7}s` }} />
                        <circle cy="3" r="2.8" fill={['#ffd166', '#ff9f5a', '#fff0b8'][i % 3]} />
                    </g>
                ))}
            </g>
        </g>
    );
}

/** Puente de dos arcos: sus estribos se apoyan en ambas orillas del Delagua. */
function StoneBridge() {
    const L = 470;
    const R = 650;
    const yl = midY(L) + 8;
    const yr = midY(R) + 8;
    const top = Math.min(yl, yr) - 20;
    return (
        <g>
            <path
                fillRule="evenodd"
                d={`M${L - 24} ${yl} Q${(L + R) / 2} ${top - 18} ${R + 24} ${yr} L${R + 20} ${yr + 34} H${L - 20} Z
                    M${L + 18} ${yl + 35} V${yl + 26} A34 30 0 0 1 ${L + 86} ${yl + 26} V${yl + 35} Z
                    M${R - 86} ${yl + 35} V${yl + 26} A34 30 0 0 1 ${R - 18} ${yl + 26} V${yl + 35} Z`}
                fill="#8b7655"
            />
            <path d={`M${L - 24} ${yl} Q${(L + R) / 2} ${top - 18} ${R + 24} ${yr}`} stroke="#c9ad78" strokeWidth="5" strokeLinecap="round" />
            <path d={`M${L + 18} ${yl + 26} A34 30 0 0 1 ${L + 86} ${yl + 26} M${R - 86} ${yl + 26} A34 30 0 0 1 ${R - 18} ${yl + 26}`} stroke="#5e4d35" strokeWidth="3" />
        </g>
    );
}

function Signpost({ x }) {
    return (
        <g transform={`translate(${x} ${nearY(x) + 6})`}>
            <ellipse cy="0" rx="22" ry="4" fill="#0d1208" opacity="0.6" />
            <path d="M-4 0 L-3 -150 H3 L4 0 Z" fill="#4a2f1c" />
            <path d="M0 -142 H34" stroke="#4a2f1c" strokeWidth="5" strokeLinecap="round" />
            <path d="M3 -124 L16 -140" stroke="#4a2f1c" strokeWidth="3" />
            <g>
                <path d="M4 -112 H-84 L-96 -101 L-84 -90 H4 Z" fill="#7b5533" stroke="#3a2417" strokeWidth="1.5" />
                <text x="-41" y="-97" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="700" fontSize="10.5" fill="#ffe3b0">HOBBITON</text>
                <path d="M-4 -82 H62 L74 -72 L62 -62 H-4 Z" fill="#6b4829" stroke="#3a2417" strokeWidth="1.5" />
                <text x="32" y="-68" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="700" fontSize="10.5" fill="#ffe3b0">EREBOR</text>
            </g>
            <g transform="translate(32 -140)">
                <g className="rig-pendulum">
                    <circle cy="24" r="40" fill="url(#sh-glow)" />
                    <path d="M0 0 V10" stroke="#c9ad78" strokeWidth="1.6" />
                    <path d="M-10 17 L0 9 L10 17 Z M-8 34 H8 L6 39 H-6 Z" fill="#2c1c10" />
                    <path d="M-8 17 H8 L7 34 H-7 Z" fill="#ffcf6b" fillOpacity="0.8" stroke="#2c1c10" strokeWidth="1.6" />
                </g>
            </g>
        </g>
    );
}

function Bird({ s = 1 }) {
    return (
        <g transform={`scale(${s})`}>
            <g className="rig-flap">
                <path d="M0 0 Q-9 -11 -22 -7 Q-11 -5 0 2 Q11 -5 22 -7 Q9 -11 0 0 Z" fill="#2b1d1a" />
            </g>
        </g>
    );
}

/* ═══════════════ CAPAS ESTÁTICAS (se crean una sola vez; el scroll solo mueve su grupo) ═══════════════ */
const DEFS = (
    <defs>
        <linearGradient id="sh-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b2236" />
            <stop offset="22%" stopColor="#3b3148" />
            <stop offset="40%" stopColor="#8a4d3e" />
            <stop offset="54%" stopColor="#e08a3c" />
            <stop offset="64%" stopColor="#f8c86a" />
        </linearGradient>
        <linearGradient id="sh-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#070b18" />
            <stop offset="60%" stopColor="#16203a" />
            <stop offset="100%" stopColor="#2a2b3d" />
        </linearGradient>
        <radialGradient id="sh-sun">
            <stop offset="0%" stopColor="#fff2c2" stopOpacity="0.95" />
            <stop offset="30%" stopColor="#ffcf73" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f59e42" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sh-glow">
            <stop offset="0%" stopColor="#ffdf8a" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ff9f3c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sh-ray" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ffe2a0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffe2a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sh-mount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6d4a55" />
            <stop offset="100%" stopColor="#c07a4c" />
        </linearGradient>
        <linearGradient id="sh-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a98a3c" />
            <stop offset="100%" stopColor="#5e6129" />
        </linearGradient>
        <linearGradient id="sh-mid" x1="0" y1="450" x2="0" y2="780" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#80893a" />
            <stop offset="45%" stopColor="#56662a" />
            <stop offset="100%" stopColor="#2c3a1a" />
        </linearGradient>
        <linearGradient id="sh-near" x1="0" y1="740" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3d4c20" />
            <stop offset="100%" stopColor="#10170b" />
        </linearGradient>
        <linearGradient id="sh-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd98a" />
            <stop offset="45%" stopColor="#c98a55" />
            <stop offset="100%" stopColor="#41505a" />
        </linearGradient>
        <linearGradient id="sh-path" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d8b679" />
            <stop offset="100%" stopColor="#8a7142" />
        </linearGradient>
    </defs>
);

const SUN = { x: 1160, y: 398 };

const SKY = (
    <>
        <rect x="-200" y="-600" width="1840" height="520" fill="#1b2236" />
        <rect x="-200" y="-100" width="1840" height="1100" fill="url(#sh-sky)" />
        <g transform={`translate(${SUN.x} ${SUN.y})`}>
            <circle r="430" fill="url(#sh-sun)" />
            <g className="rig-rays">
                {Array.from({ length: 12 }, (_, i) => (
                    <path key={i} d="M0 0 L-46 -720 H46 Z" transform={`rotate(${i * 30})`} fill="url(#sh-ray)" />
                ))}
            </g>
            <circle r="50" fill="#ffe6a3" />
            <circle r="42" fill="#fff6d8" />
        </g>
        {[
            [180, 170, 1.1, 'rig-cloud-slow'], [560, 250, 0.85, 'rig-cloud-alt'],
            [900, 150, 1.25, 'rig-cloud-slow'], [1290, 236, 0.8, 'rig-cloud-alt'],
        ].map(([x, y, s, cls]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                <g className={cls}>
                    <path d="M-130 12 Q-112 -8 -76 -4 Q-56 -30 -16 -18 Q18 -36 46 -10 Q92 -16 130 12 Z" fill="#f2a765" fillOpacity="0.34" />
                    <path d="M-96 12 Q-60 0 -20 5 Q34 -6 96 12 Z" fill="#ffd9a0" fillOpacity="0.4" />
                </g>
            </g>
        ))}
    </>
);

const FAR = (
    <>
        <path d={`M${mountains.map((p) => p.join(' ')).join(' L')} V1000 H-160 Z`} fill="url(#sh-mount)" />
        {[[330, 372], [1190, 366], [900, 398], [40, 410]].map(([x, y]) => (
            <path key={x} d={`M${x} ${y} L${x + 74} ${y + 74} L${x + 22} ${y + 74} L${x + 10} ${y + 34} Z`} fill="#4d3340" fillOpacity="0.35" />
        ))}
        <path d={ridgePath(farY)} fill="url(#sh-far)" />
        <path d={ridgePath(farY, { open: true })} stroke="#f0ce73" strokeOpacity="0.6" strokeWidth="2" />
        {[60, 92, 240, 262, 700, 724, 960, 1330, 1356, 1384].map((x, i) => (
            <g key={x} transform={`translate(${x} ${farY(x) + 3})`}>
                <ellipse cy="-9" rx={9 + (i % 3) * 2} ry="11" fill={i % 2 ? '#6f7230' : '#5f652b'} />
            </g>
        ))}
        {/* Delagua a lo lejos, entre las lomas, hasta asomar detrás del puente */}
        <path d="M640 486 C600 498 700 512 664 530 C620 552 470 552 520 584 C552 604 540 620 530 660 H604 C600 616 604 600 566 582 C530 564 690 560 706 530 C716 508 632 500 652 486 Z" fill="#ffdc92" fillOpacity="0.85" />
        <Windmill x={832} />
        <g className="rig-mist-drift"><ellipse cx="700" cy="556" rx="620" ry="20" fill="#ffe2a8" fillOpacity="0.32" /></g>
    </>
);

const furrow = seeded(77);
const MID = (
    <>
        <BagEnd />
        <path d={ridgePath(midY)} fill="url(#sh-mid)" />
        <path d={ridgePath(midY, { open: true })} stroke="#e6cb62" strokeOpacity="0.65" strokeWidth="2.6" />

        {/* Delagua: baja por el valle, pasa bajo el puente y se pierde tras la loma cercana */}
        <path d="M548 632 C520 654 540 672 500 700 C460 730 420 760 380 830 H760 C730 760 690 730 650 700 C616 674 612 654 584 632 Z" fill="url(#sh-water)" />
        <g className="rig-water">
            <path d="M530 686 H592 M516 712 H566 M588 724 H640 M474 744 H548 M600 752 H676" stroke="#fff0c0" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        </g>

        {/* Camino: de la puerta de Bolsón Cerrado al puente, y del puente a la loma cercana */}
        <path d={`M${HILL_X - 42} ${DOOR_Y + 50} C${HILL_X - 80} 660 860 640 674 ${midY(650) + 6} L668 ${midY(650) + 24} C840 668 ${HILL_X - 20} 700 ${HILL_X + 14} ${DOOR_Y + 50} Z`} fill="url(#sh-path)" />
        <path d={`M${HILL_X - 60} 660 C${HILL_X + 20} 700 1090 730 1120 800 H1230 C1190 730 1080 690 ${HILL_X - 6} 636 Z`} fill="url(#sh-path)" />
        <path d={`M446 ${midY(470) + 6} C380 640 230 640 92 ${midY(92) + 27} L78 ${midY(78) + 28} C220 662 380 660 452 ${midY(470) + 26} Z`} fill="url(#sh-path)" />

        <StoneBridge />
        <BagEndFront />

        {/* Cerco del jardín, poste por poste sobre la ladera */}
        <g stroke="#a98556" strokeLinecap="round">
            {Array.from({ length: 9 }, (_, i) => 1196 + i * 27).map((x) => (
                <path key={x} d={`M${x} ${midY(x) + 32} v-24`} strokeWidth="4" />
            ))}
            {[14, 24].map((dy) => (
                <path key={dy} d={Array.from({ length: 9 }, (_, i) => 1196 + i * 27).map((x, i) => `${i ? 'L' : 'M'}${x} ${(midY(x) + dy).toFixed(1)}`).join(' ')} strokeWidth="2.6" />
            ))}
        </g>

        <Smial x={86} s={0.95} color="#b4552f" />
        <Smial x={1392} s={0.9} />
        <PartyTree x={268} />
        {Array.from({ length: 46 }, (_, i) => {
            const x = furrow() * 1440;
            const y = midY(x) + 40 + furrow() * 90;
            return (x > 380 && x < 760) || (x > 860 && x < 1230) ? null : (
                <path key={i} d={`M${x.toFixed(0)} ${y.toFixed(0)} q3 -9 0 -12 m0 12 q-4 -7 -7 -8 m7 8 q5 -7 8 -8`} stroke="#93a043" strokeOpacity="0.5" strokeWidth="1.5" />
            );
        })}
    </>
);

const tuft = seeded(41);
const NEAR = (
    <>
        <path d={ridgePath(nearY)} fill="url(#sh-near)" />
        <path d={ridgePath(nearY, { open: true })} stroke="#a9ad4c" strokeOpacity="0.6" strokeWidth="2.6" />
        {/* Sendero sobre el que camina el viajero: copia el relieve de la loma */}
        <path
            d={bandPath((x) => nearY(x) + 10, (x) => nearY(x) + 30)}
            fill="#8a7142"
            fillOpacity="0.5"
        />
        {Array.from({ length: 30 }, (_, i) => {
            const x = -20 + i * 50 + tuft() * 26;
            return <ellipse key={i} cx={x} cy={nearY(x) + 17 + tuft() * 8} rx={7 + tuft() * 8} ry="2.6" fill="#c2a66c" fillOpacity="0.4" />;
        })}
        {Array.from({ length: 58 }, (_, i) => {
            const x = -40 + i * 26 + tuft() * 18;
            const h = 9 + tuft() * 13;
            return (
                <g key={i} transform={`translate(${x.toFixed(1)} ${(nearY(x) + 4).toFixed(1)})`}>
                    <g className="rig-grass" style={{ animationDelay: `${(-x / 260).toFixed(2)}s` }}>
                        <path d={`M0 0 Q-3 ${-h * 0.6} -7 ${-h * 0.8} M0 0 Q1 ${-h * 0.7} 2 ${-h} M0 0 Q4 ${-h * 0.5} 8 ${-h * 0.7}`} stroke={i % 3 ? '#75833a' : '#a9ad4c'} strokeWidth="1.8" strokeLinecap="round" />
                        {i % 7 === 0 && <circle cx="2" cy={-h - 1} r="2.6" fill={i % 2 ? '#f6c453' : '#f3e3c3'} />}
                    </g>
                </g>
            );
        })}
        <Signpost x={946} />
    </>
);

const starRand = seeded(9);
const STARS = Array.from({ length: 70 }, (_, i) => (
    <circle
        key={i}
        cx={starRand() * 1440}
        cy={starRand() * 420}
        r={0.7 + starRand() * 1.2}
        fill="#fff4d6"
        className={i % 3 ? undefined : 'rig-twinkle'}
        style={i % 3 ? undefined : { animationDelay: `${-i * 0.37}s` }}
    />
));

const FIREFLIES = <Motes n={20} seed={5} box={[60, 620, 1320, 190]} color={['#ffe08a', '#d9f08a']} r={2} />;

const BIRDS = (
    <>
        <g className="rig-fly" style={{ animationDuration: '46s', animationDelay: '-14s' }}>
            <g transform="translate(0 210)"><Bird s={0.95} /></g>
            <g transform="translate(-42 232)"><Bird s={0.75} /></g>
            <g transform="translate(-58 196)"><Bird s={0.7} /></g>
        </g>
        <g className="rig-fly" style={{ animationDuration: '62s', animationDelay: '-40s' }}>
            <g transform="translate(0 300)"><Bird s={0.55} /></g>
            <g transform="translate(-30 290)"><Bird s={0.5} /></g>
        </g>
    </>
);

/** ACTO I. `scrollProgress` 0..1 recorre el acto; `walk` 0..1 lleva al hobbit por el sendero. */
export const ShireScene = React.memo(function ShireScene({ scrollProgress: p = 0, walk = 0 }) {
    const view = useStageView(1090, 1.22);
    const night = Math.min(1, Math.max(0, (p - 0.1) / 0.42));

    const x0 = view.portrait ? 1220 : 1236;
    const hx = x0 - walk * 350;
    const scale = view.portrait ? 0.92 : 1;
    // El dibujo del hobbit apoya sus pies en (155, 411) de su propio lienzo.
    const hy = nearY(hx) + 20;

    return (
        <Stage view={view} background="#1b2236">
            {DEFS}
            <Layer y={p * 26}>
                {/* De noche el atardecer queda tapado: no hace falta seguir pintándolo */}
                {night < 1 && SKY}
                <g opacity={night}>
                    <rect x="-200" y="-600" width="1840" height="520" fill="#070b18" />
                    <rect x="-200" y="-100" width="1840" height="1100" fill="url(#sh-night)" />
                    {STARS}
                </g>
            </Layer>
            <Layer y={p * 14} x={p * 8}>{FAR}</Layer>
            {night < 1 && <g opacity={1 - night}>{BIRDS}</g>}
            <Layer y={p * 4} x={p * 20}>{MID}</Layer>
            <rect x="-200" y="300" width="1840" height="700" fill="#0b1226" opacity={night * 0.5} />
            <Layer y={p * -10} x={p * 40}>
                {NEAR}
                {walk < 0.995 && (
                    <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) scale(${scale})`} opacity={Math.min(1, (1 - walk) * 3)}>
                        <HobbitTraveler2D walkProgress={walk} />
                    </g>
                )}
            </Layer>
            {FIREFLIES}
        </Stage>
    );
});
