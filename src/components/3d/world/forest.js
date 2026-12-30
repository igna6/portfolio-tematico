import * as THREE from 'three';
import { Kit, rng, lerp, smooth, noise2, fbm2, terrain, pathDistance, instances, box, cyl, ball, torus, tube, blob, xf } from './kit';
import { M, density, skyMaterial, particles, billboards, shafts } from './materials';
import { meshes, mallorn, leafCloud, grassTuft, flower, fern, mushroom, lantern, lanternHead, rock } from './props';
import { createHobbit, createWalker } from './hobbit';
import { PROJECTS_DATA } from '../../../data/portfolioData';
import { projectLocal, projectSpan } from '../timeline';

const GAP = 9.5;
const N = PROJECTS_DATA.length;
const sideOf = (i) => (i % 2 ? -1 : 1);
const frameAt = (i) => ({ x: sideOf(i) * 2.7, z: -i * GAP, r: -sideOf(i) * 0.26 });
const W = 3.6, H = W / 1.6, CY = 2.32;

const PATH = [[0, 0, 18], [0.2, 0, 11], [-0.4, 0, 5]];
for (let i = 0; i < N; i++) PATH.push([-sideOf(i) * 1.15, 0, -i * GAP + 1.4]);
PATH.push([0, 0, -N * GAP + 1], [0, 0, -N * GAP - 9]);
const pathD = pathDistance(PATH, 150);

const cache = new Map();
function height(x, z) {
    const key = `${x.toFixed(2)},${z.toFixed(2)}`;
    let y = cache.get(key);
    if (y !== undefined) return y;
    y = (fbm2(x * 0.14, z * 0.14 + 30) - 0.45) * 1.5 * smooth(1.2, 5, pathD(x, z)) + smooth(9, 24, Math.abs(x)) * 5;
    for (let i = 0; i < N; i++) { const f = frameAt(i); y *= smooth(1.6, 3.4, Math.hypot(x - f.x, z - f.z)); }
    cache.set(key, y);
    return y;
}

const C = (h) => new THREE.Color(h);
const MOSS = C('#3f6b45'), DEEP = C('#24493c'), GOLD = C('#b89a45'), EARTH = C('#7d7a5c'), PALE = C('#a9a789');
function paint(x, z, y, o) {
    const n = fbm2(x * 0.4, z * 0.4);
    o.copy(DEEP).lerp(MOSS, smooth(0.25, 0.65, n));
    o.lerp(GOLD, smooth(0.6, 0.8, fbm2(x * 0.22 + 9, z * 0.22)) * 0.55);
    const d = pathD(x, z) + (noise2(x * 1.6, z * 1.6) - 0.5) * 0.7;
    o.lerp(noise2(x * 2.6, z * 2.6) > 0.5 ? EARTH : PALE, smooth(1.3, 0.7, d) * 0.9);
}

