import * as THREE from 'three';
import { Kit, rng, lerp, smooth, noise2, fbm2, terrain, ribbon, pathDistance, instances, box, cyl, ball, tube, blob } from './kit';
import { M, density, skyMaterial, waterMaterial, particles, billboards, shafts } from './materials';
import { meshes, leafCloud, oak, grassTuft, flower, lantern, lanternHead, barrel, crate, rock, fence, smial, chimney } from './props';
import { createHobbit, createWalker } from './hobbit';

const DOOR = [5, 0, -4];
const PATH = [[-2.4, 0, 16], [-1.8, 0, 10], [0.4, 0, 6], [2.6, 0, 3], [4.4, 0, 0.6], [5, 0, -2.6]];
const STREAM = [[-34, 0, -9], [-20, 0, -12.5], [-11, 0, -9.5], [-5, 0, -13], [-2, 0, -20], [4, 0, -30], [2, 0, -46]];

const pathD = pathDistance(PATH);
const streamD = pathDistance(STREAM, 120);
const dome = (x, z, cx, cz, rx, rz, h) => {
    const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
    return h * smooth(1, 0, d);
};

const cache = new Map();
export function height(x, z) {
    const key = `${x.toFixed(2)},${z.toFixed(2)}`;
    if (cache.has(key)) return cache.get(key);
    const r = Math.hypot(x, z + 2);
    let y = (fbm2(x * 0.09 + 3, z * 0.09) - 0.5) * 1.5;
    y += smooth(16, 46, r) * (3 + fbm2(x * 0.05, z * 0.05 + 9) * 7);
    const near = Math.min(1, pathD(x, z) / 5);
    y *= lerp(0.06, 1, smooth(0.15, 1, near));
    // Loma de Bolsón Cerrado, cortada por la fachada
    const front = Math.abs(x - 5) < 4.6 ? smooth(-4.15, -5.0, z) : smooth(-1.6, -5.4, z);
    y += dome(x, z, 5, -9.2, 9.6, 8.6, 6.3) * front;
    y += dome(x, z, -14, -24, 11, 8, 4.6) + dome(x, z, 20, -22, 12, 10, 5.2) + dome(x, z, -24, -6, 9, 9, 3.8);
    // Cauce del arroyo
    const s = streamD(x, z);
    y = lerp(y, -0.55, smooth(2.6, 0.9, s));
    cache.set(key, y);
    return y;
}

const C = (h) => new THREE.Color(h);
const G1 = C('#73963c'), G2 = C('#9db052'), G3 = C('#557a34'), DIRT = C('#b98d5a'), DIRT2 = C('#8f6a42'), MUD = C('#6d5a3a'), WHEAT = C('#c4b257');

function paint(x, z, y, o) {
    const n = fbm2(x * 0.35, z * 0.35), m = noise2(x * 0.08 + 20, z * 0.08);
    o.copy(G3).lerp(G1, smooth(0.2, 0.55, n)).lerp(G2, smooth(0.45, 0.8, n) * 0.8);
    o.lerp(WHEAT, smooth(0.6, 0.85, m) * 0.5 * smooth(14, 24, Math.hypot(x, z)));
    const d = pathD(x, z) + (noise2(x * 1.7, z * 1.7) - 0.5) * 0.55;
    o.lerp(noise2(x * 3, z * 3) > 0.5 ? DIRT : DIRT2, smooth(1.25, 0.75, d));
    o.lerp(MUD, smooth(2.0, 1.1, streamD(x, z)));
}

