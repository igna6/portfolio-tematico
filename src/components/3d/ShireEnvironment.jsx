import React, { useRef, Suspense, useMemo, useEffect, memo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { scrollStore } from './scrollStore';
import { createShireGrassTextures, createDirtPathTexture } from './ProceduralTextures';
import {
    InstancedGLB,
    CartModel,
    SignpostModel,
    LanternPost,
    WoodenBridge
} from './Models';
import {
    InstancedRocks,
    InstancedStonePath,
    InstancedForestFerns,
    ProceduralMossyStump
} from './ProceduralAssets';

const SKY_VERTEX_SHADER = /* glsl */ `
    varying vec3 vWorldDir;
    void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
    varying vec3 vWorldDir;

    float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
        );
    }

    void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.1, 1.0);

        // Degradado atmosférico de tarde dorada (Golden Hour realista)
        vec3 horizonGlow = vec3(0.99, 0.70, 0.42);
        vec3 warmMid     = vec3(0.76, 0.68, 0.76);
        vec3 zenithSky   = vec3(0.20, 0.42, 0.74);

        vec3 col = mix(horizonGlow, warmMid, smoothstep(0.0, 0.24, h));
        col = mix(col, zenithSky, smoothstep(0.22, 0.80, h));

        // Estratos suaves de nubes altas iluminadas por el sol poniente (0 costo de mallas extra)
        if (h > 0.02 && h < 0.55) {
            vec2 cloudUv = dir.xz / (h + 0.14) * 1.4;
            float n = noise(cloudUv) * 0.65 + noise(cloudUv * 2.3 + 4.1) * 0.35;
            float cloudMask = smoothstep(0.50, 0.78, n) * smoothstep(0.02, 0.14, h) * (1.0 - smoothstep(0.34, 0.55, h));
            vec3 cloudLit = mix(vec3(0.96, 0.76, 0.62), vec3(1.05, 0.90, 0.72), smoothstep(0.5, 0.8, n));
            col = mix(col, cloudLit, cloudMask * 0.55);
        }

        // Disco solar y dispersión Mie cálida al fondo del valle
        vec3 sunDir = normalize(vec3(0.18, 0.21, -0.96));
        float sunDot = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.68, 0.30) * pow(sunDot, 8.0) * 0.48;
        col += vec3(1.45, 1.18, 0.78) * pow(sunDot, 190.0) * 1.15;

        gl_FragColor = vec4(col, 1.0);
    }
`;

// 🌄 Cielo de tarde dorada exclusivo de La Comarca
function GoldenAfternoonSky() {
    return (
        <mesh renderOrder={-120}>
            <sphereGeometry args={[125, 16, 12]} />
            <shaderMaterial
                vertexShader={SKY_VERTEX_SHADER}
                fragmentShader={SKY_FRAGMENT_SHADER}
                side={THREE.BackSide}
                fog={false}
                depthWrite={false}
                toneMapped={false}
            />
        </mesh>
    );
}

// 🏔️ Cordillera procedural realista con crestas, laderas rocosas y cumbres nevadas
const DistantMountains = memo(function DistantMountains() {
    const mountainGeo = useMemo(() => {
        const width = 180;
        const depth = 64;
        const segW = 64;
        const segD = 24;
        const geo = new THREE.PlaneGeometry(width, depth, segW, segD);
        geo.rotateX(-Math.PI / 2);

        const pos = geo.attributes.position;
        const colors = new Float32Array(pos.count * 3);

        const hash = (x, z) => {
            const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
            return s - Math.floor(s);
        };
        const noise = (x, z) => {
            const ix = Math.floor(x), iz = Math.floor(z);
            const fx = x - ix, fz = z - iz;
            const ux = fx * fx * (3 - 2 * fx);
            const uz = fz * fz * (3 - 2 * fz);
            const a = hash(ix, iz), b = hash(ix + 1, iz);
            const c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
            return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
        };
        const ridgeFbm = (x, z) => {
            let sum = 0;
            let amp = 1.0;
            let freq = 0.045;
            for (let i = 0; i < 5; i++) {
                const n = 1.0 - Math.abs(noise(x * freq, z * freq) * 2.0 - 1.0);
                sum += n * n * amp;
                freq *= 2.08;
                amp *= 0.48;
            }
            return sum;
        };

        // Perspectiva atmosférica realista: bruma cálida en la base -> roca alpina -> nieve dorada
        const valleyColor = new THREE.Color('#7a6c5d');
        const rockColor   = new THREE.Color('#575052');
        const snowColor   = new THREE.Color('#fff0db');
        const tmpColor    = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);

            // Suavizar bordes del frente y los extremos para que nazca desde el valle
            const zNorm = (z + depth * 0.5) / depth; // 0 atrás, 1 adelante
            const frontFade = Math.sin(Math.min(1, Math.max(0, 1 - zNorm)) * Math.PI);
            const sideFade = 1.0 - Math.pow(Math.abs(x) / (width * 0.5), 2.5);

            // Dejar un paso suave en el centro lejano con picos imponentes a ambos lados
            const h = ridgeFbm(x + 25, z + 15) * 14.5 * frontFade * Math.max(0.2, sideFade);
            pos.setY(i, Math.max(-0.5, h - 0.8));

            const heightRatio = THREE.MathUtils.clamp(h / 18.0, 0, 1);
            if (heightRatio < 0.38) {
                tmpColor.copy(valleyColor).lerp(rockColor, heightRatio / 0.38);
            } else if (heightRatio < 0.76) {
                tmpColor.copy(rockColor);
            } else {
                tmpColor.copy(rockColor).lerp(snowColor, (heightRatio - 0.76) / 0.24);
            }

            colors[i * 3] = tmpColor.r;
            colors[i * 3 + 1] = tmpColor.g;
            colors[i * 3 + 2] = tmpColor.b;
        }

        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.computeVertexNormals();
        return geo;
    }, []);

    return (
        <mesh geometry={mountainGeo} position={[0, 0, -48]} receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.92} metalness={0.05} />
        </mesh>
    );
});