/** Espejo élfico: dos tallos de plata que se trenzan en arco apuntado alrededor de la obra */
function elvenFrame(k, halos) {
    const silver = { c: '#f4faf6', c2: '#c3d2ca', b: 'metal', j: 0 };
    const hw = W / 2 + 0.24, y0 = CY - H / 2 - 0.2, y1 = CY + H / 2 + 0.16;
    for (const s of [-1, 1]) {
        k.add(tube([[s * (hw + 0.34), -0.1, 0.1], [s * (hw + 0.1), 0.45, 0.04], [s * hw, 1.2, 0], [s * hw, y1 - 0.2, 0], [s * (hw - 0.24), y1 + 0.42, 0], [s * 0.72, y1 + 0.78, 0], [s * 0.1, y1 + 1.4, 0]], (t) => lerp(0.13, 0.045, t), 46, 10), silver);
        // Zarcillo trenzado
        const helix = [];
        for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * 21; helix.push([s * hw + Math.cos(a) * 0.15, 0.25 + t * (y1 - 0.2), Math.sin(a) * 0.15]); }
        k.add(tube(helix, 0.026, 130, 5), { c: '#e9c877', b: 'metal', j: 0 });
        k.add(tube([[s * hw, y1 - 0.15, 0], [s * (hw + 0.42), y1 + 0.2, 0.04], [s * (hw + 0.5), y1 + 0.62, 0.06], [s * (hw + 0.24), y1 + 0.72, 0.05], [s * (hw + 0.2), y1 + 0.5, 0.04]], [0.055, 0.02], 22, 7), silver);
        k.add(tube([[s * 0.72, y1 + 0.76, 0], [s * 0.46, y1 + 0.42, 0], [s * 0.14, y1 + 0.42, 0], [s * 0.12, y1 + 0.62, 0]], [0.045, 0.018], 18, 6), silver);
        // Hojas de mallorn
        for (let i = 0; i < 7; i++) {
            const t = i / 6, y = lerp(0.9, y1 + 0.1, t);
            k.add(ball(0.11, 8, 6), { p: [s * (hw + 0.17), y, 0.05], r: [0.3, 0, -s * (0.75 - t * 0.4)], s: [0.42, 1.25, 0.16], c: i % 2 ? '#f1cd6a' : '#dbe7b0', b: 'metal', j: 0.04 });
        }
        lanternHead(k, [s * (hw + 0.2), y1 + 0.28, 0.06], 0.8, '#ffe6a3');
        halos.push([s * (hw + 0.2), y1 + 0.28, 0.12, 1.0]);
    }
    // Marco interior, respaldo y joya
    const f = 0.09;
    k.add(box(W + f * 2, f, 0.16, 0.03), { p: [0, CY + H / 2 + f / 2, 0], ...silver });
    k.add(box(W + f * 2, f, 0.16, 0.03), { p: [0, CY - H / 2 - f / 2, 0], ...silver });
    for (const s of [-1, 1]) k.add(box(f, H + f * 2, 0.16, 0.03), { p: [s * (W / 2 + f / 2), CY, 0], ...silver });
    k.add(box(W + 0.1, H + 0.1, 0.05, 0.01), { p: [0, CY, -0.06], c: '#0f1c19', j: 0 });
    k.add(tube([[-hw, y0, 0], [-W * 0.25, y0 - 0.24, 0.05], [0, y0 - 0.08, 0.08], [W * 0.25, y0 - 0.24, 0.05], [hw, y0, 0]], 0.05, 34, 7), silver);
    k.add(new THREE.OctahedronGeometry(0.15), { p: [0, y1 + 1.5, 0], s: [0.75, 1.4, 0.75], c: '#c8fff0', b: 'glow', j: 0 });
    k.add(torus(0.2, 0.022, 6.29, 6, 22), { p: [0, y1 + 1.5, 0], ...silver });
    halos.push([0, y1 + 1.5, 0.1, 1.5, '#8ff5da']);
    // Peana de piedra
    k.add(box(W + 1.7, 0.2, 1.3, 0.07), { p: [0, 0.02, 0], c: '#a8b0a2', c2: '#6f7a6e' });
    k.add(box(W + 1.1, 0.2, 0.9, 0.07), { p: [0, 0.19, 0], c: '#b9c1b2', c2: '#7f8a7d' });
}

