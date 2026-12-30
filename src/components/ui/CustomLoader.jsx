import React from 'react';

const STEPS = ['Plantando los jardines de la Comarca', 'Encendiendo los faroles del bosque', 'Avivando la forja de Moria', 'Contando el oro de Erebor'];

/** Carga con avance real: cada tramo es una escena ya modelada y lista en la placa de video */
export function CustomLoader({ progress = 0, ready = false, onCancel }) {
    const step = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
    return (
        <div
            role="status"
            aria-hidden={ready}
            inert={ready}
            className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0b0907] px-6 transition-opacity duration-700 ${ready ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
            <svg viewBox="0 0 120 120" className="w-28 h-28 mb-8" fill="none" aria-hidden="true">
                <circle cx="60" cy="60" r="50" stroke="#e5b869" strokeOpacity="0.2" strokeWidth="5" />
                <circle
                    cx="60" cy="60" r="50" stroke="#e5b869" strokeWidth="5" strokeLinecap="round" pathLength="1"
                    strokeDasharray="1" strokeDashoffset={1 - progress} transform="rotate(-90 60 60)"
                    style={{ transition: 'stroke-dashoffset 400ms var(--ease-out)' }}
                />
                <circle cx="60" cy="60" r="5" fill="#e5b869" />
            </svg>
            <h1 className="font-cinzel text-[#f3d9b1] text-2xl md:text-3xl tracking-wide text-center">Forjando la travesía</h1>
            <p className="mt-3 font-editorial text-sm text-[#cbb893] text-center">{STEPS[step]}</p>
            {onCancel && (
                <button type="button" onClick={onCancel} className="ui-pressable mt-10 min-h-11 px-5 rounded-lg border border-[#e5b869]/30 hover:border-[#e5b869] text-[#cbb893] hover:text-[#fff8eb] font-editorial text-sm cursor-pointer">
                    Volver a la versión liviana
                </button>
            )}
        </div>
    );
}
