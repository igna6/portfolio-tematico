import './saga.css';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScroll } from '@react-three/drei';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Compass, Feather, Mail, Map as MapIcon, MapPin } from 'lucide-react';
import { scrollStore } from '../3d/scrollStore';
import { CHAPTERS, MAP_END, TRAVEL, projectAt, projectStop } from '../3d/timeline';
import { PROFILE_DATA, PROJECTS_DATA, SKILLS_DATA, SKILL_FILTERS } from '../../data/portfolioData';
import { MapIntro } from './MapIntro';
import { TechIcon } from './TechIcon';

const NAV = [{ id: 'map', label: 'Mapa', stop: 0 }, ...CHAPTERS];
// El rol ya encabeza la tarjeta: la bio arranca directo en el enfoque
const BIO = PROFILE_DATA.bio.replace(`${PROFILE_DATA.role} enfocado`, 'Enfocado');
const stopOf = (id) => CHAPTERS.find((c) => c.id === id).stop;

/** Lo único que React necesita saber del scroll. Cambia un puñado de veces en todo el viaje */
function readView(u) {
    const card = CHAPTERS.findIndex((c) => u >= c.ui[0] && u <= c.ui[1]);
    const nav = u < MAP_END ? 0 : 1 + CHAPTERS.findIndex((c, i) => i === CHAPTERS.length - 1 || u < c.to);
    return { card: card < 0 ? null : CHAPTERS[card].id, nav, project: projectAt(u) };
}
function useView() {
    const [view, setView] = useState(() => readView(scrollStore.u));
    useEffect(() => scrollStore.subscribe((u) => {
        const next = readView(u);
        setView((v) => (v.card === next.card && v.nav === next.nav && v.project === next.project ? v : next));
    }), []);
    return view;
}

/** Tarjeta de capítulo: entra y sale con CSS, a un costado para dejar ver la escena */
function Saga({ show, side = 'left', tone, className = '', label, children }) {
    return (
        <section
            aria-label={label}
            aria-hidden={!show}
            inert={!show}
            data-show={show}
            data-side={side}
            data-tone={tone}
            className={`saga-stage ${className}`}
        >
            <article className="saga-card">
                <span className="saga-corners" aria-hidden="true" />
                {children}
            </article>
        </section>
    );
}

const Continue = ({ to, children }) => (
    <button type="button" onClick={() => scrollStore.goTo(to)} className="saga-next">
        <span>{children}</span>
        <ChevronDown className="w-4 h-4" />
    </button>
);

function HeroCard({ show }) {
    return (
        <Saga show={show} tone="shire" label="Presentación">
            <p className="saga-kicker">Capítulo I · La Comarca</p>
            <h1 className="saga-title saga-title-xl">{PROFILE_DATA.name}</h1>
            <p className="saga-role">{PROFILE_DATA.role}</p>
            <p className="saga-text saga-hide-short">{BIO}</p>
            <p className="saga-meta"><MapPin className="w-4 h-4 shrink-0" />{PROFILE_DATA.university}</p>
            <div className="saga-actions">
                <a className="saga-btn" href={`mailto:${PROFILE_DATA.email}`}><Mail className="w-4 h-4" />Escribirme</a>
                <a className="saga-btn-quiet" href={PROFILE_DATA.linkedin} target="_blank" rel="noreferrer"><TechIcon name="linkedin" className="w-4 h-4" />LinkedIn</a>
                <a className="saga-btn-quiet" href={PROFILE_DATA.github} target="_blank" rel="noreferrer"><TechIcon name="github" className="w-4 h-4" />GitHub</a>
            </div>
            <Continue to={stopOf('forest')}>Ver proyectos</Continue>
        </Saga>
    );
}

function ProjectCard({ project, index, show }) {
    const total = PROJECTS_DATA.length, last = index === total - 1;
    return (
        <Saga show={show} side={index % 2 ? 'right' : 'left'} tone="forest" label={project.title}>
            <div className="saga-row">
                <p className="saga-kicker">{project.badge}</p>
                <p className="saga-count">{index + 1} / {total}</p>
            </div>
            <h2 className="saga-title">{project.title}</h2>
            <p className="saga-meta"><span className={`w-2 h-2 rounded-full ${project.statusDot}`} />{project.status} · {project.year}</p>
            <p className="saga-text saga-clamp">{project.desc}</p>
            <ul className="saga-tags">
                {project.techs.map((t) => <li key={t.label}><TechIcon name={t.icon} className="w-4 h-4" />{t.label}</li>)}
            </ul>
            <div className="saga-actions">
                <a className="saga-btn" href={project.href} target="_blank" rel="noreferrer">{project.linkLabel}<ArrowUpRight className="w-4 h-4" /></a>
                <span className="saga-arrows">
                    <button type="button" aria-label="Proyecto anterior" disabled={index === 0} onClick={() => scrollStore.goTo(projectStop(index - 1))}><ChevronLeft className="w-5 h-5" /></button>
                    <button type="button" aria-label={last ? 'Ir a habilidades' : 'Proyecto siguiente'} onClick={() => scrollStore.goTo(last ? stopOf('moria') : projectStop(index + 1))}><ChevronRight className="w-5 h-5" /></button>
                </span>
            </div>
        </Saga>
    );
}

