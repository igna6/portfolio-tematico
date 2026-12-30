import React, { useRef, Suspense, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { scrollStore } from './scrollStore';
import { createStoneTileTextures } from './ProceduralTextures';
import {
    InstancedGLB,
    StoneArch,
    AnvilModel,
    FireModel
} from './Models';
import { InstancedStalactites, InstancedRocks } from './ProceduralAssets';

const LAVA_VERTEX_SHADER = /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
        vUv = uv;
        vec3 pos = position;
        float centerFactor = 1.0 - abs(uv.y - 0.5) * 2.0;
        pos.y += sin(uv.x * 40.0 - uTime * 2.5) * cos(uv.y * 12.0 + uTime * 1.6) * 0.02 * centerFactor;
        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
`;

const LAVA_FRAGMENT_SHADER = /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vWorldPos;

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

    // FBM de 4 octavas para turbulencia volcánica fluida y rápida en GPU
    float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p = rot * p * 2.04 + vec2(1.7, 9.2);
            a *= 0.5;
        }
        return v;
    }

    void main() {
        float distFromCenter = abs(vUv.y - 0.5) * 2.0;

        // Coordenadas uniformes en mundo 1:1 (velocidad constante sin deformar en V)
        vec2 baseUv = vWorldPos.xz * 1.15 + vec2(0.0, uTime * 0.25);

        // Doble domain warping cruzado para remolinos orgánicos tipo magma real
        vec2 q = vec2(
            fbm(baseUv + vec2(0.0, 0.0)),
            fbm(baseUv + vec2(5.2, 1.3))
        );
        vec2 r = vec2(
            fbm(baseUv + 2.6 * q + vec2(1.7, 9.2) + uTime * 0.14),
            fbm(baseUv + 2.6 * q + vec2(8.3, 2.8) - uTime * 0.12)
        );

        float f = fbm(baseUv + 2.8 * r);
        float micro = fbm(baseUv * 3.4 - r * 1.5);

        // Contraste realista entre placas de basalto enfriado y grietas incandescentes
        float rawHeat = f * 0.78 + micro * 0.30 - 0.06;
        float crustBreak = smoothstep(0.32, 0.48, rawHeat);
        float fissure = smoothstep(0.42, 0.68, rawHeat + (micro - 0.5) * 0.22);
        float heat = clamp(mix(rawHeat * 0.35, rawHeat * 1.15, crustBreak) + fissure * 0.22, 0.0, 1.0);

        // Borde natural irregular junto a la piedra + brillo térmico en las orillas
        float edgeNoise = (f - 0.5) * 0.24;
        float bankMask = 1.0 - smoothstep(0.65, 0.98, distFromCenter + edgeNoise);
        float shoreGlow = smoothstep(0.55, 0.88, distFromCenter) * (1.0 - smoothstep(0.88, 1.02, distFromCenter));
        heat = heat * (0.28 + 0.72 * bankMask) + shoreGlow * 0.14;

        // Paleta volcánica: basalto negro mate -> rojo brasa -> naranja vivo -> núcleo blanco-dorado
        vec3 darkCrust   = vec3(0.035, 0.014, 0.010);
        vec3 deepRed     = vec3(0.50,  0.03,  0.005);
        vec3 bloodRed    = vec3(1.05,  0.12,  0.01);
        vec3 vividOrange = vec3(1.70,  0.48,  0.03);
        vec3 whiteCore   = vec3(2.55,  1.65,  0.32);

        vec3 col = darkCrust;
        col = mix(col, deepRed,     smoothstep(0.10, 0.28, heat));
        col = mix(col, bloodRed,    smoothstep(0.28, 0.50, heat));
        col = mix(col, vividOrange, smoothstep(0.50, 0.72, heat));
        col = mix(col, whiteCore,   smoothstep(0.74, 0.95, heat));

        // Fundido suave con el borde rocoso de basalto
        col *= smoothstep(1.0, 0.80, distFromCenter + edgeNoise * 0.45);

        gl_FragColor = vec4(col, 1.0);
    }
`;

// Crea una cinta plana horizontal siguiendo la curva del río con UV exactos [0..1]
function createRiverRibbonGeometry(curve, segments = 180, halfWidth = 1.75) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const pt = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t).normalize();
        const side = new THREE.Vector3().crossVectors(tangent, up).normalize();

        const left = pt.clone().addScaledVector(side, -halfWidth);
        const right = pt.clone().addScaledVector(side, halfWidth);

        positions.push(left.x, pt.y, left.z);
        positions.push(right.x, pt.y, right.z);

        uvs.push(t, 0);
        uvs.push(t, 1);

        if (i < segments) {
            const base = i * 2;
            indices.push(base, base + 1, base + 2);
            indices.push(base + 1, base + 3, base + 2);
        }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
}

