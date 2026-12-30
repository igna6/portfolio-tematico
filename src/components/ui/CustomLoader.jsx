import React from 'react';
import { useProgress } from '@react-three/drei';

export function CustomLoader({ sceneReady = false, onCancel }) {
    const { active, progress } = useProgress();
    const isVisible = active || !sceneReady;

    return (
        <div
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070a12] px-4 transition-[opacity,transform] duration-500 ease-[var(--ease-out)] ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.98] pointer-events-none'
                }`}
        >
            {/* 👑 Título con tu tipografía temática */}
            <h1 className="font-cinzel text-amber-500 text-2xl md:text-4xl tracking-[0.2em] mb-8 animate-pulse text-center">
                FORJANDO LA TRAVESÍA
            </h1>

            {/* ▬ Contenedor de la barra de carga */}
            <div className="w-64 md:w-96 h-[2px] bg-slate-800 rounded-full overflow-hidden relative">
                {/* La barra de progreso en sí, que crece con el % */}
                <div
                    className="absolute top-0 left-0 h-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)] transition-[width] duration-200 ease-[var(--ease-out)]"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* % Porcentaje y texto descriptivo */}
            <div className="mt-5 flex flex-col items-center gap-1.5">
                <span className="font-mono tabular-nums text-amber-500/90 text-sm tracking-widest font-bold">
                    {progress.toFixed(0)}%
                </span>
                <span className="font-mono text-slate-500 text-[10px] uppercase tracking-widest">
                    {active ? 'Cargando recursos 3D' : !sceneReady ? 'Compilando shaders GPU...' : 'Listo'}
                </span>
            </div>

            {onCancel && isVisible && (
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