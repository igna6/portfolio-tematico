import React, { Suspense, useState, useCallback } from 'react';
import { LitePortfolio } from './components/ui/LitePortfolio';

// Carga diferida real: Three.js, React Three Fiber, Drei y los modelos .glb
// recién se descargan cuando el usuario pide entrar a la versión 3D.
const importFull3D = () => import('./components/3d/Full3DExperience');
const LazyFull3DExperience = React.lazy(importFull3D);

function ChunkLoadingScreen({ onCancel }) {
    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070a12] px-4">
            <h1 className="font-cinzel text-amber-500 text-2xl md:text-4xl tracking-[0.2em] mb-8 animate-pulse text-center">
                FORJANDO LA TRAVESÍA
            </h1>
            <div className="w-64 md:w-96 h-[2px] bg-slate-800 rounded-full overflow-hidden relative">
                <div className="absolute top-0 left-0 h-full w-1/3 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)] animate-pulse" />
            </div>
            <span className="mt-5 font-mono text-slate-400 text-[10px] uppercase tracking-widest">
                Inicializando motor 3D...
            </span>
            {onCancel && (
                <button
                    type="button"
                    onClick={onCancel}
                    className="ui-pressable mt-8 px-4 py-2 rounded-xl border border-slate-700/70 hover:border-amber-400/50 text-slate-400 hover:text-amber-200 font-sans text-xs cursor-pointer"
                >
                    Volver a la versión liviana
                </button>
            )}
        </div>
    );
}

function App() {
    const [mode, setMode] = useState('lite');

    const handlePrefetch3D = useCallback(() => {
        importFull3D();
    }, []);

    const handleEnter3D = useCallback(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setMode('3d');
    }, []);

    const handleExit3D = useCallback(() => {
        setMode('lite');
    }, []);

    return (
        <div className="w-full min-h-screen bg-black overflow-x-clip relative">
            {mode === 'lite' ? (
                <LitePortfolio
                    onEnter3D={handleEnter3D}
                    onPrefetch3D={handlePrefetch3D}
                />
            ) : (
                <Suspense fallback={<ChunkLoadingScreen onCancel={handleExit3D} />}>
                    <LazyFull3DExperience onExit3D={handleExit3D} />
                </Suspense>
            )}
        </div>
    );
}

export default App;
