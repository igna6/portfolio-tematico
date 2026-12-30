import * as THREE from 'three';
import { lerp, smooth, clamp01, noise2, ball, tube } from './kit';
import { LOW } from './materials';

/**
 * Cabeza de Smaug. Mira hacia +z, con el origen en el centro del cráneo.
 * El cráneo y la mandíbula son dos superficies esculpidas: un perfil (ancho, techo y base a lo
 * largo de la cabeza), relieve óseo encima y, al final, escamas grabadas una por una.
 */
const col = (h) => new THREE.Color(h);
const DARK = col('#2b0d0b'), RED = col('#7c2117'), EMBER = col('#aa451f'), OCHRE = col('#bd8446'), CREVICE = col('#1c0605'), FLESH = col('#5e1816'), INK = col('#070303');

/** Interpola suavemente una fila de la tabla de perfiles */
const track = (zs, vs) => (z) => {
    if (z <= zs[0]) return vs[0];
    let i = 1;
    while (i < zs.length - 1 && z > zs[i]) i++;
    const t = clamp01((z - zs[i - 1]) / (zs[i] - zs[i - 1])), p0 = vs[Math.max(0, i - 2)], p1 = vs[i - 1], p2 = vs[i], p3 = vs[Math.min(vs.length - 1, i + 1)];
    return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
};
const g3 = (x, y, z, X, Y, Z, r) => Math.exp(-((x - X) ** 2 + (y - Y) ** 2 + (z - Z) ** 2) / (r * r));
/** Cercanía a un segmento: aristas de hueso */
const ridge = (x, y, z, a, b, r) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const t = clamp01(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz));
    return Math.exp(-((x - a[0] - dx * t) ** 2 + (y - a[1] - dy * t) ** 2 + (z - a[2] - dz * t) ** 2) / (r * r));
};
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Celdas irregulares: `edge` es 0 en la junta entre escamas y crece hacia el centro */
const cells = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let f1 = 9, f2 = 9, id = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const cx = ix + i, cy = iy + j, d = Math.hypot(cx + (cy & 1 ? 0.5 : 0) + (h2(cx, cy) - 0.5) * 0.5 + 0.25 - x, cy + 0.5 + (h2(cy, cx + 9) - 0.5) * 0.45 - y);
        if (d < f1) { f2 = f1; f1 = d; id = h2(cx + 3, cy + 7); } else if (d < f2) f2 = d;
    }
    return { edge: f2 - f1, id };
};

