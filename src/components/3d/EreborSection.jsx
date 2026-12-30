import React, { useRef, Suspense, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { scrollStore } from './scrollStore';
import { createMarbleTextures, createStoneTileTextures } from './ProceduralTextures';
import {
    InstancedGLB,
    DwarfColumn,
    DwarfShield,
    BrazierModel,
    FireModel,
    StoneArch
} from './Models';

// Montículos de oro originales mejor ubicados: despejan la alfombra real (|x| > 3.6) y flanquean el Trono y las columnas sin chocar con los braseros
const EREBOR_GOLD = [
    { position: [-4.6, 0, -10.8], scale: 4.6, rotation: [0, 0.3, 0] },
    { position: [4.6, 0, -10.8], scale: 4.6, rotation: [0, -0.3, 0] },
    { position: [-5.4, 0, -13.6], scale: 4.1, rotation: [0, 1.1, 0] },
    { position: [5.4, 0, -13.6], scale: 4.1, rotation: [0, -1.1, 0] },
    { position: [-4.4, 0, -6.2], scale: 3.7, rotation: [0, 0.6, 0] },
    { position: [4.4, 0, -6.2], scale: 3.7, rotation: [0, -0.6, 0] },
    { position: [-5.1, 0, -2.6], scale: 3.9, rotation: [0, 1.4, 0] },
    { position: [5.1, 0, -2.6], scale: 3.9, rotation: [0, -1.4, 0] },
];

// 👑 Trono Monumental Esculpido de Erebor (Geometría Enana & Oro)
export function ProceduralThrone({ position = [0, 0, 0], scale = 1 }) {
    return (
        <group position={position} scale={scale}>
            {/* 🏛️ BASE ESCALONADA (Granito oscuro labrado con detalles metálicos) */}
            <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
                <boxGeometry args={[6.2, 0.3, 5.2]} />
                <meshStandardMaterial color="#161b26" roughness={0.8} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.45, 0.2]} castShadow receiveShadow>
                <boxGeometry args={[5.0, 0.3, 4.2]} />
                <meshStandardMaterial color="#1f2636" roughness={0.7} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.75, 0.4]} castShadow receiveShadow>
                <boxGeometry args={[3.8, 0.3, 3.2]} />
                <meshStandardMaterial color="#283144" roughness={0.65} metalness={0.4} />
            </mesh>

            {/* 🏮 PILARES RUNICOS LATERALES EN LA BASE */}
            <mesh position={[-1.75, 1.3, 0.4]} castShadow receiveShadow>
                <boxGeometry args={[0.3, 0.8, 0.3]} />
                <meshStandardMaterial color="#1e2430" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh position={[1.75, 1.3, 0.4]} castShadow receiveShadow>
                <boxGeometry args={[0.3, 0.8, 0.3]} />
                <meshStandardMaterial color="#1e2430" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh position={[-1.75, 1.75, 0.4]}>
                <octahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial color="#facc15" roughness={0.15} metalness={0.95} emissive="#eab308" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[1.75, 1.75, 0.4]}>
                <octahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial color="#facc15" roughness={0.15} metalness={0.95} emissive="#eab308" emissiveIntensity={0.6} />
            </mesh>

            {/* 🛋️ ASIENTO CENTRAL & COJÍN CARMESÍ */}
            <mesh position={[0, 1.35, 0.1]} castShadow receiveShadow>
                <boxGeometry args={[2.2, 0.8, 1.8]} />
                <meshStandardMaterial color="#151922" roughness={0.7} metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.8, 0.1]} castShadow receiveShadow>
                <boxGeometry args={[1.9, 0.18, 1.5]} />
                <meshStandardMaterial color="#6b1414" roughness={0.5} />
            </mesh>

            {/* 👑 RESPALDO MONUMENTAL PICUDO (Estilo Piedra Tallada Enana) */}
            <mesh position={[0, 3.2, -0.6]} castShadow receiveShadow>
                <boxGeometry args={[2.4, 2.8, 0.4]} />
                <meshStandardMaterial color="#1f2636" roughness={0.6} metalness={0.4} />
            </mesh>

            {/* Picos Angulares Superiores del Respaldo */}
            <mesh position={[0, 4.8, -0.6]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0, 1.3, 1.4, 4]} />
                <meshStandardMaterial color="#2d374d" roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[-1.0, 4.4, -0.6]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0, 0.7, 1.0, 4]} />
                <meshStandardMaterial color="#1f2636" roughness={0.6} metalness={0.4} />
            </mesh>
            <mesh position={[1.0, 4.4, -0.6]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0, 0.7, 1.0, 4]} />
                <meshStandardMaterial color="#1f2636" roughness={0.6} metalness={0.4} />
            </mesh>

            {/* 💎 EMBLEMA Y CORONA DORADA CENTRAL EN EL RESPALDO */}
            <mesh position={[0, 3.8, -0.38]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.7, 0.7, 0.1]} />
                <meshStandardMaterial color="#facc15" roughness={0.2} metalness={0.9} emissive="#eab308" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0, 3.8, -0.32]}>
                <dodecahedronGeometry args={[0.18]} />
                <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.9} emissive="#0284c7" emissiveIntensity={0.8} />
            </mesh>

            {/* 🛡️ REPOSABRAZOS MONOLÍTICOS CON CABEZAS DE LEÓN/CABEZA ENANA DORADA */}
            <mesh position={[-1.2, 1.95, 0.1]} castShadow receiveShadow>
                <boxGeometry args={[0.45, 0.85, 1.7]} />
                <meshStandardMaterial color="#283144" roughness={0.6} metalness={0.45} />
            </mesh>
            <mesh position={[1.2, 1.95, 0.1]} castShadow receiveShadow>
                <boxGeometry args={[0.45, 0.85, 1.7]} />
                <meshStandardMaterial color="#283144" roughness={0.6} metalness={0.45} />
            </mesh>

            {/* Remates frontales tallados de los reposabrazos */}
            <mesh position={[-1.2, 2.45, 0.85]} rotation={[Math.PI / 4, 0, 0]}>
                <boxGeometry args={[0.48, 0.22, 0.28]} />
                <meshStandardMaterial color="#facc15" roughness={0.15} metalness={0.95} />
            </mesh>
            <mesh position={[1.2, 2.45, 0.85]} rotation={[Math.PI / 4, 0, 0]}>
                <boxGeometry args={[0.48, 0.22, 0.28]} />
                <meshStandardMaterial color="#facc15" roughness={0.15} metalness={0.95} />
            </mesh>
        </group>
    );
}

