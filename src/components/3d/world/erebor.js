import * as THREE from 'three';
import { Kit, rng, lerp, smooth, noise2, fbm2, terrain, instances, box, cyl, ball, torus, tube, lathe, flat, extrude, xf } from './kit';
import { M, density, particles, billboards, shafts } from './materials';
import { meshes, dwarfColumn, voussoirArch, brazier } from './props';
import { createHobbit, createWalker } from './hobbit';
import { buildSmaugHead } from './smaug';

const MARBLE = '#6f8f80', MARBLE2 = '#34493f', GOLD = '#ffc648', GOLD2 = '#b8741c';
const TZ = -11;

/** Mar de monedas: dunas a los costados, corredor despejado hasta el trono */
function gold(x, z) {
    const lane = smooth(1.7, 4.6, Math.abs(x)) + smooth(-14.5, -18, z);
    const n = fbm2(x * 0.22 + 4, z * 0.22) * 2.6 + noise2(x * 0.6, z * 0.6) * 0.5;
    const throne = smooth(4.4, 6.4, Math.hypot(x, (z - TZ) * 0.95));
    return -0.35 + Math.min(1, lane) * (0.25 + n) * lerp(0.12, 1, throne) * smooth(13, 3, z) * (1 + smooth(5, 12, Math.abs(x)) * 0.9);
}

function throne(k, halos) {
    const S = { c: '#7f9c8f', c2: '#3c5248', b: 'stone' }, G = { c: GOLD, c2: '#c8862a', b: 'metal', j: 0 };
    k.at([0, 0, TZ], [0, 0, 0], 1, () => {
        for (let i = 0; i < 6; i++) {
            const w = 8.4 - i * 0.95, d = 6.6 - i * 0.85;
            k.add(box(w, 0.26, d, 0.05), { p: [0, 0.12 + i * 0.25, -0.2 * i], ...S, j: 0.02 });
            k.add(box(w + 0.03, 0.05, 0.05, 0.015), { p: [0, 0.24 + i * 0.25, d / 2 - 0.2 * i], ...G });
        }
        k.at([0, 1.5, -1.25], [0, 0, 0], 1, () => {
            // Asiento y almohadón
            k.add(box(2.1, 0.85, 1.7, 0.08), { p: [0, 0.42, 0.1], ...S });
            k.add(box(1.7, 0.22, 1.35, 0.1), { p: [0, 0.94, 0.14], c: '#9a2230', c2: '#5f0f1c', j: 0 });
            k.add(box(1.5, 1.9, 0.14, 0.06), { p: [0, 1.95, -0.58], c: '#9a2230', c2: '#5f0f1c', j: 0 });
            // Respaldo escalonado como la montaña
            [[0, 4.9, 1.0], [0.68, 4.0, 0.52], [1.12, 3.15, 0.46], [1.52, 2.35, 0.42]].forEach(([x, h, w], i) => {
                for (const s of x ? [-1, 1] : [1]) {
                    k.add(box(w, h, 0.62, 0.07), { p: [s * x, h / 2, -0.95], ...S, j: 0.02 });
                    k.add(flat(new THREE.ConeGeometry(w * 0.7, w * 0.95, 4)), { p: [s * x, h + w * 0.46, -0.95], r: [0, Math.PI / 4, 0], s: [1, 1, 0.62], ...(i % 2 ? S : G) });
                    k.add(box(w * 0.36, h * 0.6, 0.05, 0.02), { p: [s * x, h * 0.62, -0.62], ...G });
                }
            });
            // Apoyabrazos con cabeza de carnero
            for (const s of [-1, 1]) {
                k.add(box(0.44, 1.35, 1.75, 0.08), { p: [s * 1.24, 0.9, 0.12], ...S });
                k.add(box(0.5, 0.12, 1.85, 0.04), { p: [s * 1.24, 1.62, 0.12], ...G });
                k.add(ball(0.24, 14, 10), { p: [s * 1.24, 1.66, 1.08], s: [0.85, 0.9, 1.25], ...G });
                k.add(ball(0.13, 10, 8), { p: [s * 1.24, 1.56, 1.34], ...G });
                for (const q of [-1, 1]) {
                    const pts = [];
                    for (let i = 0; i <= 14; i++) { const a = i * 0.42, R = 0.25 - i * 0.012; pts.push([s * 1.24 + q * (0.16 + i * 0.012), 1.72 + Math.sin(a) * R, 1.0 - Math.cos(a) * R + 0.1]); }
                    k.add(tube(pts, [0.075, 0.02], 28, 7), G);
                }
            }
            // Piedra del Arca
            k.add(torus(0.42, 0.055, 6.29, 8, 32), { p: [0, 4.05, -0.52], ...G });
            for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; k.add(new THREE.ConeGeometry(0.05, i % 3 ? 0.24 : 0.5, 4), { p: [Math.cos(a) * (i % 3 ? 0.58 : 0.7), 4.05 + Math.sin(a) * (i % 3 ? 0.58 : 0.7), -0.54], r: [0, 0, a - Math.PI / 2], ...G }); }
            k.add(flat(new THREE.IcosahedronGeometry(0.3, 1)), { p: [0, 4.05, -0.46], c: '#f4fdff', c2: '#a8e6ff', b: 'glow', j: 0.03 });
        });
    });
    halos.push({ p: [0, 5.55, TZ - 1.5], s: 3.6, c: '#9fdcff', a: 0.6 });
}