/** Malla envuelta (ángulo × largo) con color por vértice; el color viaja en `uv`+`tone` hasta el Kit */
function skin(nz, na, z0, z1, fn) {
    const pos = [], tint = [], idx = [], c = new THREE.Color();
    for (let i = 0; i <= nz; i++) for (let j = 0; j <= na; j++) {
        const u = i / nz, z = u < 0.86 ? lerp(z0, z1 - TIP, u / 0.86) : z1 - TIP + TIP * Math.sin(((u - 0.86) / 0.14) * Math.PI * 0.5), a = (j / na) * Math.PI * 2 - Math.PI;
        pos.push(...fn(a, z, c));
        tint.push(c.r, c.g, c.b);
        if (i < nz && j < na) { const k = i * (na + 1) + j; idx.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    let n = 0;
    // El Kit recorre los vértices ya sin índice, en el orden de `idx`
    return [g, (x, y, z, out) => { const q = idx[n++] * 3; out.setRGB(tint[q], tint[q + 1], tint[q + 2]); }];
}

// La punta del hocico cierra en redondo a lo largo de TIP
const TIP = 0.36;
const nib = (z, end) => Math.sqrt(Math.max(0, 1 - Math.max(0, (z - end + TIP) / TIP) ** 2)) ** 0.8;
const Z = [-1.9, -1.25, -0.65, -0.1, 0.4, 0.9, 1.4, 1.8, 2.06, 2.2];
const W = track(Z, [0.7, 0.78, 0.86, 0.8, 0.64, 0.49, 0.41, 0.42, 0.42, 0.4]);
const TOP = track(Z, [0.86, 0.94, 0.95, 0.88, 0.74, 0.54, 0.41, 0.42, 0.36, 0.3]);
const BOT = track(Z, [-0.6, -0.6, -0.5, -0.27, -0.17, -0.15, -0.17, -0.2, -0.2, -0.2]);
const JZ = [-1.0, -0.5, 0, 0.5, 1.0, 1.5, 1.85, 2.0];
const JW = track(JZ, [0.62, 0.68, 0.6, 0.47, 0.38, 0.34, 0.32, 0.3]);
const JT = track(JZ, [-0.3, -0.34, -0.36, -0.36, -0.37, -0.38, -0.37, -0.37]);
const JB = track(JZ, [-0.82, -0.86, -0.8, -0.71, -0.66, -0.66, -0.64, -0.62]);
const EYE = [0.475, 0.4, 0.5];
const SC = LOW ? 7.5 : 11;

const section = (a, z, w0, top0, bot0, mid, end) => {
    const s = Math.sin(a), c = Math.cos(a), m = lerp(bot0, top0, mid), cap = Math.max(0.004, nib(z, end)), w = w0 * cap, top = lerp(m, top0, cap), bot = lerp(m, bot0, cap);
    const x = w * Math.sign(s) * Math.abs(s) ** 0.82, y = m + (c > 0 ? top - m : m - bot) * Math.sign(c) * Math.abs(c) ** 0.86;
    const nx = x / (w * w), ny = (y - m) / ((c > 0 ? top - m : m - bot) ** 2), l = Math.hypot(nx, ny) || 1;
    return [x, y, nx / l, ny / l];
};

function skull(a, z, c) {
    const [x, y, nx, ny] = section(a, z, W(z), TOP(z), BOT(z), 0.4, 2.2), ax = Math.abs(x);
    const under = smooth(-0.75, -0.95, Math.cos(a));               // paladar
    const back = smooth(-1.9, -1.3, z);

    const brow = ridge(ax, y, z, [0.28, 0.56, 1.05], [0.54, 0.64, 0.5], 0.12) + ridge(ax, y, z, [0.54, 0.64, 0.5], [0.72, 0.78, -0.45], 0.15);
    const socket = g3(ax, y, z, 0.6, 0.4, 0.52, 0.2);
    const nose = ridge(ax, y, z, [0.2, 0.62, 0.8], [0.19, 0.44, 1.7], 0.09);
    const cheek = ridge(ax, y, z, [0.52, 0.12, 0.75], [0.86, 0.02, -0.55], 0.16);
    const jowl = g3(ax, y, z, 0.85, -0.22, -0.65, 0.36);
    const nostril = g3(ax, y, z, 0.31, 0.27, 1.86, 0.18), pit = g3(ax, y, z, 0.385, 0.27, 1.93, 0.1);
    const lip = ridge(ax, y, z, [0.36, -0.13, 1.85], [0.6, -0.1, 0.35], 0.085) * (1 - under);
    const hollow = ridge(ax, y, z, [0.42, 0.18, 1.35], [0.52, 0.3, 0.95], 0.13);
    const temple = g3(ax, y, z, 0.8, 0.5, -0.35, 0.24);
    let d = brow * 0.21 - socket * 0.13 + nose * 0.055 + cheek * 0.1 + jowl * 0.1 + nostril * 0.09 - pit * 0.15 + lip * 0.055 - hollow * 0.06 - temple * 0.09;
    const n = nib(z, 2.2), tip = smooth(0.92, 0.72, n);
    d += (noise2(z * 3 + 4, a * 2.4 + 9) - 0.5) * 0.05 * n;

    // Escamas: chicas y apretadas en el hocico, placas grandes en el cráneo
    const k = lerp(0.72, 1.1, smooth(-0.6, 1.2, z)), e = tip > 0.5 ? cells(x * SC * 1.25, y * SC * 1.25) : cells(a * 0.62 * SC * k, z * SC * 0.8 * k), bump = smooth(0.02, 0.38, e.edge) * Math.abs(tip * 2 - 1);
    const plain = (1 - under) * (1 - pit) * (1 - socket * 0.85) * lerp(1, 0.6, tip);
    d += (bump - 0.5) * (LOW ? 0.042 : 0.05) * plain * (0.75 + brow * 0.5 + cheek * 0.4);

    const crown = lerp(smooth(0.25, 0.95, Math.cos(a)), 0.55, tip);
    c.copy(RED).lerp(EMBER, clamp01(0.6 * cheek + 0.55 * lip + 0.3 * jowl + (e.id - 0.62) * 0.9));
    c.lerp(OCHRE, 0.6 * smooth(0.02, -0.4, y) * (1 - under));
    c.lerp(DARK, clamp01(crown * 0.8 + (e.id < 0.22 ? 0.35 : 0)) * (1 - brow * 0.45));
    c.lerp(OCHRE, 0.32 * clamp01(brow + nose * 0.7) * bump);
    c.lerp(CREVICE, 0.88 * (1 - smooth(0.02, 0.24, e.edge)) * plain);
    c.multiplyScalar(lerp(0.62, 1.12, smooth(-0.02, 0.09, d)) * lerp(1, 0.6, smooth(0.0, -0.45, y) * smooth(0, -0.5, z)));
    c.lerp(CREVICE, clamp01(socket * 1.15 + hollow * 0.3 + temple * 0.35));
    c.lerp(INK, clamp01(pit * 2.2 - 0.2));
    c.lerp(FLESH, under);
    return [x + nx * d, y + ny * d * back + ny * d * (1 - back), z + d * (1 - nib(z, 2.2))];
}

function jaw(a, z, c) {
    const [x, y, nx, ny] = section(a, z, JW(z), JT(z), JB(z), 0.62, 2.0), ax = Math.abs(x);
    const inside = smooth(0.7, 0.93, Math.cos(a));
    const lip = ridge(ax, y, z, [0.3, -0.43, 1.75], [0.62, -0.42, -0.1], 0.08) * (1 - inside);
    const bone = ridge(ax, y, z, [0.3, -0.62, 1.5], [0.66, -0.7, -0.5], 0.14);
    const chin = g3(ax, y, z, 0.12, -0.6, 1.8, 0.2);
    const tip = nib(z, 2.0) < 0.82, e = tip ? cells(x * SC * 1.25, y * SC * 1.25) : cells(a * 0.5 * SC, z * SC * 0.75), bump = smooth(0.02, 0.38, e.edge), plain = (1 - inside) * (tip ? 0.6 : 1);
    const d = lip * 0.05 + bone * 0.07 + chin * 0.07 - inside * 0.05 + (bump - 0.5) * 0.036 * plain;
    c.copy(RED).lerp(EMBER, clamp01(lip * 0.6 + bone * 0.4 + (e.id - 0.6) * 0.6));
    c.lerp(OCHRE, 0.85 * smooth(-0.5, -0.72, y));
    c.lerp(CREVICE, 0.86 * (1 - smooth(0.02, 0.24, e.edge)) * plain);
    c.lerp(FLESH, inside);
    c.lerp(INK, inside * smooth(0.9, -0.3, z) * 0.85);
    return [x + nx * d, y + ny * d, z + d * (1 - nib(z, 2.0))];
}

/** Ojo de reptil: iris con vetas, borde oscuro y pupila vertical, orientado hacia `look` */
function eye(k, s) {
    const look = new THREE.Vector3(s * 0.84, 0.16, 0.52).normalize(), right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), look).normalize(), up = new THREE.Vector3().crossVectors(look, right);
    const v = new THREE.Vector3(), R = 0.185, p = [s * EYE[0], EYE[1], EYE[2]];
    const polar = (x, y, z) => { v.set(x, y, z).normalize(); return [v.dot(right), v.dot(up), v.dot(look)]; };
    const A = col('#ffd84a'), B = col('#ff8a12'), C = col('#8f1c05');
    k.add(new THREE.SphereGeometry(R, 56, 44), {
        p, b: 'glow', j: 0,
        paint: (x, y, z, c) => {
            const [h, u, f] = polar(x, y, z), r = Math.hypot(h, u), an = Math.atan2(u, h);
            if (f < 0) return c.copy(INK);
            c.copy(A).lerp(B, smooth(0.12, 0.42, r + Math.sin(an * 17) * 0.035)).lerp(C, smooth(0.4, 0.66, r)).lerp(INK, smooth(0.62, 0.8, r));
            c.lerp(INK, 1 - smooth(0.035, 0.085, Math.abs(h) / Math.max(0.05, 1 - (u / 0.6) ** 2)));
            c.multiplyScalar(lerp(1, 0.45, smooth(0.0, 0.42, u)));   // sombra del párpado
        },
    });
    const hi = look.clone().multiplyScalar(0.9).addScaledVector(up, 0.3).addScaledVector(right, -0.22).normalize().multiplyScalar(R * 1.01);
    k.add(ball(0.02, 8, 6), { p: [p[0] + hi.x, p[1] + hi.y, p[2] + hi.z], c: '#fff6da', b: 'glow', j: 0 });

    // Párpados: una cáscara con la abertura almendrada, más caída arriba
    const lid = new THREE.SphereGeometry(1, 64, 52), q = lid.attributes.position;
    const open = (h, u) => { const w = 1 - (h / 0.86) ** 2; return w <= 0 ? -1 : Math.min(u + 0.44 * w, 0.27 * w - 0.2 * h * s - u); };
    for (let i = 0; i < q.count; i++) {
        const [h, u, f] = polar(q.getX(i), q.getY(i), q.getZ(i)), o = f > 0 ? open(h, u) : -1;
        const fold = Math.sin(Math.min(0, o) * 26) * 0.006;
        v.set(q.getX(i), q.getY(i), q.getZ(i)).multiplyScalar(lerp(R * 1.17 + fold, R * 0.8, smooth(-0.035, 0.03, o)));
        q.setXYZ(i, v.x, v.y, v.z);
    }
    lid.computeVertexNormals();
    k.add(lid, {
        p, j: 0,
        paint: (x, y, z, c) => {
            const [h, u, f] = polar(x, y, z), o = f > 0 ? open(h, u) : -1;
            c.copy(DARK).lerp(RED, 0.5 + 0.5 * Math.sin(Math.min(0, o) * 26)).lerp(INK, smooth(-0.1, -0.01, o));
        },
    });
}

