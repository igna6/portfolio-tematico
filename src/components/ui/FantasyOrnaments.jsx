import React from 'react';

/**
 * Ornamento esquinero filigrana estilo Tierra Media para enmarcar tarjetas principales
 */
export const CardFiligreeCorners = ({ colorClass = 'text-amber-400/55' }) => (
    <>
        <svg viewBox="0 0 24 24" className={`pointer-events-none absolute top-3 left-3 w-4 h-4 ${colorClass}`} fill="none" aria-hidden="true">
            <path d="M1 15V3a2 2 0 012-2h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="4.5" cy="4.5" r="1.2" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className={`pointer-events-none absolute top-3 right-3 w-4 h-4 -scale-x-100 ${colorClass}`} fill="none" aria-hidden="true">
            <path d="M1 15V3a2 2 0 012-2h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="4.5" cy="4.5" r="1.2" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className={`pointer-events-none absolute bottom-3 left-3 w-4 h-4 -scale-y-100 ${colorClass}`} fill="none" aria-hidden="true">
            <path d="M1 15V3a2 2 0 012-2h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="4.5" cy="4.5" r="1.2" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className={`pointer-events-none absolute bottom-3 right-3 w-4 h-4 -scale-100 ${colorClass}`} fill="none" aria-hidden="true">
            <path d="M1 15V3a2 2 0 012-2h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="4.5" cy="4.5" r="1.2" fill="currentColor" />
        </svg>
    </>
);

/**
 * Divisor ornamental centrado para encabezados de capítulos
 */
export const ChapterOrnamentRule = ({ colorClass = 'text-amber-400/75' }) => (
    <div className={`flex items-center justify-center gap-3 my-2 ${colorClass}`} aria-hidden="true">
        <span className="h-px w-12 md:w-20 bg-gradient-to-r from-transparent to-current" />
        <span className="w-1.5 h-1.5 rotate-45 bg-current shadow-[0_0_8px_currentColor]" />
        <span className="h-px w-12 md:w-20 bg-gradient-to-l from-transparent to-current" />
    </div>
);

/**
 * Ornamento geométrico enano estilo Erebor
 */
export const DwarvenCrestSvg = ({ drawT = 1, className = 'w-44 h-5 mx-auto mb-3 text-amber-400/90' }) => {
    const dashLength = 200;
    return (
        <svg viewBox="0 0 180 20" className={className} fill="none" aria-hidden="true">
            <path
                d="M5 10h62l8-6 15 12 15-12 8 6h62"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dashLength}
                strokeDashoffset={dashLength * (1 - drawT)}
            />
            <circle cx="90" cy="10" r="2.6" fill="currentColor" style={{ opacity: drawT }} />
        </svg>
    );
};
