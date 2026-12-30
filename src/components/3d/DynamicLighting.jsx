import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const BIOME_SETTINGS = [
    // 0. La Comarca — Tarde dorada luminosa (Golden Hour)
    {
        fogColor: '#d99862',
        fogDensity: 0.013,
        hemiSky: '#fff0cc',
        hemiGround: '#3d5a2b',
        hemiIntensity: 1.55,
        dirColor: '#ffbe6b',
        dirIntensity: 3.4,
        rimColor: '#fef08a',
        rimIntensity: 0.9,
        anchor: [0, 0, 0]
    },
    // 1. El Bosque del Conocimiento
    {
        fogColor: '#05140e',
        fogDensity: 0.025,
        hemiSky: '#6ee7b7',
        hemiGround: '#064e3b',
        hemiIntensity: 0.75,
        dirColor: '#34d399',
        dirIntensity: 1.4,
        rimColor: '#99f6e4',
        rimIntensity: 1.1,
        anchor: [18, 0, -25]
    },
    // 2. Minas de Moria
    {
        fogColor: '#090706',
        fogDensity: 0.022,
        hemiSky: '#523421',
        hemiGround: '#1a110d',
        hemiIntensity: 0.9,
        dirColor: '#fb923c',
        dirIntensity: 1.7,
        rimColor: '#fdba74',
        rimIntensity: 1.0,
        anchor: [-14, 0, -50]
    },
    // 3. Erebor: Salón del trono
    {
        fogColor: '#080b12',
        fogDensity: 0.015,
        hemiSky: '#fef08a',
        hemiGround: '#1c1917',
        hemiIntensity: 1.3,
        dirColor: '#f59e0b',
        dirIntensity: 3.6,
        rimColor: '#bae6fd',
        rimIntensity: 1.2,
        anchor: [0, 0, -90]
    }
];

export function DynamicLighting({ scrollProgress }) {
    const dirLightRef = useRef();
    const rimLightRef = useRef();
    const hemiLightRef = useRef();
    const lastBiomeRef = useRef(-1);

    const nextFogColor = useRef(new THREE.Color());
    const nextHemiSky = useRef(new THREE.Color());
    const nextDirColor = useRef(new THREE.Color());
    const nextRimColor = useRef(new THREE.Color());

    useFrame((state, delta) => {
        const p = THREE.MathUtils.clamp(scrollProgress.current, 0, 1);

        // Asignar iluminación exacta al bioma activo (sin contaminar Cap I con la oscuridad del Bosque)
        let biomeIdx = 0;
        if (p >= 0.850) biomeIdx = 3;
        else if (p >= 0.600) biomeIdx = 2;
        else if (p >= 0.350) biomeIdx = 1;

        const target = BIOME_SETTINGS[biomeIdx];
        const lerpFactor = Math.min(1, delta * 8);

        nextFogColor.current.set(target.fogColor);
        if (state.scene.fog) {
            state.scene.fog.color.lerp(nextFogColor.current, lerpFactor);
            state.scene.fog.density = THREE.MathUtils.damp(state.scene.fog.density, target.fogDensity, 6, delta);
        }

        if (state.scene.background) {
            state.scene.background.lerp(nextFogColor.current, lerpFactor);
        }

        if (hemiLightRef.current) {
            nextHemiSky.current.set(target.hemiSky);
            hemiLightRef.current.color.lerp(nextHemiSky.current, lerpFactor);
            hemiLightRef.current.intensity = THREE.MathUtils.damp(hemiLightRef.current.intensity, target.hemiIntensity, 6, delta);
        }

        if (dirLightRef.current) {
            nextDirColor.current.set(target.dirColor);
            dirLightRef.current.color.lerp(nextDirColor.current, lerpFactor);
            dirLightRef.current.intensity = THREE.MathUtils.damp(dirLightRef.current.intensity, target.dirIntensity, 6, delta);

            if (lastBiomeRef.current !== biomeIdx) {
                const [ax, ay, az] = target.anchor;
                dirLightRef.current.position.set(ax + 14, ay + 25, az + 18);
                dirLightRef.current.target.position.set(ax, ay, az);
                dirLightRef.current.target.updateMatrixWorld();
                lastBiomeRef.current = biomeIdx;
            }
        }

        if (rimLightRef.current) {
            nextRimColor.current.set(target.rimColor);
            rimLightRef.current.color.lerp(nextRimColor.current, lerpFactor);
            rimLightRef.current.intensity = THREE.MathUtils.damp(rimLightRef.current.intensity, target.rimIntensity, 6, delta);
            const [ax, ay, az] = target.anchor;
            rimLightRef.current.position.set(ax - 12, ay + 12, az - 16);
        }
    });

    return (
        <>
            <hemisphereLight
                ref={hemiLightRef}
                skyColor="#fef3c7"
                groundColor="#1a3a1a"
                intensity={0.9}
            />
            <directionalLight
                ref={dirLightRef}
                position={[14, 25, 18]}
                intensity={2.5}
                color="#fbbf24"
            />
            <directionalLight
                ref={rimLightRef}
                position={[-12, 12, -16]}
                intensity={0.9}
                color="#fef08a"
            />
        </>
    );
}