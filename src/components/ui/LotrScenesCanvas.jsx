import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * PRELOADER DE LA TIERRA MEDIA (Contador 000 -> 100 con el Anillo Único y el Árbol Blanco, 0 imágenes externas)
 */
export function MiddleEarthPreloader() {
    const [count, setCount] = useState(4);
    const [done, setDone] = useState(false);

    useEffect(() => {
        let frame;
        const start = performance.now();
        const duration = 780;

        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setCount(Math.min(100, Math.round(eased * 100)));
            if (t < 1) {
                frame = requestAnimationFrame(tick);
            } else {
                setTimeout(() => setDone(true), 150);
            }
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, []);

    if (done) return null;

    return (
        <div
            className={`fixed inset-0 z-[120] bg-[#070504] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
                count >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
        >
            <svg viewBox="0 0 160 160" className="w-24 h-24 mb-6 text-[#e5b869]" fill="none">
                <circle cx="80" cy="80" r="62" stroke="rgba(229, 184, 105, 0.14)" strokeWidth="1.5" />
                <circle
                    cx="80"
                    cy="80"
                    r="62"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={390}
                    strokeDashoffset={390 * (1 - count / 100)}
                    transform="rotate(-90 80 80)"
                />
                <circle
                    cx="80"
                    cy="80"
                    r="50"
                    stroke="rgba(255, 154, 60, 0.35)"
                    strokeWidth="0.9"
                    strokeDasharray="3 5"
                />
                <path
                    d="M80 105 V66 M80 86 Q66 77 58 66 M80 86 Q94 77 102 66 M80 75 Q70 66 65 56 M80 75 Q90 66 95 56"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity={0.35 + (count / 100) * 0.65}
                />
            </svg>

            <p className="font-cinzel text-sm md:text-base tracking-[0.34em] text-[#f3d9b1] uppercase text-center">
                Ignacio Bruzzesi
            </p>
            <span className="font-mono-tech text-[11px] tracking-[0.28em] text-[#a19078] uppercase mt-1.5">
                Crónicas de la Tierra Media
            </span>
            <span className="font-mono-tech text-xs tabular-nums text-[#e5b869] tracking-[0.24em] mt-5">
                {String(count).padStart(3, '0')}
            </span>
        </div>
    );
}

/**
 * Golondrina 2D articulada con aleteo suave
 */
function ArticulatedSwallow2D({ scale = 1 }) {
    return (
        <svg
            viewBox="0 0 48 28"
            style={{ transform: `scale(${scale})` }}
            className="w-8 h-5 overflow-visible"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M11 15 Q22 12 33 14 L38 14.5 L33 16 Q22 17 11 15 L5 12 L8 15 L4 18 Z"
                fill="#1f160e"
            />
            <g className="rig-wing">
                <path
                    d="M20 14 Q24 3 34 2 Q28 9 26 14 Z"
                    fill="#332315"
                    stroke="#e5b869"
                    strokeOpacity="0.28"
                    strokeWidth="0.6"
                />
            </g>
        </svg>
    );
}

/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 * CAPÍTULO I · MUNDO GENERADO 2D CON MOVIMIENTO: LA COMARCA (0 imágenes de public/)
 * Valle al atardecer dorado con rayos solares giratorios, nubes en deriva, río Delagua brillante,
 * bruma viva, colinas en paralaje 2.5D, Árbol de la Fiesta, Smials Hobbit con humo, Molino girando,
 * puente de piedra, farol en péndulo y lomada de primer plano integrada para el Hobbit 2D.
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 */
export const ProceduralShireWorld = React.memo(function ProceduralShireWorld({ scrollProgress = 0 }) {
    const vistaFade = Math.max(0.18, 1 - scrollProgress * 1.45);
    const skyScale = 1 + scrollProgress * 0.08;
    const farScale = 1 + scrollProgress * 0.14;
    const midScale = 1 + scrollProgress * 0.22;
    const nearScale = 1 + scrollProgress * 0.32;
    const postParallaxX = scrollProgress * -110;
    const extraBladeTurn = scrollProgress * 165;

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0a0705] select-none" aria-hidden="true">
            {/* 1. CIELO DE CREPÚSCULO DORADO Y HAZ DE RAYOS SOLARES EN MOVIMIENTO */}
            <div
                className="absolute inset-0 will-change-transform"
                style={{
                    transform: `scale(${skyScale.toFixed(3)})`,
                    background:
                        'linear-gradient(180deg, #070504 0%, #140e08 26%, #331f0e 52%, #6e4119 74%, #24190c 100%)',
                }}
            >
                {/* Sol poniente de Hobbiton y rayos crepusculares girando lentamente */}
                <svg
                    viewBox="0 0 1440 900"
                    preserveAspectRatio="xMidYMid slice"
                    className="w-full h-full"
                    fill="none"
                >
                    <defs>
                        <radialGradient id="shire-sun-core" cx="76%" cy="44%" r="44%">
                            <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.82" />
                            <stop offset="22%" stopColor="#f59e0b" stopOpacity="0.44" />
                            <stop offset="58%" stopColor="#92400e" stopOpacity="0.14" />
                            <stop offset="100%" stopColor="#090604" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="shire-cloud-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f3d9b1" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#78471e" stopOpacity="0.04" />
                        </linearGradient>
                    </defs>

                    {/* Resplandor atmosférico solar */}
                    <rect width="1440" height="900" fill="url(#shire-sun-core)" />

                    {/* Rayos volumétricos suaves girando detrás de las Montañas Azules */}
                    <g transform="translate(1094, 396)">
                        <g className="astrolabe-cw">
                            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                                <polygon
                                    key={deg}
                                    points="0,0 -46,-760 46,-760"
                                    transform={`rotate(${deg})`}
                                    fill="rgba(253, 224, 138, 0.045)"
                                />
                            ))}
                        </g>
                        {/* Disco solar cálido */}
                        <circle cx="0" cy="0" r="64" fill="#fde68a" fillOpacity="0.32" />
                        <circle cx="0" cy="0" r="36" fill="#fffbeb" fillOpacity="0.58" />
                    </g>

                    {/* Bancos de nubes 2D esculpidas deslizándose suavemente */}
                    <g className="rig-cloud-slow">
                        <path
                            d="M140 210 Q230 182 320 198 Q410 176 510 206 Q360 222 140 210 Z"
                            fill="url(#shire-cloud-grad)"
                        />
                        <path
                            d="M780 168 Q890 140 1010 160 Q1110 146 1210 172 Q990 186 780 168 Z"
                            fill="url(#shire-cloud-grad)"
                        />
                    </g>
                    <g className="rig-cloud-alt">
                        <path
                            d="M460 264 Q570 238 690 256 Q780 244 870 268 Q660 280 460 264 Z"
                            fill="url(#shire-cloud-grad)"
                        />
                    </g>
                </svg>
            </div>

            {/* 2. PLANO LEJANO: MONTAÑAS AZULES (ERED LUIN) Y RÍO DELAGUA CON REFLEJOS VIVOS */}
            <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full will-change-transform"
                style={{
                    transform: `translate3d(0, ${(scrollProgress * -22).toFixed(1)}px, 0) scale(${farScale.toFixed(3)})`,
                }}
                fill="none"
            >
                <defs>
                    <linearGradient id="ered-luin-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3a2716" stopOpacity="0.82" />
                        <stop offset="100%" stopColor="#1b130b" stopOpacity="0.96" />
                    </linearGradient>
                    <linearGradient id="far-hills-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#52431f" />
                        <stop offset="55%" stopColor="#2c2813" />
                        <stop offset="100%" stopColor="#15150a" />
                    </linearGradient>
                    <linearGradient id="water-gold-grad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.75" />
                        <stop offset="50%" stopColor="#d97706" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#451a03" stopOpacity="0.2" />
                    </linearGradient>
                </defs>

                {/* Silueta lejana de Ered Luin */}
                <path
                    d="M-40 500 L140 418 L290 454 L480 388 L670 446 L860 398 L1040 434 L1230 374 L1480 438 V680 H-40 Z"
                    fill="url(#ered-luin-grad)"
                />

                {/* Lomas doradas del valle medio-lejano */}
                <path
                    d="M-40 545 Q220 455 520 518 Q840 458 1140 504 Q1320 472 1480 496 V760 H-40 Z"
                    fill="url(#far-hills-grad)"
                />

                {/* Río Delagua serpenteando con brillos solares en el valle */}
                <path
                    d="M980 498 C910 515, 830 526, 875 548 C920 570, 770 594, 685 626 L755 632 C855 596, 975 572, 922 546 C878 525, 955 514, 1015 499 Z"
                    fill="url(#water-gold-grad)"
                />

                {/* Bruma cálida flotando entre las colinas */}
                <g className="rig-mist-drift">
                    <ellipse cx="820" cy="566" rx="340" ry="26" fill="#f3d9b1" fillOpacity="0.12" />
                    <ellipse cx="460" cy="592" rx="280" ry="22" fill="#e5b869" fillOpacity="0.09" />
                </g>
            </svg>

            {/* 3. PLANO MEDIO: COLINA DE HOBBITON, ÁRBOL DE LA FIESTA, SMIALS Y MOLINO ARTICULADO */}
            <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full will-change-transform"
                style={{
                    transform: `translate3d(0, ${(scrollProgress * -44).toFixed(1)}px, 0) scale(${midScale.toFixed(3)})`,
                }}
                fill="none"
            >
                <defs>
                    <linearGradient id="hobbiton-slope-grad" x1="0.8" y1="0" x2="0.2" y2="1">
                        <stop offset="0%" stopColor="#65682c" />
                        <stop offset="48%" stopColor="#353b19" />
                        <stop offset="100%" stopColor="#14180a" />
                    </linearGradient>
                    <linearGradient id="shire-left-knoll" x1="0.2" y1="0" x2="0.8" y2="1">
                        <stop offset="0%" stopColor="#4f5424" />
                        <stop offset="60%" stopColor="#262b12" />
                        <stop offset="100%" stopColor="#111408" />
                    </linearGradient>
                    <radialGradient id="smial-win-glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fff0b3" />
                        <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
                    </radialGradient>
                </defs>

                {/* Colina izquierda con el Gran Árbol de la Fiesta meciéndose en la cima */}
                <g transform="translate(230, 448)">
                    <g className="rig-bough-left">
                        {/* Tronco y ramas del Árbol de la Fiesta */}
                        <path d="M0 78 L-3 36 Q-18 18 -36 14 M-2 42 Q16 20 36 16 M-2 36 L0 8" stroke="#24180e" strokeWidth="6" strokeLinecap="round" />
                        {/* Fronda esculpida bañada en oro */}
                        <ellipse cx="-26" cy="14" rx="28" ry="18" fill="#2f3817" stroke="#857c37" strokeOpacity="0.4" strokeWidth="1" />
                        <ellipse cx="26" cy="16" rx="26" ry="17" fill="#3b451c" stroke="#a39241" strokeOpacity="0.45" strokeWidth="1" />
                        <ellipse cx="0" cy="4" rx="34" ry="22" fill="#475222" stroke="#c7ab4e" strokeOpacity="0.5" strokeWidth="1.1" />
                    </g>
                </g>

                <path
                    d="M-40 615 Q190 485 470 572 Q660 630 840 650 V840 H-40 Z"
                    fill="url(#shire-left-knoll)"
                />

                {/* Molino de Delagua en la cresta derecha antes de trazar la ladera para que su base quede naturalmente empotrada */}
                <g transform="translate(1030, 422)">
                    <path d="M22 118 L30 40 L58 40 L66 118 Z" fill="#3b2c1e" stroke="#1a120b" strokeWidth="1.4" />
                    <path d="M44 40 L58 40 L66 118 L48 118 Z" fill="#59432d" opacity="0.55" />
                    <line x1="27" y1="68" x2="61" y2="68" stroke="#1d140d" strokeWidth="2" />
                    <line x1="25" y1="92" x2="63" y2="92" stroke="#1d140d" strokeWidth="2" />
                    <path d="M24 41 L44 12 L64 41 Z" fill="#291c12" stroke="#e5b869" strokeOpacity="0.38" strokeWidth="1.1" />

                    {/* Ventana circular iluminada del molino */}
                    <circle cx="44" cy="79" r="12" fill="url(#smial-win-glow)" opacity="0.7" />
                    <circle cx="44" cy="79" r="5.2" fill="#ffe08a" stroke="#24170e" strokeWidth="1.3" />
                    <line x1="39" y1="79" x2="49" y2="79" stroke="#24170e" strokeWidth="0.9" />
                    <line x1="44" y1="74" x2="44" y2="84" stroke="#24170e" strokeWidth="0.9" />

                    {/* 4 Aspas Articuladas de Madera */}
                    <g transform={`translate(44, 45) rotate(${extraBladeTurn.toFixed(1)})`}>
                        <g className="rig-sails">
                            {[0, 90, 180, 270].map((deg) => (
                                <g key={deg} transform={`rotate(${deg})`}>
                                    <line x1="0" y1="-3" x2="0" y2="-56" stroke="#3d2919" strokeWidth="2.4" strokeLinecap="round" />
                                    <rect
                                        x="1.8"
                                        y="-53"
                                        width="11.5"
                                        height="37"
                                        rx="1"
                                        fill="rgba(243, 217, 177, 0.25)"
                                        stroke="#d6a75c"
                                        strokeOpacity="0.7"
                                        strokeWidth="1"
                                    />
                                    <line x1="1.8" y1="-43" x2="13.3" y2="-43" stroke="#5c3f26" strokeWidth="0.9" />
                                    <line x1="1.8" y1="-33" x2="13.3" y2="-33" stroke="#5c3f26" strokeWidth="0.9" />
                                    <line x1="1.8" y1="-23" x2="13.3" y2="-23" stroke="#5c3f26" strokeWidth="0.9" />
                                </g>
                            ))}
                            <circle cx="0" cy="0" r="4.4" fill="#23170e" stroke="#e5b869" strokeWidth="1.3" />
                            <circle cx="0" cy="0" r="1.5" fill="#ffe08a" />
                        </g>
                    </g>
                </g>

                {/* Chimenea de Bolsón Cerrado y humo 2D ondulante sobre la loma */}
                <g transform="translate(888, 540)">
                    <g className="rig-smoke">
                        <path
                            d="M0 0 C-5 -16, 8 -26, 3 -42 C-2 -56, 12 -66, 9 -82"
                            stroke="#f3dfc1"
                            strokeOpacity="0.38"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                        />
                    </g>
                </g>
                <rect x="884" y="538" width="8.5" height="17" rx="1" fill="#4f3020" stroke="#1c110b" strokeWidth="1" />

                {/* Ladera principal derecha-centro de Hobbiton con Bolsón Cerrado excavado nativamente en el vector */}
                <path
                    d="M520 695 Q760 562 945 546 Q1160 500 1480 492 V850 H520 Z"
                    fill="url(#hobbiton-slope-grad)"
                />
                {/* Filo dorado solar recorriendo la cresta de la colina */}
                <path
                    d="M540 684 Q760 562 945 546 Q1160 500 1460 493"
                    stroke="#b59e48"
                    strokeOpacity="0.46"
                    strokeWidth="2.2"
                />

                {/* Bolsón Cerrado (Smial Hobbit) tallado directamente en la colina vectorial */}
                <g transform="translate(835, 554)">
                    {/* Muro de contención curvo de piedra seca */}
                    <path
                        d="M12 42 Q32 16 74 10 Q118 5 148 22 L145 35 Q114 20 74 25 Q36 30 16 49 Z"
                        fill="#4d4232"
                        stroke="#231d15"
                        strokeWidth="1.1"
                    />
                    {/* Sendero curvo de tierra bajando hacia el puente de piedra */}
                    <path
                        d="M62 46 C48 64, 14 84, -36 108 L-8 114 C36 88, 68 66, 80 47 Z"
                        fill="#6b5536"
                        fillOpacity="0.68"
                    />
                    {/* Puerta redonda verde esmeralda con pomo de bronce central */}
                    <circle cx="72" cy="27" r="16" fill="#2e1e13" />
                    <circle cx="72" cy="27" r="13" fill="#215e38" stroke="#102b19" strokeWidth="1.4" />
                    <line x1="65.5" y1="16" x2="65.5" y2="38" stroke="#143b22" strokeWidth="1" />
                    <line x1="72" y1="14" x2="72" y2="40" stroke="#143b22" strokeWidth="1" />
                    <line x1="78.5" y1="16" x2="78.5" y2="38" stroke="#143b22" strokeWidth="1" />
                    <circle cx="72" cy="27" r="2.2" fill="#fbbf24" />

                    {/* Ventanas redondas encendidas siguiendo la curva del Smial */}
                    <circle cx="43" cy="32" r="9" fill="url(#smial-win-glow)" opacity="0.6" />
                    <circle cx="43" cy="32" r="5.5" fill="#ffe08a" stroke="#2b1c11" strokeWidth="1.4" />
                    <line x1="37.5" y1="32" x2="48.5" y2="32" stroke="#2b1c11" strokeWidth="0.9" />
                    <line x1="43" y1="26.5" x2="43" y2="37.5" stroke="#2b1c11" strokeWidth="0.9" />

                    <circle cx="104" cy="23" r="10" fill="url(#smial-win-glow)" opacity="0.65" />
                    <circle cx="104" cy="23" r="6" fill="#ffe08a" stroke="#2b1c11" strokeWidth="1.4" />
                    <line x1="98" y1="23" x2="110" y2="23" stroke="#2b1c11" strokeWidth="0.9" />
                    <line x1="104" y1="17" x2="104" y2="29" stroke="#2b1c11" strokeWidth="0.9" />

                    {/* Cerco de madera en la pendiente */}
                    <g stroke="#4f3924" strokeWidth="1.5" strokeLinecap="round">
                        <line x1="156" y1="19" x2="224" y2="3" />
                        <line x1="156" y1="25" x2="224" y2="9" />
                        <line x1="162" y1="14" x2="162" y2="30" />
                        <line x1="182" y1="10" x2="182" y2="26" />
                        <line x1="202" y1="5" x2="202" y2="21" />
                        <line x1="220" y1="1" x2="220" y2="17" />
                    </g>
                </g>

                {/* Puente Hobbit de piedra de doble arco cruzando el arroyo en el valle */}
                <g transform="translate(658, 654)">
                    <path
                        d="M0 24 Q38 4 76 12 Q114 20 148 28 L148 44 L0 44 Z"
                        fill="#453b2e"
                        stroke="#78664e"
                        strokeOpacity="0.5"
                        strokeWidth="1.2"
                    />
                    <path d="M22 44 Q38 22 54 44" fill="#17180c" stroke="#2b241b" strokeWidth="1.4" />
                    <path d="M84 44 Q100 24 116 44" fill="#17180c" stroke="#2b241b" strokeWidth="1.4" />
                </g>
            </svg>

            {/* 4. GOLONDRINAS 2D ARTICULADAS EN VUELO */}
            <div className="absolute top-[16%] left-0 rig-bird-flight-1" style={{ opacity: vistaFade * 0.85 }}>
                <div className="flex items-center gap-5">
                    <ArticulatedSwallow2D scale={0.95} />
                    <div className="translate-y-3 -translate-x-2">
                        <ArticulatedSwallow2D scale={0.72} />
                    </div>
                </div>
            </div>
            <div className="hidden sm:block absolute top-[23%] left-0 rig-bird-flight-2" style={{ opacity: vistaFade * 0.65 }}>
                <ArticulatedSwallow2D scale={0.65} />
            </div>

            {/* 5. LOMADA DE PRIMER PLANO VECTORIAL (Donde apoya exactamente los pies el Hobbit 2D) */}
            <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full will-change-transform"
                style={{
                    transform: `translate3d(0, ${(scrollProgress * 18).toFixed(1)}px, 0) scale(${nearScale.toFixed(3)})`,
                }}
                fill="none"
            >
                <defs>
                    <linearGradient id="foreground-knoll-grad" x1="0.5" y1="0" x2="0.5" y2="1">
                        <stop offset="0%" stopColor="#3d421c" />
                        <stop offset="45%" stopColor="#1c200e" />
                        <stop offset="100%" stopColor="#090805" />
                    </linearGradient>
                </defs>

                {/* Cresta suave de pasto en primer plano de lado a lado */}
                <path
                    d="M-60 830 Q340 735 760 742 Q1140 748 1500 818 V940 H-60 Z"
                    fill="url(#foreground-knoll-grad)"
                />
                {/* Luz dorada rasante sobre la cresta donde camina el Hobbit */}
                <path
                    d="M120 792 Q540 734 980 752 Q1240 764 1460 808"
                    stroke="#9c893f"
                    strokeOpacity="0.42"
                    strokeWidth="2.4"
                />
                {/* Sendero de lajas de piedra en la lomada */}
                <ellipse cx="1060" cy="804" rx="44" ry="8" fill="#3a3126" opacity="0.65" />
                <ellipse cx="970" cy="792" rx="34" ry="6.5" fill="#332b21" opacity="0.55" />
            </svg>

            {/* 6. POSTE DE ROBLE Y FAROL EN PÉNDULO EN EL MARGEN IZQUIERDO */}
            {vistaFade > 0.22 && (
                <div
                    className="hidden lg:block absolute left-3 xl:left-7 bottom-0 z-[6] origin-bottom-left will-change-transform"
                    style={{
                        opacity: Math.min(1, (vistaFade - 0.18) * 1.3),
                        transform: `translate3d(${postParallaxX.toFixed(1)}px, 0, 0)`,
                    }}
                >
                    <svg viewBox="0 0 180 390" className="w-36 xl:w-40 h-auto overflow-visible" fill="none">
                        <defs>
                            <radialGradient id="lantern-halo" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
                                <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.2" />
                                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                            </radialGradient>
                        </defs>

                        <path d="M26 390 L29 66 L43 66 L47 390 Z" fill="#1b120b" stroke="#3c2a1b" strokeWidth="1.4" />
                        <path d="M26 66 L36 52 L46 66 Z" fill="#2c1e13" stroke="#e5b869" strokeOpacity="0.3" />
                        <rect x="38" y="80" width="96" height="9" rx="2" fill="#261a11" stroke="#473220" strokeWidth="1.1" />
                        <path d="M43 116 L76 89 L68 89 L43 108 Z" fill="#1c130c" />

                        <g transform="translate(42, 134)">
                            <path d="M0 0 H82 L94 12 L82 24 H0 Z" fill="#2b1e13" stroke="#85633e" strokeWidth="1.1" />
                            <circle cx="7" cy="12" r="1.5" fill="#c29558" />
                            <line x1="15" y1="10" x2="68" y2="10" stroke="#e5b869" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="6 3" />
                            <line x1="15" y1="15" x2="52" y2="15" stroke="#c7b394" strokeOpacity="0.38" strokeWidth="1.1" />
                        </g>

                        <g transform="translate(122, 89)">
                            <g className="rig-pendulum">
                                <circle cx="0" cy="48" r="46" fill="url(#lantern-halo)" />
                                <line x1="0" y1="0" x2="0" y2="20" stroke="#786855" strokeWidth="2" strokeDasharray="3 2" />
                                <circle cx="0" cy="22" r="3" stroke="#9c866b" strokeWidth="1.4" />
                                <path d="M-16 32 L0 23 L16 32 Z" fill="#191513" stroke="#8c7355" strokeWidth="1.2" />
                                <path d="M-12 32 H12 L9 60 H-9 Z" fill="rgba(255, 189, 89, 0.28)" stroke="#30251c" strokeWidth="1.8" />
                                <g transform="translate(0, 56)">
                                    <g className="rig-flame">
                                        <path d="M0 -17 C5 -11, 5 -3, 0 0 C-5 -3, -5 -11, 0 -17 Z" fill="#ff9a3c" />
                                        <path d="M0 -12 C2.8 -8, 2.8 -2, 0 0 C-2.8 -2, -2.8 -8, 0 -12 Z" fill="#fff7d6" />
                                    </g>
                                </g>
                                <line x1="0" y1="32" x2="0" y2="60" stroke="#241b15" strokeWidth="1.3" />
                                <path d="M-11 60 H11 L6 66 H-6 Z" fill="#191513" stroke="#8c7355" strokeWidth="1" />
                            </g>
                        </g>
                    </svg>
                </div>
            )}
        </div>
    );
});

/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 * CAPÍTULO II · MUNDO GENERADO 2D CON MOVIMIENTO: EL BOSQUE DE LOTHLÓRIEN (0 imágenes de public/)
 * Catedral nocturna de árboles Mallorn plateados en paralaje horizontal con plataformas élficas
 * (Talans de Caras Galadhon), puentes colgantes, rayos de luz estelar, río espejo Celebrant,
 * Barca de Cisne de Galadriel y ramas doradas con lámparas Fëanorianas en péndulo.
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 */
export const ProceduralLothlorienWorld = React.memo(function ProceduralLothlorienWorld({ scrollProgress = 0 }) {
    const farPanX = (0.5 - scrollProgress) * 42;
    const midPanX = (0.5 - scrollProgress) * 84;
    const canopySpread = scrollProgress * 26;
    const boatScrollX = (0.5 - scrollProgress) * 95;

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030807] select-none" aria-hidden="true">
            {/* 1. CIELO NOCTURNO ESMERALDA Y HACES DE LUZ DE EÄRENDIL EN MOVIMIENTO */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% 24%, #0d2b22 0%, #061511 52%, #020706 100%)',
                }}
            />

            <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
                fill="none"
            >
                <defs>
                    <linearGradient id="lorien-beam-grad" x1="0" y1="0" x2="0.2" y2="1">
                        <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.22" />
                        <stop offset="55%" stopColor="#34d399" stopOpacity="0.06" />
                        <stop offset="100%" stopColor="#04120e" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="mallorn-trunk-far" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#0b1f1a" />
                        <stop offset="55%" stopColor="#1b3b32" />
                        <stop offset="100%" stopColor="#081713" />
                    </linearGradient>
                    <linearGradient id="mallorn-trunk-mid" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#102620" />
                        <stop offset="65%" stopColor="#37574c" />
                        <stop offset="100%" stopColor="#0c1c17" />
                    </linearGradient>
                    <linearGradient id="celebrant-river" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#09211b" stopOpacity="0.88" />
                        <stop offset="45%" stopColor="#061612" stopOpacity="0.96" />
                        <stop offset="100%" stopColor="#020706" />
                    </linearGradient>
                </defs>

                {/* Rayos diagonales de luz lunar élfica respirando */}
                <g className="rig-moonbeam">
                    <polygon points="280,-20 430,-20 690,820 470,820" fill="url(#lorien-beam-grad)" />
                    <polygon points="780,-20 960,-20 1240,820 980,820" fill="url(#lorien-beam-grad)" />
                </g>

                {/* 2. COLONNADA LEJANA DE MALLORNS Y SANTUARIOS ÉLFICOS (CARAS GALADHON) */}
                <g style={{ transform: `translate3d(${farPanX.toFixed(1)}px, 0, 0)` }}>
                    {[140, 340, 580, 860, 1100, 1310].map((tx, idx) => (
                        <g key={tx}>
                            {/* Tronco esbelto plateado */}
                            <path
                                d={`M${tx - 16} 760 Q${tx - 8} 380 ${tx - 14} 0 H${tx + 14} Q${tx + 8} 380 ${tx + 18} 760 Z`}
                                fill="url(#mallorn-trunk-far)"
                                opacity="0.72"
                            />
                            {/* Plataformas élficas Talan en lo alto de los troncos centrales */}
                            {idx % 2 === 1 && (
                                <g transform={`translate(${tx}, ${210 + (idx % 3) * 34})`}>
                                    <path
                                        d="M-54 0 Q0 14 54 0 L42 -8 H-42 Z"
                                        fill="#1a382f"
                                        stroke="#e5b869"
                                        strokeOpacity="0.45"
                                        strokeWidth="1.1"
                                    />
                                    {/* Arcos élficos iluminados sobre el Talan */}
                                    <path
                                        d="M-22 -8 V-26 Q-11 -40 0 -26 V-8 M0 -8 V-28 Q11 -42 22 -28 V-8"
                                        stroke="#a7f3d0"
                                        strokeOpacity="0.5"
                                        strokeWidth="1.2"
                                    />
                                    <circle cx="-11" cy="-20" r="2.2" fill="#fde68a" opacity="0.85" />
                                    <circle cx="11" cy="-20" r="2.2" fill="#fde68a" opacity="0.85" />
                                </g>
                            )}
                        </g>
                    ))}

                    {/* Puente colgante élfico de plata uniendo dos Mallorns lejanos */}
                    <path
                        d="M354 246 Q468 278 568 238"
                        stroke="#e5b869"
                        strokeOpacity="0.35"
                        strokeWidth="1.4"
                    />
                    <path
                        d="M354 240 Q468 272 568 232"
                        stroke="#a7f3d0"
                        strokeOpacity="0.24"
                        strokeWidth="0.9"
                        strokeDasharray="4 4"
                    />
                </g>

                {/* 3. TRONCOS MEDIOS DE CORTEZA PLATEADA Y DOSEL DORADO */}
                <g style={{ transform: `translate3d(${midPanX.toFixed(1)}px, 0, 0)` }}>
                    {[70, 1370].map((tx) => (
                        <g key={tx}>
                            <path
                                d={`M${tx - 34} 800 Q${tx - 18} 400 ${tx - 26} 0 H${tx + 26} Q${tx + 18} 400 ${tx + 38} 800 Z`}
                                fill="url(#mallorn-trunk-mid)"
                            />
                            {/* Filo plateado de luz lunar en la corteza */}
                            <line
                                x1={tx + 20}
                                y1="0"
                                x2={tx + 26}
                                y2="790"
                                stroke="#a7f3d0"
                                strokeOpacity="0.22"
                                strokeWidth="2"
                            />
                        </g>
                    ))}

                    {/* Niebla esmeralda flotando sobre el río */}
                    <g className="rig-mist-drift">
                        <ellipse cx="720" cy="735" rx="560" ry="34" fill="#34d399" fillOpacity="0.08" />
                    </g>
                </g>

                {/* 4. RÍO ESPEJO CELEBRANT (CAUIMA DE PLATA) EN LA BASE */}
                <path
                    d="M-40 755 Q360 736 740 748 Q1120 760 1480 742 V920 H-40 Z"
                    fill="url(#celebrant-river)"
                />
                <path
                    d="M-20 756 Q360 737 740 749 Q1120 761 1460 743"
                    stroke="#6ee7b7"
                    strokeOpacity="0.32"
                    strokeWidth="1.4"
                />
                {/* Estelas plateadas y áureas sobre el espejo de agua */}
                <g className="rig-magma-wave">
                    <line x1="180" y1="790" x2="420" y2="790" stroke="#a7f3d0" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="24 14" />
                    <line x1="640" y1="816" x2="960" y2="816" stroke="#e5b869" strokeOpacity="0.2" strokeWidth="1.2" strokeDasharray="32 18" />
                    <line x1="1040" y1="784" x2="1290" y2="784" stroke="#a7f3d0" strokeOpacity="0.16" strokeWidth="1.1" strokeDasharray="20 12" />
                </g>
            </svg>

            {/* 5. RAMAS ESCULPIDAS DE MALLORN EN PRIMER PLANO + LÁMPARAS ÉLFICAS EN PÉNDULO */}
            <div
                className="hidden sm:block absolute -top-3 -left-4 w-72 md:w-96 z-[6] will-change-transform"
                style={{ transform: `translate3d(${(-canopySpread).toFixed(1)}px, 0, 0)` }}
            >
                <svg viewBox="0 0 360 230" className="w-full h-auto overflow-visible" fill="none">
                    <defs>
                        <radialGradient id="elven-lamp-glow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.65" />
                            <stop offset="55%" stopColor="#34d399" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
                        </radialGradient>
                    </defs>

                    <g className="rig-bough-left">
                        <g fill="#b88a3e" fillOpacity="0.34" stroke="#e5b869" strokeOpacity="0.35" strokeWidth="0.8">
                            <path d="M58 48 Q95 22 132 52 Q92 68 58 48 Z" />
                            <path d="M118 54 Q165 28 205 60 Q158 78 118 54 Z" />
                            <path d="M180 46 Q226 26 262 56 Q218 72 180 46 Z" />
                        </g>

                        <path d="M-10 22 Q86 30 168 54 Q224 70 278 62" stroke="#aebdb6" strokeWidth="6.5" strokeLinecap="round" />
                        <path d="M-10 20 Q86 28 168 52 Q224 68 278 60" stroke="#e2ece7" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
                        <path d="M98 37 Q132 66 172 78" stroke="#9ab0a6" strokeWidth="2.6" strokeLinecap="round" />
                        <path d="M192 59 Q222 82 254 86" stroke="#9ab0a6" strokeWidth="2" strokeLinecap="round" />

                        {[
                            { x: 84, y: 42, r: 18 },
                            { x: 142, y: 66, r: 12 },
                            { x: 174, y: 78, r: 24 },
                            { x: 226, y: 72, r: 8 },
                            { x: 256, y: 84, r: 20 },
                            { x: 278, y: 61, r: -6 },
                        ].map((lf, i) => (
                            <g key={i} transform={`translate(${lf.x}, ${lf.y}) rotate(${lf.r})`}>
                                <path
                                    d="M0 0 C10 -8, 24 -7, 34 0 C24 7, 10 8, 0 0 Z"
                                    fill="#d9a952"
                                    fillOpacity="0.74"
                                    stroke="#fff3d1"
                                    strokeOpacity="0.45"
                                    strokeWidth="0.8"
                                />
                                <line x1="2" y1="0" x2="30" y2="0" stroke="#fff3d1" strokeOpacity="0.4" strokeWidth="0.6" />
                            </g>
                        ))}

                        <g transform="translate(198, 61)">
                            <g className="rig-pendulum">
                                <circle cx="0" cy="64" r="44" fill="url(#elven-lamp-glow)" />
                                <line x1="0" y1="0" x2="0" y2="38" stroke="#cbd5e1" strokeOpacity="0.7" strokeWidth="1.2" />
                                <path d="M0 38 L12 54 L0 86 L-12 54 Z" fill="rgba(167, 243, 208, 0.22)" stroke="#e2e8f0" strokeWidth="1.3" />
                                <path d="M-7 54 Q0 46 7 54 Q0 72 -7 54 Z" stroke="#6ee7b7" strokeWidth="0.9" fill="rgba(236, 253, 245, 0.45)" />
                                <polygon points="0,51 2,58 9,60 2,62 0,69 -2,62 -9,60 -2,58" fill="#ecfdf5" />
                            </g>
                        </g>
                    </g>
                </svg>
            </div>

            <div
                className="hidden md:block absolute -top-4 -right-4 w-72 lg:w-88 z-[6] will-change-transform"
                style={{ transform: `translate3d(${canopySpread.toFixed(1)}px, 0, 0)` }}
            >
                <svg viewBox="0 0 340 220" className="w-full h-auto overflow-visible" fill="none">
                    <g className="rig-bough-right">
                        <path d="M350 24 Q260 32 184 56 Q132 70 86 64" stroke="#aebdb6" strokeWidth="5.8" strokeLinecap="round" />
                        <path d="M236 42 Q204 70 168 80" stroke="#9ab0a6" strokeWidth="2.4" strokeLinecap="round" />

                        {[
                            { x: 252, y: 46, r: 162 },
                            { x: 196, y: 68, r: 155 },
                            { x: 166, y: 80, r: 168 },
                            { x: 126, y: 66, r: 174 },
                            { x: 88, y: 64, r: 184 },
                        ].map((lf, i) => (
                            <g key={i} transform={`translate(${lf.x}, ${lf.y}) rotate(${lf.r})`}>
                                <path
                                    d="M0 0 C10 -8, 24 -7, 34 0 C24 7, 10 8, 0 0 Z"
                                    fill="#d9a952"
                                    fillOpacity="0.7"
                                    stroke="#fff3d1"
                                    strokeOpacity="0.4"
                                    strokeWidth="0.8"
                                />
                            </g>
                        ))}

                        <g transform="translate(136, 65)">
                            <g className="rig-pendulum-alt">
                                <circle cx="0" cy="56" r="36" fill="url(#elven-lamp-glow)" />
                                <line x1="0" y1="0" x2="0" y2="32" stroke="#cbd5e1" strokeOpacity="0.65" strokeWidth="1.1" />
                                <path d="M0 32 L10 46 L0 74 L-10 46 Z" fill="rgba(167, 243, 208, 0.2)" stroke="#e2e8f0" strokeWidth="1.2" />
                                <circle cx="0" cy="52" r="3" fill="#ecfdf5" />
                            </g>
                        </g>
                    </g>
                </svg>
            </div>

            {/* 6. BARCA ÉLFICA CON PROA DE CISNE DE GALADRIEL EN EL RÍO CELEBRANT */}
            <div
                className="hidden sm:block absolute right-[7%] bottom-[3.2%] z-[6] will-change-transform"
                style={{ transform: `translate3d(${boatScrollX.toFixed(1)}px, 0, 0)` }}
            >
                <div className="rig-swanboat">
                    <svg viewBox="0 0 210 84" className="w-40 md:w-48 h-auto overflow-visible" fill="none">
                        <ellipse cx="105" cy="66" rx="76" ry="5" stroke="#6ee7b7" strokeOpacity="0.32" strokeWidth="1" />
                        <line x1="46" y1="72" x2="162" y2="72" stroke="#e5b869" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="14 8" />
                        <path
                            d="M42 58 Q30 46 30 30 Q30 16 22 14 Q16 13 13 18 Q19 18 22 23 Q24 34 32 48 Q68 64 114 63 Q158 62 178 44 Q162 52 114 53 Q66 54 42 58 Z"
                            fill="#cad8d2"
                            fillOpacity="0.82"
                            stroke="#f0fdf4"
                            strokeOpacity="0.72"
                            strokeWidth="1.2"
                        />
                        <path d="M58 55 Q96 47 146 50 Q122 58 84 59" stroke="#e5b869" strokeOpacity="0.75" strokeWidth="1.2" />
                        <circle cx="38" cy="46" r="2.2" fill="#a7f3d0" />
                    </svg>
                </div>
            </div>
        </div>
    );
});

/**
 * Piezas auxiliares de la Gran Fragua Enana de Khazad-dûm
 */
function DwarvenGearSvg({ teeth = 12, outerR = 46, innerR = 35, holeR = 12 }) {
    const points = [];
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.22;
        const a2 = a0 + step * 0.34;
        const a3 = a0 + step * 0.66;
        const a4 = a0 + step * 0.78;
        points.push(`${(Math.cos(a0) * innerR).toFixed(1)},${(Math.sin(a0) * innerR).toFixed(1)}`);
        points.push(`${(Math.cos(a1) * innerR).toFixed(1)},${(Math.sin(a1) * innerR).toFixed(1)}`);
        points.push(`${(Math.cos(a2) * outerR).toFixed(1)},${(Math.sin(a2) * outerR).toFixed(1)}`);
        points.push(`${(Math.cos(a3) * outerR).toFixed(1)},${(Math.sin(a3) * outerR).toFixed(1)}`);
        points.push(`${(Math.cos(a4) * innerR).toFixed(1)},${(Math.sin(a4) * innerR).toFixed(1)}`);
    }

    return (
        <g>
            <polygon points={points.join(' ')} fill="#1b1411" stroke="#b45309" strokeOpacity="0.68" strokeWidth="1.5" />
            <circle cx="0" cy="0" r={innerR * 0.74} fill="none" stroke="#fb923c" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1={-innerR * 0.72} y1="0" x2={innerR * 0.72} y2="0" stroke="#2e211b" strokeWidth="5" />
            <line x1="0" y1={-innerR * 0.72} x2="0" y2={innerR * 0.72} stroke="#2e211b" strokeWidth="5" />
            <circle cx="0" cy="0" r={holeR} fill="#120d0b" stroke="#e5b869" strokeOpacity="0.55" strokeWidth="1.6" />
        </g>
    );
}

function HangingDwarvenBrazier2D({ chainClass = 'rig-heavy-chain' }) {
    return (
        <svg viewBox="0 0 110 210" className="w-20 md:w-24 h-auto overflow-visible" fill="none">
            <defs>
                <radialGradient id="moria-brazier-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fb923c" stopOpacity="0.52" />
                    <stop offset="60%" stopColor="#ea580c" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#7c2d12" stopOpacity="0" />
                </radialGradient>
            </defs>
            <g transform="translate(55, 0)">
                <g className={chainClass}>
                    <circle cx="0" cy="136" r="52" fill="url(#moria-brazier-glow)" />
                    <line x1="0" y1="0" x2="0" y2="96" stroke="#78716c" strokeWidth="3" strokeDasharray="6 3" />
                    <line x1="0" y1="96" x2="-20" y2="124" stroke="#57534e" strokeWidth="1.6" />
                    <line x1="0" y1="96" x2="20" y2="124" stroke="#57534e" strokeWidth="1.6" />

                    <g transform="translate(0, 128)">
                        <g className="rig-flame">
                            <path d="M-16 0 C-18 -20, -6 -32, 0 -44 C6 -32, 18 -20, 16 0 Z" fill="#ea580c" fillOpacity="0.88" />
                        </g>
                        <g className="rig-flame-fast">
                            <path d="M-10 0 C-11 -14, -4 -24, 0 -33 C4 -24, 11 -14, 10 0 Z" fill="#fbbf24" />
                            <path d="M-5 0 C-5 -8, -2 -15, 0 -20 C2 -15, 5 -8, 5 0 Z" fill="#fef3c7" />
                        </g>
                    </g>

                    <path d="M-24 124 H24 L16 148 H-16 Z" fill="#171210" stroke="#d97706" strokeOpacity="0.68" strokeWidth="1.6" />
                    <line x1="-12" y1="124" x2="-9" y2="148" stroke="#44403c" strokeWidth="1.5" />
                    <line x1="0" y1="124" x2="0" y2="148" stroke="#44403c" strokeWidth="1.5" />
                    <line x1="12" y1="124" x2="9" y2="148" stroke="#44403c" strokeWidth="1.5" />
                    <polygon points="-7,148 7,148 0,162" fill="#292524" stroke="#b45309" strokeWidth="1.1" />
                </g>
            </g>
        </svg>
    );
}

/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 * CAPÍTULO III · MUNDO GENERADO 2D CON MOVIMIENTO: KHAZAD-DÛM / MINAS DE MORIA (0 imágenes de public/)
 * Sala monumental de columnas octogonales enanas en perspectiva 2.5D, bóvedas talladas,
 * el Puente estrecho de Khazad-dûm sobre el abismo ígneo, río de magma en doble corriente,
 * engranajes enanos acoplados 3:2 y jaulas-brasero en péndulo pesado.
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 */
export const ProceduralMoriaWorld = React.memo(function ProceduralMoriaWorld({ scrollProgress = 0 }) {
    const hallZoom = 1 + scrollProgress * 0.14;
    const gearScrollDeg = scrollProgress * 240;
    const counterweightY = scrollProgress * 56;

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050404] select-none" aria-hidden="true">
            {/* 1. BÓVEDA SUBTERRÁNEA DE BASALTO Y RESPLANDOR VOLCÁNICO RESPIRANDO DESDE EL ABISMO */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'linear-gradient(180deg, #040303 0%, #0a0706 42%, #1d0c06 78%, #3b1306 100%)',
                }}
            />

            <div
                className="absolute inset-x-0 bottom-0 h-[55%] rig-lava-breathe"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% 100%, rgba(249, 115, 22, 0.34) 0%, rgba(180, 52, 12, 0.14) 52%, rgba(0, 0, 0, 0) 80%)',
                }}
            />

            {/* 2. ARQUITECTURA GEOMÉTRICA DE KHAZAD-DÛM EN PERSPECTIVA + PUENTE SOBRE EL ABISMO */}
            <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full will-change-transform"
                style={{
                    transform: `scale(${hallZoom.toFixed(3)})`,
                }}
                fill="none"
            >
                <defs>
                    <linearGradient id="moria-pillar-grad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#090707" />
                        <stop offset="48%" stopColor="#1c1513" />
                        <stop offset="85%" stopColor="#2e1910" />
                        <stop offset="100%" stopColor="#0c0807" />
                    </linearGradient>
                    <linearGradient id="moria-pillar-far" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#0b0807" />
                        <stop offset="60%" stopColor="#1f120d" />
                        <stop offset="100%" stopColor="#090606" />
                    </linearGradient>
                </defs>

                {/* Costillas geométricas de la bóveda enana superior */}
                {[280, 500, 940, 1160].map((rx) => (
                    <g key={rx} opacity="0.5">
                        <path
                            d={`M${rx} 180 L720 -20`}
                            stroke="#3b2316"
                            strokeWidth="3"
                        />
                        <path
                            d={`M${rx} 240 L720 40`}
                            stroke="#e5b869"
                            strokeOpacity="0.14"
                            strokeWidth="1.2"
                        />
                    </g>
                ))}

                {/* Columnas octogonales lejanas de la Gran Sala (Dwarrowdelf) */}
                {[380, 560, 880, 1060].map((px) => (
                    <g key={px} opacity="0.72">
                        <rect x={px - 22} y="150" width="44" height="630" fill="url(#moria-pillar-far)" />
                        {/* Capitel geométrico angular estilo Moria */}
                        <polygon
                            points={`${px - 56},150 ${px + 56},150 ${px + 24},210 ${px - 24},210`}
                            fill="#16100e"
                            stroke="#b45309"
                            strokeOpacity="0.28"
                            strokeWidth="1.1"
                        />
                        {/* Runa vertical tallada reflejando el magma */}
                        <line x1={px} y1="230" x2={px} y2="740" stroke="#fb923c" strokeOpacity="0.18" strokeWidth="1.4" strokeDasharray="18 10" />
                    </g>
                ))}

                {/* Columnas maestras de primer término flanqueando la sala */}
                {[150, 1290].map((px) => (
                    <g key={px}>
                        <rect x={px - 42} y="60" width="84" height="800" fill="url(#moria-pillar-grad)" />
                        <polygon
                            points={`${px - 96},60 ${px + 96},60 ${px + 44},155 ${px - 44},155`}
                            fill="#140e0c"
                            stroke="#ea580c"
                            strokeOpacity="0.34"
                            strokeWidth="1.4"
                        />
                        {/* Rombo rúnico enano en el fuste */}
                        <polygon
                            points={`${px},260 ${px + 18},290 ${px},320 ${px - 18},290`}
                            stroke="#e5b869"
                            strokeOpacity="0.32"
                            strokeWidth="1.3"
                        />
                        <line x1={px - 26} y1="160" x2={px - 26} y2="830" stroke="#fb923c" strokeOpacity="0.22" strokeWidth="1.5" />
                        <line x1={px + 26} y1="160" x2={px + 26} y2="830" stroke="#7c2d12" strokeOpacity="0.4" strokeWidth="1.5" />
                    </g>
                ))}

                {/* El Puente Estrecho de Khazad-dûm cruzando sobre el abismo de fuego */}
                <g>
                    <path
                        d="M360 806 Q720 718 1080 806 L1080 850 Q720 756 360 850 Z"
                        fill="#140d0b"
                        stroke="#fb923c"
                        strokeOpacity="0.45"
                        strokeWidth="1.5"
                    />
                    {/* Filo incandescente bajo el arco de piedra */}
                    <path
                        d="M410 832 Q720 752 1030 832"
                        stroke="#fde68a"
                        strokeOpacity="0.38"
                        strokeWidth="1.8"
                    />
                </g>
            </svg>

            {/* 3. JAULAS-BRASERO ENANAS EN PÉNDULO PESADO Y ENGRANAJES ACOPLADOS 3:2 */}
            <div className="hidden sm:block absolute left-[4%] xl:left-[6%] top-0 z-[6]">
                <HangingDwarvenBrazier2D chainClass="rig-heavy-chain" />
            </div>
            <div className="hidden md:block absolute right-[5%] xl:right-[7%] -top-4 z-[6]">
                <HangingDwarvenBrazier2D chainClass="rig-heavy-chain-alt" />
            </div>

            <div className="hidden xl:block absolute -left-5 bottom-[12%] z-[6] opacity-80">
                <svg viewBox="0 0 180 240" className="w-40 h-auto overflow-visible" fill="none">
                    <line x1="62" y1="95" x2="62" y2="235" stroke="#57534e" strokeWidth="2.4" strokeDasharray="5 3" />
                    <line x1="114" y1="142" x2="114" y2={195 + counterweightY} stroke="#78716c" strokeWidth="2.2" strokeDasharray="4 3" />
                    <g transform={`translate(114, ${(195 + counterweightY).toFixed(1)})`}>
                        <polygon points="-10,0 10,0 13,22 -13,22" fill="#1c1613" stroke="#d97706" strokeOpacity="0.68" strokeWidth="1.3" />
                        <circle cx="0" cy="11" r="2.5" fill="#fb923c" />
                    </g>

                    <g transform={`translate(62, 95) rotate(${gearScrollDeg.toFixed(1)})`}>
                        <g className="rig-gear-large">
                            <DwarvenGearSvg teeth={12} outerR={50} innerR={39} holeR={12} />
                        </g>
                    </g>

                    <g transform={`translate(114, 142) rotate(${(-gearScrollDeg * 1.5).toFixed(1)})`}>
                        <g className="rig-gear-small">
                            <DwarvenGearSvg teeth={8} outerR={34} innerR={26} holeR={8} />
                        </g>
                    </g>
                </svg>
            </div>

            {/* 4. RÍO DE MAGMA 2D EN DOBLE CORRIENTE VECTORIAL EN LA BASE */}
            <div className="absolute inset-x-0 bottom-0 h-16 overflow-hidden">
                <svg
                    viewBox="0 0 1440 90"
                    preserveAspectRatio="none"
                    className="w-[108%] -left-[4%] absolute inset-0 h-full rig-magma-wave-rev opacity-75"
                >
                    <path
                        d="M0 36 Q240 16 480 36 T960 34 T1440 38 V90 H0 Z"
                        fill="#9a3412"
                        fillOpacity="0.55"
                    />
                </svg>
                <svg
                    viewBox="0 0 1440 90"
                    preserveAspectRatio="none"
                    className="w-[108%] -left-[4%] relative h-full rig-magma-wave"
                >
                    <defs>
                        <linearGradient id="moria-lava-ribbon" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#fb923c" stopOpacity="0.62" />
                            <stop offset="55%" stopColor="#c2410c" stopOpacity="0.82" />
                            <stop offset="100%" stopColor="#1c0803" stopOpacity="0.98" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M0 48 Q180 28 360 48 T720 46 T1080 50 T1440 44 V90 H0 Z"
                        fill="url(#moria-lava-ribbon)"
                    />
                    <path
                        d="M0 58 Q240 40 480 58 T960 56 T1440 58"
                        fill="none"
                        stroke="#fde68a"
                        strokeOpacity="0.5"
                        strokeWidth="2.2"
                    />
                </svg>
            </div>
        </div>
    );
});

/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 * CAPÍTULO IV · MUNDO GENERADO 2D CON MOVIMIENTO: SALÓN REAL DE EREBOR -> HORIZONTE DE LA
 * MONTAÑA SOLITARIA & ASTROLABIO DEL ANILLO ÚNICO (0 imágenes de public/)
 * - Fase Contacto: Arcos geométricos enanos en obsidiana y oro, 4 pebeteros reales con llamas 2D
 *   y la Piedra del Arca (Arkenstone) facetada levitando en su engarce giroscópico.
 * - Fase Finale (estilo horizonte limpio jhongdlp × Tierra Media): La Montaña Solitaria (Erebor)
 *   iluminada por un halo de oro fundido en el horizonte inferior, constelación de la Corona de
 *   Durin, Gran Águila planeando y el Anillo-Astrolabio 2.5D girando sobre la cumbre.
 * ═══════════════════════════════════════════════════════════════════════════════════════════
 */
export const ProceduralEreborWorld = React.memo(function ProceduralEreborWorld({
    scrollProgress = 0,
    finaleProgress = 0,
}) {
    const hallAlpha = Math.max(0, 1 - finaleProgress * 1.15);
    const compassTurn = scrollProgress * 180;

    const throneBraziers = [
        { left: '12%', top: '62%', fast: false },
        { left: '34%', top: '58%', fast: true },
        { left: '66%', top: '58%', fast: false },
        { left: '88%', top: '62%', fast: true },
    ];

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050403] select-none" aria-hidden="true">
            {/* ═══════ FASE 4A: SALÓN REAL DEL TRONO DE EREBOR (CONTACTO) ═══════ */}
            {hallAlpha > 0.01 && (
                <div className="absolute inset-0" style={{ opacity: hallAlpha }}>
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                'radial-gradient(ellipse at 50% 35%, #1d1409 0%, #0b0805 58%, #040302 100%)',
                        }}
                    />

                    {/* Arquitectura geométrica enana tallada en oro y bronce */}
                    <svg
                        viewBox="0 0 1440 900"
                        preserveAspectRatio="xMidYMid slice"
                        className="absolute inset-0 w-full h-full"
                        fill="none"
                    >
                        {/* Arcos en chevron del Salón Real de Thrór */}
                        {[0, 1, 2].map((i) => {
                            const inset = i * 110;
                            return (
                                <path
                                    key={i}
                                    d={`M${110 + inset} 900 V${290 + inset * 0.35} L720 ${50 + inset * 0.45} L${1330 - inset} ${290 + inset * 0.35} V900`}
                                    stroke="#e5b869"
                                    strokeOpacity={0.22 - i * 0.05}
                                    strokeWidth={2 - i * 0.4}
                                />
                            );
                        })}

                        {/* Pilares facetados con incrustaciones áureas */}
                        {[110, 290, 1150, 1330].map((px) => (
                            <g key={px}>
                                <rect x={px - 26} y="240" width="52" height="660" fill="#0d0a07" stroke="#c7994a" strokeOpacity="0.28" strokeWidth="1.2" />
                                <line x1={px} y1="260" x2={px} y2="880" stroke="#e5b869" strokeOpacity="0.2" strokeWidth="1.2" />
                                <polygon
                                    points={`${px},310 ${px + 14},336 ${px},362 ${px - 14},336`}
                                    stroke="#ffbe6b"
                                    strokeOpacity="0.35"
                                    strokeWidth="1.1"
                                />
                            </g>
                        ))}

                        {/* Perspectiva de baldosas reales en el suelo del Salón */}
                        <line x1="0" y1="790" x2="1440" y2="790" stroke="#e5b869" strokeOpacity="0.16" strokeWidth="1" />
                        <line x1="180" y1="900" x2="580" y2="790" stroke="#e5b869" strokeOpacity="0.12" strokeWidth="1" />
                        <line x1="1260" y1="900" x2="860" y2="790" stroke="#e5b869" strokeOpacity="0.12" strokeWidth="1" />
                    </svg>

                    {/* 4 Pebeteros Reales de Oro con Trípode Enano y Llamas 2D Vectoriales */}
                    {throneBraziers.map((b, idx) => (
                        <div
                            key={idx}
                            style={{ left: b.left, top: b.top }}
                            className="hidden sm:block absolute -translate-x-1/2 -translate-y-1/2"
                        >
                            <svg viewBox="0 0 80 120" className="w-14 md:w-16 h-auto overflow-visible" fill="none">
                                <defs>
                                    <radialGradient id={`erebor-torch-${idx}`} cx="50%" cy="50%" r="50%">
                                        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
                                        <stop offset="55%" stopColor="#d97706" stopOpacity="0.14" />
                                        <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
                                    </radialGradient>
                                </defs>
                                <circle cx="40" cy="44" r="46" fill={`url(#erebor-torch-${idx})`} />
                                {/* Llamas 2D esculpidas */}
                                <g transform="translate(40, 56)">
                                    <g className={b.fast ? 'rig-flame-fast' : 'rig-flame'}>
                                        <path d="M-12 0 C-14 -18, -5 -30, 0 -42 C5 -30, 14 -18, 12 0 Z" fill="#f59e0b" fillOpacity="0.82" />
                                        <path d="M-6.5 0 C-7.5 -11, -2.5 -21, 0 -28 C2.5 -21, 7.5 -11, 6.5 0 Z" fill="#fef3c7" />
                                    </g>
                                </g>
                                {/* Copa geométrica de bronce y oro del pebetero */}
                                <polygon points="20,56 60,56 50,70 30,70" fill="#1c140c" stroke="#e5b869" strokeOpacity="0.7" strokeWidth="1.4" />
                                <line x1="40" y1="70" x2="40" y2="112" stroke="#b5893e" strokeOpacity="0.55" strokeWidth="2.4" />
                                <line x1="30" y1="70" x2="22" y2="112" stroke="#856229" strokeOpacity="0.45" strokeWidth="1.6" />
                                <line x1="50" y1="70" x2="58" y2="112" stroke="#856229" strokeOpacity="0.45" strokeWidth="1.6" />
                            </svg>
                        </div>
                    ))}

                    {/* La Piedra del Arca (Arkenstone) 2D Facetada levitando arriba a la derecha */}
                    <div className="hidden lg:block absolute right-[6%] top-[14%] z-[6]">
                        <div className="rig-arkenstone">
                            <svg viewBox="0 0 130 130" className="w-28 h-28 overflow-visible" fill="none">
                                <defs>
                                    <radialGradient id="arkenstone-aura" cx="50%" cy="50%" r="50%">
                                        <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.55" />
                                        <stop offset="50%" stopColor="#fde68a" stopOpacity="0.22" />
                                        <stop offset="100%" stopColor="#e5b869" stopOpacity="0" />
                                    </radialGradient>
                                </defs>
                                <circle cx="65" cy="65" r="56" fill="url(#arkenstone-aura)" />
                                <g transform={`translate(65, 65) rotate(${compassTurn.toFixed(1)})`}>
                                    <g className="astrolabe-cw">
                                        <polygon
                                            points="0,-48 34,-34 48,0 34,34 0,48 -34,34 -48,0 -34,-34"
                                            stroke="#e5b869"
                                            strokeOpacity="0.52"
                                            strokeWidth="1.2"
                                        />
                                        <circle cx="0" cy="-48" r="2.2" fill="#f3d9b1" />
                                        <circle cx="48" cy="0" r="2.2" fill="#f3d9b1" />
                                        <circle cx="0" cy="48" r="2.2" fill="#f3d9b1" />
                                        <circle cx="-48" cy="0" r="2.2" fill="#f3d9b1" />
                                    </g>
                                </g>
                                <g transform="translate(65, 65)">
                                    <g className="astrolabe-ccw">
                                        <circle cx="0" cy="0" r="35" stroke="#ffbe6b" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="6 4" />
                                    </g>
                                    <polygon points="0,-24 17,-12 17,12 0,24 -17,12 -17,-12" fill="rgba(224, 242, 254, 0.25)" stroke="#fffbeb" strokeWidth="1.4" />
                                    <polygon points="0,-14 10,-6 10,6 0,14 -10,6 -10,-6" fill="rgba(255, 251, 235, 0.42)" stroke="#bae6fd" strokeWidth="0.9" />
                                    <line x1="0" y1="-24" x2="0" y2="-14" stroke="#fffbeb" strokeWidth="0.9" />
                                    <line x1="17" y1="-12" x2="10" y2="-6" stroke="#fffbeb" strokeWidth="0.9" />
                                    <line x1="17" y1="12" x2="10" y2="6" stroke="#fffbeb" strokeWidth="0.9" />
                                    <line x1="0" y1="24" x2="0" y2="14" stroke="#fffbeb" strokeWidth="0.9" />
                                    <line x1="-17" y1="12" x2="-10" y2="6" stroke="#fffbeb" strokeWidth="0.9" />
                                    <line x1="-17" y1="-12" x2="-10" y2="-6" stroke="#fffbeb" strokeWidth="0.9" />
                                </g>
                            </svg>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════ FASE 4B: FINALE HORIZONTE DE LA MONTAÑA SOLITARIA & ASTROLABIO DEL ANILLO ═══════ */}
            {finaleProgress > 0.01 && (
                <div className="absolute inset-0" style={{ opacity: finaleProgress }}>
                    {/* Cielo nocturno profundo de obsidiana con el resplandor dorado del horizonte de Erebor */}
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                'radial-gradient(ellipse at 56% 78%, rgba(229, 148, 52, 0.24) 0%, rgba(44, 24, 9, 0.35) 38%, #040303 78%)',
                        }}
                    />

                    {/* El Anillo-Astrolabio 2.5D de la Tierra Media suspendido sobre la cumbre */}
                    <div
                        className="absolute left-1/2 md:left-[58%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[450px] sm:h-[450px]"
                        style={{
                            transform: `translate3d(0, ${((1 - finaleProgress) * 34).toFixed(1)}px, 0)`,
                        }}
                    >
                        <svg viewBox="0 0 500 500" className="w-full h-full overflow-visible" fill="none">
                            <defs>
                                <path
                                    id="astrolabe-ring-verse"
                                    d="M 250, 250 m -176, 0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0"
                                />
                                <radialGradient id="ring-forge-core" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor="#ffbe6b" stopOpacity="0.22" />
                                    <stop offset="60%" stopColor="#e5b869" stopOpacity="0.06" />
                                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                                </radialGradient>
                            </defs>

                            <circle cx="250" cy="250" r="220" fill="url(#ring-forge-core)" />

                            {/* Anillo elíptico inclinado 2.5D exterior (perspectiva arquitectónica) */}
                            <g transform="rotate(-18 250 250)">
                                <ellipse
                                    cx="250"
                                    cy="250"
                                    rx="228"
                                    ry="94"
                                    stroke="#e5b869"
                                    strokeOpacity="0.42"
                                    strokeWidth="2.2"
                                />
                                <ellipse
                                    cx="250"
                                    cy="250"
                                    rx="212"
                                    ry="84"
                                    stroke="#ff9a3c"
                                    strokeOpacity="0.28"
                                    strokeWidth="1"
                                    strokeDasharray="8 6"
                                />
                            </g>

                            {/* Rueda principal del Anillo Único con inscripción ígnea girando */}
                            <g className="astrolabe-cw">
                                <circle cx="250" cy="250" r="196" stroke="#e5b869" strokeOpacity="0.52" strokeWidth="1.6" />
                                <circle cx="250" cy="250" r="160" stroke="#ff9a3c" strokeOpacity="0.38" strokeWidth="1.1" />
                                <text
                                    fill="#ffbe6b"
                                    fillOpacity="0.82"
                                    fontSize="12.6"
                                    fontStyle="italic"
                                    fontFamily="Georgia, serif"
                                    letterSpacing="2.6"
                                >
                                    <textPath href="#astrolabe-ring-verse">
                                        Ash nazg durbatulûk · ash nazg gimbatul · ash nazg thrakatulûk · agh burzum-ishi krimpatul ·
                                    </textPath>
                                </text>
                            </g>

                            {/* Rosa Cartográfica Interior acoplada al scroll */}
                            <g transform={`translate(250, 250) rotate(${compassTurn.toFixed(1)})`}>
                                <g className="astrolabe-ccw">
                                    <polygon
                                        points="0,-132 14,-14 132,0 14,14 0,132 -14,14 -132,0 -14,-14"
                                        stroke="#f3d9b1"
                                        strokeOpacity="0.35"
                                        strokeWidth="1.1"
                                        fill="rgba(229, 184, 105, 0.04)"
                                    />
                                    <circle cx="0" cy="0" r="96" stroke="#e5b869" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="4 6" />
                                </g>
                            </g>

                            {/* Emblema central fijo: Las Siete Estrellas de Durin y el Árbol Blanco */}
                            <g transform="translate(250, 250)" opacity="0.78">
                                {[-48, -32, -16, 0, 16, 32, 48].map((sx, idx) => {
                                    const sy = -36 - Math.sin((idx / 6) * Math.PI) * 18;
                                    return (
                                        <circle key={sx} cx={sx} cy={sy} r={idx === 3 ? 2.6 : 1.8} fill="#fff8eb" />
                                    );
                                })}
                                <path
                                    d="M0 44 V-4 M0 20 Q-18 8 -28 -6 M0 20 Q18 8 28 -6 M0 6 Q-12 -5 -18 -17 M0 6 Q12 -5 18 -17"
                                    stroke="#f3d9b1"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />
                            </g>
                        </svg>
                    </div>

                    {/* Gran Águila 2D articulada planeando sobre la cumbre de Erebor */}
                    <div className="absolute top-[22%] left-0 rig-bird-flight-1 z-[6]">
                        <svg viewBox="0 0 92 44" className="w-16 sm:w-20 h-auto overflow-visible" fill="none">
                            <path d="M22 24 Q44 19 66 22 L74 23 L66 25 Q44 27 22 24 L12 20 L16 24 L11 28 Z" fill="#e5b869" />
                            <g className="rig-wing-eagle">
                                <path
                                    d="M36 22 Q46 3 70 2 Q62 11 54 22 Z"
                                    fill="#f3d9b1"
                                    fillOpacity="0.88"
                                    stroke="#ff9a3c"
                                    strokeWidth="0.9"
                                />
                            </g>
                        </svg>
                    </div>

                    {/* Horizonte Inferior Esculpido 2D: La Montaña Solitaria (Erebor) con filo de oro fundido */}
                    <svg
                        viewBox="0 0 1440 360"
                        preserveAspectRatio="xMidYMax slice"
                        className="absolute inset-x-0 bottom-0 w-full h-[38vh]"
                        fill="none"
                    >
                        <defs>
                            <linearGradient id="erebor-horizon-rim" x1="0.5" y1="0" x2="0.5" y2="1">
                                <stop offset="0%" stopColor="#1f140b" />
                                <stop offset="45%" stopColor="#0d0906" />
                                <stop offset="100%" stopColor="#040302" />
                            </linearGradient>
                            <radialGradient id="erebor-peak-crown" cx="58%" cy="28%" r="46%">
                                <stop offset="0%" stopColor="#ff9a3c" stopOpacity="0.45" />
                                <stop offset="55%" stopColor="#b45309" stopOpacity="0.14" />
                                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </radialGradient>
                        </defs>

                        {/* Corona luminosa detrás del pico de la Montaña Solitaria */}
                        <rect width="1440" height="360" fill="url(#erebor-peak-crown)" />

                        {/* Curva planetaria/continental de la Tierra Media y Cumbre de Erebor */}
                        <path
                            d="M-60 320 Q280 264 560 250 L690 182 L755 204 L836 118 L915 196 L980 176 L1115 248 Q1300 264 1500 315 V380 H-60 Z"
                            fill="url(#erebor-horizon-rim)"
                        />
                        {/* Facetas de sombra de roca tallada en la ladera de Erebor */}
                        <polygon points="836,118 864,254 915,196" fill="#090604" opacity="0.7" />
                        <polygon points="690,182 722,262 755,204" fill="#090604" opacity="0.65" />

                        {/* Filo incandescente dorado recorriendo el horizonte y el pico de Erebor */}
                        <path
                            d="M-40 318 Q280 264 560 250 L690 182 L755 204 L836 118 L915 196 L980 176 L1115 248 Q1300 264 1480 312"
                            stroke="#ffb259"
                            strokeOpacity="0.65"
                            strokeWidth="2"
                        />

                        {/* Puerta Principal Enana iluminada en la raíz de la Montaña y Río Rápido (Celduin) */}
                        <polygon points="828,256 844,256 848,274 824,274" fill="#1a1109" stroke="#e5b869" strokeOpacity="0.6" strokeWidth="1.1" />
                        <circle cx="836" cy="267" r="3.2" fill="#fde68a" />
                        <path
                            d="M836 276 C820 296, 862 312, 832 346"
                            stroke="#ffbe6b"
                            strokeOpacity="0.42"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
            )}
        </div>
    );
});

