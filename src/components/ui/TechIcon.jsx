import React from 'react';

export function TechIcon({ name, className = "w-5 h-5" }) {
    switch (name) {
        case 'react':
            return (
                <svg viewBox="-11.5 -10.23174 23 20.46348" className={className} fill="none">
                    <circle cx="0" cy="0" r="2.05" fill="#00d8ff" />
                    <g stroke="#00d8ff" strokeWidth="1">
                        <ellipse rx="11" ry="4.2" />
                        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
                    </g>
                </svg>
            );
        case 'vite':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M29.5 5.5L16.8 28.2a1 1 0 01-1.6 0L2.5 5.5a1 1 0 01.8-1.5h25.4a1 1 0 01.8 1.5z" fill="url(#vite-grad)" />
                    <path d="M19.8 4l-7.3 13.5 4.2.2-5.7 8.3 10-14.2-4.5-.3 3.3-7.5z" fill="#ffea00" />
                    <defs>
                        <linearGradient id="vite-grad" x1="2.5" y1="4" x2="29.5" y2="28" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#41d1ff" />
                            <stop offset="1" stopColor="#bd34fe" />
                        </linearGradient>
                    </defs>
                </svg>
            );
        case 'threejs':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="currentColor">
                    <path d="M16 2.5l11.5 6.6v13.8L16 29.5 4.5 22.9V9.1L16 2.5zm0 2.5L7 10.2v9.6L16 25l9-5.2v-9.6L16 5z" opacity="0.3" fill="#ffffff" />
                    <path d="M16 5.5l7.5 4.3v8.6L16 22.7 8.5 18.4V9.8L16 5.5z" fill="#ffffff" />
                    <path d="M16 8l5 2.9v5.8L16 19.6 11 16.7v-5.8L16 8z" fill="#000000" />
                </svg>
            );
        case 'nodejs':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M16 2.5l11.5 6.6v13.8L16 29.5 4.5 22.9V9.1L16 2.5z" fill="#339933" />
                    <path d="M16 7.5l7 4v8l-7 4-7-4v-8l7-4z" fill="#ffffff" opacity="0.2" />
                    <path d="M16 11.5a3 3 0 013 3v4a3 3 0 01-6 0v-4a3 3 0 013-3z" fill="#ffffff" />
                </svg>
            );
        case 'tailwind':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="#38bdf8">
                    <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.336 6.182 14.975 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.336 13.382 8.975 12 6.001 12z" />
                </svg>
            );
        case 'python':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M15.8 3c-4.4 0-7.8.6-7.8 3.8v3.2h8v1h-11C2.5 11 1 12.8 1 17.2c0 4.1 1.6 6 5.5 6h2.5v-3.5c0-3.2 2.7-5.7 5.8-5.7h7.2c1.3 0 2.2-.9 2.2-2.2V6.8c0-3.3-3.9-3.8-8.4-3.8zm-2.4 2.2a1.3 1.3 0 110 2.6 1.3 1.3 0 010-2.6z" fill="#3776ab" />
                    <path d="M16.2 29c4.4 0 7.8-.6 7.8-3.8V22h-8v-1h11c2.5 0 4-1.8 4-6.2 0-4.1-1.6-6-5.5-6H23v3.5c0 3.2-2.7 5.7-5.8 5.7H10c-1.3 0-2.2.9-2.2 2.2v5c0 3.3 3.9 3.8 8.4 3.8zm2.4-2.2a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6z" fill="#ffd438" />
                </svg>
            );
        case 'flask':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 3h6M10 9h4M10 3v6l-4 9a2 2 0 001.7 3h8.6a2 2 0 001.7-3l-4-9V3" />
                </svg>
            );
        case 'websockets':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" fillOpacity="0.2" />
                </svg>
            );
        case 'postgresql':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M16 2C9.4 2 4 6.8 4 13.5c0 4.1 2.2 7.7 5.5 9.8v5.2l4.8-2.6c.5.1 1.1.1 1.7.1 6.6 0 12-4.8 12-11.5S22.6 2 16 2z" fill="#336791" />
                    <path d="M16 6.5c-4.2 0-7.5 2.8-7.5 6.5 0 2.2 1.2 4.2 3.2 5.3l-.2 3.2 3-1.6c.5.1 1 .1 1.5.1 4.2 0 7.5-2.8 7.5-6.5S20.2 6.5 16 6.5z" fill="#ffffff" opacity="0.3" />
                </svg>
            );
        case 'git':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M30 14.5L17.5 2a2.1 2.1 0 00-3 0l-12.5 12.5a2.1 2.1 0 000 3L14.5 30a2.1 2.1 0 003 0L30 17.5a2.1 2.1 0 000-3z" fill="#f05032" />
                    <circle cx="11.5" cy="11.5" r="2.2" fill="#ffffff" />
                    <circle cx="20.5" cy="16" r="2.2" fill="#ffffff" />
                    <circle cx="11.5" cy="20.5" r="2.2" fill="#ffffff" />
                    <path d="M11.5 13.7v4.6M13.2 12.8l5.6 2.4" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
            );
        case 'opencv':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M16 3a7 7 0 00-6.1 10.4l3-1.8a3.5 3.5 0 116.2 0l3 1.8A7 7 0 0016 3z" fill="#ff3e3e" />
                    <path d="M8.5 16a7 7 0 006.1 10.4v-3.5a3.5 3.5 0 110-6.9v-3.5A7 7 0 008.5 16z" fill="#22c55e" />
                    <path d="M23.5 16a7 7 0 01-6.1 10.4v-3.5a3.5 3.5 0 100-6.9v-3.5A7 7 0 0123.5 16z" fill="#3b82f6" />
                </svg>
            );
        case 'cpp':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M16 2.5l11.5 6.6v13.8L16 29.5 4.5 22.9V9.1L16 2.5z" fill="#00599c" />
                    <path d="M16 9a7 7 0 100 14 7 7 0 000-14zm0 3.2a3.8 3.8 0 110 7.6 3.8 3.8 0 010-7.6z" fill="#ffffff" />
                    <path d="M23.2 15.2h1.4v-1.4h1.1v1.4h1.4v1.1h-1.4v1.4h-1.1v-1.4h-1.4v-1.1z" fill="#659ad2" />
                </svg>
            );
        case 'ai':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="none">
                    <path d="M12 2l2.2 6.2L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.8L12 2z" fill="url(#ai-grad)" />
                    <circle cx="19" cy="18.5" r="1.5" fill="#e879f9" />
                    <defs>
                        <linearGradient id="ai-grad" x1="3.5" y1="2" x2="20.5" y2="18.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#c084fc" />
                            <stop offset="1" stopColor="#f472b6" />
                        </linearGradient>
                    </defs>
                </svg>
            );
        case 'pandas':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <rect x="8" y="4" width="3.5" height="9" rx="1" fill="#e2e8f0" />
                    <rect x="8" y="16" width="3.5" height="3.5" rx="1" fill="#ffca00" />
                    <rect x="8" y="22" width="3.5" height="6" rx="1" fill="#e2e8f0" />
                    <rect x="14.2" y="11" width="3.5" height="10" rx="1" fill="#38bdf8" />
                    <rect x="20.5" y="4" width="3.5" height="6" rx="1" fill="#e2e8f0" />
                    <rect x="20.5" y="12.5" width="3.5" height="3.5" rx="1" fill="#e70488" />
                    <rect x="20.5" y="18.5" width="3.5" height="9.5" rx="1" fill="#e2e8f0" />
                </svg>
            );
        case 'github':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
            );
        case 'javascript':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <rect x="3" y="3" width="26" height="26" rx="4" fill="#f7df1e" />
                    <path d="M16.5 23.2c.5.9 1.2 1.6 2.5 1.6 1.1 0 1.8-.5 1.8-1.3 0-.9-.7-1.3-2-1.8l-.7-.3c-2-.8-3.3-1.9-3.3-4.1 0-2 1.6-3.6 4-3.6 1.7 0 3 .6 3.9 2.2l-2.1 1.4c-.5-.8-1-1.2-1.8-1.2-.8 0-1.3.5-1.3 1.2 0 .8.5 1.1 1.7 1.7l.7.3c2.3 1 3.6 2 3.6 4.3 0 2.5-1.9 3.8-4.5 3.8-2.5 0-4.1-1.2-4.9-2.8l2.4-1.4zm-6.7.2c.4.8.9 1.4 1.8 1.4.9 0 1.4-.4 1.4-1.7V14h2.6v9.2c0 2.8-1.6 4-4 4-2.1 0-3.4-1.1-4-2.5l2.2-1.3z" fill="#111827" />
                </svg>
            );
        case 'typescript':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <rect x="3" y="3" width="26" height="26" rx="4" fill="#3178c6" />
                    <path d="M17.8 16.2h-3.2V26h-2.5v-9.8H9v-2.1h8.8v2.1zm2.1 7.6c.6.5 1.5.9 2.5.9 1.1 0 1.7-.4 1.7-1.1 0-.7-.5-1-1.8-1.5l-.8-.3c-1.9-.7-3-1.6-3-3.4 0-1.9 1.5-3.2 3.8-3.2 1.4 0 2.5.4 3.3 1.1l-1.2 1.8c-.6-.4-1.3-.7-2.1-.7-.9 0-1.5.4-1.5 1 0 .7.5.9 1.7 1.4l.8.3c2 .8 3.1 1.7 3.1 3.6 0 2.1-1.6 3.4-4.1 3.4-1.6 0-3-.5-3.9-1.3l1.5-2z" fill="#ffffff" />
                </svg>
            );
        case 'mongodb':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M16.2 3.2c-.3-.4-.4-.4-.7 0-1.6 2.2-6.5 6.8-6.5 13.3 0 5.3 3.7 9.1 6.2 10.6l.5 2.4h1l.4-2.4c2.5-1.5 6.1-5.3 6.1-10.6 0-6.5-5-11.1-7-13.3z" fill="#47a248" />
                    <path d="M16 5.5v21.6" stroke="#b8e994" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
                </svg>
            );
        case 'mysql':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <ellipse cx="16" cy="8.5" rx="9.5" ry="3.8" fill="#00758f" />
                    <path d="M6.5 8.5v5.8c0 2.1 4.2 3.8 9.5 3.8s9.5-1.7 9.5-3.8V8.5" stroke="#00758f" strokeWidth="2.2" fill="#00758f" fillOpacity="0.25" />
                    <path d="M6.5 14.3v5.8c0 2.1 4.2 3.8 9.5 3.8s9.5-1.7 9.5-3.8v-5.8" stroke="#f29111" strokeWidth="2.2" />
                    <path d="M6.5 20.1v4.2c0 2.1 4.2 3.8 9.5 3.8s9.5-1.7 9.5-3.8v-4.2" stroke="#00758f" strokeWidth="2.2" />
                </svg>
            );
        case 'html5':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M5 4h22l-2 21.5L16 28l-9-2.5L5 4z" fill="#e34f26" />
                    <path d="M16 6v20l7.3-2L25 6H16z" fill="#ef652a" />
                    <path d="M16 12.5h-4.8l-.3-3.2H16V6.2H7.6l.9 9.5H16v-3.2zm0 8.5l-3.7-1-.2-2.6H9l.4 5 6.6 1.8V21z" fill="#ebebeb" />
                    <path d="M16 12.5v3.2h4l-.4 4.3-3.6 1v3.2l6.6-1.8.8-9.9H16zm0-6.3v3.1h7.9l.3-3.1H16z" fill="#ffffff" />
                </svg>
            );
        case 'css3':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M5 4h22l-2 21.5L16 28l-9-2.5L5 4z" fill="#1572b6" />
                    <path d="M16 6v20l7.3-2L25 6H16z" fill="#33a9dc" />
                    <path d="M16 12.5h-4.5l-.2-3H16V6.3H8l.8 9.2H16v-3zm0 8.6l-3.6-1-.2-2.5H9.1l.4 4.9 6.5 1.8v-3.2z" fill="#ebebeb" />
                    <path d="M16 12.5v3h3.9l-.4 4.5-3.5 1v3.2l6.5-1.8.9-9.9H16zm0-6.2v3.2h7.8l.3-3.2H16z" fill="#ffffff" />
                </svg>
            );
        case 'vscode':
            return (
                <svg viewBox="0 0 32 32" className={className} fill="none">
                    <path d="M23.5 3.5l5 2.4v20.2l-5 2.4-12.3-11.2L5.6 21.6 3.5 20V12l2.1-1.6 5.6 4.3L23.5 3.5z" fill="#007acc" />
                    <path d="M23.5 3.5l5 2.4v20.2l-5 2.4V3.5z" fill="#1f9cf0" />
                    <path d="M13.5 16l10-7.5v15l-10-7.5z" fill="#0065a9" opacity="0.7" />
                </svg>
            );
        case 'claudecode':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="#d97757">
                    <path d="M21 10.5h3v3h-3v3h-1.5v3H18v-3h-1.5v3H15v-3H9v3H7.5v-3H6v3H4.5v-3H3v-3H0v-3h3v-6h18Zm-15 0h1.5v-3H6Zm10.5 0H18v-3h-1.5z" />
                </svg>
            );
        case 'antigravity':
            return (
                <svg viewBox="0 0 24 24" className={className}>
                    <defs>
                        <linearGradient id="antigravity-arc" x1="2" y1="20" x2="22" y2="20" gradientUnits="userSpaceOnUse">
                            <stop offset="0" stopColor="#3186ff" />
                            <stop offset="0.25" stopColor="#00b95c" />
                            <stop offset="0.48" stopColor="#fbbc04" />
                            <stop offset="0.7" stopColor="#fc413d" />
                            <stop offset="1" stopColor="#749bff" />
                        </linearGradient>
                    </defs>
                    <path fill="url(#antigravity-arc)" d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg viewBox="0 0 24 24" className={className} fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
            );
        default:
            return null;
    }
}