// 🐍 CAMINO EXTENDIDO EN PERSPECTIVA (Se afina gradualmente hasta perderse en las montañas)
export function CurvedPath() {
    const dirtTextures = useMemo(() => createDirtPathTexture(), []);

    const pathGeo = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.012, 32.0),
            new THREE.Vector3(0, 0.012, 14.0),
            new THREE.Vector3(0, 0.012, 5.0),
            new THREE.Vector3(0.1, 0.012, 0.6),
            new THREE.Vector3(0.6, 0.012, -2.5),
            new THREE.Vector3(1.8, 0.012, -6.5),
            new THREE.Vector3(3.2, 0.012, -12.0),
            new THREE.Vector3(4.5, 0.012, -20.0),
            new THREE.Vector3(5.2, 0.012, -32.0),
            new THREE.Vector3(5.6, 0.012, -46.0)
        ]);

        const segments = 80;
        const positions = [];
        const uvs = [];
        const indices = [];
        const up = new THREE.Vector3(0, 1, 0);

        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const pt = curve.getPointAt(t);
            const tangent = curve.getTangentAt(t).normalize();
            const side = new THREE.Vector3().crossVectors(tangent, up).normalize();

            // Empieza ancho cerca del Hobbit y se afina suavemente hacia las montañas
            const taper = THREE.MathUtils.lerp(1.45, 0.32, Math.pow(t, 1.35));

            const left = pt.clone().addScaledVector(side, -taper);
            const right = pt.clone().addScaledVector(side, taper);

            positions.push(left.x, pt.y, left.z);
            positions.push(right.x, pt.y, right.z);

            uvs.push(t * 6.0, 0);
            uvs.push(t * 6.0, 1);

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
    }, []);

    return (
        <mesh geometry={pathGeo} receiveShadow>
            <meshStandardMaterial
                map={dirtTextures.map}
                bumpMap={dirtTextures.bumpMap}
                bumpScale={0.05}
                roughness={0.95}
                metalness={0.04}
            />
        </mesh>
    );
}

