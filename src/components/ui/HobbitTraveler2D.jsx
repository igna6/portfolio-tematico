import React from 'react';

/**
 * VIAJERO HOBBIT MODELADO Y ARTICULADO 100% EN 2D VECTORIAL
 * Calibrado cromática y geométricamente para posarse sobre la lomada de primer plano de La Comarca:
 * - Los 3 puntos de apoyo (pie trasero, pie delantero y regatón del bastón) descansan sobre el mismo plano inclinado
 * - Sombras de oclusión suaves bajo cada pie y bastón + briznas de pasto ocre/oliva por delante de las plantas
 * - Todas las animaciones CSS están anidadas dentro de grupos <g> estáticos para evitar desplazamientos espurios
 */
export const HobbitTraveler2D = React.memo(function HobbitTraveler2D({ walkProgress = 0 }) {
    const stride = Math.sin(walkProgress * Math.PI * 5.5);
    const frontLegDeg = stride * 14;
    const backLegDeg = -stride * 14;
    const staffArmDeg = -stride * 8.5;
    const cloakFlareDeg = walkProgress * 9;

    return (
        <svg
            viewBox="52 82 226 352"
            className="h-[34vh] sm:h-[41vh] md:h-[46vh] w-auto overflow-visible select-none"
            fill="none"
            aria-hidden="true"
        >
            <defs>
                {/* Sombra de contacto suave sobre el pasto de la colina */}
                <radialGradient id="hobbit-ground-ao" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#090804" stopOpacity="0.86" />
                    <stop offset="58%" stopColor="#121008" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#121008" stopOpacity="0" />
                </radialGradient>

                {/* Capa Élfica de Lórien armonizada con los tonos oliva/dorados del atardecer */}
                <linearGradient id="lorien-cloak-outer" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#465936" />
                    <stop offset="45%" stopColor="#273621" />
                    <stop offset="100%" stopColor="#121a10" />
                </linearGradient>
                <linearGradient id="lorien-cloak-inner" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22301e" />
                    <stop offset="100%" stopColor="#0c120b" />
                </linearGradient>

                {/* Chaleco borgoña cálido */}
                <linearGradient id="hobbit-waistcoat" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#782925" />
                    <stop offset="65%" stopColor="#471515" />
                    <stop offset="100%" stopColor="#240a0b" />
                </linearGradient>

                {/* Mochila de cuero curtido */}
                <linearGradient id="hobbit-pack-leather" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#78502b" />
                    <stop offset="58%" stopColor="#462c16" />
                    <stop offset="100%" stopColor="#22140a" />
                </linearGradient>

                {/* Pantalón de lana tierra */}
                <linearGradient id="hobbit-breeches" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4e3722" />
                    <stop offset="65%" stopColor="#2c1e12" />
                    <stop offset="100%" stopColor="#181009" />
                </linearGradient>

                {/* Piel bañada por la luz ámbar del valle */}
                <linearGradient id="hobbit-skin" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ecc093" />
                    <stop offset="65%" stopColor="#c58e62" />
                    <stop offset="100%" stopColor="#855737" />
                </linearGradient>

                {/* Halo cálido del farol del bastón */}
                <radialGradient id="staff-lantern-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fff0b3" stopOpacity="0.68" />
                    <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#b45309" stopOpacity="0" />
                </radialGradient>
            </defs>

            {/* ═══════════ 1. SOMBRAS DE APOYO SOBRE LA COLINA REAL DE LA PINTURA ═══════════ */}
            <g transform="rotate(2.5 155 410)">
                {/* Sombra general proyectada bajo el viajero */}
                <ellipse cx="154" cy="411" rx="68" ry="12" fill="url(#hobbit-ground-ao)" />
                {/* Oclusión puntual bajo el regatón del bastón */}
                <ellipse cx="104" cy="409" rx="14" ry="4" fill="rgba(7, 6, 3, 0.75)" />
                {/* Oclusión puntual bajo pie trasero y pie delantero */}
                <ellipse cx="134" cy="405" rx="24" ry="5" fill="rgba(7, 6, 3, 0.72)" />
                <ellipse cx="163" cy="412" rx="26" ry="5.5" fill="rgba(7, 6, 3, 0.82)" />
            </g>

            {/* ═══════════ 2. PIERNA IZQUIERDA (TRASERA EN PERSPECTIVA 3/4, APOYA EN Y≈405) ═══════════ */}
            <g transform={`translate(154, 288) rotate(${backLegDeg.toFixed(2)})`}>
                <path
                    d="M-13 0 L-18 62 Q-8 66 5 63 L9 4 Z"
                    fill="#24170e"
                    stroke="#593e27"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                />
                <rect x="-19" y="58" width="25" height="7" rx="2.5" fill="#3b2819" stroke="#785333" strokeOpacity="0.38" strokeWidth="0.9" />
                {/* Pantorrilla y Pie descalzo Hobbit */}
                <path
                    d="M-14 65 L-15 103 L-34 110 Q-39 111 -37 115 Q-28 118 -5 116 L0 114 L-2 65 Z"
                    fill="#b07b52"
                />
                <path d="M-24 108 Q-19 105 -14 107" stroke="#53341e" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            {/* ═══════════ 3. PIERNA DERECHA (DELANTERA, APOYA EN Y≈411) ═══════════ */}
            <g transform={`translate(182, 289) rotate(${frontLegDeg.toFixed(2)})`}>
                <path
                    d="M-14 0 L-18 66 Q-5 71 10 66 L13 2 Z"
                    fill="url(#hobbit-breeches)"
                    stroke="#8c623b"
                    strokeOpacity="0.42"
                    strokeWidth="1.1"
                />
                <rect x="-19" y="61" width="30" height="7.5" rx="3" fill="#4c3420" stroke="#a67646" strokeOpacity="0.42" strokeWidth="1" />
                <path
                    d="M-13 68 L-14 108 L-36 116 Q-41 118 -38 122 Q-26 125 0 122 L4 119 L2 68 Z"
                    fill="url(#hobbit-skin)"
                    stroke="#6e4427"
                    strokeOpacity="0.45"
                    strokeWidth="0.9"
                />
                <path d="M-25 114 Q-19 110 -13 113" stroke="#53341e" strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* ═══════════ 4. TORSO ARTICULADO (RESPIRACIÓN, BASTÓN, MOCHILA, CAPA Y CABEZA) ═══════════ */}
            <g className="rig-hobbit-torso">

                {/* 4A. BRAZO IZQUIERDO Y BASTÓN DE FRESNO (REGATÓN ALINEADO AL SUELO EN Y=409) */}
                <g transform={`translate(142, 186) rotate(${staffArmDeg.toFixed(2)})`}>
                    <g transform="translate(-54, -88)">
                        {/* Vara nudosa de fresno calibrada hasta Y=311 local -> Y=409 global (mismo suelo que los pies) */}
                        <path
                            d="M16 310 L20 48 Q21 14 2 12 Q-13 11 -14 24"
                            stroke="#362314"
                            strokeWidth="6.2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M14.5 308 L18.5 48 Q19.5 16 2 14"
                            stroke="#c99352"
                            strokeOpacity="0.52"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                        {/* Regatón de hierro apoyado en la tierra */}
                        <line x1="16" y1="301" x2="16" y2="311" stroke="#8b929a" strokeWidth="4.8" strokeLinecap="round" />

                        {/* Farolito Hobbit de bronce colgando en péndulo real */}
                        <g transform="translate(-13, 24)">
                            <g className="rig-pendulum">
                                <circle cx="0" cy="36" r="42" fill="url(#staff-lantern-glow)" />
                                <line x1="0" y1="0" x2="0" y2="16" stroke="#b89768" strokeWidth="1.8" strokeDasharray="3 2" />
                                <path d="M-11 24 L0 16 L11 24 Z" fill="#291d12" stroke="#e5b869" strokeWidth="1.2" />
                                <path
                                    d="M-9 24 H9 L7 46 H-7 Z"
                                    fill="rgba(255, 200, 98, 0.34)"
                                    stroke="#4a3420"
                                    strokeWidth="1.5"
                                />
                                <g transform="translate(0, 43)">
                                    <g className="rig-flame-fast">
                                        <path d="M0 -13 C4 -8, 4 -2, 0 0 C-4 -2, -4 -8, 0 -13 Z" fill="#ff9a3c" />
                                        <path d="M0 -9 C2.2 -5, 2.2 -1, 0 0 C-2.2 -1, -2.2 -5, 0 -9 Z" fill="#fffbeb" />
                                    </g>
                                </g>
                                <path d="M-8 46 H8 L5 51 H-5 Z" fill="#291d12" stroke="#e5b869" strokeWidth="1" />
                            </g>
                        </g>
                    </g>

                    {/* Manga y mano aferrando el bastón */}
                    <path d="M6 4 Q-16 18 -34 20" stroke="#263722" strokeWidth="16.5" strokeLinecap="round" />
                    <path d="M-28 20 L-36 20" stroke="#ead9ba" strokeWidth="11.5" strokeLinecap="round" />
                    <circle cx="-38" cy="20" r="6.2" fill="url(#hobbit-skin)" stroke="#6e4427" strokeWidth="0.9" />
                </g>

                {/* 4B. PAÑO INTERIOR DE LA CAPA ÉLFICA */}
                <g transform={`rotate(${(cloakFlareDeg * 0.6).toFixed(2)} 166 175)`}>
                    <g className="rig-cloak-inner">
                        <path
                            d="M148 172 C136 226, 126 286, 134 344 C156 352, 188 350, 212 338 C202 282, 192 222, 178 172 Z"
                            fill="url(#lorien-cloak-inner)"
                        />
                    </g>
                </g>

                {/* 4C. CAMISA DE LINO, CHALECO BORGOÑA Y VAINA DE DARDO */}
                <g>
                    <path
                        d="M138 174 Q164 166 192 175 L198 286 Q166 296 135 286 Z"
                        fill="url(#hobbit-waistcoat)"
                        stroke="#1d090a"
                        strokeWidth="1.2"
                    />
                    <path d="M143 173 L156 173 L148 214 L139 198 Z" fill="#ebd9b9" />
                    {[218, 234, 250, 266].map((by) => (
                        <circle key={by} cx="146" cy={by} r="2" fill="#e5b869" />
                    ))}

                    <path d="M135 274 Q166 282 198 274 L198 284 Q166 292 135 284 Z" fill="#2a190d" stroke="#6e4826" strokeWidth="0.9" />
                    <rect x="140" y="274" width="9" height="10" rx="1.5" fill="none" stroke="#e5b869" strokeWidth="1.7" />

                    {/* Vaina de Dardo (Sting) */}
                    <g transform="translate(154, 282) rotate(24)">
                        <path d="M0 0 L6 54 L0 64 L-5 54 Z" fill="#382012" stroke="#cbd5e1" strokeOpacity="0.8" strokeWidth="1" />
                        <line x1="-7.5" y1="-2" x2="7.5" y2="-2" stroke="#e5b869" strokeWidth="2.3" strokeLinecap="round" />
                        <line x1="0" y1="-2" x2="0" y2="-12" stroke="#78350f" strokeWidth="3.3" strokeLinecap="round" />
                        <circle cx="0" cy="-13" r="2.8" fill="#e5b869" />
                    </g>
                </g>

                {/* 4D. MOCHILA DE VIAJE DE CUERO + MANTA + PERGAMINO */}
                <g transform="translate(182, 178)">
                    <path d="M-28 -2 Q-8 20 8 44" stroke="#4a2e16" strokeWidth="4.5" strokeLinecap="round" />
                    <rect
                        x="-2"
                        y="-10"
                        width="44"
                        height="18"
                        rx="9"
                        transform="rotate(8 20 0)"
                        fill="#414f27"
                        stroke="#d8b062"
                        strokeOpacity="0.45"
                        strokeWidth="1.1"
                    />
                    <line x1="10" y1="-10" x2="8" y2="8" stroke="#29180c" strokeWidth="2.4" />
                    <line x1="28" y1="-8" x2="26" y2="10" stroke="#29180c" strokeWidth="2.4" />

                    <g transform="translate(32, 6) rotate(22)">
                        <rect x="0" y="0" width="18" height="7" rx="3" fill="#e5cda0" stroke="#856235" strokeWidth="1" />
                        <circle cx="17" cy="3.5" r="2.4" fill="#b89863" />
                    </g>

                    <rect
                        x="0"
                        y="6"
                        width="44"
                        height="62"
                        rx="11"
                        transform="rotate(5 22 36)"
                        fill="url(#hobbit-pack-leather)"
                        stroke="#b07d46"
                        strokeOpacity="0.5"
                        strokeWidth="1.2"
                    />
                    <path
                        d="M2 8 H42 L39 32 Q21 38 4 30 Z"
                        fill="#54351a"
                        stroke="#c99352"
                        strokeOpacity="0.42"
                        strokeWidth="1"
                    />
                    <circle cx="21" cy="31" r="2.3" fill="#fbbf24" />
                </g>

                {/* 4E. CAPA ÉLFICA EXTERIOR CON LUZ DE ATARDECER EN EL BORDE */}
                <g transform={`rotate(${cloakFlareDeg.toFixed(2)} 162 174)`}>
                    <g className="rig-cloak-outer">
                        <path
                            d="M144 170 C166 164, 194 170, 206 186 C224 236, 242 296, 258 350 C226 362, 182 360, 152 346 C154 290, 150 228, 144 170 Z"
                            fill="url(#lorien-cloak-outer)"
                            stroke="#d9ae5f"
                            strokeOpacity="0.48"
                            strokeWidth="1.3"
                        />
                        <path
                            d="M178 184 C192 238, 206 296, 218 352"
                            stroke="#0d150e"
                            strokeOpacity="0.65"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M198 182 C216 236, 232 294, 248 346"
                            stroke="#f3d9b1"
                            strokeOpacity="0.3"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        <path
                            d="M142 172 Q174 160 208 178 Q196 198 166 196 Q146 192 142 172 Z"
                            fill="#314729"
                            stroke="#e5b869"
                            strokeOpacity="0.38"
                            strokeWidth="1.1"
                        />
                    </g>
                </g>

                {/* Broche de Hoja de Lórien */}
                <g transform="translate(147, 178) rotate(-18)">
                    <path
                        d="M0 -8 C6 -3, 7 5, 0 11 C-7 5, -6 -3, 0 -8 Z"
                        fill="#4ade80"
                        stroke="#f8fafc"
                        strokeWidth="1.2"
                    />
                    <line x1="0" y1="-6" x2="0" y2="8" stroke="#ecfdf5" strokeWidth="0.8" />
                </g>

                {/* 4F. CABEZA ARTICULADA */}
                <g className="rig-hobbit-head">
                    <path d="M153 154 L152 173 L172 173 L170 152 Z" fill="url(#hobbit-skin)" />
                    <path
                        d="M142 112 C136 118, 136 127, 134 133 L128 139 C127 141, 130 143, 134 143 C134 151, 138 158, 148 160 C162 162, 176 154, 179 138 C182 120, 172 104, 156 104 C149 104, 145 107, 142 112 Z"
                        fill="url(#hobbit-skin)"
                        stroke="#734628"
                        strokeOpacity="0.45"
                        strokeWidth="1"
                    />
                    <path d="M136 126 Q141 124 145 126" stroke="#3b2313" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="140.5" cy="130.5" r="1.9" fill="#1f140d" />
                    <circle cx="139.8" cy="129.9" r="0.6" fill="#fff8eb" />
                    <path d="M136 149 Q140 151 144 149" stroke="#7c4a2d" strokeWidth="1.3" strokeLinecap="round" />

                    {/* Rizos castaños con borde dorado del sol de La Comarca */}
                    <g>
                        <path
                            d="M140 108 C144 93, 166 90, 182 101 C195 110, 198 130, 189 146 C185 154, 176 159, 168 156 C162 146, 162 128, 154 118 Z"
                            fill="#382011"
                        />
                        <circle cx="154" cy="102" r="11" fill="#4f301b" />
                        <circle cx="169" cy="103" r="12" fill="#452816" />
                        <circle cx="181" cy="114" r="11.5" fill="#54331c" />
                        <circle cx="184" cy="129" r="11" fill="#422614" />
                        <circle cx="177" cy="143" r="10" fill="#331d0f" />
                        <circle cx="143" cy="107" r="9.5" fill="#59361e" />

                        <path
                            d="M146 97 Q158 89 172 95 Q186 101 190 116"
                            stroke="#dfa253"
                            strokeOpacity="0.7"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                        />
                        <path
                            d="M137 112 Q142 102 152 105"
                            stroke="#c98a42"
                            strokeOpacity="0.6"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                    </g>

                    {/* Oreja Hobbit puntiaguda */}
                    <path
                        d="M160 132 C164 126, 173 121, 177 119 C176 126, 172 137, 163 141 Z"
                        fill="url(#hobbit-skin)"
                        stroke="#734628"
                        strokeWidth="1"
                    />
                    <path d="M164 134 Q169 129 173 124" stroke="#a36842" strokeWidth="1" strokeLinecap="round" />
                </g>
            </g>

            {/* ═══════════ 5. BRIZNAS DE PASTO DORADO EN PRIMER PLANO (ANCLADAS CORRECTAMENTE A SUS PIES) ═══════════ */}
            {/* Envueltas en <g transform="translate(...)"> externo + <g className="rig-grass"> interno */}
            <g transform="translate(103, 412)">
                <g className="rig-grass">
                    <path d="M0 0 Q-4 -10 -8 -15 M0 0 Q1 -12 4 -17 M0 0 Q6 -9 10 -13" stroke="#6c6d31" strokeWidth="1.7" strokeLinecap="round" />
                </g>
            </g>
            <g transform="translate(148, 415)">
                <g className="rig-grass">
                    <path d="M0 0 Q-5 -11 -9 -16 M0 0 Q0 -13 3 -18 M0 0 Q7 -10 11 -14" stroke="#857f39" strokeWidth="1.8" strokeLinecap="round" />
                </g>
            </g>
            <g transform="translate(186, 416)">
                <g className="rig-grass">
                    <path d="M0 0 Q-3 -9 -7 -14 M0 0 Q3 -11 7 -16" stroke="#575927" strokeWidth="1.7" strokeLinecap="round" />
                </g>
            </g>
        </svg>
    );
});
