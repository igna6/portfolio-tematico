import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Taller de modelado. Todas las piezas de una escena se modelan por código, se pintan
 * por vértice y se funden en una sola malla por material: decenas de objetos, 3 draw calls.
 */
export function rng(seed = 1) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
};

const hash2 = (x, z) => {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
};
export function noise2(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    return lerp(
        lerp(hash2(ix, iz), hash2(ix + 1, iz), ux),
        lerp(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), ux),
        uz
    );
}
export const fbm2 = (x, z) => noise2(x, z) * 0.55 + noise2(x * 2.1 + 7, z * 2.1) * 0.3 + noise2(x * 4.3, z * 4.3 + 3) * 0.15;

/* ───────── Primitivas ───────── */
export const box = (w, h, d, bevel = 0.04) => new RoundedBoxGeometry(w, h, d, 1, Math.min(bevel, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (rt, rb, h, seg = 12, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
export const ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
export const torus = (r, t, arc = Math.PI * 2, rs = 8, ts = 28) => new THREE.TorusGeometry(r, t, rs, ts, arc);
export const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const flat = (geo) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.computeVertexNormals();
    return g;
};
export const extrude = (shape, depth, bevel = 0.04, curveSegments = 18) =>
    new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments });

/** Roca o mata: esfera deformada con ruido, con sombreado suave o facetado */
export function blob(r, amount = 0.25, seed = 1, detail = 2, facet = false) {
    const g = new THREE.IcosahedronGeometry(r, detail);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const n = v.clone().normalize();
        const k = Math.sin(n.x * 3.1 + seed) * Math.cos(n.y * 2.7 + seed * 1.7) + Math.sin(n.z * 4.3 + seed * 2.3) * 0.6;
        v.multiplyScalar(1 + k * amount * 0.6);
        p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    if (!facet) {
        // IcosahedronGeometry no comparte vértices: la normal suave se aproxima con la radial
        const nn = g.attributes.normal;
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).normalize();
            nn.setXYZ(i, lerp(nn.getX(i), v.x, 0.75), lerp(nn.getY(i), v.y, 0.75), lerp(nn.getZ(i), v.z, 0.75));
        }
    }
    return g;
}