// Piedras del camino alineadas exactamente con los puntos de CurvedPath
const SHIRE_STONES = [
    { position: [0.0, 0.02, 5.0], scale: 0.95, rotation: [0, 0.08, 0] },
    { position: [0.02, 0.02, 2.8], scale: 0.95, rotation: [0, -0.12, 0] },
    { position: [0.1, 0.02, 0.6], scale: 0.92, rotation: [0, 0.16, 0] },
    { position: [0.45, 0.02, -1.6], scale: 0.86, rotation: [0, -0.1, 0] },
    { position: [0.95, 0.02, -3.8], scale: 0.80, rotation: [0, 0.22, 0] },
    { position: [1.68, 0.02, -6.2], scale: 0.72, rotation: [0, -0.18, 0] },
    { position: [3.2, 0.02, -12.0], scale: 0.56, rotation: [0, -0.15, 0] },
    { position: [3.85, 0.02, -15.5], scale: 0.48, rotation: [0, 0.18, 0] },
    { position: [4.35, 0.02, -19.0], scale: 0.40, rotation: [0, -0.1, 0] },
];

const SHIRE_ROCKS = [
    { position: [-2.85, 0, 3.8], scale: 0.6, rotation: [0, 0.4, 0] },
    { position: [2.85, 0, 2.8], scale: 0.7, rotation: [0, -1.1, 0] },
    { position: [3.9, 0, 4.4], scale: 0.85, rotation: [0, 0.8, 0] },
    { position: [-3.4, 0, -3.2], scale: 0.95, rotation: [0, 2.2, 0] },
    { position: [4.1, 0, -2.4], scale: 0.8, rotation: [0, 0.8, 0] },
    { position: [-5.2, 0, -7.8], scale: 1.2, rotation: [0, 1.1, 0] },
    { position: [6.2, 0, -11.5], scale: 1.35, rotation: [0, 0.5, 0] },
];

const SHIRE_FERNS = [
    { position: [-2.55, -0.02, 4.8], scale: 0.9 },
    { position: [2.55, -0.02, 3.5], scale: 0.85 },
    { position: [-3.1, -0.02, 0.3], scale: 1.0 },
    { position: [3.3, -0.02, -0.9], scale: 0.95 },
    { position: [-3.8, -0.02, -4.4], scale: 1.05 },
    { position: [4.5, -0.02, -4.8], scale: 1.0 },
];

// Tus pinos originales (.glb) instanciados en GPU bien distribuidos flanqueando el valle
const SHIRE_PINES = [
    { position: [-5.2, 0, 9.0], scale: 1.25 },
    { position: [-7.2, 0, 7.2], scale: 1.45 },
    { position: [-5.0, 0, 5.4], scale: 1.1 },
    { position: [-6.4, 0, 3.0], scale: 1.3 },
    { position: [-6.8, 0, -0.2], scale: 1.25 },
    { position: [-8.4, 0, 1.2], scale: 1.45 },
    { position: [-6.6, 0, -4.2], scale: 1.3 },
    { position: [-9.2, 0, -3.2], scale: 1.6 },
    { position: [-7.8, 0, -8.5], scale: 1.7 },
    { position: [-5.4, 0, -10.5], scale: 1.45 },
    { position: [5.4, 0, 9.0], scale: 1.3 },
    { position: [4.9, 0, 5.4], scale: 1.1, rotation: [0, 0.4, 0] },
    { position: [6.4, 0, 3.0], scale: 1.3, rotation: [0, -0.6, 0] },
    { position: [5.6, 0, 0.2], scale: 1.15 },
    { position: [8.0, 0, 1.5], scale: 1.5, rotation: [0, 0.8, 0] },
    { position: [6.8, 0, -4.5], scale: 1.3 },
    { position: [9.4, 0, -3.5], scale: 1.6 },
    { position: [8.4, 0, -8.5], scale: 1.7 },
    { position: [6.0, 0, -10.5], scale: 1.45 },
];

