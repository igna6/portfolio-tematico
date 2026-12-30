import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LOW } from './materials';
import { Kit, rng, lerp, box, cyl, ball, torus, lathe, blob, tube, flat, extrude } from './kit';

/** Arma las mallas de un Kit con los materiales compartidos */
export function meshes(parts, mats, { cast = true, receive = true } = {}) {
    const g = new THREE.Group();
    for (const [k, geo] of Object.entries(parts)) {
        const m = new THREE.Mesh(geo, mats[k]);
        m.castShadow = cast && k !== 'glow';
        m.receiveShadow = receive && k !== 'glow';
        g.add(m);
    }
    return g;
}

/* ───────── Vegetación ───────── */

/** Copa: miles de hojas orientadas hacia afuera sobre volúmenes esféricos, más oscuras por dentro */
export function leafCloud(puffs, { count = 900, size = 0.2, top = '#a8c64a', bottom = '#2f5a24', seed = 1, core = true } = {}) {
    if (LOW) { count *= 0.55; size *= 1.3; }
    const r = rng(seed), pos = [], nor = [], col = [];
    const a = new THREE.Color(top), b = new THREE.Color(bottom), c = new THREE.Color();
    let y0 = 1e9, y1 = -1e9, vol = 0;
    puffs.forEach(([, y, , R]) => { y0 = Math.min(y0, y - R); y1 = Math.max(y1, y + R); vol += R * R; });
    const n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), o = new THREE.Vector3(), q = new THREE.Vector3();
    puffs.forEach(([px, py, pz, R]) => {
        const k = Math.round((count * R * R) / vol);
        for (let i = 0; i < k; i++) {
            const z = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
            n.set(s * Math.cos(th), z * 0.85, s * Math.sin(th));
            const rr = R * (0.78 + r() * 0.4);
            o.set(px + n.x * rr, py + n.y * rr, pz + n.z * rr);
            // Hoja en rombo, algo caída y con giro propio
            u.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize();
            v.crossVectors(n, u).addScaledVector(n, 0.5 + r() * 0.9).normalize();
            const L = size * (0.7 + r() * 0.7), W = L * 0.55;
            const t = Math.min(1, Math.max(0, (o.y - y0) / (y1 - y0) * 0.75 + n.y * 0.25 + (r() - 0.5) * 0.35));
            c.copy(b).lerp(a, t);
            const P = [q.copy(o).addScaledVector(v, -L).toArray(), q.copy(o).addScaledVector(u, W).toArray(), q.copy(o).addScaledVector(v, L).toArray(), q.copy(o).addScaledVector(u, -W).toArray()];
            for (const j of [0, 1, 2, 0, 2, 3]) {
                pos.push(...P[j]);
                nor.push(n.x, n.y * 0.8 + 0.35, n.z);
                const d = j === 2 ? 1.12 : 0.92;
                col.push(c.r * d, c.g * d, c.b * d);
            }
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (!core) return g;
    const k = new Kit(seed);
    puffs.forEach(([x, y, z, R], i) => k.add(blob(R * 0.84, 0.16, i + seed, 1), { p: [x, y, z], c: '#' + c.copy(b).lerp(a, 0.35).getHexString(), c2: bottom, j: 0.01 }));
    return mergeGeometries([g, k.build().matte]);
}

/** Árbol frondoso de la Comarca */
export function oak(seed = 1, palette = {}) {
    const r = rng(seed * 31 + 5), k = new Kit(seed);
    const lean = (r() - 0.5) * 0.4;
    k.add(tube([[0, -0.2, 0], [lean * 0.3, 0.8, 0.05], [lean, 2.1, 0]], (t, a) => lerp(0.34, 0.17, t) * (1 + Math.sin(a * 5) * 0.09) + Math.pow(1 - t, 6) * 0.2, 12, 10), { c: '#7a5a3c', c2: '#4a3423' });
    const puffs = [[lean, 3.3, 0, 1.15]];
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.28 + r(), d = 0.75 + r() * 0.35, y = 2.55 + r() * 1.1;
        puffs.push([lean + Math.cos(a) * d, y, Math.sin(a) * d, 0.62 + r() * 0.32]);
        k.add(tube([[lean * 0.6, 1.5, 0], [lean + Math.cos(a) * d * 0.5, 2.0, Math.sin(a) * d * 0.5], [lean + Math.cos(a) * d, y, Math.sin(a) * d]], [0.1, 0.04], 6, 5), { c: '#6b4d33' });
    }
    return { trunk: k.build().matte, crown: leafCloud(puffs, { count: 1300, size: 0.135, seed, ...palette }) };
}

/** Mallorn de Lothlórien: tronco plateado altísimo con raíces y anillos de luz */
export function mallorn(seed = 1) {
    const r = rng(seed * 17), k = new Kit(seed);
    const bend = (r() - 0.5) * 0.9;
    k.add(tube([[0, -0.4, 0], [bend * 0.2, 2.5, 0.1], [bend, 7, -0.1], [bend * 0.7, 14, 0]],
        (t, a) => lerp(0.78, 0.4, t) * (1 + Math.sin(a * 7 + t * 5) * 0.07 + Math.sin(a * 3 - t * 9) * 0.05) + Math.pow(1 - t, 14) * 0.55, 20, 14), { c: '#aab5a8', c2: '#5d6a5c', j: 0.03 });
    for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.28 + r() * 0.5, L = 1.6 + r() * 1.3;
        const x = Math.cos(a), z = Math.sin(a);
        k.add(tube([[x * 0.45, 0.95, z * 0.45], [x * 1.0, 0.34, z * 1.0], [x * L, 0.02, z * L + r() * 0.4], [x * (L + 0.7), -0.25, z * (L + 0.7)]], [0.3, 0.07], 8, 6), { c: '#75816f', c2: '#454f3e' });
    }
    const puffs = [];
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.28 + r(), L = 2 + r() * 2.2, y = 7.2 + r() * 4.5;
        const x = bend + Math.cos(a) * L, z = Math.sin(a) * L;
        k.add(tube([[bend, y - 1.4, 0], [bend + Math.cos(a) * L * 0.5, y - 0.5, Math.sin(a) * L * 0.5], [x, y, z]], [0.2, 0.05], 5, 5), { c: '#7f8b80' });
        puffs.push([x, y + 0.2, z, 1.2 + r() * 0.6]);
    }
    puffs.push([bend, 12.6, 0, 2.2]);
    return { trunk: k.build().matte, crown: leafCloud(puffs, { count: 1150, size: 0.27, top: '#ffd257', bottom: '#8a7a2c', seed }) };
}