/** Cuerno o púa: curvo, con anillos de crecimiento, oscuro en la base y claro en la punta */
function horn(k, pts, r, { rings = 0, seg = 22, rad = 9, base = '#3a231a', tip = '#dcc596' } = {}) {
    const a = new THREE.Vector3(...pts[0]), L = a.distanceTo(new THREE.Vector3(...pts.at(-1))), b = col(base), t = col(tip), v = new THREE.Vector3();
    k.add(tube(pts, (u) => r * (1 - u) ** 0.8 * (1 + (rings ? Math.abs(Math.sin(u * rings)) * 0.1 * (1 - u) : 0)) + 0.002, LOW ? Math.ceil(seg * 0.6) : seg, LOW ? 6 : rad), {
        j: 0,
        paint: (x, y, z, c) => { const u = clamp01(v.set(x, y, z).distanceTo(a) / L); c.copy(b).lerp(t, smooth(0.1, 0.95, u)); if (rings) c.multiplyScalar(0.78 + 0.3 * Math.abs(Math.sin(u * rings))); },
    });
}

export function buildSmaugHead(k) {
    const [sk, skc] = skin(LOW ? 120 : 220, LOW ? 90 : 156, -1.9, 2.2, skull);
    k.add(sk, { j: 0, paint: skc });
    const [jw, jwc] = skin(LOW ? 70 : 130, LOW ? 56 : 96, -1.0, 2.0, jaw);
    k.add(jw, { j: 0, paint: jwc });
    // Lengua
    k.add(tube([[0, -0.4, -0.2], [0, -0.33, 0.6], [0.02, -0.31, 1.2], [0.05, -0.35, 1.6]], (t) => 0.17 * (1 - t * 0.75), 16, 10), { s: [1.2, 1, 1], c: '#8c2f2c', c2: '#4b1412', j: 0 });

    for (const s of [-1, 1]) {
        eye(k, s);
        const tooth = (z, len, dir, r = 0.045) => {
            const up = dir < 0, x = s * (up ? W(z) * 0.9 : JW(z) * 0.86), y = up ? BOT(z) + 0.07 : JT(z) - 0.05;
            horn(k, [[x, y, z], [x + s * 0.035, y + dir * len * 0.55, z + 0.02], [x + s * 0.01, y + dir * len, z - len * 0.22]], r, { seg: 9, rad: 7, base: '#8a5c34', tip: '#fff4da' });
        };
        // Colmillos desparejos: los de arriba asoman por fuera del labio
        [[2.02, 0.2], [1.86, 0.4, 0.062], [1.66, 0.24], [1.48, 0.3], [1.3, 0.2], [1.12, 0.34, 0.055], [0.94, 0.22], [0.78, 0.26], [0.62, 0.17], [0.46, 0.19], [0.32, 0.13]].forEach(([z, l, r]) => tooth(z, l, -1, r));
        [[1.77, 0.32, 0.055], [1.57, 0.2], [1.39, 0.25], [1.21, 0.18], [1.03, 0.22], [0.86, 0.15], [0.7, 0.17], [0.54, 0.12]].forEach(([z, l, r]) => tooth(z, l, 1, r));

        // Cuernos mayores y corona de púas hacia atrás
        horn(k, [[s * 0.42, 0.78, -0.55], [s * 0.62, 1.12, -1.15], [s * 0.86, 1.28, -1.95], [s * 0.94, 1.62, -2.75]], 0.2, { rings: 44, seg: 64, rad: 12 });
        horn(k, [[s * 0.7, 0.62, -0.6], [s * 0.98, 0.78, -1.1], [s * 1.2, 0.86, -1.7], [s * 1.28, 1.05, -2.1]], 0.135, { rings: 30, seg: 40 });
        horn(k, [[s * 0.8, 0.26, -0.72], [s * 1.1, 0.3, -1.12], [s * 1.3, 0.42, -1.6]], 0.11, { rings: 20, seg: 28 });
        horn(k, [[s * 0.82, -0.08, -0.72], [s * 1.08, -0.14, -1.05], [s * 1.24, -0.08, -1.42]], 0.09, { rings: 14, seg: 22 });
        horn(k, [[s * 0.72, -0.42, -0.6], [s * 0.92, -0.55, -0.88], [s * 1.02, -0.58, -1.2]], 0.075, { rings: 10, seg: 18 });
        // Púas sobre la ceja, crecientes hacia la sien
        for (let i = 0; i < 6; i++) {
            const t = i / 5, x = lerp(0.45, 0.76, t), y = lerp(0.7, 0.88, t), z = lerp(0.66, -0.28, t), l = lerp(0.12, 0.34, t);
            horn(k, [[s * x, y - 0.05, z], [s * (x + l * 0.2), y + l * 0.22, z - l * 0.5], [s * (x + l * 0.35), y + l * 0.55, z - l * 1.3]], lerp(0.045, 0.085, t), { seg: 9, rad: 7, base: '#6d2015' });
        }
        // Mentón y borde de la mandíbula
        for (let i = 0; i < 6; i++) {
            const z = 1.7 - i * 0.36, l = 0.13 + (i % 2) * 0.06 + i * 0.015, x = JW(z) * 0.72;
            horn(k, [[s * x, JB(z) + 0.08, z], [s * (x + l * 0.3), JB(z) - l * 0.4, z - l * 0.35], [s * (x + l * 0.35), JB(z) - l * 0.6, z - l]], 0.05, { seg: 8, rad: 6, base: '#8c3a1c' });
        }
        // Escudetes sobre el puente de la nariz
        for (let i = 0; i < 6; i++) {
            const z = 1.62 - i * 0.17, x = 0.17 + i * 0.012;
            horn(k, [[s * x, TOP(z) - 0.09, z + 0.06], [s * x, TOP(z) - 0.005, z - 0.05], [s * x, TOP(z) + 0.035 + i * 0.006, z - 0.22]], 0.055, { seg: 7, rad: 6, base: '#6d2015', tip: '#b9824a' });
        }
    }
    // Cresta central
    for (let i = 0; i < 8; i++) {
        const z = 0.45 - i * 0.28, l = 0.16 + i * 0.05;
        horn(k, [[0, TOP(z) - 0.04, z], [0, TOP(z) + l * 0.35, z - l * 0.45], [0, TOP(z) + l * 0.85, z - l * 1.4]], 0.055 + i * 0.008, { seg: 10, rad: 7, base: '#5a1a12', tip: '#d9a860' });
    }
}