export function buildForest({ gl }) {
    const group = new THREE.Group();
    const r = rng(77);
    const free = (x, z, m = 1.4) => pathD(x, z) > m && !PROJECTS_DATA.some((_, i) => { const f = frameAt(i); return Math.abs(x - f.x) < 2.9 && Math.abs(z - f.z) < 0.95; });

    group.add(new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), skyMaterial({ top: '#0a2036', mid: '#1f5a66', low: '#3a7674', sun: [0.05, 0.12, -1], sunColor: '#ffd890', sunPow: 6000, halo: 0.08, stars: 0.8 })));
    const len = N * GAP;
    const land = new THREE.Mesh(terrain({ w: 58, d: len + 48, seg: 120, cz: -len / 2 + 2, height, color: paint }), M.ground);
    land.receiveShadow = true;
    group.add(land);

    const k = new Kit(21), halos = [];
    const halo = (p, s = 1.4, c = '#ffd98a', a = 0.55) => halos.push({ p, s, c, a });
    const put = (x, z, dy = 0) => [x, height(x, z) + dy, z];

    PROJECTS_DATA.forEach((_, i) => {
        const f = frameAt(i), local = [];
        k.at([f.x, 0.06, f.z], [0, f.r, 0], 1, () => elvenFrame(k, local));
        const m = xf([f.x, 0.06, f.z], [0, f.r, 0]), v = new THREE.Vector3();
        local.forEach(([x, y, z, s, c]) => { v.set(x, y, z).applyMatrix4(m); halo(v.toArray(), s, c); });
        for (const s of [-1, 1]) {
            const mx = f.x + s * 2.75, mz = f.z + 0.9;
            for (let j = 0; j < 4; j++) mushroom(k, { p: put(mx + (r() - 0.5) * 0.9, mz + (r() - 0.5) * 0.9), s: 0.45 + r() * 0.75, r: r() * 6, cap: j % 2 ? '#43dcb8' : '#5fb4ff' });
            halo(put(mx, mz, 0.4), 2.1, '#48e0c0', 0.4);
        }
    });

    // Hongos, piedras y faroles a lo largo del sendero
    for (let i = 0; i < 46; i++) {
        const x = (r() - 0.5) * 17, z = 12 - r() * (len + 14);
        if (!free(x, z)) continue;
        if (i % 3) rock(k, put(x, z, 0.03), 0.4 + r() * 1.1, '#7f8d80', '#3e5444');
        else { for (let j = 0; j < 3; j++) mushroom(k, { p: put(x + (r() - 0.5) * 0.7, z + (r() - 0.5) * 0.7), s: 0.4 + r() * 0.7, r: r() * 6, cap: ['#43dcb8', '#5fb4ff', '#b58cff'][i % 9 / 3 | 0] }); halo(put(x, z, 0.35), 1.7, '#48e0c0', 0.3); }
    }
    for (let i = 0; i < N; i++) {
        const s = sideOf(i);
        halo(lantern(k, { p: put(-s * 3.1, -i * GAP + 3.4), r: s > 0 ? 0.3 : Math.PI - 0.3, s: 1.08, wood: '#c3cfc6', glow: '#ffe6a3' }), 1.5);
    }
    // Lajas pálidas
    const pc = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)));
    const L = Math.round(pc.getLength() * 1.5);
    for (let i = 0; i < L; i++) {
        const q = pc.getPointAt(i / L), x = q.x + (r() - 0.5) * 1.0, z = q.z;
        k.add(blob(0.36, 0.3, i, 1), { p: put(x, z, 0.0), r: [0, r() * 6, 0], s: [1 + r() * 0.4, 0.13, 0.8 + r() * 0.3], c: '#cfd3bf', c2: '#8f9a86' });
    }
    // Puerta de luz al final del camino
    k.at([0, 0, -len - 5], [0, 0, 0], 1.5, () => {
        for (const s of [-1, 1]) {
            k.add(tube([[s * 2.1, -0.2, 0], [s * 1.75, 1.6, 0], [s * 1.7, 3.2, 0], [s * 0.9, 4.7, 0], [0, 5.9, 0]], [0.2, 0.06], 34, 9), { c: '#e6eee6', c2: '#a4b4a8', b: 'metal', j: 0 });
            k.add(tube([[s * 2.5, -0.2, 0.2], [s * 2.1, 2, 0.1], [s * 1.9, 3.6, 0.05], [s * 1.0, 5.2, 0], [0, 6.6, 0]], [0.12, 0.04], 34, 7), { c: '#f1cd6a', b: 'metal', j: 0 });
        }
    });
    halo([0, 4.2, -len - 6], 15,'#ffe7b0', 0.6);

    // Flets: casas-plataforma con escalera caracol
    const homes = [[-8.2, -7], [8.6, -16.5], [-8.6, -26], [8.4, 3]];
    homes.forEach(([x, z], h) => k.at([x, 5.3, z], [0, h * 1.3, 0], 1, () => {
        k.add(cyl(2.5, 2.2, 0.22, 20), { c: '#b79a6a', c2: '#6e5a3c' });
        k.add(torus(2.42, 0.06, 6.29, 6, 40), { p: [0, 0.95, 0], r: [1.57, 0, 0], c: '#dfe8e2', b: 'metal' });
        for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; k.add(cyl(0.03, 0.04, 0.9, 5), { p: [Math.cos(a) * 2.42, 0.5, Math.sin(a) * 2.42], c: '#dfe8e2', b: 'metal' }); }
        for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28; lanternHead(k, [Math.cos(a) * 2.3, -0.42, Math.sin(a) * 2.3], 1.2, '#ffe09a'); halo([x + Math.cos(a + 0) * 2.3, 4.9, z + Math.sin(a) * 2.3], 1.5, '#ffd98a', 0.4); }
        for (let i = 0; i < 26; i++) { const a = i * 0.36; k.add(box(0.75, 0.07, 0.32, 0.02), { p: [Math.cos(a) * 1.2, -0.1 - i * 0.2, Math.sin(a) * 1.2], r: [0, -a, 0], c: '#c7ab7a', c2: '#80694a' }); }
        k.add(new THREE.ConeGeometry(2.6, 1.7, 20, 1, true), { p: [0, 3.4, 0], c: '#e6c766', c2: '#7f8a4a' });
        for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28; k.add(cyl(0.05, 0.06, 2.6, 6), { p: [Math.cos(a) * 2, 1.35, Math.sin(a) * 2], c: '#cfd9d0' }); }
    }));
    group.add(meshes(k.build(height, 0.5, 0.5), M));

    // Mallorns
    const spots = homes.map(([x, z]) => [x, z, 1]);
    for (let i = 0; i < 46; i++) {
        const s = i % 2 ? 1 : -1, z = 13 - (i / 46) * (len + 30), x = s * (6.8 + r() * 3 + (i % 4 > 1 ? 5 + r() * 6 : 0));
        if (homes.every(([hx, hz]) => Math.hypot(hx - x, hz - z) > 3.2)) spots.push([x, z, 0.75 + r() * 0.5]);
    }
    for (const x of [-5, -2.7, 3, 5.5]) spots.push([x, -len - 13 - r() * 6, 1.1]);
    [1, 2].forEach((v) => {
        const t = mallorn(v), list = spots.filter((_, i) => i % 2 === v - 1).map(([x, z, s]) => ({ p: [x, height(x, z) - 0.1, z], r: [0, r() * 6, 0], s }));
        group.add(instances(t.trunk, M.matte, list, { cast: true, receive: true, chunks: 4 }), instances(t.crown, M.foliage, list, { cast: true, chunks: 4 }));
    });

    // Ramas bajas que enmarcan el cuadro, helechos, pasto y niphredil
    const bush = leafCloud([[0, 0.3, 0, 0.5], [0.42, 0.2, 0, 0.4], [-0.4, 0.22, 0.1, 0.42]], { count: 260, size: 0.12, top: '#6fae6a', bottom: '#1d4537', seed: 4 });
    const bushes = [], ferns = [], grass = [], stars = [];
    const spread = (n, m, wide, fn) => { for (let i = 0; i < n; i++) { const x = (r() - 0.5) * wide, z = 13 - r() * (len + 16); if (free(x, z, m)) fn(x, z); } };
    spread(60, 3.4, 18, (x, z) => bushes.push({ p: put(x, z, 0.05), r: [0, r() * 6, 0], s: 0.7 + r() * 0.8 }));
    spread(density(230), 1.7, 16, (x, z) => ferns.push({ p: put(x, z, -0.02), r: [0, r() * 6, 0], s: 0.6 + r() * 0.8, c: r() > 0.5 ? '#ffffff' : '#c8ffe0' }));
    spread(density(6500), 1.05, 15, (x, z) => { const s = 0.55 + noise2(x * 0.7, z * 0.7) * 0.8; grass.push({ p: put(x, z, -0.02), r: [0, r() * 6, 0], s }); });
    spread(density(420), 1.1, 9, (x, z) => { if (noise2(x * 0.6, z * 0.6 + 7) > 0.42) stars.push({ p: put(x, z, -0.02), r: [0, r() * 6, 0], s: 0.6 + r() * 0.5, c: r() > 0.3 ? '#ffffff' : '#ffe9a0' }); });
    group.add(
        instances(bush, M.foliage, bushes, { cast: true, receive: true }),
        instances(fern(1, '#79b56a', '#1f4a3a'), M.foliage, ferns, { receive: true, chunks: 3 }),
        instances(grassTuft(5, 0.36, '#1f4a38', '#86bd78', 5), M.grass, grass, { receive: true, chunks: 5 }),
        instances(flower(), M.grass, stars, { receive: true })
    );

    // Pantallas de los proyectos: la captura recorre el sitio mientras la mirás
    const screens = [], waits = [], loader = new THREE.TextureLoader();
    PROJECTS_DATA.forEach((p, i) => {
        const f = frameAt(i);
        const mat = new THREE.MeshBasicMaterial({ color: '#1c2a27', toneMapped: false, fog: false });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
        mesh.applyMatrix4(xf([f.x, 0.06, f.z], [0, f.r, 0]).multiply(xf([0, CY, 0.035])));
        group.add(mesh);
        const s = { mat, on: 0, span: 0, tex: null };
        screens.push(s);
        waits.push(new Promise((done) => loader.load(import.meta.env.BASE_URL + p.image, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
            const ratio = tex.image.width / tex.image.height;
            tex.repeat.set(1, Math.min(1, ratio / 1.6));
            s.span = 1 - tex.repeat.y;
            tex.offset.y = s.span;
            s.tex = tex;
            mat.map = tex;
            mat.needsUpdate = true;
            done();
        }, undefined, done)));
    });

    group.add(billboards(halos, 'halo'));
    group.add(particles({ count: 260, area: [18, 5, len + 20], center: [0, 2.4, -len / 2 + 4], color: '#d8ff9a', size: 1.0, sway: 0.9 }));
    group.add(particles({ count: 120, area: [16, 9, len + 16], center: [0, 4.5, -len / 2 + 4], color: '#ffd56a', size: 0.9, rise: -0.03, sway: 0.8, blink: 0.2, seed: 8 }));
    const rays = [];
    for (let i = 0; i < 9; i++) rays.push({ p: [(i % 2 ? 1 : -1) * (3 + r() * 4), 6, 3 - i * 5 - r() * 2], r: [0, (r() - 0.5) * 0.4, 0.28], s: [1.6 + r() * 2.2, 14] });
    group.add(shafts(rays, '#d6ffd9', 0.13));

    const hobbit = createHobbit();
    group.add(hobbit.root);
    // Se detiene al lado de cada obra
    const walkPts = [[0, 0, 11], [-0.2, 0, 7]];
    for (let i = 0; i < N; i++) walkPts.push([sideOf(i) * 1.35, 0, -i * GAP + 1.15]);
    walkPts.push([0, 0, -len + 3], [0, 0, -len - 3]);
    const wc = new THREE.CatmullRomCurve3(walkPts.map((p) => new THREE.Vector3(...p)));
    const stopT = PROJECTS_DATA.map((_, i) => {
        let best = 0, bd = 1e9;
        for (let j = 0; j <= 400; j++) { const q = wc.getPointAt(j / 400), d = Math.abs(q.z - walkPts[i + 2][2]); if (d < bd) { bd = d; best = j / 400; } }
        return best;
    });
    const walker = createWalker(hobbit, walkPts, height);

    const cam = [{ t: 0, p: [0.4, 3.3, 15], l: [0, 2.5, 0], s: 0 }];
    PROJECTS_DATA.forEach((_, i) => {
        const f = frameAt(i), s = sideOf(i), c = projectLocal(i), d = projectSpan * 0.27;
        const p = [f.x - s * 2.05, 2.15, f.z + 7.4];
        cam.push({ t: c - d, p, l: [f.x, 2.18, f.z], s }, { t: c + d, p: [p[0] + s * 0.12, 2.1, p[2] - 0.45], l: [f.x, 2.18, f.z], s });
    });
    cam.push({ t: 1, p: [0, 2.3, -len + 6], l: [0, 3, -len - 6], s: 0 });

    const track = (l) => {
        let t = smooth(0, projectLocal(0) - projectSpan * 0.25, l) * stopT[0];
        for (let i = 1; i < N; i++) t += smooth(projectLocal(i - 1) + projectSpan * 0.25, projectLocal(i) - projectSpan * 0.22, l) * (stopT[i] - stopT[i - 1]);
        return t + smooth(projectLocal(N - 1) + projectSpan * 0.25, 1, l) * (1 - stopT[N - 1]);
    };

    return {
        group, cam, loading: Promise.all(waits),
        fog: ['#1f5058', 0.03],
        env: { top: '#9fd8d0', bottom: '#20443a', cards: [{ p: [0, 8, 8], s: [10, 5], c: '#ffe6b0', k: 5 }, { p: [-9, 3, 0], s: [4, 8], c: '#a8ffe8', k: 3 }] },
        envK: 0.6, exposure: 1.02,
        hemi: ['#86c4d8', '#23483a', 0.95],
        sun: { c: '#ffe2a0', k: 2.5, dir: [0.35, 0.85, 0.35], at: [0, 0, -len / 2 + 4], size: len / 2 + 9 },
        points: PROJECTS_DATA.slice(0, 4).map((_, i) => { const f = frameAt(i); return { p: [f.x - sideOf(i) * 0.6, 3.6, f.z + 2.4], c: '#ffe2a6', k: 13, d: 9.5 }; }),
        enter(l) { walker.reset(track(l)); },
        update(dt, t, l, cam) {
            walker.update(dt, t, track(l), l > 0.93 ? Math.PI : cam, -0.2 * sideOf(Math.round((l - projectLocal(0)) / projectSpan)));
            screens.forEach((s, i) => {
                const d = Math.abs(l - projectLocal(i)) / projectSpan;
                const on = smooth(0.95, 0.45, d);
                s.on += (on - s.on) * Math.min(1, dt * 5);
                s.mat.color.setScalar(0.22 + s.on * 0.78);
                if (s.tex) s.tex.offset.y = s.span * (1 - smooth(-0.2, 0.34, (l - projectLocal(i)) / projectSpan));
            });
        },
    };
}