/** Mata de pasto: hojas curvas con la base oscura */
export function grassTuft(blades = 5, h = 0.42, root = '#3f6a24', tip = '#a6c64c', seed = 2) {
    const r = rng(seed), pos = [], nor = [], col = [];
    const a = new THREE.Color(root), b = new THREE.Color(tip), c = new THREE.Color();
    for (let i = 0; i < blades; i++) {
        const th = r() * 6.28, d = r() * 0.16, H = h * (0.6 + r() * 0.6), w = 0.022 + r() * 0.014, be = 0.1 + r() * 0.2;
        const cx = Math.cos(th) * d, cz = Math.sin(th) * d, f = r() * 6.28, ux = Math.cos(f), uz = Math.sin(f);
        const P = (t, s) => [cx + ux * w * s * (1 - t * 0.85) - uz * be * t * t, H * t, cz + uz * w * s * (1 - t * 0.85) + ux * be * t * t];
        const push = (t, s) => { pos.push(...P(t, s)); nor.push(ux * 0.15, 1, uz * 0.15); c.copy(a).lerp(b, t); col.push(c.r, c.g, c.b); };
        push(0, -1); push(0, 1); push(0.55, 1);
        push(0, -1); push(0.55, 1); push(0.55, -1);
        push(0.55, -1); push(0.55, 1); push(1, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
}

/** Flor: tallo y corola blanca que se tiñe por instancia */
export function flower() {
    const k = new Kit(3);
    k.add(cyl(0.008, 0.012, 0.3, 3, true), { p: [0, 0.15, 0], c: '#5b8a35', j: 0 });
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.28;
        k.add(new THREE.CircleGeometry(0.055, 5).rotateX(-Math.PI / 2), { p: [Math.cos(a) * 0.055, 0.31, Math.sin(a) * 0.055], r: [0, -a, 0.35], s: [1.1, 1, 0.75], c: '#ffffff', j: 0 });
    }
    k.add(ball(0.028, 5, 2), { p: [0, 0.325, 0], c: '#ffd75e', j: 0 });
    return k.build().matte;
}

export function fern(seed = 1, c = '#5f9a3a', c2 = '#23471f') {
    const r = rng(seed), k = new Kit(seed);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.28 + r() * 0.4, L = 0.6 + r() * 0.35;
        const g = new THREE.PlaneGeometry(0.2, L, 2, 5);
        const p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
            const t = Math.max(0, p.getY(j) / L + 0.5), w = Math.sin(Math.pow(t, 0.7) * Math.PI * 0.94 + 0.1);
            p.setXYZ(j, p.getX(j) * w, Math.sin(t * 2.3) * L * 0.55, t * L * 0.85 + Math.abs(p.getX(j)) * 0.3);
        }
        g.computeVertexNormals();
        k.add(g, { r: [0, a, 0], c, c2 });
    }
    return k.build().matte;
}