export function buildShire() {
    const group = new THREE.Group();
    const r = rng(42);
    const isFree = (x, z, m = 1.35) => pathD(x, z) > m && streamD(x, z) > 2 && !(Math.abs(x - 5) < 4.2 && z < -2.6 && z > -5.6);

    const SUN = [-0.55, 0.5, 0.42];
    const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), skyMaterial({
        top: '#3f86c9', mid: '#a9d3e6', low: '#ffe3b0', sun: [-0.45, 0.24, -0.86], sunColor: '#ffdca0', sunPow: 420, halo: 0.42, clouds: 1, cloudColor: '#fff6e6',
    }));
    group.add(sky);

    const land = new THREE.Mesh(terrain({ w: 104, d: 96, seg: 170, cz: -14, height, color: paint }), M.ground);
    land.receiveShadow = true;
    group.add(land);

    // Cordilleras lejanas en capas, con perspectiva atmosférica
    const ridge = (R, base, amp, c, c2, seed, freq) => {
        const n = 150, pos = [], col = [], idx = [], a = C(c), b = C(c2);
        for (let i = 0; i <= n; i++) {
            const th = lerp(-0.2, Math.PI + 0.2, i / n), x = Math.cos(th) * R, z = -Math.sin(th) * R;
            const h = base + (1 - Math.abs(fbm2(i * freq, seed) * 2 - 1)) * amp + noise2(i * freq * 4, seed) * amp * 0.16;
            pos.push(x, -4, z, x, h, z);
            col.push(b.r, b.g, b.b, a.r, a.g, a.b);
            if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        g.setIndex(idx);
        return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, toneMapped: false }));
    };
    group.add(ridge(128, 9, 24, '#8fb0c6', '#dfe0cf', 3, 0.11), ridge(100, 5, 13, '#86a78a', '#d5dcb4', 8, 0.09), ridge(78, 3.5, 6.5, '#7c9f58', '#b4c27a', 14, 0.07));

    const water = new THREE.Mesh(ribbon(STREAM, 1.75, 90, () => -0.2), waterMaterial({ deep: '#3d8296', light: '#eafaf5' }));
    group.add(water);

    /* ── Bolsón Cerrado y su jardín ── */
    const k = new Kit(11);
    k.at(DOOR, [0, 0, 0], 1, () => smial(k, { door: '#3c7f3c' }));
    chimney(k, [7.6, 4.0, -8.2], 1.05);
    chimney(k, [2.9, 3.9, -8.6], 0.8);

    const halos = [];
    const glowAt = (p, s = 1.6, a = 0.5, c = '#ffc25e') => halos.push({ p, s, a, c });
    glowAt([2.8, 1.25, -3.7], 1.7, 0.4); glowAt([7.2, 1.25, -3.7], 1.7, 0.4);

    const put = (x, z, dy = 0) => [x, height(x, z) + dy, z];
    glowAt(lantern(k, { p: put(1.15, -1.5), r: 0.3, s: 0.95 }), 1.3, 0.55);
    glowAt(lantern(k, { p: put(-3.2, 7.2), r: 0.1, s: 1 }), 1.3, 0.5);

    fence(k, [[-0.2, 3.6], [1.0, 2.2], [1.9, 0.8]], height);
    fence(k, [[7.1, 0.2], [8.6, 0.9], [10.2, 1.0], [11.8, 0.4], [13.2, -0.8]], height);
    fence(k, [[-4.6, 11], [-4.4, 9.2], [-3.9, 7.4], [-2.9, 5.7]], height);
    fence(k, [[0.6, 9.6], [2.1, 7.6], [3.8, 5.6], [5.4, 3.9]], height);

    // Banco, buzón, barriles, cosecha
    k.at(put(8.4, -2.9), [0, -0.08, 0], 1, () => {
        for (const x of [-0.6, 0.6]) k.add(box(0.14, 0.46, 0.4, 0.03), { p: [x, 0.2, 0], c: '#8b6038', c2: '#5c3d20' });
        for (const z of [-0.12, 0.1]) k.add(box(1.6, 0.06, 0.2, 0.02), { p: [0, 0.46, z], c: '#b98550' });
        k.add(box(1.6, 0.2, 0.05, 0.02), { p: [0, 0.82, -0.24], r: [-0.15, 0, 0], c: '#b98550' });
        for (const x of [-0.6, 0.6]) k.add(box(0.07, 0.6, 0.06, 0.02), { p: [x, 0.66, -0.22], r: [-0.15, 0, 0], c: '#8b6038' });
    });
    k.at(put(6.95, 0.7), [0, -0.5, 0], 1, () => {
        k.add(box(0.11, 1.05, 0.11, 0.03), { p: [0, 0.45, 0], c: '#8b6038', c2: '#5c3d20' });
        k.add(box(0.34, 0.22, 0.46, 0.04), { p: [0, 1.06, 0], c: '#c2553b' });
        k.add(cyl(0.17, 0.17, 0.46, 14), { p: [0, 1.17, 0], r: [1.57, 0, 0], c: '#cf6646', c2: '#a84530' });
        k.add(box(0.02, 0.22, 0.07, 0.005), { p: [0.185, 1.28, -0.08], c: '#ffd27a' });
    });
    barrel(k, { p: put(9.7, -2.5) }); barrel(k, { p: put(10.3, -2.1), s: 0.85 });
    crate(k, { p: put(9.6, -1.5), r: 0.3, fill: ['#d8452f', '#c33a28', '#e2a33a'] });
    crate(k, { p: put(1.25, -2.4), r: -0.4, s: 0.9, fill: ['#e08a2e', '#d97a22'] });
    for (let i = 0; i < 9; i++) {
        const x = 9 + r() * 3.8, z = -0.8 + r() * 1.4, s = 0.22 + r() * 0.16;
        const y = height(x, z);
        for (let j = 0; j < 7; j++) { const a = (j / 7) * 6.28; k.add(ball(s * 0.62, 9, 7), { p: [x + Math.cos(a) * s * 0.5, y + s * 0.55, z + Math.sin(a) * s * 0.5], s: [1, 1.05, 1], c: '#ee8a2c', c2: '#b9561a', j: 0.02 }); }
        k.add(tube([[x, y + s, z], [x + 0.03, y + s * 1.5, z], [x + 0.1, y + s * 1.7, z]], [0.035, 0.02], 5, 5), { c: '#6d8a35' });
    }
    for (let i = 0; i < 34; i++) {
        const x = (r() - 0.5) * 40, z = 12 - r() * 36;
        if (isFree(x, z, 1.6)) rock(k, put(x, z, 0.02), 0.35 + r() * 0.9, '#a7a18f', '#77725f');
    }
    // Lajas del sendero
    const pc = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)));
    for (let i = 0; i < 38; i++) {
        const q = pc.getPointAt(i / 37), x = q.x + (r() - 0.5) * 0.8, z = q.z + (r() - 0.5) * 0.3;
        k.add(blob(0.3, 0.3, i, 1), { p: put(x, z, 0.0), r: [0, r() * 6, 0], s: [1 + r() * 0.4, 0.16, 0.85 + r() * 0.3], c: '#cbbb9b', c2: '#9a8a6b' });
    }

    /* ── Puente de piedra sobre el arroyo ── */
    k.at([-8.2, -0.25, -10.8], [0, 0.75, 0], 1, () => {
        const N = 13;
        for (let i = 0; i < N; i++) {
            const t = i / (N - 1), x = lerp(-3, 3, t), y = Math.sin(t * Math.PI) * 1.05;
            k.add(box(0.56, 0.32, 1.9, 0.06), { p: [x, y + 0.12, 0], r: [0, 0, Math.cos(t * Math.PI) * 0.5], c: '#c4b89c', c2: '#93886d', j: 0.05 });
            for (const z of [-0.95, 0.95]) k.add(box(0.5, 0.5, 0.26, 0.07), { p: [x, y + 0.42, z], r: [0, 0, Math.cos(t * Math.PI) * 0.5], c: '#b0a488', c2: '#8a7f65', j: 0.06 });
        }
    });

    /* ── Árbol de la Fiesta con guirnaldas ── */
    const PT = [-9, height(-9, -3), -3];
    for (let g = 0; g < 5; g++) {
        const a = -0.6 + g * 0.75, R = 5.4, ex = PT[0] + Math.cos(a) * R, ez = PT[2] + Math.sin(a) * R, ey = height(ex, ez);
        k.add(box(0.1, 2.5, 0.1, 0.03), { p: [ex, ey + 1.2, ez], c: '#9a7347', c2: '#62452a' });
        const p0 = new THREE.Vector3(PT[0], PT[1] + 4.6, PT[2]), p1 = new THREE.Vector3(ex, ey + 2.4, ez);
        const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => p0.clone().lerp(p1, t).add(new THREE.Vector3(0, -Math.sin(t * Math.PI) * 0.8, 0)));
        k.add(tube(pts, 0.015, 14, 4), { c: '#5a4630' });
        const cv = new THREE.CatmullRomCurve3(pts);
        for (let i = 2; i < 12; i++) {
            const q = cv.getPointAt(i / 12.5);
            if (i % 2) { lanternHead(k, [q.x, q.y - 0.24, q.z], 0.9, ['#ffc85c', '#ff9d5c', '#ffe08a'][i % 3]); if (i % 4 === 1) glowAt([q.x, q.y - 0.24, q.z], 0.9, 0.4); }
            else k.add(new THREE.ConeGeometry(0.11, 0.24, 3), { p: [q.x, q.y - 0.13, q.z], r: [Math.PI, a, 0], s: [1, 1, 0.2], c: ['#d9493a', '#f0b63e', '#4f8fbf', '#f3ead2'][i % 4] });
        }
    }
    for (const [x, z, a] of [[-6.6, -0.6, 0.4], [-10.4, 0.4, -0.3]]) k.at(put(x, z), [0, a, 0], 1, () => {
        k.add(box(1.9, 0.07, 0.8, 0.02), { p: [0, 0.68, 0], c: '#c08d56' });
        k.add(box(1.5, 0.02, 0.82, 0.005), { p: [0, 0.725, 0], c: '#f1e6cc' });
        for (const s of [-1, 1]) { k.add(box(0.1, 0.66, 0.6, 0.02), { p: [s * 0.75, 0.33, 0], c: '#8b6038' }); k.add(box(1.8, 0.06, 0.24, 0.02), { p: [0, 0.38, s * 0.68], c: '#a87746' }); for (const t of [-0.7, 0.7]) k.add(box(0.07, 0.36, 0.2, 0.01), { p: [t, 0.18, s * 0.68], c: '#7c5430' }); }
        for (let i = 0; i < 5; i++) k.add(cyl(0.06, 0.05, 0.14, 9), { p: [-0.7 + i * 0.34, 0.8, (k.rand() - 0.5) * 0.4], c: '#b98a4a', c2: '#7f5a2c' });
        k.add(ball(0.17, 12, 8), { p: [0.1, 0.79, 0], s: [1.3, 0.6, 1], c: '#d49a4e' });
    });

    /* ── Vecindario: otros smials en las lomas ── */
    [[-13.2, -16.6, 0.22, 0.62, '#c9a13b'], [18.4, -13.2, -0.5, 0.66, '#3b6ea5'], [-22.6, -1.4, 0.95, 0.6, '#b4472f'], [-16.8, -17.3, 0.05, 0.5, '#4a8a50']].forEach(([x, z, a, s, d], i) => {
        k.at([x, height(x, z) - 0.15, z], [0, a, 0], s, () => { smial(k, { door: d, detail: false }); k.add(blob(4.1, 0.08, i, 3), { p: [0, -0.9, -3.9], s: [1.1, 1.12, 1], c: '#86ab42', c2: '#567f33', j: 0.01 }); });
        glowAt([x, height(x, z) + 0.7, z + 0.5], 2.2, 0.3);
    });
    group.add(meshes(k.build(height, 0.6, 0.55), M));

    /* ── Árboles ── */
    const spots = [[[-9, -3], 1.95]];
    for (const [x, z, s] of [[11.8, -5.4, 1.15], [13.5, 2.5, 1.2], [-0.6, -8.5, 1.05], [16.5, -5, 1.4], [-15.5, -7, 1.3], [-14, 4.5, 1.25], [9.5, 6.5, 1.1], [-20, -18, 1.5], [0.8, -19, 1.35], [12.5, -19, 1.5], [24, -9, 1.5], [-8.5, -21, 1.4], [27, -24, 1.7], [-28, -20, 1.8], [7.5, -27, 1.6], [-3, -34, 1.7], [18, -34, 1.9], [-18, -34, 1.8], [33, -14, 1.7], [-33, -8, 1.8]]) spots.push([[x, z], s]);
    [1, 2].forEach((v) => {
        const t = oak(v), list = spots.filter((_, i) => i % 2 === v - 1).map(([[x, z], s]) => ({ p: [x, height(x, z) - 0.05, z], r: [0, r() * 6, 0], s: [s, s * (0.95 + r() * 0.15), s], c: ['#ffffff', '#fff0c8', '#e4ffd0', '#ffe2b0'][Math.floor(r() * 4)] }));
        group.add(instances(t.trunk, M.matte, list.map(({ c, ...o }) => o), { cast: true, receive: true }));
        group.add(instances(t.crown, M.foliage, list, { cast: true, receive: true }));
    });

    // Arbustos alrededor de la fachada
    const bush = [];
    for (const [x, z, s] of [[1.15, -4.2, 0.62], [0.4, -4.9, 0.8], [8.9, -4.15, 0.6], [9.9, -4.7, 0.85], [11, -3.9, 0.6], [-1, -5.6, 0.75], [13, -2.6, 0.7], [-4.5, 1.6, 0.6], [-5.4, 5.6, 0.7], [7.6, 3.4, 0.55]]) bush.push({ p: [x, height(x, z) + 0.12, z], r: [0, r() * 6, 0], s });
    const bg = oakBush();
    group.add(instances(bg, M.foliage, bush, { cast: true, receive: true }));

    /* ── Pasto y flores ── */
    const grass = [], flowers = [], petal = ['#ffffff', '#ffd84f', '#f2795f', '#c48be0', '#7fb2ee', '#ffb3c8'];
    let guard = 0;
    const N = density(7200);
    while (grass.length < N && guard++ < N * 4) {
        const near = r() < 0.72, x = near ? lerp(-7, 12, r()) : lerp(-22, 24, r()), z = near ? lerp(12, -4, r()) : lerp(10, -22, r());
        if (!isFree(x, z, 0.95 + r() * 0.5)) continue;
        const s = 0.6 + noise2(x * 0.6, z * 0.6) * 0.9;
        grass.push({ p: [x, height(x, z) - 0.02, z], r: [0, r() * 6.28, 0], s: [s, s * (0.7 + r() * 0.5), s], c: ['#ffffff', '#eaffc8', '#fff3c0'][Math.floor(r() * 3)] });
    }
    for (let i = 0; i < density(620); i++) {
        const cx = lerp(-8, 13, r()), cz = lerp(9, -4, r());
        if (noise2(cx * 0.5 + 40, cz * 0.5) < 0.45 || !isFree(cx, cz, 1.15)) continue;
        flowers.push({ p: [cx, height(cx, cz) - 0.02, cz], r: [0, r() * 6, 0], s: 0.8 + r() * 0.7, c: petal[Math.floor(noise2(cx * 0.4, cz * 0.4 + 5) * 12) % 6] });
    }
    group.add(instances(grassTuft(), M.grass, grass, { receive: true, chunks: 3 }));
    group.add(instances(flower(), M.grass, flowers, { receive: true }));

    /* ── Vida: humo, mariposas, polen, rayos ── */
    const smoke = [];
    for (let i = 0; i < 6; i++) smoke.push({ p: [7.6, 5.7, -8.2], s: 1.1, a: i / 6, c: '#fdf6ea' }, { p: [2.9, 5.2, -8.6], s: 0.9, a: i / 6 + 0.08, c: '#fdf6ea' });
    group.add(billboards(smoke, 'smoke'));
    group.add(billboards(halos, 'halo'));
    group.add(particles({ count: 130, area: [26, 5, 20], center: [2, 2.6, 0], color: '#ffe9a8', size: 0.85, sway: 0.7 }));
    group.add(shafts([{ p: [-6, 5, -7], r: [0, 0.2, -0.55], s: [3, 15] }, { p: [-2, 5.5, -9], r: [0, 0.2, -0.55], s: [2.2, 16] }, { p: [1.6, 6, -10], r: [0, 0.2, -0.55], s: [2.6, 15] }], '#ffe2a6', 0.13));

    const wing = new THREE.PlaneGeometry(0.1, 0.13).translate(0.05, 0, 0).rotateX(-Math.PI / 2);
    const flies = new THREE.InstancedMesh(wing, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 14);
    flies.frustumCulled = false;
    const fc = new THREE.Color();
    for (let i = 0; i < 14; i++) flies.setColorAt(i, fc.set(['#ffb04a', '#fff3d6', '#7cc4ff', '#ff8a70'][(i >> 1) % 4]));
    group.add(flies);

    const hobbit = createHobbit();
    group.add(hobbit.root);
    const walker = createWalker(hobbit, [[-2.2, 0, 12.5], [-1.6, 0, 9.4], [0.3, 0, 6], [2.3, 0, 3.2], [3.3, 0, 1.75]], height);

    const d = new THREE.Object3D();
    return {
        group,
        fog: ['#d9dfc0', 0.0085],
        env: { top: '#a9cdf0', bottom: '#8a8a52', cards: [{ p: [-10, 8, 8], s: [8, 6], c: '#ffe0a0', k: 6 }] },
        envK: 0.5, exposure: 0.98,
        hemi: ['#d6ebff', '#8f8a4c', 1.15],
        sun: { c: '#ffdca6', k: 3.5, dir: SUN, at: [3, 0, -1], size: 14 },
        points: [{ p: [2.9, 1.5, -2.8], c: '#ffb455', k: 4, d: 6 }, { p: [7.2, 1.5, -2.8], c: '#ffb455', k: 4, d: 6 }],
        cam: [
            { t: 0, p: [-7, 9.5, 22], l: [1.5, 1.4, -3], s: 0 },
            { t: 0.28, p: [-5.6, 6.6, 17], l: [1.8, 1.3, -3], s: 0 },
            { t: 0.6, p: [1.2, 2.25, 7.6], l: [4.5, 1.45, -3], s: 1 },
            { t: 0.84, p: [1.8, 2.05, 6.9], l: [4.55, 1.45, -3], s: 1 },
            { t: 1, p: [3.6, 1.7, 3.2], l: [5, 1.4, -4], s: 0.4 },
        ],
        enter(l) { walker.reset(smooth(0.1, 0.6, l)); },
        update(dt, t, l, cam) {
            walker.update(dt, t, smooth(0.1, 0.6, l), cam, -0.2);
            for (let i = 0; i < 7; i++) {
                const a = t * (0.25 + i * 0.03) + i * 9, f = Math.sin(t * 13 + i * 2) * 1.05;
                for (const s of [0, 1]) {
                    d.position.set(1.5 + i * 1.3 + Math.sin(a) * 1.4, 0.9 + Math.sin(a * 2.3) * 0.35, 0.8 + Math.cos(a * 0.8) * 1.7);
                    d.rotation.set(0, a * 1.3 + s * Math.PI, f, 'YXZ');
                    d.scale.setScalar(1);
                    d.updateMatrix();
                    flies.setMatrixAt(i * 2 + s, d.matrix);
                }
            }
            flies.instanceMatrix.needsUpdate = true;
        },
    };
}

const oakBush = () => leafCloud([[0, 0.35, 0, 0.55], [0.45, 0.25, 0.1, 0.42], [-0.42, 0.28, 0.05, 0.45], [0.05, 0.3, 0.38, 0.4]], { count: 420, size: 0.1, top: '#9cc04a', bottom: '#2c5524', seed: 9 });