// Cercas rústicas perfectamente alineadas siguiendo la curvatura del sendero
const SHIRE_FENCES = [
    { position: [-1.85, 0, 5.0], scale: 0.9, rotation: [0, 1.56, 0] },
    { position: [-1.85, 0, 3.2], scale: 0.9, rotation: [0, 1.55, 0] },
    { position: [-1.8, 0, 1.4], scale: 0.9, rotation: [0, 1.50, 0] },
    { position: [1.85, 0, 4.4], scale: 0.9, rotation: [0, -1.56, 0] },
    { position: [1.88, 0, 2.6], scale: 0.9, rotation: [0, -1.54, 0] },
    { position: [2.25, 0, -1.6], scale: 0.9, rotation: [0, 1.36, 0] },
    { position: [2.72, 0, -3.4], scale: 0.9, rotation: [0, 1.32, 0] },
];

const SHIRE_GRASS_PATCHES = [
    { position: [-2.25, 0, 4.4], scale: 1.1, rotation: [0, 0.4, 0] },
    { position: [2.25, 0, 3.8], scale: 1.15, rotation: [0, -0.7, 0] },
    { position: [-2.2, 0, 2.0], scale: 1.15, rotation: [0, 1.1, 0] },
    { position: [2.35, 0, 1.2], scale: 1.1, rotation: [0, -1.3, 0] },
    { position: [-2.5, 0, -2.2], scale: 1.2, rotation: [0, 0.8, 0] },
    { position: [3.1, 0, -2.8], scale: 1.2, rotation: [0, -0.4, 0] },
];

// 💧 Arroyo cristalino que cruza el valle exactamente bajo el puente de madera
function ShireBrookStream() {
    const streamGeo = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-22, 0.018, -11.0),
            new THREE.Vector3(-8, 0.018, -9.0),
            new THREE.Vector3(2.38, 0.018, -8.8),
            new THREE.Vector3(11, 0.018, -9.2),
            new THREE.Vector3(24, 0.018, -11.5),
        ]);
        const segments = 54;
        const positions = [];
        const indices = [];
        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const pt = curve.getPointAt(t);
            const tangent = curve.getTangentAt(t).normalize();
            const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
            const halfW = 0.95 + Math.sin(t * Math.PI * 3) * 0.12;
            const l = pt.clone().addScaledVector(side, -halfW);
            const r = pt.clone().addScaledVector(side, halfW);
            positions.push(l.x, pt.y, l.z, r.x, pt.y, r.z);
            if (i < segments) {
                const b = i * 2;
                indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        return geo;
    }, []);

    useEffect(() => () => streamGeo.dispose(), [streamGeo]);

    return (
        <mesh geometry={streamGeo} receiveShadow>
            <meshStandardMaterial
                color="#2c6e8a"
                roughness={0.14}
                metalness={0.75}
                envMapIntensity={1.6}
            />
        </mesh>
    );
}