export function mushroom(k, { p, s = 1, cap = '#4fe3c1', stem = '#d8e6da', glow = true, r = 0 }) {
    k.at(p, [0, r, 0.06], s, () => {
        k.add(tube([[0, -0.05, 0], [0.02, 0.2, 0], [0, 0.42, 0.02]], [0.07, 0.045], 8, 8), { c: stem, c2: '#7f9486' });
        const prof = [[0.001, 0.2], [0.1, 0.185], [0.2, 0.12], [0.255, 0.03], [0.25, 0], [0.18, 0.02], [0.05, 0.035]];
        k.add(lathe(prof.map(([x, y]) => [x, y]).reverse(), 14), { p: [0, 0.4, 0], c: cap, c2: glow ? '#8ff5e0' : '#e9d9b8', b: glow ? 'glow' : 'matte', j: 0.02 });
        for (let i = 0; i < 6; i++) {
            const a = i * 1.05;
            k.add(ball(0.022, 4, 3), { p: [Math.cos(a) * 0.14, 0.555, Math.sin(a) * 0.14], c: '#eafff8', b: glow ? 'glow' : 'matte', j: 0 });
        }
    });
}

/* ───────── Objetos ───────── */

/** Farol de hierro sobre poste curvo. Devuelve la posición de la luz para sumarle halo */
export function lantern(k, { p, r = 0, s = 1, glow = '#ffcf6b', h = 1.9, wood = '#6b4a2e' }) {
    k.at(p, [0, r, 0], s, () => {
        k.add(tube([[0, -0.1, 0], [0.02, h * 0.55, 0], [0, h, 0], [0.18, h + 0.22, 0], [0.46, h + 0.12, 0]], [0.075, 0.035], 18, 7), { c: wood, c2: '#3d2817' });
        lanternHead(k, [0.46, h - 0.17, 0], 1, glow);
        k.add(cyl(0.012, 0.012, 0.2, 4), { p: [0.46, h + 0.04, 0], c: '#2b2724' });
    });
    const c = Math.cos(r), n = Math.sin(r);
    return [p[0] + 0.46 * s * c, p[1] + (h - 0.2) * s, p[2] - 0.46 * s * n];
}
export function lanternHead(k, p, s = 1, glow = '#ffcf6b') {
    k.at(p, [0, 0, 0], s, () => {
        k.add(cyl(0.02, 0.14, 0.1, 6), { p: [0, 0.16, 0], c: '#3a342e' });
        k.add(cyl(0.085, 0.07, 0.2, 6), { p: [0, 0.01, 0], c: glow, b: 'glow', j: 0 });
        k.add(cyl(0.1, 0.085, 0.04, 6), { p: [0, -0.11, 0], c: '#3a342e' });
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 6.28 + 0.52;
            k.add(cyl(0.01, 0.01, 0.24, 4), { p: [Math.cos(a) * 0.09, 0.01, Math.sin(a) * 0.09], c: '#2b2724' });
        }
    });
}

export function barrel(k, { p, r = [0, 0, 0], s = 1, top = '#a87443' }) {
    k.at(p, r, s, () => {
        k.add(lathe([[0.001, 0], [0.24, 0], [0.3, 0.18], [0.32, 0.36], [0.3, 0.54], [0.24, 0.72], [0.22, 0.72], [0.22, 0.68], [0.001, 0.68]], 14), { c: top, c2: '#6d4526' });
        for (const [y, R] of [[0.14, 0.29], [0.58, 0.29]]) k.add(torus(R, 0.016, 6.29, 5, 18), { p: [0, y, 0], r: [Math.PI / 2, 0, 0], c: '#5b5650', b: 'metal' });
    });
}

