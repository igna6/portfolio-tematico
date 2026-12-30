import * as THREE from 'three';
import { rng, ball, cyl, tube, lerp, smooth } from './kit';

/** Rasgos del viajero: todo lo que hay que tocar para retocar el parecido */
export const FACE = {
    skin: '#e0a47c', skinLow: '#c98a63', blush: '#dd8a68', lips: '#b8705a',
    hair: '#2b1b12', hairLight: '#5f3f2a', brow: '#22150e', eyes: '#3b2010',
};

/* ───────── Forma de la cabeza ─────────
 * Para cada altura (-1 mentón · 1 coronilla): medio ancho, fondo y avance. Pómulos anchos,
 * mandíbula marcada y mentón angosto. Todo lo demás se apoya sobre esta superficie. */
const CY = 0.15, H = 0.178;
const ring = (ny) => {
    const a = Math.abs(ny), e = ny < 0 ? 2.5 : 2.15;
    return Math.pow(Math.max(0, 1 - Math.pow(a, e)), 1 / e);
};
const halfW = (ny) => 0.146 * (1 - 0.2 * smooth(-0.2, -1, ny)) * ring(ny);
const halfD = (ny) => 0.146 * (1 - 0.1 * smooth(-0.2, -1, ny)) * ring(ny);
const shift = (ny) => 0.012 * smooth(-0.3, -1, ny);

const surf = (nx, ny, nz, off = 0) => {
    const l = Math.hypot(nx, nz) || 1, x = nx / l, z = nz / l;
    return [x * (halfW(ny) + off * ring(ny)), CY + ny * H + off * ny, z * (halfD(ny) + off * ring(ny)) + shift(ny)];
};
/** Relieve esculpido: cuencas, arco de las cejas, nariz, pómulos levantados por la sonrisa y mentón */
const bump = (dx, sx, dy, sy) => Math.exp(-((dx / sx) ** 2) - (dy / sy) ** 2);
const relief = (x, y) => {
    const a = Math.abs(x), low = smooth(0.15, 0.11, y);
    return 0.0125 * bump(a - 0.076, 0.034, y - 0.112, 0.026)
        - 0.008 * bump(a - 0.056, 0.03, y - 0.162, 0.019)
        + 0.006 * bump(a - 0.052, 0.042, y - 0.203, 0.013)
        + lerp(0.007, 0.034, smooth(0.185, 0.112, y)) * smooth(0.09, 0.106, y) * smooth(0.215, 0.18, y) * Math.exp(-((x / (0.0125 + 0.004 * low)) ** 2))
        + 0.011 * bump(a - 0.02, 0.0085, y - 0.107, 0.0095)
        + 0.009 * bump(x, 0.032, y - 0.003, 0.02);
};
/** z de la cara en (x, y): sirve para apoyar ojos, boca y cejas */
const faceZ = (x, y) => {
    const ny = (y - CY) / H, w = halfW(ny);
    return halfD(ny) * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + shift(ny) + relief(x, y);
};
const onFace = (x, y, off = 0) => [x, y, faceZ(x, y) + off];

const wrap = (fn, w = 30, h = 26) => {
    const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
};

