import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, rng, lerp, smooth, ribbon, instances, box, cyl, ball, torus, tube, blob, flat, extrude } from './kit';
import { M, lavaMaterial, particles, billboards, shafts } from './materials';
import { meshes, dwarfColumn, voussoirArch, brazier, barrel, rock } from './props';
import { createHobbit, createWalker } from './hobbit';

const STONE = '#8b8790', STONE2 = '#55525c', STEEL = '#b9bec8';

function forge(k, flames, halos) {
    // Horno con boca en arco
    k.at([6.4, 0, -3.1], [0, -0.42, 0], 1, () => {
        k.add(box(4.2, 0.6, 3.0, 0.1), { p: [0, 0.3, 0], c: STONE, c2: STONE2, b: 'stone' });
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.add(box(1.02, 0.5, 2.5, 0.07), { p: [s * 1.45, 0.86 + i * 0.5, 0], r: [0, (k.rand() - 0.5) * 0.03, 0], c: '#97909a', c2: STONE2, b: 'stone', j: 0.05 });
        k.at([0, 0, 1.05], [0, 0, 0], 1, () => voussoirArch(k, { w: 1.05, h: 2.0, rise: 1.05, depth: 0.7, block: 0.42, n: 6, c: '#a39ba0', c2: '#6b646c' }));
        k.add(box(1.9, 3.1, 0.3, 0.05), { p: [0, 2.1, -1.0], c: '#3a2620', c2: '#a8441c', j: 0 });
        k.add(box(3.9, 0.55, 2.7, 0.1), { p: [0, 4.05, 0], c: STONE, c2: STONE2, b: 'stone' });
        k.add(flat(new THREE.CylinderGeometry(0.95, 2.35, 2.2, 4)), { p: [0, 5.3, 0], r: [0, Math.PI / 4, 0], c: '#7d7882', c2: '#58535d', b: 'stone' });
        k.add(box(1.3, 9, 1.3, 0.1), { p: [0, 10.6, 0], c: '#6d6872', c2: STONE2, b: 'stone' });
        k.add(box(3.95, 0.12, 2.75, 0.03), { p: [0, 3.76, 0], c: '#c08d3c', b: 'metal', j: 0 });
        for (const s of [-1, 1]) k.add(flat(new THREE.OctahedronGeometry(0.24)), { p: [s * 1.45, 3.3, 1.28], s: [1, 1.3, 0.5], c: '#ff9a45', b: 'glow', j: 0 });
        for (let i = 0; i < 60; i++) k.add(flat(blob(0.17, 0.35, i, 0, true)), { p: [(k.rand() - 0.5) * 1.7, 0.72 + k.rand() * 0.28, (k.rand() - 0.6) * 1.8], c: ['#ff7a1c', '#ffc04a', '#e2400c', '#40150c', '#ff9a30'][i % 5], b: i % 5 === 3 ? 'matte' : 'glow' });
    });
    const c = Math.cos(-0.42), s = Math.sin(-0.42), w = (x, y, z) => [6.4 + x * c + z * s, y, -3.1 - x * s + z * c];
    for (const x of [-0.55, 0, 0.5]) flames.push({ p: w(x, 0.85, -0.1 + x * 0.3), s: 1.25 + (x === 0 ? 0.35 : 0), c: '#ff6a18' });
    halos.push({ p: w(0, 1.6, 0.9), s: 6.5, c: '#ff7a22', a: 0.5 });

    // Yunque sobre tocón, con una hoja al rojo
    k.at([3.35, 0, 0.9], [0, 0.35, 0], 1.4, () => {
        k.add(cyl(0.46, 0.54, 0.62, 16), { p: [0, 0.3, 0], c: '#8f6540', c2: '#4f341f' });
        k.add(torus(0.5, 0.035, 6.29, 6, 26), { p: [0, 0.42, 0], r: [1.57, 0, 0], c: '#8f949e', b: 'metal' });
        k.add(box(0.62, 0.14, 0.42, 0.04), { p: [0, 0.68, 0], c: STEEL, c2: '#6d727c', b: 'metal' });
        k.add(box(0.34, 0.2, 0.26, 0.06), { p: [0, 0.83, 0], c: STEEL, b: 'metal' });
        k.add(box(0.92, 0.2, 0.36, 0.045), { p: [0, 1.0, 0], c: '#d5d9e2', c2: '#7d828c', b: 'metal' });
        k.add(new THREE.ConeGeometry(0.15, 0.55, 14), { p: [-0.7, 1.01, 0], r: [0, 0, 1.57], s: [1, 1, 1.05], c: '#d5d9e2', b: 'metal' });
        k.add(box(1.25, 0.05, 0.15, 0.02), { p: [0.2, 1.135, 0.04], r: [0, 0.32, 0], c: '#ffb14a', b: 'glow', j: 0 });
        k.add(new THREE.ConeGeometry(0.075, 0.26, 4), { p: [-0.5, 1.135, 0.275], r: [0, 0.32, 1.57], s: [1, 1, 0.3], c: '#ffd98a', b: 'glow', j: 0 });
        k.add(box(0.05, 0.05, 0.36, 0.015), { p: [0.8, 1.125, -0.17], r: [0, 0.32, 0], c: '#c08d3c', b: 'metal', j: 0 });
        // Martillo apoyado
        k.at([0.72, 0.02, 0.5], [0.3, 0.5, 0.25], 1, () => {
            k.add(cyl(0.03, 0.036, 0.95, 8), { p: [0, 0.48, 0], c: '#8a5c34', c2: '#5a3a1f' });
            k.add(box(0.46, 0.24, 0.24, 0.05), { p: [0, 0.98, 0], c: '#c3c8d2', c2: '#7b808a', b: 'metal' });
            k.add(box(0.07, 0.27, 0.27, 0.02), { p: [0, 0.98, 0], c: '#d9a441', b: 'metal', j: 0 });
        });
    });
    halos.push({ p: [3.5, 1.65, 1.0], s: 2.2, c: '#ff9030', a: 0.55 });

    barrel(k, { p: [5.7, 0, 1.3], s: 1.15, top: '#7f5a36' });
    k.add(cyl(0.24, 0.24, 0.02, 16), { p: [5.7, 0.79, 1.3], c: '#6fa6b8', b: 'metal', j: 0 });
    // Lingotes de mithril
    for (let y = 0; y < 3; y++) for (let i = 0; i < 4 - y; i++) k.add(box(0.2, 0.13, 0.52, 0.04), { p: [7.4 + i * 0.24 + y * 0.12, 0.08 + y * 0.14, 1.2], c: '#dfeaf5', c2: '#94a5b8', b: 'metal', j: 0.02 });

    // Armero: hachas y escudo
    k.at([9.1, 0, -0.9], [0, -0.75, 0], 1, () => {
        for (const x of [-1.3, 1.3]) k.add(box(0.16, 2.3, 0.16, 0.04), { p: [x, 1.15, 0], c: '#7f5733', c2: '#4b311c' });
        for (const y of [0.6, 1.75]) k.add(box(2.9, 0.12, 0.12, 0.03), { p: [0, y, 0], c: '#8f653c' });
        for (const x of [-0.8, 0, 0.8]) k.at([x, 0, 0.14], [-0.08, 0, 0], 1, () => {
            k.add(cyl(0.032, 0.036, 2.1, 7), { p: [0, 1.1, 0], c: '#6d4526' });
            for (const s of [-1, 1]) {
                const sh = new THREE.Shape();
                sh.moveTo(0.02, -0.1); sh.quadraticCurveTo(0.2, -0.12, 0.38, -0.34); sh.quadraticCurveTo(0.5, 0, 0.38, 0.34); sh.quadraticCurveTo(0.2, 0.12, 0.02, 0.1);
                k.add(extrude(sh, 0.03, 0.012, 8), { p: [0, 1.98, s > 0 ? -0.015 : 0.015], r: [0, s > 0 ? 0 : Math.PI, 0], c: '#cfd5df', c2: '#8a909b', b: 'metal' });
            }
            k.add(ball(0.06, 8, 6), { p: [0, 2.18, 0], c: '#d9a441', b: 'metal' });
        });
    });
}