// 🏛️ COLUMNA ENANA COMPLETA: zócalo de apoyo + fuste .glb + capitel conectado a la viga del techo
function EreborColumnAssembly({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
    return (
        <group position={position}>
            {/* Zócalo escalonado de apoyo en el piso */}
            <mesh position={[0, 0.16, 0]} receiveShadow>
                <boxGeometry args={[2.1, 0.32, 2.1]} />
                <meshStandardMaterial color="#181d28" roughness={0.78} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.36, 0]} receiveShadow>
                <boxGeometry args={[1.75, 0.12, 1.75]} />
                <meshStandardMaterial color="#242c3d" roughness={0.65} metalness={0.35} />
            </mesh>

            {/* Columna tallada original apoyada sobre el zócalo */}
            <DwarfColumn position={[0, 0.4, 0]} scale={1.3} rotation={rotation} />

            {/* Extensión superior de fuste y collarín dorado para apoyar en el capitel de RoyalHallArch (y=6.625..6.9) */}
            <mesh position={[0, 5.55, 0]} receiveShadow>
                <boxGeometry args={[1.25, 2.35, 1.25]} />
                <meshStandardMaterial color="#1e2533" roughness={0.65} metalness={0.35} />
            </mesh>
            <mesh position={[0, 6.45, 0]}>
                <boxGeometry args={[1.65, 0.18, 1.65]} />
                <meshStandardMaterial color="#b48318" roughness={0.28} metalness={0.85} />
            </mesh>
            <mesh position={[0, 6.7, 0]}>
                <boxGeometry args={[1.9, 0.35, 1.75]} />
                <meshStandardMaterial color="#232b3b" roughness={0.6} metalness={0.35} />
            </mesh>
        </group>
    );
}

