import { useCallback, useEffect, useState } from 'react';
import { Scene3D } from './Scene3D';
import { OverlayUI } from '../ui/OverlayUI';
import { CustomLoader } from '../ui/CustomLoader';

/** Sin WebGL (aceleración gráfica apagada o placa bloqueada) el lienzo 3D no puede existir */
const hasWebGL = () => {
    try {
        const gl = document.createElement('canvas').getContext('webgl2');
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        return !!gl;
    } catch {
        return false;
    }
};

function NoWebGL({ onExit3D }) {
    return (
        <div role="alert" className="fixed inset-0 flex flex-col items-center justify-center bg-[#0b0907] px-6 text-center">
            <h1 className="font-cinzel text-[#f3d9b1] text-2xl md:text-3xl tracking-wide">El mundo 3D no puede abrirse acá</h1>
            <p className="mt-4 max-w-md font-editorial text-sm leading-relaxed text-[#cbb893]">
                Este navegador tiene apagada la aceleración gráfica. Activala en su configuración y recargá la página, o seguí por la versión liviana.
            </p>
            <button type="button" onClick={onExit3D} className="ui-pressable mt-8 min-h-11 px-5 rounded-lg border border-[#e5b869]/30 hover:border-[#e5b869] text-[#cbb893] hover:text-[#fff8eb] font-editorial text-sm cursor-pointer">
                Ir a la versión liviana
            </button>
        </div>
    );
}

/**
 * Punto de entrada de carga diferida (React.lazy) para la experiencia 3D completa.
 * Three.js recién se descarga cuando alguien entra a esta versión.
 */
export default function Full3DExperience({ onExit3D }) {
    const [progress, setProgress] = useState(0);
    const [ready, setReady] = useState(false);
    const [supported] = useState(hasWebGL);
    const onReady = useCallback(() => setReady(true), []);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, []);

    if (!supported) return <NoWebGL onExit3D={onExit3D} />;

    return (
        <div className="w-full h-dvh relative overflow-hidden bg-[#070605]">
            <Scene3D onProgress={setProgress} onReady={onReady} onLost={onExit3D}>
                <OverlayUI onExit3D={onExit3D} />
            </Scene3D>
            <CustomLoader progress={progress} ready={ready} onCancel={onExit3D} />
        </div>
    );
}