/**
 * 5. EFECTO TÁCTIL 2D GEOMÉTRICO (Sello del Anillo & Estrella de Eärendil al hacer clic, CERO chispas sueltas)
 */
export const EditorialClickFXCanvas = React.memo(function EditorialClickFXCanvas() {
    const canvasRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (shouldReduceMotion) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 1.75);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const seals = [];

        const onPointerDown = (e) => {
            const isInteractive = Boolean(
                e.target?.closest?.('button, a, [data-fx], input, textarea')
            );
            seals.push({
                x: e.clientX,
                y: e.clientY,
                t: 0,
                speed: isInteractive ? 0.036 : 0.048,
                maxR: isInteractive ? 54 : 34,
                rot: Math.random() * Math.PI * 0.5,
                interactive: isInteractive,
            });
        };

        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

        let rafId;
        const render = () => {
            ctx.clearRect(0, 0, width, height);
            if (seals.length) {
                ctx.save();
                for (let i = seals.length - 1; i >= 0; i--) {
                    const s = seals[i];
                    s.t += s.speed;
                    if (s.t >= 1) {
                        seals.splice(i, 1);
                        continue;
                    }

                    const eased = 1 - Math.pow(1 - s.t, 3);
                    const alpha = (1 - s.t) * (s.interactive ? 0.9 : 0.55);
                    const r = 8 + eased * s.maxR;

                    ctx.save();
                    ctx.translate(s.x, s.y);

                    ctx.globalAlpha = alpha;
                    ctx.strokeStyle = '#e5b869';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.save();
                    ctx.rotate(s.rot + eased * 0.55);
                    ctx.globalAlpha = alpha * 0.8;
                    ctx.setLineDash([5, 4]);
                    ctx.strokeStyle = '#ff9a3c';
                    ctx.lineWidth = 1.1;
                    ctx.beginPath();
                    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();

                    ctx.rotate(s.rot - eased * 0.35);
                    ctx.setLineDash([]);
                    ctx.fillStyle = '#f3d9b1';
                    ctx.globalAlpha = alpha * 0.85;
                    for (let k = 0; k < 4; k++) {
                        ctx.rotate(Math.PI / 2);
                        const tip = r + 5;
                        const base = r * 0.78;
                        ctx.beginPath();
                        ctx.moveTo(0, -base);
                        ctx.lineTo(2.4, -(base + tip) * 0.5);
                        ctx.lineTo(0, -tip);
                        ctx.lineTo(-2.4, -(base + tip) * 0.5);
                        ctx.closePath();
                        ctx.fill();
                    }

                    ctx.restore();
                }
                ctx.restore();
            }
            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointerdown', onPointerDown, { capture: true });
        };
    }, [shouldReduceMotion]);

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none fixed inset-0 z-[90]"
            aria-hidden="true"
        />
    );
});