// Crea bordes elevados de basalto volcánico encauzando el río de lava
function createLavaBankGeometry(curve, segments = 110, innerHalf = 1.58, outerHalf = 2.55) {
    const positions = [];
    const indices = [];
    const up = new THREE.Vector3(0, 1, 0);

    const buildSide = (sign) => {
        const baseVertexOffset = positions.length / 3;
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const pt = curve.getPoint(t);
            const tangent = curve.getTangent(t).normalize();
            const side = new THREE.Vector3().crossVectors(tangent, up).normalize();

            const n1 = Math.sin(i * 1.7 + sign * 2.1) * 0.05;
            const n2 = Math.cos(i * 2.9 - sign * 1.3) * 0.035;

            const inner = pt.clone().addScaledVector(side, sign * (innerHalf + n1));
            const ridge = pt.clone().addScaledVector(side, sign * (innerHalf + 0.34 + n2));
            const outer = pt.clone().addScaledVector(side, sign * outerHalf);

            positions.push(inner.x, -0.02, inner.z);
            positions.push(ridge.x, 0.13 + Math.abs(n1) * 0.8, ridge.z);
            positions.push(outer.x, 0.0, outer.z);

            if (i < segments) {
                const row = baseVertexOffset + i * 3;
                const nextRow = row + 3;
                if (sign > 0) {
                    indices.push(row, nextRow, row + 1);
                    indices.push(row + 1, nextRow, nextRow + 1);
                    indices.push(row + 1, nextRow + 1, row + 2);
                    indices.push(row + 2, nextRow + 1, nextRow + 2);
                } else {
                    indices.push(row, row + 1, nextRow);
                    indices.push(row + 1, nextRow + 1, nextRow);
                    indices.push(row + 1, row + 2, nextRow + 1);
                    indices.push(row + 2, nextRow + 2, nextRow + 1);
                }
            }
        }
    };

    buildSide(-1);
    buildSide(1);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
}

// 🔥 ANTORCHA DE COLUMNA LIGERA (Sin pointLight individual por antorcha para evitar 10 luces PBR extra)
function ColumnTorch({ position, rotation = [0, 0, 0] }) {
    return (
        <group position={position} rotation={rotation}>
            <mesh position={[-0.06, -0.18, 0]}>
                <boxGeometry args={[0.08, 0.38, 0.2]} />
                <meshStandardMaterial color="#1a1c23" roughness={0.4} metalness={0.85} />
            </mesh>
            <mesh position={[0.04, -0.08, 0]} rotation={[0, 0, -0.35]}>
                <cylinderGeometry args={[0.07, 0.035, 0.55, 6]} />
                <meshStandardMaterial color="#241811" roughness={0.85} />
            </mesh>
            <FireModel position={[0.1, 0.22, 0]} scale={0.42} />
        </group>
    );
}

