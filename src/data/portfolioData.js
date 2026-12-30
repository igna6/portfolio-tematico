// 📌 DATOS COMPARTIDOS ENTRE LA VERSIÓN LIVIANA (2D) Y LA TRAVESÍA INMERSIVA (3D)

export const PROFILE_DATA = {
    name: "Ignacio Bruzzesi",
    monogram: "IB.",
    university: "UTN Rosario · Ingeniería en Sistemas de Información",
    role: "Desarrollador Full Stack",
    bio: "Desarrollador Full Stack enfocado en arquitecturas escalables con JavaScript, React y Node.js, integrando visualización de datos y experiencias 3D interactivas.",
    email: "ignacio6bruzzesi@gmail.com",
    linkedin: "https://www.linkedin.com/in/ignaciobruzzesi/",
    github: "https://github.com/igna6"
};

export const SKILLS_DATA = [
    { title: "JavaScript", group: "frontend", category: "LENGUAJE WEB", iconName: "javascript", level: 92, accent: "from-yellow-500/20 to-amber-500/20", bar: "from-yellow-400 to-amber-500", color: "text-yellow-300", border: "hover:border-yellow-400/60" },
    { title: "TypeScript", group: "frontend", category: "TIPADO FUERTE", iconName: "typescript", level: 86, accent: "from-blue-500/20 to-sky-500/20", bar: "from-blue-400 to-sky-500", color: "text-sky-300", border: "hover:border-sky-400/60" },
    { title: "React 19 / Vite", group: "frontend", category: "FRONTEND CORE", iconName: "react", level: 92, accent: "from-cyan-500/20 to-blue-500/20", bar: "from-cyan-400 to-blue-500", color: "text-cyan-300", border: "hover:border-cyan-400/60" },
    { title: "HTML5", group: "frontend", category: "ESTRUCTURA WEB", iconName: "html5", level: 95, accent: "from-orange-500/20 to-red-500/20", bar: "from-orange-400 to-red-500", color: "text-orange-300", border: "hover:border-orange-400/60" },
    { title: "CSS3 / Tailwind", group: "frontend", category: "DISEÑO & ESTILOS", iconName: "css3", level: 91, accent: "from-sky-500/20 to-blue-600/20", bar: "from-sky-400 to-blue-500", color: "text-blue-300", border: "hover:border-blue-400/60" },
    { title: "Node.js / Express", group: "backend", category: "BACKEND ENGINE", iconName: "nodejs", level: 90, accent: "from-emerald-500/20 to-green-500/20", bar: "from-emerald-400 to-green-500", color: "text-emerald-300", border: "hover:border-emerald-400/60" },
    { title: "Python / Pandas", group: "backend", category: "DATA WRANGLING", iconName: "python", level: 84, accent: "from-amber-500/20 to-yellow-500/20", bar: "from-amber-400 to-yellow-400", color: "text-amber-300", border: "hover:border-amber-400/60" },
    { title: "C++ / POO", group: "core", category: "ALGORITMOS", iconName: "cpp", level: 82, accent: "from-sky-500/20 to-blue-600/20", bar: "from-sky-400 to-blue-500", color: "text-sky-300", border: "hover:border-sky-400/60" },
    { title: "MongoDB", group: "backend", category: "BASE NOSQL", iconName: "mongodb", level: 84, accent: "from-green-500/20 to-emerald-600/20", bar: "from-green-400 to-emerald-500", color: "text-green-300", border: "hover:border-green-400/60" },
    { title: "MySQL / PostgreSQL", group: "backend", category: "BASES SQL", iconName: "mysql", level: 86, accent: "from-cyan-600/20 to-amber-500/20", bar: "from-cyan-400 to-amber-400", color: "text-cyan-300", border: "hover:border-cyan-400/60" },
    { title: "Three.js / R3F", group: "core", category: "3D & SHADERS", iconName: "threejs", level: 85, accent: "from-purple-500/20 to-indigo-500/20", bar: "from-purple-400 to-indigo-500", color: "text-purple-300", border: "hover:border-purple-400/60" },
    { title: "WebSockets / REST", group: "backend", category: "REAL-TIME SYNC", iconName: "websockets", level: 88, accent: "from-orange-500/20 to-red-500/20", bar: "from-orange-400 to-amber-500", color: "text-orange-300", border: "hover:border-orange-400/60" },
    { title: "OpenCV / NumPy", group: "core", category: "VISIÓN 3D", iconName: "opencv", level: 78, accent: "from-teal-500/20 to-cyan-500/20", bar: "from-teal-400 to-cyan-400", color: "text-teal-300", border: "hover:border-teal-400/60" },
    { title: "Git & GitHub", group: "core", category: "CI/CD & CONTROL", iconName: "git", level: 91, accent: "from-rose-500/20 to-orange-500/20", bar: "from-rose-400 to-orange-400", color: "text-rose-300", border: "hover:border-rose-400/60" },
    { title: "VS Code", group: "core", category: "ENTORNO IDE", iconName: "vscode", level: 94, accent: "from-blue-500/20 to-cyan-500/20", bar: "from-blue-400 to-cyan-400", color: "text-sky-300", border: "hover:border-sky-400/60" },
    // Sin `level`: se muestra "En uso". Para mostrar un porcentaje, agregar level: 0 a 100
    { title: "Claude Code", group: "ia", category: "AGENTE DE CÓDIGO", iconName: "claudecode", accent: "from-orange-500/20 to-amber-500/20", bar: "from-orange-400 to-amber-400", color: "text-orange-300", border: "hover:border-orange-400/60" },
    { title: "Antigravity", group: "ia", category: "IDE CON AGENTES", iconName: "antigravity", accent: "from-blue-500/20 to-emerald-500/20", bar: "from-blue-400 to-emerald-400", color: "text-sky-300", border: "hover:border-sky-400/60" },
];