function SkillsCard({ show }) {
    const [filter, setFilter] = useState('all');
    return (
        <Saga show={show} tone="moria" className="saga-wide" label="Habilidades">
            <p className="saga-kicker">Capítulo III · Las Minas de Moria</p>
            <h2 className="saga-title">Forja técnica</h2>
            <div className="saga-filters" role="group" aria-label="Filtrar habilidades">
                {SKILL_FILTERS.map((f) => (
                    <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
                ))}
            </div>
            <ul className="saga-skills">
                {SKILLS_DATA.map((s, i) => (
                    <li key={s.title} data-dim={filter !== 'all' && s.group !== filter} style={{ '--i': i, '--lv': (s.level ?? 0) / 100 }}>
                        <TechIcon name={s.iconName} className="w-5 h-5 shrink-0" />
                        <span className="saga-skill-name">{s.title}</span>
                        <span className="saga-skill-lv">{s.level == null ? 'En uso' : `${s.level}%`}</span>
                        {s.level != null && <i aria-hidden="true" />}
                    </li>
                ))}
            </ul>
            <Continue to={stopOf('erebor')}>Llegar a Erebor</Continue>
        </Saga>
    );
}

function ContactCard({ show }) {
    return (
        <Saga show={show} tone="erebor" label="Contacto">
            <p className="saga-kicker">Capítulo IV · Erebor</p>
            <h2 className="saga-title saga-title-xl">El salón del trono</h2>
            <p className="saga-text">La travesía llegó a su destino. ¿Tenés un proyecto, un desafío técnico o una idea para forjar juntos?</p>
            <a className="saga-btn saga-btn-full" href={`mailto:${PROFILE_DATA.email}`}><Mail className="w-4 h-4" />Iniciar conversación</a>
            <p className="saga-meta saga-mail">{PROFILE_DATA.email}</p>
            <div className="saga-actions">
                <a className="saga-btn-quiet" href={PROFILE_DATA.linkedin} target="_blank" rel="noreferrer"><TechIcon name="linkedin" className="w-4 h-4" />LinkedIn</a>
                <a className="saga-btn-quiet" href={PROFILE_DATA.github} target="_blank" rel="noreferrer"><TechIcon name="github" className="w-4 h-4" />GitHub</a>
            </div>
            <button type="button" className="saga-next" onClick={() => scrollStore.goTo(0)}><Compass className="w-4 h-4" /><span>Volver al mapa</span></button>
        </Saga>
    );
}

export const OverlayUI = ({ onExit3D }) => {
    const scroll = useScroll();
    const { card, nav, project } = useView();
    const bar = useRef(null);

    useEffect(() => scrollStore.subscribe((u) => {
        if (bar.current) bar.current.style.transform = `scaleX(${(u / TRAVEL).toFixed(4)})`;
    }), []);

    const projects = useMemo(() => PROJECTS_DATA.map((p, i) => ({ p, i })), []);
    if (!scroll?.fixed) return null;

    return createPortal(
        <div className="saga-ui">
            <MapIntro />

            <HeroCard show={card === 'shire'} />
            {projects.map(({ p, i }) => <ProjectCard key={p.title} project={p} index={i} show={card === 'forest' && project === i} />)}
            <SkillsCard show={card === 'moria'} />
            <ContactCard show={card === 'erebor'} />

            <header className="saga-bar">
                <button type="button" className="saga-logo" onClick={() => scrollStore.goTo(0)} aria-label="Volver al mapa">{PROFILE_DATA.monogram}</button>
                <nav aria-label="Capítulos">
                    {NAV.map((n, i) => (
                        <button key={n.id} type="button" aria-current={i === nav ? 'step' : undefined} onClick={() => scrollStore.goTo(n.stop)}>
                            {i === 0 ? <MapIcon className="w-4 h-4" aria-label="Mapa" /> : <><b>{n.label.split(' · ')[0]}</b><span>{n.label.split(' · ')[1]}</span></>}
                        </button>
                    ))}
                    <i ref={bar} aria-hidden="true" />
                </nav>
                {onExit3D && (
                    <button type="button" className="saga-exit" onClick={onExit3D} title="Volver a la versión liviana 2D" aria-label="Versión liviana">
                        <Feather className="w-4 h-4" /><span>Versión liviana</span>
                    </button>
                )}
            </header>
        </div>,
        scroll.fixed
    );
};