export function buildMoria() {
    const group = new THREE.Group();
    const r = rng(5);
    const flames = [], halos = [];
    const k = new Kit(33);

    /* ── Piso de losas a dos niveles, cortado por la grieta ── */
    const tiles = [], tile = mergeGeometries([[1.05, 1.1, 0.05, 0.225, false], [1.1, 1.1, 0.45, -0.025, true]].map(([a, b, h, y, open]) => flat(new THREE.CylinderGeometry(a, b, h, 4, 1, open).rotateY(Math.PI / 4).translate(0, y, 0))));
    { const c = new Float32Array(tile.attributes.position.count * 3).fill(1); tile.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    const edge = (x) => -6.6 + Math.sin(x * 0.9) * 0.7, far = (x) => -15.4 + Math.cos(x * 0.7) * 0.8;
    for (let x = -21.6; x <= 22; x += 1.6) for (let z = 15.2; z > -58; z -= 1.6) {
        if (z < edge(x) && z > far(x)) continue;
        if (Math.abs(x) > 15 && z > 8) continue;
        const g = 0.72 + r() * 0.3, lane = Math.abs(x - 2.4) < 1.7;
        tiles.push({ p: [x, -0.25 + (r() - 0.5) * 0.045, z], r: [(r() - 0.5) * 0.012, 0, (r() - 0.5) * 0.012], c: new THREE.Color(lane ? '#a29aa0' : '#77727c').multiplyScalar(g) });
    }
    group.add(instances(tile, M.stone, tiles, { receive: true }));
    // Paredes de la grieta
    for (let x = -22; x <= 22; x += 1.5) for (const [f, d] of [[edge, -1], [far, 1]]) {
        rock(k, [x, -0.95, f(x) + d * 0.15], 2.1 + r() * 0.7, '#6a5a58', '#3a2420', 'stone');
        if (r() > 0.45) rock(k, [x + r(), -0.05, f(x) + d * 0.1], 0.5 + r() * 0.6, '#8b8087', '#4a3c3e', 'stone');
    }
    const lava = new THREE.Mesh(ribbon([[-26, -1.05, -11], [-12, -1.05, -10.4], [0, -1.05, -11.2], [12, -1.05, -10.8], [26, -1.05, -11.4]], 5.2, 40), lavaMaterial());
    group.add(lava);

    // Cascadas de lava
    const fallMat = lavaMaterial({ fall: true });
    [[-12.5, 2.2], [14.2, 2.8]].forEach(([x, w]) => {
        const g = new THREE.PlaneGeometry(w, 13, 1, 10), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 6.5) / 13; p.setZ(i, (1 - t * t) * 1.3); }
        const m = new THREE.Mesh(g, fallMat);
        m.position.set(x, 5.2, -15.6);
        group.add(m);
        halos.push({ p: [x, 0.4, -13.2], s: 9, c: '#ff6a1c', a: 0.6 }, { p: [x, 6, -14], s: 9, c: '#ff5a14', a: 0.35 });
        for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.add(flat(blob(1.15, 0.3, i * 3 + s, 1, true)), { p: [x + s * (w / 2 + 0.75 + r() * 0.35), i * 1.45, -16 - r() * 0.4], r: [0, r() * 6, 0], s: [0.95, 1.25, 0.9], c: '#6f6972', c2: '#4a3a3c', b: 'stone' });
        k.add(box(w + 3.4, 1.6, 1.8, 0.15), { p: [x, 12, -16], c: STONE, c2: STONE2, b: 'stone' });
    });

    /* ── Puente angosto con pretiles rotos ── */
    for (let i = 0; i < 17; i++) {
        const t = i / 16, z = lerp(-5.9, -16.2, t), y = Math.sin(t * Math.PI) * 0.95;
        k.add(box(2.2, 0.42, 0.72, 0.06), { p: [2.4, y - 0.16, z], r: [Math.cos(t * Math.PI) * 0.28, 0, 0], c: '#a79fa4', c2: '#6b5450', b: 'stone' });
        if (i % 2 === 0 && i !== 6) for (const s of [-1, 1]) k.add(box(0.26, 0.62, 0.34, 0.06), { p: [2.4 + s * 1.0, y + 0.3, z], c: '#b5adb2', c2: '#6f666c', b: 'stone' });
        if (i < 16) for (const s of [-1, 1]) if (i !== 5 && i !== 6) k.add(box(0.16, 0.12, 0.7, 0.03), { p: [2.4 + s * 1.0, y + 0.6, z - 0.32], r: [Math.cos(t * Math.PI) * 0.28, 0, 0], c: '#c2bbc0', b: 'stone' });
    }
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; k.add(box(1.7, 0.6, 1.2, 0.08), { p: [2.4, Math.sin(t * Math.PI) * 1.5 - 1.25, lerp(-5.9, -16.2, t)], r: [Math.cos(t * Math.PI) * 0.45, 0, 0], c: '#7f777d', c2: '#5e3a2e', b: 'stone' }); }

    /* ── Sala de columnas ── */
    const RUNE = '#ffa24d', H = 15;
    for (const z of [-19.5, -28, -36.5, -45]) for (const x of [-9.5, -3.2, 8, 14.3]) dwarfColumn(k, { p: [x, 0, z], h: H, r: 1.05, c: STONE, c2: STONE2, trim: '#a87f3c', runes: z > -30 ? '#8fd6ff' : null });
    for (const [x, z] of [[-9.2, -2.2], [-9.2, 6.5], [12.6, 5.2]]) dwarfColumn(k, { p: [x, 0, z], h: H, r: 1.05, c: '#938d95', c2: STONE2, trim: '#c08d3c', runes: RUNE });
    for (const z of [-19.5, -28, -36.5, -45]) k.at([2.4, 0, z], [0, 0, 0], 1, () => voussoirArch(k, { w: 4.6, h: 9.5, rise: 4.6, depth: 1.2, block: 0.7, n: 10, c: STONE, c2: STONE2 }));
    // Muros laterales con nichos
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
        const z = 10 - i * 8, x = 2.4 + s * 19.5;
        k.add(box(3, H, 7.7, 0.1), { p: [x + s * 1.2, H / 2 - 0.3, z], c: '#6f6a74', c2: '#3f3a42', b: 'stone' });
        k.add(box(1.2, 0.8, 8, 0.08), { p: [x - s * 0.4, 5.2, z], c: STONE, c2: STONE2, b: 'stone' });
        k.add(box(1.4, H, 1.2, 0.1), { p: [x - s * 0.5, H / 2 - 0.3, z - 4], c: STONE, c2: STONE2, b: 'stone' });
    }

    /* ── Puertas de Durin al fondo, dibujadas en ithildin ── */
    const DZ = -53, ith = { c: '#a9ecff', b: 'glow', j: 0 };
    k.add(box(44, H + 4, 2, 0.1), { p: [2.4, H / 2, DZ - 1.2], c: '#5d5a66', c2: '#3a3842', b: 'stone' });
    k.at([2.4, 0, DZ], [0, 0, 0], 1.35, () => {
        k.add(tube([[-2.6, 0, 0], [-2.6, 4.2, 0], [-1.9, 5.9, 0], [0, 6.9, 0], [1.9, 5.9, 0], [2.6, 4.2, 0], [2.6, 0, 0]], 0.06, 60, 5), ith);
        k.add(tube([[-2.2, 0, 0], [-2.2, 4.1, 0], [-1.6, 5.5, 0], [0, 6.35, 0], [1.6, 5.5, 0], [2.2, 4.1, 0], [2.2, 0, 0]], 0.04, 60, 5), ith);
        k.add(cyl(0.025, 0.025, 6.2, 4), { p: [0, 3.1, 0], ...ith });
        for (const s of [-1, 1]) {
            k.add(tube([[s * 1.35, 0.1, 0], [s * 1.25, 1.6, 0], [s * 1.35, 3, 0]], 0.05, 16, 5), ith);
            for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; k.add(tube([[s * 1.35, 2.7, 0], [s * 1.35 + Math.cos(a) * 0.45, 3.1 + Math.sin(a) * 0.4, 0], [s * 1.35 + Math.cos(a) * 0.72, 3.0 + Math.sin(a) * 0.95, 0]], 0.028, 8, 4), ith); }
        }
        for (let i = 0; i < 7; i++) { const a = lerp(0.35, Math.PI - 0.35, i / 6); k.add(flat(new THREE.OctahedronGeometry(0.13)), { p: [Math.cos(a) * 1.35, 4.35 + Math.sin(a) * 1.05, 0], ...ith }); }
        k.add(flat(new THREE.OctahedronGeometry(0.34)), { p: [0, 3.7, 0], s: [1, 1.2, 0.4], ...ith });
    });
    halos.push({ p: [2.4, 5, DZ + 1.5], s: 19, c: '#5fc4ff', a: 0.5 });

    forge(k, flames, halos);

    // Braseros, vetas de mithril y cadenas
    for (const [x, z] of [[-0.9, -4.6], [5.7, -5.2], [-0.4, -17.4], [5.2, -17.4], [-5.6, 3.6]]) {
        brazier(k, [x, 0, z], 1.15);
        flames.push({ p: [x, 1.15, z], s: 1.0, c: '#ff7a1c' });
        halos.push({ p: [x, 1.6, z], s: 3.4, c: '#ff8a2c', a: 0.5 });
    }
    for (const [x, z, s] of [[-12.6, 3, 1.1], [15.8, -3.4, 1.3], [-7.2, -4.6, 0.8], [11.2, 2.6, 0.7]]) {
        for (let i = 0; i < 9; i++) {
            const a = r() * 6.28, d = r() * 0.8 * s, h = (0.5 + r() * 1.3) * s;
            k.add(flat(new THREE.CylinderGeometry(0.02, 0.17 * s, h, 6)), { p: [x + Math.cos(a) * d, h * 0.42, z + Math.sin(a) * d], r: [Math.sin(a) * 0.45, r() * 3, -Math.cos(a) * 0.45], c: '#d4f4ff', c2: '#3f8fd0', b: i % 3 ? 'metal' : 'glow', j: 0.03 });
        }
        for (let i = 0; i < 6; i++) rock(k, [x + (r() - 0.5) * 2.2 * s, 0.1, z + (r() - 0.5) * 2 * s], 0.8 * s, '#7d7882', '#45404a', 'stone');
        halos.push({ p: [x, 0.8, z], s: 4 * s, c: '#59b8ff', a: 0.45 });
    }
    for (const [x, z, len] of [[1.2, -3.8, 5], [5.1, -0.9, 6.4], [9, -6.2, 5.6]]) for (let i = 0; i < 34; i++) {
        const y = 14 - i * 0.27;
        if (y < len) break;
        k.add(torus(0.1, 0.03, 6.29, 5, 9), { p: [x, y, z], r: [0, i % 2 ? 1.57 : 0, 0], s: [0.8, 1.5, 0.8], c: '#8f939c', c2: '#5b5f68', b: 'metal' });
    }
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 26, z = r() * 17 - 5; if (Math.abs(x - 2.4) > 2.6 && Math.hypot(x - 5, z + 1) > 4) rock(k, [x, 0.05, z], 0.3 + r() * 0.8, '#8b8790', '#4d4852', 'stone'); }

    group.add(meshes(k.build(() => 0, 0.5, 0.6), M));
    group.add(billboards(halos, 'halo'), billboards(flames, 'flame'));
    group.add(particles({ count: 220, area: [34, 9, 12], center: [2, 3.4, -10.5], color: '#ff8a2a', size: 0.75, rise: 0.09, sway: 0.6, blink: 0.6 }));
    group.add(particles({ count: 60, area: [1.8, 2.6, 1.8], center: [3.5, 2.2, 1], color: '#ffc060', size: 0.55, rise: 0.4, sway: 0.25, blink: 0.4, seed: 6 }));
    group.add(shafts([{ p: [-4, 8, -20], r: [0, 0, 0.2], s: [3, 17] }, { p: [6.5, 8, -26], r: [0, 0, 0.2], s: [3.4, 17] }, { p: [1, 8, -34], r: [0, 0, 0.2], s: [4, 17] }, { p: [11, 8, -31], r: [0, 0, 0.2], s: [3, 17] }], '#8fc8ff', 0.2));

    const hobbit = createHobbit();
    group.add(hobbit.root);
    const walker = createWalker(hobbit, [[-1.5, 0, 12], [0, 0, 7], [1.75, 0, 2.6]]);

    return {
        group,
        fog: ['#2a1f2c', 0.021],
        env: { top: '#4a5a78', bottom: '#3d221c', cards: [{ p: [9, 1, -3], s: [7, 5], c: '#ff8a30', k: 7 }, { p: [-6, 9, -6], s: [6, 5], c: '#7fc0ff', k: 4 }] },
        envK: 0.85, exposure: 1.18,
        hemi: ['#8fa6d8', '#5f4448', 1.2],
        sun: { c: '#a9c4ff', k: 1.5, dir: [-0.45, 0.9, 0.4], at: [2, 0, -6], size: 20 },
        points: [
            { p: [5.4, 2.2, -1.1], c: '#ff8434', k: 42, d: 18, flicker: 0.12 },
            { p: [2.4, 2.4, -10.5], c: '#ff5a18', k: 60, d: 26, flicker: 0.06 },
            { p: [3.2, 2.1, 1.7], c: '#ffb060', k: 7, d: 7, flicker: 0.1 },
            { p: [2.4, 5, -47], c: '#7fd0ff', k: 60, d: 26 },
        ],
        cam: [
            { t: 0, p: [-3.4, 5.2, 17.5], l: [2.4, 3.2, -14], s: 0 },
            { t: 0.36, p: [0.6, 3.0, 9.4], l: [4.3, 1.95, -3], s: 1 },
            { t: 0.82, p: [1.1, 2.75, 8.6], l: [4.4, 1.95, -3], s: 1 },
            { t: 1, p: [2.4, 2.6, 2.6], l: [2.4, 3, -20], s: 0 },
        ],
        enter(l) { walker.reset(smooth(0.05, 0.42, l)); },
        update(dt, t, l, cam) { walker.update(dt, t, smooth(0.05, 0.42, l), l > 0.86 ? Math.PI : cam, -0.2); },
    };
}