export function crate(k, { p, r = 0, s = 1, fill }) {
    k.at(p, [0, r, 0], s, () => {
        for (const y of [0.08, 0.22, 0.36]) {
            for (const z of [-0.25, 0.25]) k.add(box(0.66, 0.12, 0.04, 0.01), { p: [0, y, z], c: '#a97c4c', c2: '#7c5631', j: 0.08 });
            for (const x of [-0.31, 0.31]) k.add(box(0.04, 0.12, 0.5, 0.01), { p: [x, y, 0], c: '#9c7043', c2: '#744f2c', j: 0.08 });
        }
        k.add(box(0.6, 0.03, 0.48, 0.01), { p: [0, 0.03, 0], c: '#6f4b2a' });
        if (fill) for (let i = 0; i < 16; i++) k.add(ball(0.08, 8, 6), { p: [(k.rand() - 0.5) * 0.46, 0.34 + k.rand() * 0.1, (k.rand() - 0.5) * 0.34], c: fill[i % fill.length], j: 0.05 });
    });
}

export function rock(k, p, s, c = '#8d8a80', c2 = '#5d5b52', b = 'matte') {
    k.add(flat(blob(0.5, 0.42, k.rand() * 40, 1, true)), { p, r: [k.rand(), k.rand() * 6, k.rand()], s: [s * (0.9 + k.rand() * 0.5), s * (0.55 + k.rand() * 0.35), s], c, c2, b });
}

/** Cerca de estacas siguiendo puntos sobre el terreno */
export function fence(k, pts, y, color = '#b08a5c') {
    for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i], h = y(x, z);
        k.add(box(0.11, 0.78, 0.11, 0.025), { p: [x, h + 0.33, z], r: [(k.rand() - 0.5) * 0.08, k.rand(), (k.rand() - 0.5) * 0.1], c: color, c2: '#6d4c2c', j: 0.06 });
        if (i === pts.length - 1) break;
        const [x2, z2] = pts[i + 1], h2 = y(x2, z2), L = Math.hypot(x2 - x, z2 - z), a = Math.atan2(-(z2 - z), x2 - x);
        for (const t of [0.24, 0.52]) k.add(box(L + 0.12, 0.075, 0.045, 0.015), { p: [(x + x2) / 2, (h + h2) / 2 + t + (k.rand() - 0.5) * 0.04, (z + z2) / 2], r: [0, a, Math.atan2(h2 - h, L)], c: color, c2: '#86623b', j: 0.07 });
    }
}

const halfRound = (w, h) => {
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    s.bezierCurveTo(-w, h * 0.75, -w * 0.55, h, 0, h);
    s.bezierCurveTo(w * 0.55, h, w, h * 0.75, w, 0);
    return s;
};