// 🏛️ VIGA REAL DE TECHO EN EREBOR CON CAPITELES ALINEADOS Y DETALLES DORADOS
function RoyalHallArch({ z }) {
    return (
        <group position={[0, 7.6, z]}>
            <mesh castShadow receiveShadow>
                <boxGeometry args={[18.0, 0.9, 1.3]} />
                <meshStandardMaterial color="#191f2b" roughness={0.65} metalness={0.35} />
            </mesh>
            <mesh position={[0, -0.5, 0]}>
                <boxGeometry args={[17.2, 0.2, 0.9]} />
                <meshStandardMaterial color="#b48318" roughness={0.28} metalness={0.85} />
            </mesh>
            {/* Capiteles escalonados apoyados sobre las columnas en x = ±7.0 */}
            <mesh position={[-7.0, -0.75, 0]}>
                <boxGeometry args={[2.3, 0.45, 2.0]} />
                <meshStandardMaterial color="#232b3b" roughness={0.6} metalness={0.35} />
            </mesh>
            <mesh position={[7.0, -0.75, 0]}>
                <boxGeometry args={[2.3, 0.45, 2.0]} />
                <meshStandardMaterial color="#232b3b" roughness={0.6} metalness={0.35} />
            </mesh>
        </group>
    );
}

export function EreborSection() {
    const groupRef = useRef();
    const marbleTextures = useMemo(() => createMarbleTextures(10, 12), []);
    const wallTextures = useMemo(() => createStoneTileTextures(10, 5), []);

    useEffect(() => {
        return () => {
            marbleTextures.map?.dispose();
            marbleTextures.bumpMap?.dispose();
            wallTextures.map?.dispose();
            wallTextures.bumpMap?.dispose();
        };
    }, [marbleTextures, wallTextures]);

    useFrame(() => {
        const p = scrollStore.progress;
        const isNearErebor = p >= 0.850 && p <= 1.0;
        if (groupRef.current) {
            groupRef.current.visible = isNearErebor;
        }
    });

    return (
        <group ref={groupRef} position={[0, 0, -90]} name="erebor-biome">
            {/* Suelo amplio de mármol oscuro pulido con reflejo IBL intenso */}
            <mesh position={[0, 0.01, -5]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[62, 68]} />
                <meshStandardMaterial
                    color="#141923"
                    roughness={0.2}
                    metalness={0.82}
                    envMapIntensity={1.45}
                    map={marbleTextures.map}
                    bumpMap={marbleTextures.bumpMap}
                    bumpScale={0.04}
                />
            </mesh>

            {/* 🟥 ALFOMBRA REAL CARMESÍ Y BORDE DORADO CONECTANDO HASTA LA ESCALINATA DEL TRONO */}
            <mesh position={[0, 0.025, -0.5]} receiveShadow>
                <boxGeometry args={[3.2, 0.02, 16.5]} />
                <meshStandardMaterial color="#5c1111" roughness={0.82} />
            </mesh>
            <mesh position={[-1.68, 0.028, -0.5]}>
                <boxGeometry args={[0.16, 0.025, 16.5]} />
                <meshStandardMaterial color="#d4a017" roughness={0.25} metalness={0.9} />
            </mesh>
            <mesh position={[1.68, 0.028, -0.5]}>
                <boxGeometry args={[0.16, 0.025, 16.5]} />
                <meshStandardMaterial color="#d4a017" roughness={0.25} metalness={0.9} />
            </mesh>

            {/* 🏛️ ARQUITECTURA DE SALÓN REAL: TECHO, MUROS DE SILLAR Y PÓRTICO TRAS EL TRONO */}
            <mesh position={[0, 9.2, -6]}>
                <boxGeometry args={[34, 1.4, 52]} />
                <meshStandardMaterial color="#0b0e15" roughness={0.92} />
            </mesh>
            <mesh position={[-12.5, 4.5, -6]} receiveShadow>
                <boxGeometry args={[2.5, 10.5, 52]} />
                <meshStandardMaterial
                    map={wallTextures.map}
                    bumpMap={wallTextures.bumpMap}
                    bumpScale={0.08}
                    roughness={0.85}
                    metalness={0.2}
                />
            </mesh>
            <mesh position={[12.5, 4.5, -6]} receiveShadow>
                <boxGeometry args={[2.5, 10.5, 52]} />
                <meshStandardMaterial
                    map={wallTextures.map}
                    bumpMap={wallTextures.bumpMap}
                    bumpScale={0.08}
                    roughness={0.85}
                    metalness={0.2}
                />
            </mesh>

            <RoyalHallArch z={1} />
            <RoyalHallArch z={-6} />
            <RoyalHallArch z={-13} />

            {/* Gran pórtico monumental detrás del Trono con muro de piedra labrada */}
            <Suspense fallback={null}>
                <StoneArch position={[0, 0, -16.5]} scale={2.6} rotation={[0, 0, 0]} />
            </Suspense>
            <mesh position={[0, 5.2, -19.5]} receiveShadow>
                <boxGeometry args={[28, 12, 1.5]} />
                <meshStandardMaterial
                    map={wallTextures.map}
                    bumpMap={wallTextures.bumpMap}
                    bumpScale={0.08}
                    roughness={0.88}
                    metalness={0.18}
                />
            </mesh>
            {/* Iluminación arquitectónica optimizada sobre el Trono Real (1 spot + 2 puntos cálidos) */}
            <spotLight
                position={[0, 14, -3]}
                target-position={[0, 2.2, -10.5]}
                color="#fde047"
                intensity={16.0}
                angle={0.58}
                penumbra={0.8}
                distance={34}
            />
            <pointLight position={[0, 5.0, -9.5]} color="#f59e0b" intensity={8.0} distance={24} decay={2} />
            <pointLight position={[0, 3.5, -2.5]} color="#ff8c1a" intensity={6.5} distance={24} decay={2} />

            {/* 👑 Trono Real centrado + haz de luz catedralicio descendente */}
            <ProceduralThrone position={[0, 0, -11.5]} scale={1.3} />
            <mesh position={[0, 5.2, -11.1]} rotation={[0.14, 0, 0]}>
                <cylinderGeometry args={[0.9, 3.2, 10.5, 10, 1, true]} />
                <meshBasicMaterial color="#fde68a" transparent opacity={0.055} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
            </mesh>

            {/* Columnas masivas apoyando en las vigas del techo + escudos enanos al ras y braseros alineados al pasillo real */}
            <Suspense fallback={null}>
                <EreborColumnAssembly position={[-7.0, 0, 1]} rotation={[0, 0, 0]} />
                <EreborColumnAssembly position={[-7.0, 0, -6]} rotation={[0, 0, 0]} />
                <EreborColumnAssembly position={[-7.0, 0, -13]} rotation={[0, 0, 0]} />

                <EreborColumnAssembly position={[7.0, 0, 1]} rotation={[0, 0, 0]} />
                <EreborColumnAssembly position={[7.0, 0, -6]} rotation={[0, 0, 0]} />
                <EreborColumnAssembly position={[7.0, 0, -13]} rotation={[0, 0, 0]} />

                {/* Escudos montados exactamente sobre la cara interior de las columnas (sin flotar) */}
                <DwarfShield position={[-6.12, 3.1, 1.0]} scale={0.78} rotation={[0, Math.PI / 2, 0]} />
                <DwarfShield position={[6.12, 3.1, 1.0]} scale={0.78} rotation={[0, -Math.PI / 2, 0]} />
                <DwarfShield position={[-6.12, 3.1, -6.0]} scale={0.78} rotation={[0, Math.PI / 2, 0]} />
                <DwarfShield position={[6.12, 3.1, -6.0]} scale={0.78} rotation={[0, -Math.PI / 2, 0]} />

                {/* Braseros reales alineados simétricamente flanqueando la alfombra carmesí */}
                <BrazierModel position={[-2.55, 0, -7.6]} scale={0.56} />
                <FireModel position={[-2.55, 0.43, -7.6]} scale={0.56} />
                <BrazierModel position={[2.55, 0, -7.6]} scale={0.56} />
                <FireModel position={[2.55, 0.43, -7.6]} scale={0.56} />

                <BrazierModel position={[-2.55, 0, -3.2]} scale={0.54} />
                <FireModel position={[-2.55, 0.41, -3.2]} scale={0.54} />
                <BrazierModel position={[2.55, 0, -3.2]} scale={0.54} />
                <FireModel position={[2.55, 0.41, -3.2]} scale={0.54} />
            </Suspense>

            {/* 💰 TESORO DE SMAUG INSTANCIADO EN GPU (1 draw call, despejando el corredor central) */}
            <InstancedGLB path="/models/gold_pile.glb" instances={EREBOR_GOLD} />

            {/* ✨ Polvillo áureo en suspensión */}
            <Sparkles
                count={36}
                scale={[20, 12, 22]}
                position={[0, 4.5, -8]}
                size={3.2}
                speed={0.32}
                color="#facc15"
            />
        </group>
    );
}