const MORIA_COLUMNS = [
    { position: [-5.1, 0, 5.5], scale: 1.18, rotation: [0, 0.1, 0] },
    { position: [-5.0, 0, -0.5], scale: 1.2, rotation: [0, -0.15, 0] },
    { position: [-5.2, 0, -6.5], scale: 1.15, rotation: [0, 0.2, 0] },
    { position: [-5.0, 0, -12.5], scale: 1.22, rotation: [0, -0.08, 0] },
    { position: [5.1, 0, 5.5], scale: 1.2, rotation: [0, -0.2, 0] },
    { position: [5.2, 0, -0.5], scale: 1.16, rotation: [0, 0.1, 0] },
    { position: [4.9, 0, -6.5], scale: 1.22, rotation: [0, -0.1, 0] },
    { position: [5.1, 0, -12.5], scale: 1.18, rotation: [0, 0.18, 0] },
];

const MORIA_ROCKS = [
    { position: [-1.6, 0, 6.5], scale: 0.65, rotation: [0, 0.4, 0] },
    { position: [1.7, 0, 4.5], scale: 0.7, rotation: [0, -0.6, 0] },
    { position: [-1.5, 0, 0.5], scale: 0.8, rotation: [0, 1.2, 0] },
    { position: [1.8, 0, -3.5], scale: 0.65, rotation: [0, 0.8, 0] },
    { position: [-1.6, 0, -7.5], scale: 0.8, rotation: [0, -0.5, 0] },
    { position: [1.5, 0, -11.5], scale: 0.75, rotation: [0, 1.5, 0] },
    { position: [0.25, -0.18, 4.2], scale: 0.5, rotation: [0.2, 0.7, 0.1] },
    { position: [-0.35, -0.2, -2.0], scale: 0.55, rotation: [-0.1, 2.1, 0.2] },
    { position: [0.15, -0.18, -8.5], scale: 0.52, rotation: [0.15, -1.1, 0] },
];

// 🐍 CAMINO DE PIEDRA ENANA
export function MoriaCurvedPath() {
    const curve = useMemo(() => {
        return new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.015, 12.0),
            new THREE.Vector3(0, 0.015, 8.0),
            new THREE.Vector3(-0.7, 0.015, 4.0),
            new THREE.Vector3(0.8, 0.015, 0.0),
            new THREE.Vector3(-0.6, 0.015, -4.0),
            new THREE.Vector3(0.5, 0.015, -8.0),
            new THREE.Vector3(0, 0.015, -14.0),
            new THREE.Vector3(0, 0.015, -22.0)
        ]);
    }, []);

    return (
        <mesh position={[0, 0, 0]} scale={[1, 0.006, 1]}>
            <tubeGeometry args={[curve, 56, 1.6, 8, false]} />
            <meshStandardMaterial
                color="#2a303d"
                roughness={0.75}
                metalness={0.25}
            />
        </mesh>
    );
}

