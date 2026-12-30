import React, { useState, useEffect } from 'react';
import { Scene3D } from './Scene3D';
import { OverlayUI } from '../ui/OverlayUI';
import { CustomLoader } from '../ui/CustomLoader';
import { scrollStore } from './scrollStore';

/**
 * Punto de entrada de carga diferida (React.lazy) para la experiencia 3D completa.
 * Evita descargar Three.js, React Three Fiber, Drei y modelos .glb en la versión liviana.
 */
export default function Full3DExperience({ onExit3D }) {
    const [sceneReady, setSceneReady] = useState(false);

    useEffect(() => {
        scrollStore.progress = 0;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, []);

    return (
        <div className="w-full h-screen relative overflow-hidden bg-[#070a12]">
            <Scene3D onSceneReady={() => setSceneReady(true)}>
                <OverlayUI onExit3D={onExit3D} />
            </Scene3D>

            {/* Pantalla de carga sincronizada con los recursos .glb y compilación de shaders WebGL */}
            <CustomLoader sceneReady={sceneReady} onCancel={onExit3D} />
        </div>
    );
}