const HEAD = [[5.75, 2.75, -4.3], [0.03, -0.86, 0.02], 1.62];
/** Smaug, dormido alrededor del tesoro */
function dragon() {
    const k = new Kit(90), r = rng(4);
    const RED = '#8a2114', RED2 = '#3f0f0e', BELLY = '#e0a24a', HORN = '#e6d2a8';
    const spine = [[-13.5, 0.2, -10], [-11.5, 1.2, -14.8], [-7, 2.0, -18], [0, 2.4, -19.4], [6.4, 2.5, -17.6], [9.8, 2.5, -13.2], [9.7, 2.9, -8.8], [9.8, 3.3, -6.9], [8.4, 2.9, -5.2]];
    const curve = new THREE.CatmullRomCurve3(spine.map((p) => new THREE.Vector3(...p)));
    const R = (t) => (t < 0.62 ? lerp(0.12, 2.05, Math.sin(clamp(t / 0.62) * Math.PI * 0.5) ** 1.3) : lerp(2.05, 0.95, smooth(0.62, 0.95, t)));
    const clamp = (v) => Math.min(1, Math.max(0, v));
    k.add(tube(spine, (t) => R(t), 90, 18), { c: RED, c2: RED2, j: 0 });

    // Escamas: rombos solapados sobre el lomo, y placas en el espinazo
    const up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), tg = new THREE.Vector3(), sd = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), mt = new THREE.Matrix4(), y = new THREE.Vector3(), x = new THREE.Vector3();
    const scale = flat(new THREE.ConeGeometry(0.5, 1, 4)), plate = flat(new THREE.ConeGeometry(0.34, 1, 4));
    const rows = 84;
    for (let i = 0; i < rows; i++) {
        const t = 0.05 + (i / rows) * 0.93, rad = R(t);
        curve.getPointAt(t, p); curve.getTangentAt(t, tg);
        sd.crossVectors(tg, up).normalize();
        const cols = Math.max(5, Math.round(rad * 8.5));
        for (let j = 0; j < cols; j++) {
            const a = ((j + (i % 2) * 0.5) / (cols - 0.5) - 0.5) * Math.PI * 1.12;
            n.copy(up).multiplyScalar(Math.cos(a)).addScaledVector(sd, Math.sin(a)).normalize();
            y.copy(tg).multiplyScalar(-1).addScaledVector(n, 0.2).normalize();
            x.crossVectors(y, n).normalize(); n.crossVectors(x, y);
            e.setFromQuaternion(q.setFromRotationMatrix(mt.makeBasis(x, y, n)));
            const s = 0.16 + rad * 0.2, o = new THREE.Vector3().copy(up).multiplyScalar(Math.cos(a)).addScaledVector(sd, Math.sin(a)).multiplyScalar(rad * 1.0).add(p);
            k.add(scale, { p: o.toArray(), r: [e.x, e.y, e.z], s: [s, s * 1.5, s * 0.34], c: r() > 0.82 ? '#d2602c' : '#a8321f', c2: '#5c1712', j: 0.05 });
        }
        if (i % 2 === 0) {
            y.copy(up).addScaledVector(tg, -0.55).normalize(); x.crossVectors(y, tg).normalize(); n.crossVectors(x, y);
            e.setFromQuaternion(q.setFromRotationMatrix(mt.makeBasis(x, y, n)));
            const s = 0.35 + rad * 0.5;
            k.add(plate, { p: [p.x, p.y + rad + s * 0.3, p.z], r: [e.x, e.y, e.z], s: [s * 0.4, s, s * 1.1], c: '#d9a050', c2: RED2, j: 0.03 });
        }
    }

    // Ala plegada
    const wing = [[8.9, 4.2, -9.6], [9.3, 6.9, -11.4], [8.2, 5.4, -16.4], [5, 3.8, -20]];
    k.add(tube(wing, [0.32, 0.1], 26, 8), { c: RED, c2: RED2 });
    for (let i = 0; i < 4; i++) {
        const a = new THREE.Vector3(9.3, 6.8, -11.4), b = new THREE.Vector3(9.6 - i * 2.2, 1.8, -12.6 - i * 2), c = new THREE.Vector3(9.6 - (i + 1) * 2.2, 1.8, -12.6 - (i + 1) * 2);
        k.add(tube([a.toArray(), a.clone().lerp(b, 0.5).add(new THREE.Vector3(0.5, 0.5, 0)).toArray(), b.toArray()], [0.14, 0.04], 12, 6), { c: '#8f2c1f' });
        const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, b]);
        g.computeVertexNormals();
        k.add(g, { c: '#a8402c', c2: '#7a2018', j: 0.02 });
    }

    // Cabeza apoyada sobre el oro, con un ojo puesto en quien entra
    k.at(...HEAD, () => buildSmaugHead(k));
    // Garra sobre las monedas
    for (const [px, pz] of [[2.9, -5.2]]) k.at([px, 0.75, pz], [0, -0.2, 0], 1.25, () => {
        k.add(tube([[3.6, 1.6, -2.6], [2.2, 1.1, -1.4], [0.6, 0.35, -0.3], [0, 0.1, 0.1]], [0.75, 0.3], 18, 12), { c: RED, c2: RED2, j: 0 });
        for (let i = 0; i < 4; i++) {
            const a = -0.65 + i * 0.42;
            k.add(tube([[0, 0.12, 0], [Math.sin(a) * 0.5, 0.26, Math.cos(a) * 0.5], [Math.sin(a) * 0.9, 0.05, Math.cos(a) * 0.9]], [0.2, 0.11], 10, 8), { c: RED, c2: RED2, j: 0.02 });
            k.add(tube([[Math.sin(a) * 0.86, 0.08, Math.cos(a) * 0.86], [Math.sin(a) * 1.1, 0.12, Math.cos(a) * 1.1], [Math.sin(a) * 1.28, -0.1, Math.cos(a) * 1.28]], [0.1, 0.01], 10, 7), { c: HORN, c2: '#7a4a2a', j: 0 });
        }
    });
    return meshes(k.build(), { matte: M.stone, glow: M.glow, metal: M.metal });
}