/** Parche curvo entre dos líneas de la cara (labios y dientes) */
const patch = (half, top, bot, off, nu = 22, nv = 5) => {
    const pos = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const u = (i / nu) * 2 - 1, v = j / nv, x = u * half, y = lerp(bot(u), top(u), v);
        pos.push(...onFace(x, y, off * (0.35 + 0.65 * Math.sin(v * Math.PI)) * (1 - u ** 6)));
        if (i < nu && j < nv) {
            const k = i * (nv + 1) + j;
            idx.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
};

/** Rubor, sombra de barba y cuencas, pintados sobre la piel */
const makeup = (() => {
    const blush = new THREE.Color(FACE.blush), beard = new THREE.Color('#a87050'), deep = new THREE.Color('#b87650');
    return (x, y, z, c) => {
        if (z < 0) return;
        const a = Math.abs(x);
        c.lerp(beard, 0.34 * smooth(0.085, 0.05, y) * smooth(0.0, 0.05, z));
        c.lerp(beard, 0.28 * bump(x, 0.04, y - 0.09, 0.008));
        c.lerp(blush, 0.55 * bump(a - 0.08, 0.032, y - 0.108, 0.024) + 0.4 * bump(x, 0.02, y - 0.112, 0.012));
        c.lerp(deep, 0.5 * bump(a - 0.055, 0.03, y - 0.168, 0.016));
    };
})();

function face(k) {
    const F = FACE, skin = { c: F.skin, j: 0 };
    k.add(wrap((x, y, z) => {
        // Más vértices adelante, donde está la cara
        const a = Math.atan2(x, z), t = a - 0.68 * Math.sin(a), p = surf(Math.sin(t), y, Math.cos(t));
        if (p[2] > 0) p[2] += relief(p[0], p[1]) * smooth(0.02, 0.07, p[2]);
        return p;
    }, 66, 68), { c: F.skin, c2: F.skinLow, j: 0, paint: makeup });
    k.add(cyl(0.056, 0.064, 0.12, 12), { p: [0, -0.04, -0.012], c: F.skinLow, j: 0 });

    for (const s of [-1, 1]) {
        // Oreja con la punta apenas élfica
        k.add(ball(0.04, 12, 10), { p: [s * 0.148, 0.137, -0.012], r: [0, s * -0.35, s * -0.2], s: [0.42, 1.15, 0.72], ...skin });
        k.add(ball(0.02, 8, 6), { p: [s * 0.157, 0.172, -0.018], r: [0, 0, s * -0.4], s: [0.45, 1.3, 0.6], ...skin });
        k.add(ball(0.022, 8, 6), { p: [s * 0.16, 0.137, -0.004], r: [0, s * -0.35, s * -0.2], s: [0.3, 1.2, 0.6], c: F.blush, j: 0 });

        // Ojos almendrados, marrón oscuro, achinados por la sonrisa
        const ex = s * 0.056, ey = 0.16;
        k.add(ball(0.025, 16, 12), { p: onFace(ex, ey, -0.004), r: [0, s * 0.3, s * 0.08], s: [1.12, 0.72, 0.55], c: '#f6efe6', j: 0 });
        k.add(ball(0.0155, 16, 12), { p: onFace(ex - s * 0.001, ey + 0.0005, 0.0065), r: [0, s * 0.18, 0], s: [1, 1.04, 0.35], c: F.eyes, j: 0 });
        k.add(ball(0.008, 10, 8), { p: onFace(ex - s * 0.001, ey + 0.0005, 0.0105), s: [1, 1.05, 0.3], c: '#0d0705', j: 0 });
        k.add(ball(0.0036, 6, 5), { p: onFace(ex + 0.005, ey + 0.0065, 0.0125), c: '#ffffff', b: 'glow', j: 0 });
        const lid = (dy, amp, off) => [-1, -0.5, 0, 0.5, 1].map((u) => onFace(ex + u * 0.0285, ey + dy + s * u * 0.0015 + amp * (1 - u * u), off * (1 - u * u * 0.7)));
        k.add(tube(lid(-0.001, 0.0165, 0.0105), (t) => 0.0015 + 0.0024 * Math.sin(t * Math.PI), 12, 6), { c: '#1c100a', j: 0 });
        k.add(tube(lid(0.004, 0.0185, 0.0065), (t) => 0.001 + 0.0055 * Math.sin(t * Math.PI), 12, 7), { c: '#d2946c', j: 0 });
        k.add(tube(lid(-0.003, -0.0155, 0.0065), (t) => 0.001 + 0.003 * Math.sin(t * Math.PI), 12, 7), { c: '#dc9f78', j: 0 });

        // Cejas gruesas y casi rectas
        k.add(tube([onFace(s * 0.024, 0.202, 0.003), onFace(s * 0.052, 0.21, 0.004), onFace(s * 0.082, 0.209, 0.003), onFace(s * 0.104, 0.196, 0.001)],
            (t, a) => (0.0092 * (1 - t * 0.62)) * (0.8 + 0.2 * Math.abs(Math.sin(a))), 12, 6), { c: F.brow, j: 0 });
    }

    // Sonrisa amplia, con dientes
    const top = (g) => (u) => 0.069 + 0.017 * u * u + g * (1 - u * u);
    const bot = (g) => (u) => 0.069 + 0.017 * u * u - (0.029 + g) * Math.pow(Math.max(0, 1 - u * u), 0.75);
    k.add(patch(0.0605, top(0.005), bot(0.0075), 0.0045), { c: '#a8604d', c2: F.lips, j: 0 });
    k.add(patch(0.055, top(-0.001), bot(0), 0.0065), { c: '#5a241c', j: 0 });
    k.add(patch(0.0535, top(-0.0015), (u) => lerp(bot(0)(u), top(0)(u), 0.13), 0.0085), { c: '#fffaf0', c2: '#f1e6d6', j: 0 });
    for (let i = -3; i <= 3; i++) {
        const u = i / 4.4, x = u * 0.0535, a = top(-0.003)(u), b = lerp(bot(0)(u), top(0)(u), 0.2);
        k.add(tube([onFace(x, a, 0.0048), onFace(x, (a + b) / 2, 0.0085), onFace(x, b, 0.0052)], 0.0005, 4, 4), { c: '#d8c8b4', j: 0 });
    }
    // Hoyuelos en las comisuras
    for (const s of [-1, 1]) k.add(tube([onFace(s * 0.06, 0.094, 0.0004), onFace(s * 0.0665, 0.083, 0.0004), onFace(s * 0.066, 0.071, 0)], (t) => 0.0024 * Math.sin(0.3 + t * 2.5), 8, 5), { c: '#b5744f', j: 0 });
}

/* ───────── Pelo ─────────
 * Un casquete ajustado (corto a los costados, con volumen arriba) y mechones que nacen en la
 * coronilla y caen despeinados hacia la frente. */
function hairLine(x, z) {
    const f = z / (Math.hypot(x, z) || 1);                  // 1 adelante · -1 atrás
    if (f > 0.1) return lerp(0.04, 0.55, smooth(0.1, 0.72, f)); // patilla a frente
    return lerp(-0.5, 0.2, smooth(-0.55, 0.05, f));             // nuca a oreja
}

function hair(k) {
    const r = rng(31), F = FACE;
    const tone = (v) => '#' + new THREE.Color(F.hair).lerp(new THREE.Color(F.hairLight), v).getHexString();
    k.add(wrap((x, y, z) => {
        const m = smooth(-0.03, 0.1, y - hairLine(x, z));
        return surf(x, y, z, lerp(-0.02, 0.011 + 0.019 * smooth(0.25, 0.8, y), m));
    }, 44, 36), { c: F.hair, c2: '#1a100b', j: 0 });

    const n0 = new THREE.Vector3(), n = new THREE.Vector3(), f = new THREE.Vector3();
    const lock = (dir, flow, len, rad, lift, v) => {
        n0.set(...dir).normalize();
        f.set(...flow).addScaledVector(n0, -n0.dot(f)).normalize();
        const pts = [0, 0.3, 0.65, 1].map((t) => {
            n.copy(n0).addScaledVector(f, len * t).normalize();
            const base = 0.012 + 0.02 * smooth(0.25, 0.8, n.y);
            return surf(n.x, n.y, n.z, base + lift * Math.sin(Math.min(1, t * 1.15) * 2.6));
        });
        k.add(tube(pts, (t) => rad * (0.35 + 0.65 * Math.min(1, t * 3)) * Math.pow(1 - t, 0.75) + 0.0004, 8, 5), { c: tone(v), c2: tone(v * 0.25), j: 0.012 });
    };

    // Arriba: de la coronilla hacia adelante, ondulado y con caída a un costado
    for (let row = 0; row < 6; row++) {
        const z = -0.55 + row * 0.2;
        for (let i = -5; i <= 5; i++) {
            const x = i * 0.145 + (r() - 0.5) * 0.12;
            lock([x, 0.93 - Math.abs(x) * 0.25, z + (r() - 0.5) * 0.16], [0.5 + x * 0.8 + (r() - 0.5) * 1.1, -0.1, 1], 0.42 + r() * 0.3, 0.016 + r() * 0.007, 0.012 + r() * 0.018, r() * r());
        }
    }
    // Flequillo: puntas sueltas sobre la frente, barridas hacia un lado
    for (let i = 0; i < 19; i++) {
        const x = -0.66 + i * 0.07 + (r() - 0.5) * 0.05;
        lock([x, 0.74 - Math.abs(x) * 0.12, 0.62 - Math.abs(x) * 0.25], [0.7 + (r() - 0.5) * 0.9, -1, 0.5], 0.3 + r() * 0.26, 0.015 + r() * 0.006, 0.009 + r() * 0.012, r() * 0.8);
    }
    // Costados y nuca: cortos y peinados hacia abajo
    for (const s of [-1, 1]) for (let i = 0; i < 20; i++) {
        const z = 0.44 - (i % 10) * 0.13, up = i < 10 ? 0.4 : 0;
        lock([s, 0.45 + up + r() * 0.15, z], [s * 0.2, -1, z > 0 ? 0.25 : -0.35], 0.28 + r() * 0.12, 0.013 + r() * 0.005, 0.004 + r() * 0.005, r() * 0.55);
    }
    for (let i = 0; i < 45; i++) {
        const x = ((i % 9) - 4) * 0.2 + (r() - 0.5) * 0.12, y = 1 - Math.floor(i / 9) * 0.3 + (r() - 0.5) * 0.1;
        lock([x, y, -0.9], [x * 0.3 + (r() - 0.5) * 0.7, -1, 0], 0.32 + r() * 0.12, 0.015 + r() * 0.006, 0.006 + r() * 0.008, r() * 0.7);
    }
}

export function buildHead(k) {
    face(k);
    hair(k);
}