export const SKILL_FILTERS = [
    { id: 'all', label: `Todas (${SKILLS_DATA.length})` },
    { id: 'frontend', label: 'Frontend' },
    { id: 'backend', label: 'Backend & Data' },
    { id: 'core', label: '3D & Core' },
    { id: 'ia', label: 'IA' },
];

export const PROJECTS_DATA = [
    {
        badge: "Tienda Online",
        status: "En línea",
        statusDot: "bg-emerald-400",
        year: "2026",
        title: "ElectroMundo Hogar",
        image: "projects/electromundo.webp",
        desc: "Tienda de electrodomésticos, climatización y tecnología con buscador, carrito y pedidos coordinados por WhatsApp.",
        bannerGradient: "from-cyan-500/35 via-amber-500/15 to-transparent",
        techs: [
            { label: "React", icon: "react", style: "bg-cyan-950/70 text-cyan-300 border-cyan-700/50" },
            { label: "API REST", icon: "websockets", style: "bg-amber-950/70 text-amber-300 border-amber-700/50" },
        ],
        linkLabel: "Visitar Tienda",
        href: "https://electromundohogar.com.ar/"
    },
    {
        badge: "App de Entrenamiento",
        status: "En línea",
        statusDot: "bg-emerald-400",
        year: "2026",
        title: "Maratón 42K Tracker",
        image: "projects/maraton-42k.webp",
        desc: "Plan de 26 semanas hacia los 42K con planificador, zonas de ritmo, logros, coach con IA e importación de archivos .FIT.",
        bannerGradient: "from-blue-500/35 via-slate-500/15 to-transparent",
        techs: [
            { label: "React", icon: "react", style: "bg-cyan-950/70 text-cyan-300 border-cyan-700/50" },
            { label: "Firebase", icon: "ai", style: "bg-orange-950/70 text-orange-300 border-orange-700/50" },
        ],
        linkLabel: "Abrir App",
        href: "https://maraton-42k-tracker.vercel.app/"
    },
    {
        badge: "Plataforma Web en Vivo",
        status: "En línea",
        statusDot: "bg-emerald-400",
        year: "2026",
        title: "KICK Chat Giveaway",
        image: "projects/kick-giveaway.webp",
        desc: "Aplicación interactiva para gestionar sorteos en tiempo real sincronizando el chat en vivo de Kick mediante WebSockets para alta concurrencia.",
        bannerGradient: "from-emerald-500/35 via-teal-500/15 to-transparent",
        techs: [
            { label: "React", icon: "react", style: "bg-cyan-950/70 text-cyan-300 border-cyan-700/50" },
            { label: "Node.js", icon: "nodejs", style: "bg-emerald-950/70 text-emerald-300 border-emerald-700/50" },
            { label: "WebSockets", icon: "websockets", style: "bg-amber-950/70 text-amber-300 border-amber-700/50" },
        ],
        linkLabel: "Abrir App",
        href: "https://app-sorteos-three.vercel.app/"
    },
    {
        badge: "Simulador Financiero",
        status: "Código Disponible",
        statusDot: "bg-cyan-400",
        year: "2026",
        title: "InnovaTrade Simulator",
        image: "projects/innovatrade.webp",
        desc: "Plataforma bursátil con pipeline de datos en Python Pandas, consumo de Yahoo Finance API y Data Wrangling para análisis de mercado.",
        bannerGradient: "from-amber-500/30 via-emerald-500/15 to-transparent",
        techs: [
            { label: "Python", icon: "python", style: "bg-blue-950/70 text-blue-300 border-blue-700/50" },
            { label: "Pandas", icon: "pandas", style: "bg-amber-950/70 text-amber-300 border-amber-700/50" },
            { label: "SQL", icon: "postgresql", style: "bg-indigo-950/70 text-indigo-300 border-indigo-700/50" },
        ],
        linkLabel: "Ver Código",
        href: "https://github.com/igna6/tpi-soporte-2026-grupo15"
    }
];