export function ShireEnvironment() {
    const groupRef = useRef();
    const grassTextures = useMemo(() => createShireGrassTextures(16, 16), []);

    useEffect(() => {
        return () => {
            grassTextures.map?.dispose();
            grassTextures.bumpMap?.dispose();
        };
    }, [grassTextures]);

    useFrame(() => {
        const p = scrollStore.progress;
        const isNearShire = p >= 0.003 && p < 0.350;
        if (groupRef.current) {
            groupRef.current.visible = isNearShire;
        }
    });

    return (
        <group ref={groupRef} name="shire-biome">
            {/* 🌅 CIELO DE TARDE DORADA Y CORDILLERA REALISTA AL FONDO */}
            <GoldenAfternoonSky />
            <DistantMountains />

            {/* 🌿 PISO BASE DE PASTO ORGÁNICO CON TEXTURA Y RELIEVE */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -0.02, 0]}
                receiveShadow
            >
                <circleGeometry args={[55, 36]} />
                <meshStandardMaterial
                    map={grassTextures.map}
                    bumpMap={grassTextures.bumpMap}
                    bumpScale={0.07}
                    roughness={0.92}
                />
            </mesh>

            {/* ⛰️ LOMAS SUAVES A LOS COSTADOS DEL VALLE (Sin cortar el sendero) */}
            <mesh position={[-26, -2.0, -18]} scale={[1.6, 0.32, 1.3]} receiveShadow>
                <sphereGeometry args={[12, 24, 16]} />
                <meshStandardMaterial map={grassTextures.map} roughness={0.95} />
            </mesh>
            <mesh position={[28, -2.2, -17]} scale={[1.7, 0.34, 1.3]} receiveShadow>
                <sphereGeometry args={[12, 24, 16]} />
                <meshStandardMaterial map={grassTextures.map} roughness={0.95} />
            </mesh>

            {/* ✨ Polen dorado flotando en la luz de la tarde */}
            <Sparkles
                count={24}
                scale={[20, 6, 20]}
                position={[0, 2.8, -2]}
                size={2.2}
                speed={0.2}
                color="#fef08a"
            />

            {/* 🐍 CAMINO CONTINUO Y ARROYO DEL VALLE */}
            <CurvedPath />
            <ShireBrookStream />

            {/* MOSAICOS DE PIEDRAS INSTANCIADOS ALINEADOS AL SENDERO */}
            <InstancedStonePath stones={SHIRE_STONES} color="#78716c" />

            {/* ELEMENTOS PRINCIPALES DE HOBBITON BIEN ALINEADOS */}
            <Suspense fallback={null}>
                <LanternPost position={[2.25, 0, 1.5]} scale={0.85} rotation={[0, -0.55, 0]} />
                <LanternPost position={[-1.35, 0, -4.5]} scale={0.82} rotation={[0, 0.72, 0]} />
                <pointLight position={[2.25, 1.9, 1.5]} color="#fde047" intensity={2.6} distance={10} decay={2} />

                <SignpostModel position={[-2.15, 0, 0.2]} scale={0.84} rotation={[0, 0.55, 0]} />

                {/* Carreta hobbit más grande y protagonista junto al sendero */}
                <CartModel position={[-4.2, 0, -1.3]} scale={4.2} rotation={[0, 0.35, 0]} />

                {/* Puente de madera centrado y alineado exactamente con la tangente del camino sobre el arroyo */}
                <WoodenBridge position={[2.38, 0.05, -8.8]} scale={0.96} rotation={[0, -0.24, 0]} />
            </Suspense>

            {/* CERCAS RÚSTICAS Y PARCHES DE PASTO (.glb) INSTANCIADOS EN GPU */}
            <InstancedGLB path="/models/fence.glb" instances={SHIRE_FENCES} />
            <InstancedGLB path="/models/grass_patch.glb" instances={SHIRE_GRASS_PATCHES} />

            {/* ROCAS, HELECHOS Y TOCÓN PROCEDURAL */}
            <InstancedRocks rocks={SHIRE_ROCKS} color="#57534e" />
            <InstancedForestFerns ferns={SHIRE_FERNS} color="#2c5e2e" />
            <ProceduralMossyStump position={[-3.3, 0, 5.4]} scale={0.9} rotation={[0, 0.4, 0]} />

            {/* 🌲 BOSQUE DE PINOS ORIGINALES (.glb) INSTANCIADOS EN GPU */}
            <InstancedGLB path="/models/pine_tree.glb" instances={SHIRE_PINES} />
        </group>
    );
}