/** Smial: fachada redonda, puerta de madera con perilla central, ventanas encendidas */
export function smial(k, { door = '#3f7d3a', scale = 1, detail = true } = {}) {
    k.at([0, 0, 0], [0, 0, 0], scale, () => {
        // Revoque y arco de piedra
        k.add(extrude(halfRound(3.3, 3.25), 0.7, 0.05), { p: [0, -0.2, -0.75], c: '#ecd9ac', c2: '#cdb283', j: 0 });
        const N = detail ? 23 : 11, sh = halfRound(3.42, 3.36), pts = sh.getSpacedPoints(N);
        for (let i = 0; i <= N; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
            k.add(box(0.5, 0.34, 0.42, 0.07), { p: [pts[i].x, pts[i].y - 0.2, 0.02], r: [0, 0, Math.atan2(b.y - a.y, b.x - a.x)], c: '#b3a68c', c2: '#8f846d', j: 0.07 });
        }
        // Marco y puerta redonda
        k.at([0, 1.22, 0.06], [0, 0, 0], 1, () => {
            k.add(torus(1.2, 0.17, 6.29, 10, 40), { c: '#8a5a30', c2: '#5d3a1d', j: 0 });
            k.add(torus(1.03, 0.05, 6.29, 6, 40), { p: [0, 0, 0.1], c: '#c79a55', j: 0 });
            const n = 7;
            for (let i = 0; i < n; i++) {
                const x = ((i + 0.5) / n) * 2 - 1, hh = Math.sqrt(Math.max(0.05, 1.04 - x * x));
                k.add(box(0.275, hh * 2, 0.12, 0.025), { p: [x, 0, 0.04], c: door, c2: '#' + new THREE.Color(door).multiplyScalar(0.6).getHexString(), j: 0.025 });
            }
            k.add(ball(0.105, 14, 10), { p: [0, 0, 0.2], c: '#ffd27a', b: 'metal', j: 0 });
            k.add(cyl(0.16, 0.16, 0.04, 18), { p: [0, 0, 0.115], r: [Math.PI / 2, 0, 0], c: '#d9a441', b: 'metal', j: 0 });
            if (detail) for (const y of [-0.52, 0.52]) {
                k.add(box(1.05, 0.07, 0.03, 0.01), { p: [-0.36, y, 0.115], c: '#4a4540', b: 'metal', j: 0 });
                k.add(torus(0.1, 0.025, 6.29, 6, 14), { p: [0.2, y, 0.12], c: '#4a4540', b: 'metal', j: 0 });
            }
        });
        // Ventanas redondas con cruceta
        for (const x of [-2.2, 2.2]) k.at([x, 1.25, 0.04], [0, 0, 0], 1, () => {
            k.add(cyl(0.46, 0.46, 0.06, 22), { r: [Math.PI / 2, 0, 0], c: '#ffd98a', c2: '#ffac4a', b: 'glow', j: 0 });
            k.add(torus(0.5, 0.1, 6.29, 8, 26), { c: '#8a5a30', c2: '#5d3a1d', j: 0 });
            k.add(box(0.05, 0.95, 0.08, 0.01), { p: [0, 0, 0.04], c: '#7a4d28', j: 0 });
            k.add(box(0.95, 0.05, 0.08, 0.01), { p: [0, 0, 0.04], c: '#7a4d28', j: 0 });
            if (!detail) return;
            // Jardinera florida
            k.add(box(1.15, 0.24, 0.32, 0.04), { p: [0, -0.74, 0.18], c: '#946338', c2: '#6a4322' });
            for (let i = 0; i < 26; i++) k.add(ball(0.06 + k.rand() * 0.035, 7, 5), { p: [(k.rand() - 0.5) * 1.05, -0.56 + k.rand() * 0.16, 0.16 + (k.rand() - 0.4) * 0.3], c: ['#e8574a', '#f4b13e', '#f7f0df', '#5f8f35', '#6fa03c', '#d76fa0'][i % 6] });
        });
        // Escalones
        if (detail) for (let i = 0; i < 3; i++) k.add(box(2.5 + i * 0.35, 0.14, 0.5, 0.05), { p: [0, 0.12 - i * 0.1, 0.52 + i * 0.42], c: '#b9ae97', c2: '#8d836c' });
    });
}

export function chimney(k, p, s = 1) {
    k.at(p, [0, 0.3, 0], s, () => {
        k.add(cyl(0.3, 0.38, 1.5, 10), { p: [0, 0.4, 0], c: '#b7a788', c2: '#8a7b60' });
        for (let i = 0; i < 16; i++) k.add(box(0.2, 0.13, 0.1, 0.03), { p: [Math.cos(i * 2.4) * 0.33, -0.1 + i * 0.075, Math.sin(i * 2.4) * 0.33], r: [0, -i * 2.4 + Math.PI / 2, 0], c: '#9d8f74', j: 0.08 });
        k.add(cyl(0.42, 0.36, 0.16, 12), { p: [0, 1.15, 0], c: '#a4977c' });
        k.add(cyl(0.17, 0.2, 0.4, 10), { p: [0, 1.4, 0], c: '#c0653f', c2: '#8f4428' });
    });
}

/* ───────── Arquitectura enana ───────── */

