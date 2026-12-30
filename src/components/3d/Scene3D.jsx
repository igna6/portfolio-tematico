import { useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, Scroll, ScrollControls } from '@react-three/drei';
import { World } from './World';
import { PAGES } from './timeline';
import { LOW } from './world/materials';

const DPR = LOW ? [0.75, 1.25] : [0.9, 1.75];
const maxDpr = () => Math.min(window.devicePixelRatio || 1, DPR[1]);

export function Scene3D({ children, onProgress, onReady, onLost }) {
    const curtain = useRef(null);
    const [dpr, setDpr] = useState(() => Math.min(maxDpr(), LOW ? 1 : 1.5));

    return (
        <div className="w-full h-full absolute inset-0">
            <Canvas
                dpr={dpr}
                shadows={{ type: THREE.PCFShadowMap }}
                camera={{ fov: 42, near: 0.3, far: 320 }}
                gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, stencil: false }}
                onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onLost?.(); })}
            >
                {/* La resolución sube o baja sola según los cuadros por segundo reales */}
                <PerformanceMonitor
                    flipflops={4}
                    onChange={({ factor }) => setDpr(Math.round((DPR[0] + (maxDpr() - DPR[0]) * factor) * 20) / 20)}
                    onFallback={() => setDpr(DPR[0])}
                />
                <ScrollControls pages={PAGES} damping={0}>
                    <World curtainRef={curtain} onProgress={onProgress} onReady={onReady} />
                    <Scroll html style={{ width: '100%' }}>{children}</Scroll>
                </ScrollControls>
            </Canvas>
            <div className="saga-vignette" />
            <div ref={curtain} className="pointer-events-none absolute inset-0 z-10 bg-[#070605]" style={{ opacity: 0 }} />
        </div>
    );
}