export function buildErebor() {
    const group = new THREE.Group();
    const r = rng(8), k = new Kit(60), halos = [], flames = [];

    // Piso de mármol con guardas de oro
    k.add(box(46, 0.4, 60, 0.02), { p: [0, -0.2, -14], c: '#4a6257', b: 'stone', j: 0 });
    for (let i = 0; i < 10; i++) for (const s of [-1, 1]) k.add(box(1.56, 0.06, 1.95, 0.03), { p: [s * 0.8, 0.02, 10.5 - i * 2], c: i % 2 ? '#8aa598' : '#5f7d70', b: 'stone', j: 0.03 });
    for (const s of [-1, 1]) k.add(box(0.14, 0.08, 20, 0.02), { p: [s * 1.68, 0.03, 1.5], c: GOLD, b: 'metal', j: 0 });

    for (const z of [5, -4.5, -14, -23.5]) for (const s of [-1, 1]) dwarfColumn(k, { p: [s * 11.4, 0, z], h: 15, r: 1.15, c: MARBLE, c2: MARBLE2, trim: '#e0a63c', runes: '#ffd98a' });
    for (const z of [-4.5, -14, -23.5]) k.at([0, 0, z], [0, 0, 0], 1, () => voussoirArch(k, { w: 10.5, h: 11, rise: 5.6, depth: 1.3, block: 0.85, n: 14, c: MARBLE, c2: MARBLE2 }));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const z = 8 - i * 8;
        k.add(box(2, 17, 7.9, 0.1), { p: [s * 16, 8, z], c: '#52695e', c2: '#2f4037', b: 'stone' });
        k.add(box(0.5, 0.6, 7.9, 0.05), { p: [s * 14.9, 6.2, z], c: '#d99b34', b: 'metal' });
        // Guardianes de piedra: escudo y hacha tallados
        k.add(flat(cyl(1.25, 1.25, 0.3, 8)), { p: [s * 14.7, 9.4, z], r: [0, 0, 1.57], c: '#d99b34', b: 'metal' });
        k.add(flat(cyl(0.75, 0.75, 0.5, 8)), { p: [s * 14.7, 9.4, z], r: [0, 0, 1.57], c: MARBLE, c2: MARBLE2, b: 'stone' });
    }
    // Muro del fondo con ventanal hacia la montaña
    k.add(box(34, 20, 2, 0.1), { p: [0, 9, -33], c: '#4f665b', c2: '#2c3b34', b: 'stone' });
    k.at([0, 1, -31.8], [0, 0, 0], 1, () => {
        voussoirArch(k, { w: 4.2, h: 7, rise: 4.6, depth: 0.8, block: 0.7, n: 10, c: '#e0a63c', c2: '#a86c20', b: 'metal' });
        const sh = new THREE.Shape(); sh.moveTo(-3.8, 1); sh.lineTo(-3.8, 7); sh.quadraticCurveTo(-3.4, 10.4, 0, 11.2); sh.quadraticCurveTo(3.4, 10.4, 3.8, 7); sh.lineTo(3.8, 1);
        k.add(extrude(sh, 0.1, 0), { c: '#f2c47a', c2: '#c9742c', b: 'glow', j: 0 });
        for (const x of [-1.9, 0, 1.9]) k.add(box(0.22, 11, 0.4, 0.04), { p: [x, 5.6, 0.2], c: '#3b4d44', b: 'stone' });
        for (const y of [3, 5.5, 8]) k.add(box(8, 0.2, 0.4, 0.04), { p: [0, y, 0.2], c: '#3b4d44', b: 'stone' });
    });
    halos.push({ p: [0, 7, -30], s: 20, c: '#ffb860', a: 0.26 });

    throne(k, halos);
    for (const [x, z] of [[-2.5, 0.6], [2.35, 4.5], [-3.9, -6.4], [-2.5, 5.6]]) {
        brazier(k, [x, 0, z], 1.2, '#c9923a');
        flames.push({ p: [x, 1.2, z], s: 1.05, c: '#ff8a24' });
        halos.push({ p: [x, 1.65, z], s: 3.3, c: '#ffa23c', a: 0.45 });
    }

    /* ── Tesoro ── */
    const dunes = new THREE.Mesh(terrain({ w: 29, d: 38, seg: 110, cz: -11, height: gold, color: (x, z, y, o) => { const n = noise2(x * 5, z * 5) * 0.5 + noise2(x * 11, z * 11) * 0.5; o.set('#8a4d10').lerp(new THREE.Color(GOLD), smooth(0.15, 0.75, n)); } }), M.metal);
    dunes.receiveShadow = true;
    group.add(dunes);

    const coin = (() => { const c = new Kit(1); c.add(cyl(0.12, 0.12, 0.026, 7), { c: '#ffffff', j: 0 }); return c.build().matte; })();
    const coins = [];
    let guard = 0;
    const NC = density(3400);
    while (coins.length < NC && guard++ < NC * 6) {
        const x = (r() - 0.5) * 26, z = lerp(9, -15, Math.pow(r(), 0.8)), y = gold(x, z);
        if (y < -0.05) { if (r() > 0.05 || Math.abs(x) < 1.0) continue; coins.push({ p: [x, 0.05, z], r: [0, 0, 0], s: 0.9, c: GOLD }); continue; }
        coins.push({ p: [x, y + 0.02 + r() * 0.03, z], r: [(r() - 0.5) * 1.5, r() * 6, (r() - 0.5) * 1.5], s: 0.9 + r() * 0.65, c: ['#ffcf55', '#ffbe3a', '#f0a62c', '#ffe08a', '#e8ecf2'][Math.floor(r() * 4.25)] });
    }
    group.add(instances(coin, M.metal, coins, { receive: true }));

    const on = (x, z, d = 0) => [x, Math.max(0, gold(x, z)) + d, z];
    const T = new Kit(71);
    // Cofres
    for (const [x, z, a, s] of [[-4.6, 1.2, 0.6, 1.1], [7.2, 2.6, -0.5, 1.15], [-5.6, -4.6, 0.8, 1.2]]) T.at(on(x, z, -0.05), [0.04, a, 0.06], s, () => {
        T.add(box(1.3, 0.62, 0.85, 0.05), { p: [0, 0.31, 0], c: '#8a5630', c2: '#4b2c17' });
        T.at([0, 0.62, -0.42], [-1.05, 0, 0], 1, () => {
            const g = new THREE.CylinderGeometry(0.43, 0.43, 1.3, 14, 1, false, 0, Math.PI);
            T.add(g, { p: [0, 0.02, 0.42], r: [0, 0, 1.57], c: '#96603a', c2: '#5c381f' });
            T.add(box(1.28, 0.05, 0.84, 0.01), { p: [0, 0.0, 0.42], c: '#4b2c17', j: 0 });
            for (const q of [-0.5, 0, 0.5]) T.add(new THREE.CylinderGeometry(0.45, 0.45, 0.09, 14, 1, false, 0, Math.PI), { p: [q, 0.02, 0.42], r: [0, 0, 1.57], c: GOLD, b: 'metal', j: 0 });
        });
        for (const q of [-0.5, 0.5]) T.add(box(0.09, 0.64, 0.88, 0.02), { p: [q, 0.31, 0], c: GOLD, b: 'metal', j: 0 });
        T.add(box(0.2, 0.22, 0.05, 0.02), { p: [0, 0.48, 0.44], c: GOLD, b: 'metal', j: 0 });
        for (let i = 0; i < 40; i++) T.add(cyl(0.1, 0.1, 0.025, 9), { p: [(T.rand() - 0.5) * 1.05, 0.62 + T.rand() * 0.16, (T.rand() - 0.5) * 0.6], r: [(T.rand() - 0.5) * 1.6, 0, (T.rand() - 0.5) * 1.6], c: GOLD, c2: GOLD2, b: 'metal' });
        for (let i = 0; i < 5; i++) T.add(flat(new THREE.OctahedronGeometry(0.1)), { p: [(T.rand() - 0.5) * 0.9, 0.78, (T.rand() - 0.5) * 0.4], r: [T.rand() * 3, 0, T.rand()], c: ['#ff3b56', '#3fe08a', '#4aa8ff'][i % 3], b: 'metal' });
    });
    // Copas, coronas, vasijas, gemas, espadas
    const spots = () => { for (;;) { const s = r() > 0.5 ? 1 : -1, x = s * (2.9 + r() * 7), z = 6 - r() * 14; if (gold(x, z) > 0.2 && Math.hypot(x - 4.6, z + 2.2) > 3.4) return [x, z]; } };
    for (let i = 0; i < 13; i++) { const [x, z] = spots(); T.add(lathe([[0.001, 0], [0.17, 0.01], [0.16, 0.05], [0.04, 0.12], [0.035, 0.28], [0.1, 0.36], [0.2, 0.5], [0.21, 0.72], [0.185, 0.72], [0.16, 0.5], [0.001, 0.4]], 16), { p: on(x, z, -0.05), r: [(r() - 0.5) * 1.1, 0, (r() - 0.5) * 1.1], s: 0.9 + r() * 0.5, c: i % 4 ? GOLD : '#e6ebf2', c2: i % 4 ? GOLD2 : '#8d97a5', b: 'metal' }); }
    for (let i = 0; i < 5; i++) { const [x, z] = spots(); T.add(lathe([[0.001, 0], [0.2, 0], [0.4, 0.3], [0.42, 0.55], [0.25, 0.85], [0.17, 0.95], [0.26, 1.08], [0.22, 1.08], [0.12, 0.95], [0.001, 0.9]], 18), { p: on(x, z, -0.2), r: [(r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7], s: 1 + r() * 0.5, c: ['#d98a3a', '#4b8f8a', GOLD][i % 3], c2: '#7a4a1c', b: 'metal' }); }
    for (let i = 0; i < 5; i++) { const [x, z] = spots(); T.at(on(x, z, 0.12), [(r() - 0.5) * 0.9, r() * 6, 0.2], 1, () => { T.add(torus(0.24, 0.05, 6.29, 6, 24), { r: [1.57, 0, 0], s: [1, 1, 1.7], c: GOLD, b: 'metal' }); for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.28; T.add(new THREE.ConeGeometry(0.05, 0.22, 5), { p: [Math.cos(a) * 0.24, 0.16, Math.sin(a) * 0.24], c: GOLD, b: 'metal' }); T.add(ball(0.035, 7, 5), { p: [Math.cos(a) * 0.29, 0.01, Math.sin(a) * 0.29], c: j % 2 ? '#ff3b56' : '#4aa8ff', b: 'glow' }); } }); }
    for (let i = 0; i < 60; i++) { const [x, z] = spots(); T.add(flat(i % 2 ? new THREE.OctahedronGeometry(0.13) : new THREE.IcosahedronGeometry(0.12, 0)), { p: on(x, z, 0.05), r: [r() * 3, r() * 3, 0], s: 0.7 + r() * 0.9, c: ['#ff4560', '#3ddc84', '#4aa8ff', '#c77dff', '#f4fdff'][i % 5], b: i % 3 ? 'metal' : 'glow' }); }
    for (let i = 0; i < 8; i++) { const [x, z] = spots(); T.at(on(x, z, 0.55), [Math.PI + (r() - 0.5) * 0.8, r() * 3, (r() - 0.5) * 0.8], 1, () => { T.add(box(0.12, 1.25, 0.03, 0.012), { p: [0, 0.45, 0], c: '#eef2f8', c2: '#aab4c2', b: 'metal' }); T.add(box(0.46, 0.08, 0.09, 0.03), { p: [0, -0.2, 0], c: GOLD, b: 'metal' }); T.add(cyl(0.035, 0.035, 0.3, 8), { p: [0, -0.38, 0], c: '#6b2a20' }); T.add(ball(0.065, 9, 7), { p: [0, -0.56, 0], c: GOLD, b: 'metal' }); }); }
    group.add(meshes(T.build(), M));
    group.add(meshes(k.build(() => 0, 0.6, 0.6), M));

    const smaug = dragon();
    group.add(smaug);
    // Humo del hocico y brillo de los ojos, ubicados en el espacio de la cabeza
    const hm = xf(...HEAD), at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(hm).toArray();
    const smoke = [];
    for (let i = 0; i < 5; i++) for (const x of [-0.25, 0.25]) smoke.push({ p: at(x * 1.5, 0.35, 2.1), s: 0.42, a: i / 5 + x, c: '#c9b8a6' });
    for (const x of [-0.6, 0.6]) halos.push({ p: at(x, 0.43, 0.6), s: 0.9, c: '#ff7a14', a: 0.22 });

    group.add(billboards(halos, 'halo'), billboards(flames, 'flame'), billboards(smoke, 'smoke'));
    group.add(particles({ count: 240, area: [24, 9, 26], center: [0, 4, -6], color: '#ffd777', size: 0.7, rise: 0.012, sway: 0.6, blink: 1 }));
    group.add(shafts([{ p: [-2.6, 7.5, -22], r: [0, 0, 0.12], s: [3, 16] }, { p: [1.8, 7.5, -20], r: [0, 0, -0.1], s: [3.4, 16] }, { p: [0, 8, TZ - 0.5], s: [4.6, 14] }], '#ffe2a6', 0.17));

    const hobbit = createHobbit();
    group.add(hobbit.root);
    const walker = createWalker(hobbit, [[0, 0.06, 11], [0, 0.06, 5], [0.1, 0.06, -0.8]]);

    return {
        group,
        fog: ['#3a3322', 0.017],
        env: { top: '#ffe3ac', bottom: '#5a3a14', cards: [{ p: [0, 9, 4], s: [12, 6], c: '#fff0cc', k: 7 }, { p: [-9, 3, 5], s: [5, 5], c: '#ffb050', k: 6 }, { p: [9, 2, 6], s: [4, 5], c: '#bfe0ff', k: 3 }] },
        envK: 1.0, exposure: 1.0,
        hemi: ['#ffe9c2', '#7a5a24', 1.0],
        sun: { c: '#ffe0a4', k: 2.6, dir: [-0.42, 0.8, 0.55], at: [1, 0, -6], size: 17 },
        points: [
            { p: [0, 5.4, TZ + 0.6], c: '#cfeeff', k: 22, d: 14 },
            { p: [0, 2.6, 1.2], c: '#ffa040', k: 14, d: 13, flicker: 0.1 },
            { p: [0, 2.6, -4.6], c: '#ffa040', k: 14, d: 13, flicker: 0.1 },
            { p: [3.4, 4.6, 0.4], c: '#ffc890', k: 13, d: 11 },
        ],
        cam: [
            { t: 0, p: [0, 6.8, 17.5], l: [0, 3.6, -14], s: 0 },
            { t: 0.45, p: [0.6, 3.6, 11.2], l: [3.1, 2.8, -8], s: 0.95 },
            { t: 1, p: [0.5, 3.1, 9.2], l: [3.4, 2.65, -8], s: 0.95 },
        ],
        enter(l) { walker.reset(smooth(0, 0.6, l)); },
        update(dt, t, l, cam) {
            walker.update(dt, t, smooth(0, 0.6, l), cam, -0.2);
            smaug.scale.y = 1 + Math.sin(t * 0.9) * 0.006;
        },
    };
}