/** Columna facetada con zócalo escalonado, bandas talladas e incrustaciones */
export function dwarfColumn(k, { p, h = 9, r = 0.8, c = '#6d6f78', c2 = '#4b4a50', trim = '#b98a3a', runes = null, b = 'stone' }) {
    k.at(p, [0, 0, 0], 1, () => {
        const oct = (R1, R2, H, y, o = {}) => k.add(flat(cyl(R1, R2, H, 8)), { p: [0, y, 0], r: [0, Math.PI / 8, 0], c, c2, b, j: 0.02, ...o });
        k.add(box(r * 3.1, 0.35, r * 3.1, 0.06), { p: [0, 0.17, 0], c, c2, b });
        k.add(box(r * 2.7, 0.3, r * 2.7, 0.06), { p: [0, 0.49, 0], c, c2, b });
        oct(r * 1.12, r * 1.4, 0.55, 0.9);
        oct(r * 1.18, r * 1.18, 0.14, 1.24, { c: trim, c2: trim, b: 'metal' });
        oct(r * 0.9, r, h - 3.2, 1.3 + (h - 3.2) / 2);
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * 6.283 + Math.PI / 8;
            k.add(box(0.14, h - 3.6, 0.16, 0.03), { p: [Math.cos(a) * r * 0.95, h / 2 - 0.3, Math.sin(a) * r * 0.95], r: [0, -a, 0], c, c2, b, j: 0.02 });
        }
        for (const y of [h * 0.36, h * 0.62]) {
            oct(r * 1.12, r * 1.12, 0.62, y);
            for (const d of [-0.36, 0.36]) oct(r * 1.17, r * 1.17, 0.09, y + d, { c: trim, c2: trim, b: 'metal' });
            for (let i = 0; i < 4; i++) {
                const a = (i / 4) * 6.283, R = r * 1.05;
                k.add(flat(new THREE.OctahedronGeometry(0.19)), { p: [Math.cos(a) * R, y, Math.sin(a) * R], s: [1, 1.2, 1], c: runes || trim, b: runes ? 'glow' : 'metal', j: 0 });
            }
        }
        oct(r * 1.55, r * 0.95, 0.9, h - 1.45);
        oct(r * 1.62, r * 1.62, 0.12, h - 0.95, { c: trim, c2: trim, b: 'metal' });
        k.add(box(r * 3.3, 0.45, r * 3.3, 0.07), { p: [0, h - 0.66, 0], c, c2, b });
        k.add(box(r * 3.9, 0.45, r * 3.9, 0.07), { p: [0, h - 0.22, 0], c, c2, b });
    });
}

/** Brasero de hierro. La llama se agrega aparte, como cartel */
export function brazier(k, p, s = 1, metal = '#7a5f36') {
    k.at(p, [0, k.rand() * 3, 0], s, () => {
        k.add(lathe([[0.001, 0.72], [0.16, 0.74], [0.36, 0.86], [0.44, 1.02], [0.47, 1.02], [0.4, 0.8], [0.2, 0.66], [0.07, 0.6], [0.06, 0.2], [0.14, 0.08], [0.3, 0.03], [0.3, 0]].reverse(), 12), { c: metal, c2: '#3b3128', b: 'metal' });
        for (let i = 0; i < 3; i++) {
            const a = i * 2.094;
            k.add(tube([[Math.cos(a) * 0.1, 0.3, Math.sin(a) * 0.1], [Math.cos(a) * 0.34, 0.24, Math.sin(a) * 0.34], [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42]], 0.035, 8, 5), { c: metal, b: 'metal' });
        }
        for (let i = 0; i < 12; i++) k.add(flat(blob(0.1, 0.3, i, 0, true)), { p: [(k.rand() - 0.5) * 0.5, 0.95 + k.rand() * 0.06, (k.rand() - 0.5) * 0.5], c: ['#ff8a2a', '#ffb347', '#d9480f'][i % 3], b: 'glow' });
    });
}

/** Arco apuntado hecho de dovelas */
export function voussoirArch(k, { w, h, rise, depth = 1, block = 0.5, n = 13, c = '#6d6f78', c2 = '#4b4a50', b = 'stone' }) {
    const q = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, h, 0), new THREE.Vector3(-w * 0.92, h + rise * 0.8, 0), new THREE.Vector3(0, h + rise, 0));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, a = q.getPoint(t), tg = q.getTangent(t), L = q.getLength() / n;
        k.add(box(L * 1.02, block, depth, 0.05), { p: [a.x * -s, a.y, 0], r: [0, 0, Math.atan2(tg.y, tg.x) * -s + (s > 0 ? Math.PI : 0)], c, c2, b, j: 0.045 });
    }
}