// 🌋 RÍO DE MAGMA CON CHISPAS REALISTAS (MÁS PEQUEÑAS, BAJAS Y MENOS CANTIDAD)
function CurvedMagmaFissure() {
    const curve = useMemo(() => {
        return new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.3, 0.025, 12.0),
            new THREE.Vector3(0.6, 0.025, 6.0),
            new THREE.Vector3(-0.7, 0.025, 0.0),
            new THREE.Vector3(0.8, 0.025, -6.0),
            new THREE.Vector3(-0.4, 0.025, -12.0),
            new THREE.Vector3(0.5, 0.025, -18.0),
            new THREE.Vector3(0.0, 0.025, -24.0)
        ]);
    }, []);

    const emberCount = 42;  // Chispas ligeras a 60 FPS
    const maxHeight = 2.6;   // Altura máxima reducida para no invadir la interfaz

    // 1. Inicializar las chispas alineadas ceñidamente al magma con semilla determinista
    const { emberPositions, emberColors, baseCoords, speeds, phases } = useMemo(() => {
        const pos = new Float32Array(emberCount * 3);
        const col = new Float32Array(emberCount * 3);
        const base = new Float32Array(emberCount * 2);
        const spd = new Float32Array(emberCount);
        const phs = new Float32Array(emberCount);

        let seed = 7919;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };

        for (let i = 0; i < emberCount; i++) {
            const t = rand();
            const point = curve.getPoint(t);

            // Origen estrecho sobre la trayectoria de la lava
            const bx = point.x + (rand() - 0.5) * 0.8;
            const bz = point.z + (rand() - 0.5) * 0.8;
            const y = rand() * maxHeight;

            base[i * 2] = bx;
            base[i * 2 + 1] = bz;

            pos[i * 3] = bx;
            pos[i * 3 + 1] = y;
            pos[i * 3 + 2] = bz;

            spd[i] = 0.004 + rand() * 0.008;
            phs[i] = rand() * Math.PI * 2;

            col[i * 3] = 1.0;
            col[i * 3 + 1] = 0.55;
            col[i * 3 + 2] = 0.08;
        }
        return {
            emberPositions: pos,
            emberColors: col,
            baseCoords: base,
            speeds: spd,
            phases: phs
        };
    }, [curve]);

    // 2. Animación de shader de lava (ref directa a uniforms) + chispas + pulso de calor
    const pointsRef = useRef();
    const lavaMatRef = useRef();
    const lavaLight1Ref = useRef();
    const lavaLight2Ref = useRef();

    const riverGeometry = useMemo(() => createRiverRibbonGeometry(curve, 100, 1.8), [curve]);
    const bankGeometry = useMemo(() => createLavaBankGeometry(curve, 70, 1.58, 2.55), [curve]);
    const lavaUniforms = useMemo(() => ({
        uTime: { value: 0 }
    }), []);

    useEffect(() => {
        return () => {
            riverGeometry.dispose();
            bankGeometry.dispose();
        };
    }, [riverGeometry, bankGeometry]);

    useFrame((state, delta) => {
        const p = scrollStore.progress;
        if (p < 0.58 || p > 0.87) return;

        if (lavaMatRef.current) {
            lavaMatRef.current.uniforms.uTime.value += delta;
        }

        const time = state.clock.elapsedTime;
        if (lavaLight1Ref.current) lavaLight1Ref.current.intensity = 10.5 + Math.sin(time * 2.1) * 1.4;
        if (lavaLight2Ref.current) lavaLight2Ref.current.intensity = 10.8 + Math.cos(time * 1.8) * 1.4;

        if (!pointsRef.current) return;
        const pos = pointsRef.current.geometry.attributes.position.array;
        const col = pointsRef.current.geometry.attributes.color.array;

        for (let i = 0; i < emberCount; i++) {
            pos[i * 3 + 1] += speeds[i];
            const currentY = pos[i * 3 + 1];

            const bx = baseCoords[i * 2];
            const bz = baseCoords[i * 2 + 1];
            pos[i * 3] = bx + Math.sin(time * 2.5 + phases[i]) * 0.15;
            pos[i * 3 + 2] = bz + Math.cos(time * 2.0 + phases[i]) * 0.15;

            // Fade out cuadrático rápido (evita Math.pow por partícula cada frame)
            const progress = currentY / maxHeight;
            const fade = Math.max(0.0, 1.0 - progress * progress);

            col[i * 3] = 1.0 * fade;
            col[i * 3 + 1] = 0.55 * fade;
            col[i * 3 + 2] = 0.08 * fade;

            if (currentY > maxHeight) {
                const t = Math.random();
                const newPoint = curve.getPoint(t);
                const newBx = newPoint.x + (Math.random() - 0.5) * 0.8;
                const newBz = newPoint.z + (Math.random() - 0.5) * 0.8;

                baseCoords[i * 2] = newBx;
                baseCoords[i * 2 + 1] = newBz;

                pos[i * 3] = newBx;
                pos[i * 3 + 1] = 0.03;
                pos[i * 3 + 2] = newBz;
            }
        }

        pointsRef.current.geometry.attributes.position.needsUpdate = true;
        pointsRef.current.geometry.attributes.color.needsUpdate = true;
    });

    return (
        <group position={[0, 0, 0]}>
            {/* Río de magma plano en cinta con UV continuos y movimiento real */}
            <mesh geometry={riverGeometry} position={[0, 0.025, 0]}>
                <shaderMaterial
                    ref={lavaMatRef}
                    vertexShader={LAVA_VERTEX_SHADER}
                    fragmentShader={LAVA_FRAGMENT_SHADER}
                    uniforms={lavaUniforms}
                    toneMapped={false}
                />
            </mesh>

            {/* Bordes elevados de basalto volcánico encauzando la lava */}
            <mesh geometry={bankGeometry} receiveShadow>
                <meshStandardMaterial color="#171210" roughness={0.94} metalness={0.14} />
            </mesh>

            {/* ✨ CHISPAS FINAS Y DE TAMAÑO REDUCIDO */}
            <points ref={pointsRef}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={emberCount}
                        array={emberPositions}
                        itemSize={3}
                    />
                    <bufferAttribute
                        attach="attributes-color"
                        count={emberCount}
                        array={emberColors}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.05}
                    vertexColors={true}
                    transparent={true}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </points>

            {/* Rocas de borde e islotes instanciados en 1 draw call */}
            <InstancedRocks rocks={MORIA_ROCKS} color="#231d1b" />

            {/* 2 luces principales del río de lava con pulso cálido (en vez de 17 luces puntuales) */}
            <pointLight ref={lavaLight1Ref} position={[0, 1.2, 3]} color="#ff5500" intensity={11.0} distance={24} decay={2} />
            <pointLight ref={lavaLight2Ref} position={[0, 1.2, -8]} color="#ff4500" intensity={11.0} distance={24} decay={2} />
        </group>
    );
}