/** Tubo de radio variable sobre una curva: troncos, raíces, brazos, dragones */
export function tube(points, radius, seg = 24, rad = 8) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))));
    const fr = curve.computeFrenetFrames(seg, false);
    const pos = [], nor = [], idx = [];
    const rf = typeof radius === 'function' ? radius : Array.isArray(radius) ? (t) => lerp(radius[0], radius[1], t) : () => radius;
    const p = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
        const t = i / seg;
        curve.getPointAt(t, p);
        for (let j = 0; j <= rad; j++) {
            const a = (j / rad) * Math.PI * 2;
            const r = rf(t, a);
            n.set(0, 0, 0).addScaledVector(fr.normals[i], Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
            pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
            nor.push(n.x, n.y, n.z);
            if (i < seg && j < rad) {
                const k = i * (rad + 1) + j;
                idx.push(k, k + 1, k + rad + 1, k + 1, k + rad + 2, k + rad + 1);
            }
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
}

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function xf(p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    _e.set(r[0], r[1], r[2]);
    _q.setFromEuler(_e);
    _p.set(p[0], p[1], p[2]);
    Array.isArray(s) ? _s.set(s[0], s[1], s[2]) : _s.setScalar(s);
    return new THREE.Matrix4().compose(_p, _q, _s);
}

export class Kit {
    constructor(seed = 7) {
        this.parts = {};
        this.rand = rng(seed);
        this.stack = [new THREE.Matrix4()];
    }

    /** Agrupa piezas bajo una transformación común */
    at(p, r, s, fn) {
        this.stack.push(this.stack.at(-1).clone().multiply(xf(p, r, s)));
        fn(this);
        this.stack.pop();
        return this;
    }

    /**
     * paint(x, y, z, color): retoque del color por vértice, en coordenadas de la pieza
     * c: color arriba · c2: color abajo · j: variación por pieza · b: material (matte, metal, glow)
     */
    add(geo, { p, r, s, c = '#888', c2, j = 0.05, b = 'matte', paint } = {}) {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        g.computeBoundingBox();
        const { min, max } = g.boundingBox;
        const top = new THREE.Color(c), bot = new THREE.Color(c2 || c);
        if (j) {
            const d = (this.rand() - 0.5) * 2 * j;
            top.offsetHSL(d * 0.15, 0, d);
            bot.offsetHSL(d * 0.15, 0, d);
        }
        const pos = g.attributes.position;
        const col = new Float32Array(pos.count * 3);
        const h = Math.max(1e-5, max.y - min.y);
        for (let i = 0; i < pos.count; i++) {
            const t = (pos.getY(i) - min.y) / h;
            _c.lerpColors(bot, top, t);
            paint?.(pos.getX(i), pos.getY(i), pos.getZ(i), _c);
            col.set([_c.r, _c.g, _c.b], i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        _m.copy(this.stack.at(-1));
        if (p || r || s) _m.multiply(xf(p, r, s));
        g.applyMatrix4(_m);
        if (_m.determinant() < 0) flip(g);
        (this.parts[b] ||= []).push(g);
        return this;
    }

    /** Funde todo. `ground(x,z)` oscurece el contacto con el suelo (oclusión ambiental horneada) */
    build(ground, aoHeight = 0.7, aoMin = 0.45) {
        const out = {};
        for (const [name, list] of Object.entries(this.parts)) {
            const g = mergeGeometries(list, false);
            if (ground && name !== 'glow') {
                const p = g.attributes.position, c = g.attributes.color;
                for (let i = 0; i < p.count; i++) {
                    const k = lerp(aoMin, 1, smooth(-0.05, aoHeight, p.getY(i) - ground(p.getX(i), p.getZ(i))));
                    c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
                }
            }
            g.computeBoundingSphere();
            out[name] = g;
            list.forEach((x) => x.dispose());
        }
        this.parts = {};
        return out;
    }
}

function flip(g) {
    for (const a of Object.values(g.attributes)) {
        for (let i = 0; i < a.count; i += 3) {
            for (let k = 0; k < a.itemSize; k++) {
                const x = a.array[(i + 1) * a.itemSize + k];
                a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k];
                a.array[(i + 2) * a.itemSize + k] = x;
            }
        }
    }
}

/** Terreno: malla con altura y color por vértice */
export function terrain({ w, d, seg, cx = 0, cz = 0, height, color }) {
    const sx = seg, sz = Math.round((seg * d) / w);
    const g = new THREE.PlaneGeometry(w, d, sx, sz);
    g.rotateX(-Math.PI / 2);
    g.translate(cx, 0, cz);
    const p = g.attributes.position;
    const c = new Float32Array(p.count * 3);
    const out = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), y = height(x, z);
        p.setY(i, y);
        color(x, z, y, out);
        c.set([out.r, out.g, out.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
}

/** Cinta sobre una curva (agua, lava, senderos), con uv.x a lo largo y uv.y a lo ancho */
export function ribbon(points, half, seg = 60, y = null) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const len = curve.getLength();
    const pos = [], uv = [], nor = [], idx = [];
    for (let i = 0; i <= seg; i++) {
        const t = i / seg, a = curve.getPointAt(t), tg = curve.getTangentAt(t);
        const sx = -tg.z, sz = tg.x, l = Math.hypot(sx, sz) || 1;
        const hw = typeof half === 'function' ? half(t) : half;
        for (const s of [-1, 1]) {
            const x = a.x + (sx / l) * hw * s, z = a.z + (sz / l) * hw * s;
            pos.push(x, y ? y(x, z) : a.y, z);
            nor.push(0, 1, 0);
            uv.push(t * len, s * 0.5 + 0.5);
        }
        if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
}

/** Distancia (en planta) a una polilínea suavizada, muestreada una sola vez */
export function pathDistance(points, samples = 90) {
    const pts = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))).getSpacedPoints(samples);
    return (x, z) => {
        let m = 1e9;
        for (const q of pts) {
            const dx = q.x - x, dz = q.z - z, dd = dx * dx + dz * dz;
            if (dd < m) m = dd;
        }
        return Math.sqrt(m);
    };
}

/** Matriz de instancias { p, r, s, c }. Con `chunks` se parte en tramos de z que la cámara puede descartar */
export function instances(geo, mat, list, { cast = false, receive = false, chunks = 1 } = {}) {
    if (chunks > 1) {
        const g = new THREE.Group(), sorted = [...list].sort((a, b) => a.p[2] - b.p[2]), n = Math.ceil(sorted.length / chunks);
        for (let i = 0; i < sorted.length; i += n) g.add(instances(geo, mat, sorted.slice(i, i + n), { cast, receive }));
        return g;
    }
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    const col = new THREE.Color();
    list.forEach((it, i) => {
        m.setMatrixAt(i, xf(it.p, it.r, it.s));
        if (it.c) m.setColorAt(i, col.set(it.c));
    });
    m.castShadow = cast;
    m.receiveShadow = receive;
    m.computeBoundingSphere();
    return m;
}
