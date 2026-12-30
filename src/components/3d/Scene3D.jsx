import React, { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { ScrollControls, Scroll, Environment, Lightformer, Preload, PerformanceMonitor, useProgress } from '@react-three/drei';
import { CameraRig } from './CameraRig';
import { DynamicLighting } from './DynamicLighting';
import { HobbitModel } from './HobbitCharacter';
import { ShireEnvironment } from './ShireEnvironment';
import { ForestSection } from './ForestSection';
import { MoriaSection } from './MoriaSection';
import { EreborSection } from './EreborSection';

function ScenePrecompiler({ onReady }) {
    const { gl, scene, camera } = useThree();
    const { active } = useProgress();
    const compiledRef = useRef(false);

    useEffect(() => {
        if (active || compiledRef.current) return;
        compiledRef.current = true;

        const raf = requestAnimationFrame(() => {
            try {
                gl.compile(scene, camera);
            } catch {
                // Fallback seguro si algún material aún se está resolviendo
            }
            onReady?.();
        });

        return () => cancelAnimationFrame(raf);
    }, [active, gl, scene, camera, onReady]);

    return null;
}

export const Scene3D = ({ children, onSceneReady }) => {
    const scrollProgress = useRef(0);
    const fadeOverlayRef = useRef(null);
    const [dpr, setDpr] = useState(1);

    const handleProgressUpdate = (progress) => {
        scrollProgress.current = progress;
    };

    const handleFadeUpdate = (opacity) => {
        if (fadeOverlayRef.current) {
            fadeOverlayRef.current.style.opacity = opacity.toFixed(3);
        }
    };

    return (
        <div className="w-full h-screen fixed inset-0 bg-[#06080d]">
            <Canvas
                dpr={dpr}
                camera={{ fov: 45, position: [0, 5.0, 16.0], near: 0.1, far: 1000 }}
                gl={{
                    antialias: true,
                    powerPreference: 'high-performance',
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.05
                }}
            >
                <fogExp2 attach="fog" args={['#06080d', 0.018]} />

                <PerformanceMonitor
                    onIncline={() => setDpr(1.25)}
                    onDecline={() => setDpr(0.8)}
                />

                {/* IBL procedural (se hornea 1 sola vez al inicio, 0 costo por frame) */}
                <Environment resolution={64} frames={1} environmentIntensity={0.55}>
                    <Lightformer form="rect" intensity={2.2} color="#fde68a" position={[0, 10, 8]} scale={[20, 8, 1]} rotation={[Math.PI / 3, 0, 0]} />
                    <Lightformer form="rect" intensity={1.4} color="#93c5fd" position={[-12, 6, -12]} scale={[14, 8, 1]} rotation={[0, Math.PI / 4, 0]} />
                    <Lightformer form="ring" intensity={0.8} color="#f59e0b" position={[10, 4, -6]} scale={6} rotation={[0, -Math.PI / 3, 0]} />
                </Environment>

                <DynamicLighting scrollProgress={scrollProgress} />

                <ScrollControls pages={8} damping={0.25}>
                    <CameraRig
                        onProgressUpdate={handleProgressUpdate}
                        onFadeUpdate={handleFadeUpdate}
                    />

                    {/* ⚠️ Todos los biomas DENTRO de ScrollControls para acceder al useScroll() context */}
                    <group name="chapters-world">
                        {/* 🌻 CAPÍTULO I: LA COMARCA */}
                        <Suspense fallback={null}>
                            <HobbitModel position={[0, 0, 3.8]} />
                            <ShireEnvironment />
                        </Suspense>

                        {/* 🌲 CAPÍTULO II: EL BOSQUE */}
                        <Suspense fallback={null}>
                            <ForestSection />
                        </Suspense>

                        {/* 🕯️ CAPÍTULO III: MORIA */}
                        <Suspense fallback={null}>
                            <MoriaSection />
                        </Suspense>

                        {/* 💎 CAPÍTULO IV: EREBOR */}
                        <Suspense fallback={null}>
                            <EreborSection />
                        </Suspense>
                    </group>

                    <Preload all />
                    <ScenePrecompiler onReady={onSceneReady} />

                    <Scroll html style={{ width: '100vw' }}>
                        {children}
                    </Scroll>
                </ScrollControls>
            </Canvas>

            {/* Viñeta cinematográfica ligera en CSS (cero costo en WebGL) */}
            <div
                className="pointer-events-none fixed inset-0 z-20"
                style={{
                    background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(6,8,13,0.68) 100%)'
                }}
            />

            {/* Telón cinemático Fade to Black */}
            <div
                ref={fadeOverlayRef}
                className="pointer-events-none fixed inset-0 z-30 bg-[#06080d] transition-opacity duration-100 ease-out opacity-0"
                style={{ willChange: 'opacity' }}
            />
        </div>
    );
};