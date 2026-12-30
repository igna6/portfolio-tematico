import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import { scrollStore } from './scrollStore';
import { CHAPTERS, FADE, TRAVEL, chapterAt } from './timeline';
import { LOW, REDUCED, bakeEnvironment, uTime } from './world/materials';
import { clamp01, lerp } from './world/kit';
import { buildShire } from './world/shire';
import { buildForest } from './world/forest';
import { buildMoria } from './world/moria';
import { buildErebor } from './world/erebor';

const BUILDERS = [buildShire, buildForest, buildMoria, buildErebor];
const LAMPS = 4;
const damp = THREE.MathUtils.damp;
const nextFrame = () => new Promise((r) => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, 0); }); });

/** Interpola los fotogramas clave de cámara con arranque y frenado suaves */
function sampleCamera(keys, t, pos, look) {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    const a = keys[i], b = keys[i + 1];
    let k = clamp01((t - a.t) / (b.t - a.t));
    k = k * k * (3 - 2 * k);
    pos.set(lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k), lerp(a.p[2], b.p[2], k));
    look.set(lerp(a.l[0], b.l[0], k), lerp(a.l[1], b.l[1], k), lerp(a.l[2], b.l[2], k));
    return lerp(a.s, b.s, k);
}

export function World({ curtainRef, onProgress, onReady }) {
    const { gl, scene, camera } = useThree();
    const scroll = useScroll();
    const root = useRef();
    const hemi = useRef();
    const sun = useRef();
    const lamps = useRef([]);
    const biomes = useRef([]);
    const live = useRef({ target: 0, u: 0, active: -1, ready: false, pointer: [0, 0], px: 0, py: 0, shift: 0, view: '' });
    const tmp = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3(), look: new THREE.Vector3(), pos: new THREE.Vector3(), dir: new THREE.Vector3() }), []);

    /** Aplica luz, niebla y reflejos de un bioma. La cantidad de luces nunca cambia: no se recompilan shaders */
    const activate = useMemo(() => (i) => {
        const b = biomes.current[i];
        biomes.current.forEach((x, j) => { if (x) x.group.visible = i === j; });
        scene.fog.color.set(b.fog[0]);
        scene.fog.density = b.fog[1];
        scene.background.set(b.fog[0]);
        scene.environment = b.envMap;
        scene.environmentIntensity = b.envK;
        gl.toneMappingExposure = b.exposure;
        hemi.current.color.set(b.hemi[0]);
        hemi.current.groundColor.set(b.hemi[1]);
        // Sin reflejos en calidad baja, el cielo aporta la luz que falta
        hemi.current.intensity = b.hemi[2] * (LOW ? 1.45 : 1);
        const s = sun.current, cam = s.shadow.camera;
        s.color.set(b.sun.c);
        s.intensity = b.sun.k;
        s.target.position.set(...b.sun.at);
        s.position.set(...b.sun.at).addScaledVector(tmp.dir.set(...b.sun.dir).normalize(), 32);
        s.target.updateMatrixWorld();
        cam.left = cam.bottom = -b.sun.size;
        cam.right = cam.top = b.sun.size;
        cam.updateProjectionMatrix();
        for (let j = 0; j < LAMPS; j++) {
            const l = lamps.current[j], d = b.points[j];
            l.intensity = d ? d.k : 0;
            l.userData.k = d ? d.k : 0;
            l.userData.f = d?.flicker || 0;
            if (d) { l.position.set(...d.p); l.color.set(d.c); l.distance = d.d; }
        }
        // Sombras horneadas: el mapa se dibuja una sola vez por bioma
        gl.shadowMap.needsUpdate = true;
    }, [gl, scene, tmp]);

    // Modela y precalienta un bioma por cuadro, para que la barra de carga avance de verdad
    useEffect(() => {
        let cancelled = false;
        const st = live.current;
        gl.shadowMap.autoUpdate = false;
        (async () => {
            for (let i = 0; i < BUILDERS.length; i++) {
                await nextFrame();
                if (cancelled) return;
                const b = BUILDERS[i]({ gl });
                b.envMap = bakeEnvironment(gl, b.env);
                biomes.current[i] = b;
                root.current.add(b.group);
                onProgress((i + 0.6) / BUILDERS.length);
                await nextFrame();
                if (cancelled) return;
                activate(i);
                b.enter?.(0);
                b.update(0.016, 0, 0);
                camera.position.set(...b.cam[0].p);
                camera.lookAt(...b.cam[0].l);
                camera.updateMatrixWorld();
                await gl.compileAsync?.(scene, camera).catch(() => {});
                if (b.loading) await Promise.race([b.loading, new Promise((r) => setTimeout(r, 8000))]);
                if (cancelled) return;
                gl.render(scene, camera);
                onProgress((i + 1) / BUILDERS.length);
            }
            st.active = -1;
            st.ready = true;
            onReady();
        })();
        return () => {
            cancelled = true;
            st.ready = false;
            biomes.current.forEach((b) => {
                b.group.removeFromParent();
                b.group.traverse((o) => {
                    o.geometry?.dispose();
                    if (o.isInstancedMesh) o.dispose();
                });
                b.envMap.dispose();
            });
            biomes.current = [];
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const el = scroll.el, st = live.current;
        const read = () => {
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            st.target = clamp01(el.scrollTop / max) * TRAVEL;
        };
        const move = (e) => { st.pointer = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1]; };
        scrollStore.goTo = (u) => {
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            el.scrollTo({ top: (max * u) / TRAVEL, behavior: REDUCED ? 'auto' : 'smooth' });
        };
        read();
        el.addEventListener('scroll', read, { passive: true });
        window.addEventListener('resize', read, { passive: true });
        window.addEventListener('pointermove', move, { passive: true });
        return () => {
            el.removeEventListener('scroll', read);
            window.removeEventListener('resize', read);
            window.removeEventListener('pointermove', move);
            scrollStore.goTo = () => {};
        };
    }, [scroll]);

    // Prioridad 1: este bucle también dibuja, así puede saltearse los cuadros que nadie ve
    useFrame((state, delta) => {
        const st = live.current;
        if (!st.ready) return;
        const dt = Math.min(delta, 0.05);
        uTime.value += REDUCED ? dt * 0.35 : dt;
        st.u = REDUCED ? st.target : damp(st.u, st.target, 7, Math.min(delta, 0.1));
        if (Math.abs(st.u - st.target) < 0.0005) st.u = st.target;
        scrollStore.set(st.u);

        const i = chapterAt(st.u), ch = CHAPTERS[i], b = biomes.current[i];
        const local = clamp01((st.u - ch.from) / (ch.to - ch.from));

        // Telón entre capítulos
        let dark = 0;
        for (let j = 1; j < CHAPTERS.length; j++) dark = Math.max(dark, 1 - Math.abs(st.u - CHAPTERS[j].from) / FADE);
        const curtain = clamp01(dark * 1.5);
        if (curtainRef.current && curtainRef.current.dataset.o !== curtain.toFixed(2)) {
            curtainRef.current.dataset.o = curtain.toFixed(2);
            curtainRef.current.style.opacity = curtain;
        }

        const { size } = state;
        const portrait = size.width / size.height < 0.95;
        const side = sampleCamera(b.cam, local, tmp.p, tmp.l);
        const snap = st.active !== i;
        if (snap) {
            st.active = i;
            activate(i);
            b.enter?.(local);
        }
        const k = snap || REDUCED ? 1 : 1 - Math.exp(-6 * dt);
        tmp.pos.lerp(tmp.p, k);
        tmp.look.lerp(tmp.l, k);
        st.shift = snap ? side : lerp(st.shift, side, k);
        st.px = damp(st.px, st.pointer[0], 3, dt);
        st.py = damp(st.py, st.pointer[1], 3, dt);
        camera.position.copy(tmp.pos);
        if (!REDUCED) {
            const t = uTime.value, w = b.sway ?? 1;
            camera.position.x += (st.px * 0.28 + Math.sin(t * 0.31) * 0.05) * w;
            camera.position.y += (-st.py * 0.14 + Math.sin(t * 0.43) * 0.035) * w;
        }
        camera.lookAt(tmp.look);

        // La tarjeta ocupa un lado (o la mitad de abajo en el celular): el encuadre corre la escena al otro
        const ox = portrait ? 0 : -st.shift * 0.2, oy = portrait ? Math.min(1, Math.abs(st.shift)) * 0.22 : 0;
        const view = `${size.width}|${size.height}|${ox.toFixed(4)}|${oy.toFixed(4)}`;
        if (view !== st.view) {
            st.view = view;
            camera.fov = portrait ? Math.min(72, (Math.atan(Math.tan(0.36) / (size.width / size.height)) * 360) / Math.PI) : 42;
            camera.aspect = size.width / size.height;
            camera.setViewOffset(size.width, size.height, ox * size.width, oy * size.height, size.width, size.height);
        }

        b.update(dt, uTime.value, local, camera.position);
        for (const l of lamps.current) if (l.userData.f) l.intensity = l.userData.k * (1 + Math.sin(uTime.value * 9 + l.position.x) * Math.sin(uTime.value * 5.3) * l.userData.f);

        // Con el telón cerrado o el mapa delante no se dibuja nada
        if ((curtain < 0.995 && st.u > 0.02) || snap) gl.render(scene, camera);
    }, 1);

    return (
        <>
            <color attach="background" args={['#0a0d12']} />
            <fogExp2 attach="fog" args={['#0a0d12', 0.01]} />
            <hemisphereLight ref={hemi} />
            <directionalLight ref={sun} castShadow shadow-mapSize={LOW ? [1024, 1024] : [2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05} shadow-radius={3} shadow-camera-near={1} shadow-camera-far={80} />
            {Array.from({ length: LAMPS }, (_, i) => (
                <pointLight key={i} ref={(l) => { if (l) lamps.current[i] = l; }} decay={1.6} />
            ))}
            <group ref={root} />
        </>
    );
}
