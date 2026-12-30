import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * PRELOADER DE LA TIERRA MEDIA (Contador 000 -> 100 con el Anillo Único y el Árbol Blanco, 0 imágenes externas)
 */
export function MiddleEarthPreloader() {
    const [count, setCount] = useState(4);
    const [done, setDone] = useState(false);

    useEffect(() => {
        let frame;
        const start = performance.now();
        const duration = 780;

        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setCount(Math.min(100, Math.round(eased * 100)));
            if (t < 1) {
                frame = requestAnimationFrame(tick);
            } else {
                setTimeout(() => setDone(true), 150);
            }
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, []);

    if (done) return null;

    return (
        <div
            className={`fixed inset-0 z-[120] bg-[#070504] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
                count >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
        >
            <svg viewBox="0 0 160 160" className="w-24 h-24 mb-6 text-[#e5b869]" fill="none">
                <circle cx="80" cy="80" r="62" stroke="rgba(229, 184, 105, 0.14)" strokeWidth="1.5" />
                <circle
                    cx="80"
                    cy="80"
                    r="62"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={390}
                    strokeDashoffset={390 * (1 - count / 100)}
                    transform="rotate(-90 80 80)"
                />
                <circle
                    cx="80"
                    cy="80"
                    r="50"
                    stroke="rgba(255, 154, 60, 0.35)"
                    strokeWidth="0.9"
                    strokeDasharray="3 5"
                />
                <path
                    d="M80 105 V66 M80 86 Q66 77 58 66 M80 86 Q94 77 102 66 M80 75 Q70 66 65 56 M80 75 Q90 66 95 56"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity={0.35 + (count / 100) * 0.65}
                />
            </svg>

            <p className="font-cinzel text-sm md:text-base tracking-[0.34em] text-[#f3d9b1] uppercase text-center">
                Ignacio Bruzzesi
            </p>
            <span className="font-mono-tech text-[11px] tracking-[0.28em] text-[#a19078] uppercase mt-1.5">
                Crónicas de la Tierra Media
            </span>
            <span className="font-mono-tech text-xs tabular-nums text-[#e5b869] tracking-[0.24em] mt-5">
                {String(count).padStart(3, '0')}
            </span>
        </div>
    );
}

/**
 * EFECTO TÁCTIL 2D GEOMÉTRICO (Sello del Anillo & Estrella de Eärendil al hacer clic, CERO chispas sueltas)
 */
export const EditorialClickFXCanvas = React.memo(function EditorialClickFXCanvas() {
    const canvasRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (shouldReduceMotion) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 1.75);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const seals = [];

        const onPointerDown = (e) => {
            const isInteractive = Boolean(
                e.target?.closest?.('button, a, [data-fx], input, textarea')
            );
            seals.push({
                x: e.clientX,
                y: e.clientY,
                t: 0,
                speed: isInteractive ? 0.036 : 0.048,
                maxR: isInteractive ? 54 : 34,
                rot: Math.random() * Math.PI * 0.5,
                interactive: isInteractive,
            });
        };

        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

        let rafId;
        const render = () => {
            ctx.clearRect(0, 0, width, height);
            if (seals.length) {
                ctx.save();
                for (let i = seals.length - 1; i >= 0; i--) {
                    const s = seals[i];
                    s.t += s.speed;
                    if (s.t >= 1) {
                        seals.splice(i, 1);
                        continue;
                    }

                    const eased = 1 - Math.pow(1 - s.t, 3);
                    const alpha = (1 - s.t) * (s.interactive ? 0.9 : 0.55);
                    const r = 8 + eased * s.maxR;

                    ctx.save();
                    ctx.translate(s.x, s.y);

                    ctx.globalAlpha = alpha;
                    ctx.strokeStyle = '#e5b869';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.save();
                    ctx.rotate(s.rot + eased * 0.55);
                    ctx.globalAlpha = alpha * 0.8;
                    ctx.setLineDash([5, 4]);
                    ctx.strokeStyle = '#ff9a3c';
                    ctx.lineWidth = 1.1;
                    ctx.beginPath();
                    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();

                    ctx.rotate(s.rot - eased * 0.35);
                    ctx.setLineDash([]);
                    ctx.fillStyle = '#f3d9b1';
                    ctx.globalAlpha = alpha * 0.85;
                    for (let k = 0; k < 4; k++) {
                        ctx.rotate(Math.PI / 2);
                        const tip = r + 5;
                        const base = r * 0.78;
                        ctx.beginPath();
                        ctx.moveTo(0, -base);
                        ctx.lineTo(2.4, -(base + tip) * 0.5);
                        ctx.lineTo(0, -tip);
                        ctx.lineTo(-2.4, -(base + tip) * 0.5);
                        ctx.closePath();
                        ctx.fill();
                    }

                    ctx.restore();
                }
                ctx.restore();
            }
            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointerdown', onPointerDown, { capture: true });
        };
    }, [shouldReduceMotion]);

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none fixed inset-0 z-[90]"
            aria-hidden="true"
        />
    );
});