// 🏛️ VIGA / ARCO ENANO DE BÓVEDA PARA DAR PROFUNDIDAD SUBTERRÁNEA
function DwarfCeilingVault({ z }) {
    return (
        <group position={[0, 6.2, z]}>
            {/* Viga principal */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[13.5, 0.75, 1.1]} />
                <meshStandardMaterial color="#1c2029" roughness={0.88} metalness={0.2} />
            </mesh>
            {/* Moldura inferior con reflejo cálido del río de magma (0 luces extra) */}
            <mesh position={[0, -0.45, 0]}>
                <boxGeometry args={[12.8, 0.25, 0.7]} />
                <meshStandardMaterial color="#33221a" emissive="#9a3412" emissiveIntensity={0.38} roughness={0.75} metalness={0.3} />
            </mesh>
            {/* Ménsulas angulares laterales */}
            <mesh position={[-5.1, -0.95, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[1.2, 1.2, 0.85]} />
                <meshStandardMaterial color="#181c24" roughness={0.9} metalness={0.2} />
            </mesh>
            <mesh position={[5.1, -0.95, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[1.2, 1.2, 0.85]} />
                <meshStandardMaterial color="#181c24" roughness={0.9} metalness={0.2} />
            </mesh>
        </group>
    );
}

export function MoriaSection() {
    const groupRef = useRef();
    const stoneTextures = useMemo(() => createStoneTileTextures(14, 16), []);

    useEffect(() => {
        return () => {
            stoneTextures.map?.dispose();
            stoneTextures.bumpMap?.dispose();
        };
    }, [stoneTextures]);

    useFrame(() => {
        const p = scrollStore.progress;
        const isNearMoria = p >= 0.600 && p < 0.850;
        if (groupRef.current) {
            groupRef.current.visible = isNearMoria;
        }
    });

    return (
        <group ref={groupRef} position={[-14, 0, -50]} name="moria-biome">
            {/* Suelo amplio de losas de piedra tallada con relieve real */}
            <mesh position={[0, 0.005, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[56, 68]} />
                <meshStandardMaterial
                    map={stoneTextures.map}
                    bumpMap={stoneTextures.bumpMap}
                    bumpScale={0.09}
                    roughness={0.85}
                    metalness={0.18}
                />
            </mesh>

            {/* Techo oscuro de la caverna y muros laterales de galería con profundidad */}
            <mesh position={[0, 7.6, -6]}>
                <boxGeometry args={[28, 1.4, 52]} />
                <meshStandardMaterial color="#0b0d12" roughness={0.96} />
            </mesh>
            <mesh position={[-10.5, 3.6, -6]} receiveShadow>
                <boxGeometry args={[2.5, 8.5, 52]} />
                <meshStandardMaterial color="#141820" roughness={0.92} metalness={0.15} />
            </mesh>
            <mesh position={[10.5, 3.6, -6]} receiveShadow>
                <boxGeometry args={[2.5, 8.5, 52]} />
                <meshStandardMaterial color="#141820" roughness={0.92} metalness={0.15} />
            </mesh>

            {/* Bóvedas transversales conectando cada par de columnas */}
            <DwarfCeilingVault z={5.5} />
            <DwarfCeilingVault z={-0.5} />
            <DwarfCeilingVault z={-6.5} />
            <DwarfCeilingVault z={-12.5} />

            {/* Estalactitas de caverna colgando de la bóveda */}
            <InstancedStalactites
                items={[
                    { position: [-7.5, 7.0, 3.0], scale: 1.1 },
                    { position: [7.8, 7.0, 2.5], scale: 0.95 },
                    { position: [-6.8, 7.0, -3.5], scale: 1.25 },
                    { position: [7.2, 7.0, -4.0], scale: 1.15 },
                    { position: [-8.0, 7.0, -9.5], scale: 1.05 },
                    { position: [7.6, 7.0, -10.0], scale: 1.25 },
                ]}
            />

            {/* Cenizas flotantes en la galería */}
            <Sparkles
                count={24}
                scale={[16, 6, 24]}
                position={[0, 3.0, -4]}
                size={2.2}
                speed={0.3}
                color="#fb923c"
            />

            {/* Gran portal enano al fondo fundiéndose en la niebla */}
            <Suspense fallback={null}>
                <StoneArch position={[0, 0, -20]} scale={2.4} rotation={[0, 0, 0]} />
            </Suspense>

            <MoriaCurvedPath />
            <CurvedMagmaFissure />

            {/* Luz cálida ambiental superior de la bóveda */}
            <pointLight position={[0, 6.2, -4]} color="#fb923c" intensity={9.0} distance={34} decay={2} />

            {/* COLUMNAS ENANAS INSTANCIADAS + ANTORCHAS LIGERAS */}
            <InstancedGLB path="/models/dwarf_pillar.glb" instances={MORIA_COLUMNS} />
            <ColumnTorch position={[-4.2, 2.6, 5.5]} />
            <ColumnTorch position={[-4.1, 2.6, -0.5]} />
            <ColumnTorch position={[-4.3, 2.6, -6.5]} />
            <ColumnTorch position={[-4.1, 2.6, -12.5]} />
            <ColumnTorch position={[4.2, 2.6, 5.5]} rotation={[0, Math.PI, 0]} />
            <ColumnTorch position={[4.3, 2.6, -0.5]} rotation={[0, Math.PI, 0]} />
            <ColumnTorch position={[4.0, 2.6, -6.5]} rotation={[0, Math.PI, 0]} />
            <ColumnTorch position={[4.2, 2.6, -12.5]} rotation={[0, Math.PI, 0]} />

            <Suspense fallback={null}>
                <AnvilModel
                    position={[-3, 0.5, 1.4]}
                    scale={0.8}
                    rotation={[0.9, 2.3, -Math.PI / 4]}
                />
            </Suspense>
        </group>
    );
}