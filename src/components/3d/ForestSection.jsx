import React, { useRef, Suspense, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { scrollStore } from './scrollStore';
import { createForestFloorTextures } from './ProceduralTextures';
import {
    InstancedGLB,
    StoneArch,
    FallenLog,
    LanternPost
} from './Models';
import {
    InstancedRocks,
    InstancedForestFerns,
    ProceduralMossyStump
} from './ProceduralAssets';

const FOREST_FERNS = [
    { position: [-3.1, 0, -3.6], scale: 1.1 },
    { position: [3.2, 0, -3.2], scale: 1.05 },
    { position: [-4.2, 0, 2.1], scale: 1.2 },
    { position: [4.0, 0, 2.5], scale: 1.15 },
    { position: [-1.8, 0, -5.8], scale: 0.95 },
    { position: [2.0, 0, -6.1], scale: 1.0 },
    { position: [-5.1, 0, -0.4], scale: 1.25 },
    { position: [4.9, 0, -0.8], scale: 1.15 },
    { position: [-1.1, 0, 3.5], scale: 0.9 },
    { position: [1.6, 0, 3.8], scale: 0.95 },
];

const FOREST_ROCKS = [
    { position: [-3.5, 0, 2.5], scale: 1.1, rotation: [0, 0.5, 0] },
    { position: [3.5, 0, 2.0], scale: 1.2, rotation: [0, -0.7, 0] },
    { position: [1.2, 0, -4.8], scale: 0.85, rotation: [0, 1.4, 0] },
    { position: [-1.5, 0, -5.0], scale: 0.9, rotation: [0, -0.4, 0] },
];

const FOREST_MUSHROOMS = [
    { position: [-2.2, 0, -2.5], scale: 1.15, rotation: [0, 0.5, 0] },
    { position: [2.4, 0, -2.2], scale: 1.25, rotation: [0, -0.8, 0] },
    { position: [-1.5, 0, 0.5], scale: 1.0, rotation: [0, 1.2, 0] },
    { position: [1.8, 0, 1.0], scale: 1.1, rotation: [0, -0.3, 0] },
    { position: [-3.2, 0, -0.8], scale: 0.95, rotation: [0, 0.9, 0] },
    { position: [3.0, 0, -0.5], scale: 1.05, rotation: [0, -1.1, 0] },
    { position: [-1.9, 0, 3.2], scale: 0.9, rotation: [0, 0.3, 0] },
    { position: [2.1, 0, 3.0], scale: 1.0, rotation: [0, -0.6, 0] },
];

const FOREST_STONE_PATH = [
    { position: [0.0, 0.015, 6.2], scale: 0.85, rotation: [0, 0.1, 0] },
    { position: [0.05, 0.015, 4.1], scale: 0.9, rotation: [0, -0.2, 0] },
    { position: [-0.08, 0.015, 2.1], scale: 0.92, rotation: [0, 0.18, 0] },
    { position: [0.04, 0.015, 0.2], scale: 0.95, rotation: [0, -0.15, 0] },
    { position: [0.0, 0.015, -1.6], scale: 0.96, rotation: [0, 0.12, 0] },
];

const FOREST_ROCK2_GLB = [
    { position: [-4.4, 0, -1.6], scale: 1.1, rotation: [0, 0.6, 0] },
    { position: [4.5, 0, -1.4], scale: 1.15, rotation: [0, -0.8, 0] },
    { position: [-2.4, 0, -6.4], scale: 1.35, rotation: [0, 1.5, 0] },
    { position: [2.6, 0, -6.6], scale: 1.25, rotation: [0, -1.1, 0] },
];

const FOREST_GRASS_PATCHES = [
    { position: [-1.2, 0, 4.5], scale: 1.15, rotation: [0, 0.5, 0] },
    { position: [1.3, 0, 4.4], scale: 1.2, rotation: [0, -0.7, 0] },
    { position: [-2.5, 0, 2.4], scale: 1.1, rotation: [0, 1.2, 0] },
    { position: [2.4, 0, 2.2], scale: 1.15, rotation: [0, -0.9, 0] },
    { position: [-1.3, 0, -2.2], scale: 1.05, rotation: [0, 0.4, 0] },
    { position: [1.4, 0, -2.3], scale: 1.1, rotation: [0, -0.5, 0] },
];

const FOREST_PINES = [
    { position: [-6.0, 0, -5.0], scale: 1.4 },
    { position: [-7.5, 0, -2.0], scale: 1.6 },
    { position: [-8.2, 0, 1.5], scale: 1.5 },
    { position: [-6.2, 0, 4.5], scale: 1.3 },
    { position: [6.0, 0, -5.0], scale: 1.35 },
    { position: [7.8, 0, -2.5], scale: 1.55 },
    { position: [8.2, 0, 2.0], scale: 1.6 },
    { position: [6.5, 0, 4.8], scale: 1.3 },
    { position: [-4.8, 0, -8.5], scale: 1.55, rotation: [0, 0.4, 0] },
    { position: [4.8, 0, -8.5], scale: 1.6, rotation: [0, -0.5, 0] },
    { position: [-2.2, 0, -10.5], scale: 1.75, rotation: [0, 1.1, 0] },
    { position: [2.4, 0, -10.8], scale: 1.7, rotation: [0, -0.9, 0] },
    { position: [0.0, 0, -13.5], scale: 1.85, rotation: [0, 0.2, 0] },
    { position: [-6.2, 0, -12.0], scale: 1.8, rotation: [0, 2.0, 0] },
    { position: [6.2, 0, -12.0], scale: 1.8, rotation: [0, -1.6, 0] },
];

const PORTAL_VERTEX_SHADER = /* glsl */ `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const PORTAL_FRAGMENT_SHADER = /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;

    float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
        );
    }

    float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.05;
            a *= 0.5;
        }
        return v;
    }

    void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float dist = length(centered * vec2(1.15, 0.85));
        float angle = atan(centered.y, centered.x);

        // Remolino suave de niebla mística esmeralda
        float swirl = fbm(vec2(dist * 3.2 - uTime * 0.35, angle * 1.5 + dist * 2.0 - uTime * 0.2));
        float veil = fbm(vUv * 4.5 + vec2(0.0, -uTime * 0.25));

        float alpha = (1.0 - smoothstep(0.35, 0.96, dist)) * (0.35 + 0.55 * swirl);
        vec3 deepEmerald = vec3(0.04, 0.38, 0.25);
        vec3 brightMint  = vec3(0.32, 0.95, 0.72);
        vec3 col = mix(deepEmerald, brightMint, smoothstep(0.3, 0.82, swirl * 0.7 + veil * 0.4));

        gl_FragColor = vec4(col * 1.15, clamp(alpha, 0.0, 0.82));
    }
`;

// 🌀 Velo místico etéreo dentro del arco de piedra (sin rombos ni conos)
function ForestPortalVeil() {
    const matRef = useRef();
    const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

    useFrame((_, delta) => {
        const p = scrollStore.progress;
        if (p < 0.34 || p > 0.61) return;
        if (matRef.current) {
            matRef.current.uniforms.uTime.value += delta;
        }
    });

    return (
        <mesh position={[0, 2.3, -3.5]} rotation={[0, 0.1, 0]}>
            <planeGeometry args={[2.5, 4.0, 1, 1]} />
            <shaderMaterial
                ref={matRef}
                vertexShader={PORTAL_VERTEX_SHADER}
                fragmentShader={PORTAL_FRAGMENT_SHADER}
                uniforms={uniforms}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
            />
        </mesh>
    );
}

export function ForestSection() {
    const groupRef = useRef();
    const forestTextures = useMemo(() => createForestFloorTextures(14, 14), []);

    useEffect(() => {
        return () => {
            forestTextures.map?.dispose();
            forestTextures.bumpMap?.dispose();
        };
    }, [forestTextures]);

    useFrame(() => {
        const p = scrollStore.progress;
        const isNearForest = p >= 0.350 && p < 0.600;
        if (groupRef.current) {
            groupRef.current.visible = isNearForest;
        }
    });

    return (
        <group ref={groupRef} position={[18, 0, -25]} name="forest-biome">
            {/* Iluminación mágica verde esmeralda optimizada */}
            <pointLight
                position={[0, 5.0, 0]}
                intensity={11.0}
                distance={28}
                color="#10b981"
                decay={2}
            />

            {/* Suelo amplio texturado con musgo y hojas caídas */}
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[48, 36]} />
                <meshStandardMaterial
                    map={forestTextures.map}
                    bumpMap={forestTextures.bumpMap}
                    bumpScale={0.08}
                    roughness={0.94}
                />
            </mesh>

            {/* Lomas bajas perimetrales cubiertas de musgo para cerrar el horizonte */}
            <mesh position={[-15, -1.6, -12]} scale={[1.5, 0.3, 1.3]} receiveShadow>
                <sphereGeometry args={[10, 20, 14]} />
                <meshStandardMaterial map={forestTextures.map} roughness={0.96} />
            </mesh>
            <mesh position={[15, -1.6, -12]} scale={[1.5, 0.3, 1.3]} receiveShadow>
                <sphereGeometry args={[10, 20, 14]} />
                <meshStandardMaterial map={forestTextures.map} roughness={0.96} />
            </mesh>
            <mesh position={[0, -2.0, -19]} scale={[2.2, 0.34, 1.2]} receiveShadow>
                <sphereGeometry args={[12, 20, 14]} />
                <meshStandardMaterial map={forestTextures.map} roughness={0.96} />
            </mesh>

            {/* Portal ancestral de piedra ruina + faroles élficos custodiando el umbral */}
            <Suspense fallback={null}>
                <StoneArch position={[0, 0, -3.5]} scale={1.35} rotation={[0, 0.06, 0]} />
                <LanternPost position={[-2.25, 0, -1.9]} scale={0.78} rotation={[0, 0.45, 0]} />
                <LanternPost position={[2.3, 0, -1.8]} scale={0.78} rotation={[0, -0.45, 0]} />
            </Suspense>

            {/* Velo místico dentro del portal antiguo (sin haces de luz superiores) */}
            <ForestPortalVeil />
            <pointLight position={[0, 2.4, -3.2]} color="#34d399" intensity={5.2} distance={13} decay={2} />

            {/* Troncos caídos musgosos (sin personaje parado encima) */}
            <Suspense fallback={null}>
                <FallenLog position={[-2.8, 0, 1.2]} scale={1.3} rotation={[0, 0.7, 0]} />
                <FallenLog position={[3.35, 0, -1.1]} scale={1.08} rotation={[0, -0.85, 0]} />
            </Suspense>

            {/* 🛤️ SENDERO DE PIEDRA, ROCAS Y VEGETACIÓN (.glb) INSTANCIADOS EN GPU */}
            <InstancedGLB path="/models/stone_path.glb" instances={FOREST_STONE_PATH} />
            <InstancedGLB path="/models/rock_2.glb" instances={FOREST_ROCK2_GLB} />
            <InstancedGLB path="/models/grass_patch.glb" instances={FOREST_GRASS_PATCHES} />
            <InstancedGLB path="/models/glowing_mushrooms.glb" instances={FOREST_MUSHROOMS} />

            {/* Partículas esmeralda flotantes */}
            <Sparkles count={24} scale={[16, 10, 16]} size={3.2} speed={0.35} color="#34d399" />

            {/* Detalles naturales del bosque: rocas, helechos y tocones con raíces */}
            <InstancedRocks rocks={FOREST_ROCKS} color="#2c3e35" />
            <InstancedForestFerns ferns={FOREST_FERNS} color="#1e5c3a" />
            <ProceduralMossyStump position={[2.8, 0, 1.4]} rotation={[0, -0.6, 0]} scale={0.9} />
            <ProceduralMossyStump position={[-3.7, 0, -1.9]} rotation={[0, 0.9, 0]} scale={0.75} />

            {/* 🌲 ARBOLEDA DE PINOS ORIGINALES (.glb) INSTANCIADOS EN GPU */}
            <InstancedGLB path="/models/pine_tree.glb" instances={FOREST_PINES} />
        </group>
    );
}