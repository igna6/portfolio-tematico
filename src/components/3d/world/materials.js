import * as THREE from 'three';
import { rng } from './kit';

/** Reloj compartido por todos los shaders: se actualiza una vez por cuadro */
export const uTime = { value: 0 };

// Celulares y equipos modestos: menos vegetación, sombras más chicas y menos resolución
export const LOW = (() => {
    if (typeof window === 'undefined') return false;
    // ?calidad=alta o ?calidad=baja fuerza el nivel, útil para comparar
    const forced = new URLSearchParams(window.location.search).get('calidad');
    if (forced) return forced === 'baja';
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    return coarse || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
})();
export const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const density = (n) => Math.round(n * (LOW ? 0.5 : 1));

let detailTex;
/** Textura de ruido repetible (128 px) que da grano de piedra, madera y tierra a todo */
function detail() {
    if (detailTex) return detailTex;
    const S = 128, data = new Uint8Array(S * S * 4), r = rng(5);
    const octave = (n) => {
        const g = Float32Array.from({ length: n * n }, r);
        return (x, y) => {
            const fx = (x / S) * n, fy = (y / S) * n, ix = Math.floor(fx), iy = Math.floor(fy);
            const u = fx - ix, v = fy - iy, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
            const G = (i, k) => g[(i % n) + (k % n) * n];
            return (G(ix, iy) * (1 - a) + G(ix + 1, iy) * a) * (1 - b) + (G(ix, iy + 1) * (1 - a) + G(ix + 1, iy + 1) * a) * b;
        };
    };
    const o = [octave(4), octave(8), octave(16), octave(32), octave(64)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const v = o[0](x, y) * 0.3 + o[1](x, y) * 0.25 + o[2](x, y) * 0.2 + o[3](x, y) * 0.15 + o[4](x, y) * 0.1;
        const k = Math.min(255, Math.max(0, (v - 0.5) * 2.1 * 255 + 128));
        data.set([k, k, k, 255], (y * S + x) * 4);
    }
    detailTex = new THREE.DataTexture(data, S, S);
    detailTex.wrapS = detailTex.wrapT = THREE.RepeatWrapping;
    detailTex.magFilter = THREE.LinearFilter;
    detailTex.minFilter = THREE.LinearMipmapLinearFilter;
    detailTex.generateMipmaps = true;
    detailTex.needsUpdate = true;
    return detailTex;
}

const WIND = /* glsl */ `
    #ifdef USE_INSTANCING
        vec3 wOrigin = instanceMatrix[3].xyz;
    #else
        vec3 wOrigin = vec3(0.0);
    #endif
    float wPhase = dot(wOrigin.xz, vec2(0.35, 0.22));
`;

function enhance(mat, { scale = 0.35, amount = 0.3, bump = 0.5, wind = 0, leaves = 0 } = {}) {
    mat.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = uTime;
        sh.uniforms.uDet = { value: detail() };
        sh.vertexShader = sh.vertexShader
            .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vWP;\nvarying vec3 vWN;')
            .replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                ${wind || leaves ? WIND : ''}
                ${wind ? `float wB = position.y * position.y * ${wind.toFixed(3)};
                transformed.x += (sin(uTime * 1.6 + wPhase * 3.0) + sin(uTime * 3.7 + wPhase * 9.0) * 0.35) * wB;
                transformed.z += cos(uTime * 1.3 + wPhase * 4.0) * wB * 0.6;` : ''}
                ${leaves ? `transformed += normal * sin(uTime * 2.2 + position.x * 2.3 + position.z * 1.7 + position.y + wPhase * 5.0) * ${leaves.toFixed(3)};` : ''}`
            )
            .replace(
                '#include <project_vertex>',
                `#include <project_vertex>
                vec4 dW = vec4(transformed, 1.0);
                vec3 dN = objectNormal;
                #ifdef USE_INSTANCING
                    dW = instanceMatrix * dW;
                    dN = mat3(instanceMatrix) * dN;
                #endif
                vWP = (modelMatrix * dW).xyz;
                vWN = mat3(modelMatrix) * dN;`
            );
        if (!amount) return;
        sh.fragmentShader = sh.fragmentShader
            .replace(
                '#include <common>',
                `#include <common>
                uniform sampler2D uDet;
                varying vec3 vWP;
                varying vec3 vWN;
                float gDet;
                float tri(vec3 p, vec3 w) {
                    return texture2D(uDet, p.zy).r * w.x + texture2D(uDet, p.xz).r * w.y + texture2D(uDet, p.xy).r * w.z;
                }`
            )
            .replace(
                '#include <color_fragment>',
                `#include <color_fragment>
                vec3 tw = pow(abs(normalize(vWN)), vec3(4.0));
                tw /= (tw.x + tw.y + tw.z);
                gDet = tri(vWP * ${scale.toFixed(3)}, tw) ${LOW ? '' : `* 0.55 + tri(vWP * ${(scale * 0.21).toFixed(4)} + 0.37, tw) * 0.45`};
                diffuseColor.rgb *= 1.0 + (gDet - 0.5) * ${(amount * 2).toFixed(3)};`
            );
        if (bump && !LOW) {
            sh.fragmentShader = sh.fragmentShader.replace(
                '#include <normal_fragment_maps>',
                `#include <normal_fragment_maps>
                {
                    vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition);
                    vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
                    float det = dot(sx, r1);
                    vec2 dh = vec2(dFdx(gDet), dFdy(gDet)) * ${(bump * 0.12).toFixed(4)};
                    normal = normalize(abs(det) * normal + sign(det) * (dh.x * r1 + dh.y * r2));
                }`
            );
        }
    };
    mat.customProgramCacheKey = () => [scale, amount, bump, wind, leaves, LOW].join('|');
    return mat;
}

// En calidad baja, piedra, pasto y hojas usan un sombreado sin brillos, bastante más barato por píxel
const L = ({ roughness, metalness, ...o }) => (LOW ? new THREE.MeshLambertMaterial({ vertexColors: true, ...o }) : S({ roughness, ...(metalness ? { metalness } : {}), ...o }));
const S = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });

/** Un único juego de materiales para todo el mundo: pocos programas de shader que compilar */
export const M = {
    matte: enhance(L({ roughness: 0.86 }), { scale: 0.45, amount: 0.26, bump: 0.8 }),
    stone: enhance(L({ roughness: 0.6, metalness: 0.12 }), { scale: 0.3, amount: 0.34, bump: 0.9 }),
    ground: enhance(L({ roughness: 0.95 }), { scale: 0.22, amount: 0.36, bump: 1.2 }),
    metal: enhance(S({ roughness: 0.3, metalness: 0.92 }), { scale: 0.7, amount: 0.12, bump: 0.15 }),
    foliage: enhance(L({ roughness: 0.8, side: THREE.DoubleSide }), { amount: 0, leaves: 0.05 }),
    grass: enhance(L({ roughness: 0.9, side: THREE.DoubleSide }), { amount: 0, wind: 0.55 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
// Las hojas y el pasto se iluminan igual por ambas caras, sin caras negras
for (const k of ['foliage', 'grass']) {
    const prev = M[k].onBeforeCompile;
    M[k].onBeforeCompile = (sh) => {
        prev(sh);
        sh.fragmentShader = sh.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;')
            .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    };
}

const NOISE = /* glsl */ `
    float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p) {
        vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y);
    }
    float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
        return v;
    }
`;

export function skyMaterial({ top, mid, low, sun = [0, 0.2, -1], sunColor = '#fff', sunPow = 200, halo = 0.5, clouds = 0, cloudColor = '#fff', stars = 0 }) {
    return new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        toneMapped: false,
        uniforms: {
            uTime,
            a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) },
            sd: { value: new THREE.Vector3(...sun).normalize() }, sc: { value: new THREE.Color(sunColor) }, cc: { value: new THREE.Color(cloudColor) },
            k: { value: new THREE.Vector4(sunPow, halo, clouds, stars) },
        },
        vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }',
        fragmentShader: /* glsl */ `
            varying vec3 d; uniform float uTime; uniform vec3 a, b, c, sd, sc, cc; uniform vec4 k;
            ${NOISE}
            void main() {
                vec3 n = normalize(d);
                float h = n.y;
                vec3 col = mix(c, b, smoothstep(-0.02, 0.2, h));
                col = mix(col, a, smoothstep(0.15, 0.75, h));
                float s = max(dot(n, sd), 0.0);
                if (k.z > 0.0 && h > 0.015) {
                    vec2 q = n.xz / (h + 0.16) * 1.25 + vec2(uTime * 0.006, 0.0);
                    float f = fbm(q), g = fbm(q + sd.xz * 0.22);
                    float m = smoothstep(0.44, 0.7, f) * smoothstep(0.015, 0.12, h) * k.z;
                    col = mix(col, mix(cc * 0.78, cc, clamp(0.5 + (f - g) * 3.0, 0.0, 1.0)) + sc * pow(s, 6.0) * 0.25, m);
                }
                if (k.w > 0.0) {
                    vec2 q = vec2(atan(n.z, n.x) * 40.0, h * 70.0);
                    vec2 id = floor(q); float r = h21(id);
                    float st = smoothstep(0.12, 0.0, length(fract(q) - 0.5)) * step(0.93, r);
                    col += st * k.w * (0.6 + 0.4 * sin(uTime * 2.0 + r * 90.0)) * smoothstep(0.05, 0.35, h);
                }
                col += sc * (pow(s, k.x) * 1.4 + pow(s, 9.0) * k.y);
                gl_FragColor = vec4(col, 1.0);
                #include <colorspace_fragment>
            }`,
    });
}

/** Lava: placas de basalto que se separan sobre magma incandescente */
export function lavaMaterial({ fall = false } = {}) {
    return new THREE.ShaderMaterial({
        toneMapped: false,
        uniforms: { uTime },
        vertexShader: 'varying vec2 vUv; varying vec3 w; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: /* glsl */ `
            varying vec2 vUv; varying vec3 w; uniform float uTime;
            ${NOISE}
            void main() {
                vec2 p = ${fall ? 'vec2((w.x + w.z) * 0.9, w.y * 0.28 + uTime * 0.55)' : 'w.xz * 0.55 + vec2(0.0, uTime * 0.05)'};
                float q = fbm(p + uTime * 0.03);
                float f = fbm(p * 1.5 + q * 2.2);
                float crack = 1.0 - smoothstep(0.0, 0.16, abs(f - 0.5));
                float heat = clamp(crack * 0.85 + smoothstep(0.52, 0.8, q) * 0.7, 0.0, 1.0);
                float edge = 1.0 - smoothstep(0.6, 1.0, abs(vUv.y - 0.5) * 2.0 + (q - 0.5) * 0.5);
                heat *= 0.35 + 0.65 * edge;
                vec3 col = mix(vec3(0.035, 0.012, 0.01), vec3(0.75, 0.07, 0.01), smoothstep(0.05, 0.45, heat));
                col = mix(col, vec3(1.25, 0.36, 0.03), smoothstep(0.4, 0.75, heat));
                col = mix(col, vec3(1.6, 1.05, 0.35), smoothstep(0.78, 1.0, heat));
                gl_FragColor = vec4(col, 1.0);
                #include <colorspace_fragment>
            }`,
    });
}

export function waterMaterial({ deep = '#1c4a5a', light = '#bfe3e6' } = {}) {
    return new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { uTime, a: { value: new THREE.Color(deep) }, b: { value: new THREE.Color(light) } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
            varying vec2 vUv; uniform float uTime; uniform vec3 a, b;
            ${NOISE}
            void main() {
                float e = abs(vUv.y - 0.5) * 2.0;
                float n = fbm(vec2(vUv.x * 0.9 - uTime * 0.35, vUv.y * 5.0));
                float r = smoothstep(0.55, 0.72, n) * 0.55 + smoothstep(0.74, 0.96, e + n * 0.14) * 0.7;
                gl_FragColor = vec4(mix(a, b, clamp(r, 0.0, 1.0)), 0.92 * (1.0 - smoothstep(0.96, 1.0, e)));
                #include <colorspace_fragment>
            }`,
    });
}

/** Partículas en GPU: la CPU no toca ninguna posición */
export function particles({ count, area, center = [0, 0, 0], color, size = 1, rise = 0, sway = 0.5, seed = 3, blink = 1 }) {
    const n = density(count), r = rng(seed);
    const pos = new Float32Array(n * 3), rnd = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        for (let k = 0; k < 3; k++) pos[i * 3 + k] = center[k] + (r() - 0.5) * area[k];
        rnd[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 1));
    const m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
        uniforms: {
            uTime, col: { value: new THREE.Color(color) },
            k: { value: new THREE.Vector4(size, rise, sway, blink) },
            y: { value: new THREE.Vector2(center[1] - area[1] / 2, area[1]) },
        },
        vertexShader: /* glsl */ `
            attribute float rnd; uniform float uTime; uniform vec4 k; uniform vec2 y; varying float a;
            void main() {
                vec3 p = position;
                float t = uTime * (0.6 + rnd * 0.8) + rnd * 40.0;
                float yy = fract((p.y - y.x) / y.y + uTime * k.y * (0.5 + rnd));
                p.y = y.x + yy * y.y;
                p.x += sin(t * 0.7) * k.z; p.z += cos(t * 0.6) * k.z; p.y += sin(t) * k.z * 0.4;
                a = mix(1.0, 0.35 + 0.65 * sin(t * 2.0), k.w) * smoothstep(0.0, 0.1, yy) * smoothstep(1.0, 0.7, yy);
                vec4 mv = modelViewMatrix * vec4(p, 1.0);
                gl_Position = projectionMatrix * mv;
                gl_PointSize = min(k.x * (0.5 + rnd) * 60.0 / -mv.z, 26.0);
            }`,
        fragmentShader: /* glsl */ `
            uniform vec3 col; varying float a;
            void main() {
                float d = length(gl_PointCoord - 0.5) * 2.0;
                gl_FragColor = vec4(col, a * (pow(max(0.0, 1.0 - d), 2.5) + smoothstep(0.3, 0.1, d)));
                #include <colorspace_fragment>
            }`,
    });
    const o = new THREE.Points(g, m);
    o.frustumCulled = false;
    return o;
}

/** Llamas y halos: carteles instanciados que miran a cámara, todos en un draw call */
export function billboards(list, kind = 'flame') {
    const base = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute('position', base.attributes.position);
    g.setAttribute('uv', base.attributes.uv);
    const o = [], c = [], col = new THREE.Color();
    list.forEach((l) => {
        o.push(l.p[0], l.p[1], l.p[2], l.s);
        col.set(l.c || '#ff9a3c');
        c.push(col.r, col.g, col.b, l.a ?? 1);
    });
    g.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(o), 4));
    g.setAttribute('c', new THREE.InstancedBufferAttribute(new Float32Array(c), 4));
    g.instanceCount = list.length;
    const flame = kind === 'flame', smoke = kind === 'smoke';
    const m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending, toneMapped: false,
        uniforms: { uTime },
        vertexShader: /* glsl */ `
            attribute vec4 o, c; uniform float uTime; varying vec2 vUv; varying vec4 vC; varying float ph;
            void main() {
                vUv = uv; vC = c; ph = o.x * 3.1 + o.z * 1.7;
                vec3 w = o.xyz; float sz = o.w;
                ${smoke ? `float a = fract(uTime * 0.08 + c.a);
                w += vec3(a * 1.4 + sin(a * 6.0 + c.a * 9.0) * 0.18, a * 3.0, 0.0) * (0.4 + o.w * 0.6);
                sz *= 0.45 + a * 2.0; vC.a = sin(a * 3.1416) * 0.42; ph += c.a * 20.0;` : ''}
                vec4 mv = viewMatrix * modelMatrix * vec4(w, 1.0);
                ${flame ? `vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
                mv.xyz += vec3(1.0, 0.0, 0.0) * position.x * o.w * 0.8 + up * (position.y + 0.42) * o.w * 1.35;` : `mv.xy += position.xy * sz; mv.z += 0.15;`}
                gl_Position = projectionMatrix * mv;
            }`,
        fragmentShader: /* glsl */ `
            varying vec2 vUv; varying vec4 vC; varying float ph; uniform float uTime;
            ${flame ? NOISE : ''}
            void main() {
                ${flame ? `vec2 p = vUv * 2.0 - 1.0;
                float t = uTime * 1.6 + ph;
                float y = vUv.y;
                p.x += (vn(vec2(y * 2.6 - t * 1.4, ph)) - 0.5) * 1.1 * y;
                float w = mix(0.62, 0.02, pow(y, 0.8)) * smoothstep(0.0, 0.16, y);
                float n = vn(vec2(p.x * 3.0 + ph, y * 3.4 - t * 2.4));
                float d = abs(p.x) / max(w, 0.001) + n * 0.55 * y;
                float body = smoothstep(1.0, 0.45, d) * smoothstep(1.0, 0.72, y);
                float core = smoothstep(0.75, 0.0, d + y * 0.6);
                vec3 col = mix(vC.rgb, vec3(1.0, 0.86, 0.5), core);
                gl_FragColor = vec4(col * (0.9 + core), body * vC.a);` : `
                float d = length(vUv - 0.5) * 2.0;
                float f = 0.93 + 0.07 * sin(uTime * 7.0 + ph) * sin(uTime * 4.3 + ph * 2.0);
                gl_FragColor = vec4(vC.rgb, pow(max(0.0, 1.0 - d), 2.4) * vC.a * f);`}
                #include <colorspace_fragment>
            }`,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    return mesh;
}

/** Haces de luz: planos suaves que se desvanecen hacia los bordes */
export function shafts(list, color, alpha = 0.16) {
    const g = new THREE.PlaneGeometry(1, 1);
    const m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
        uniforms: { uTime, col: { value: new THREE.Color(color) }, al: { value: alpha } },
        vertexShader: 'varying vec2 vUv; varying float ph; void main(){ vUv = uv; ph = instanceMatrix[3].x; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
            varying vec2 vUv; varying float ph; uniform float uTime, al; uniform vec3 col;
            void main() {
                float x = abs(vUv.x - 0.5) * 2.0;
                float s = 0.7 + 0.3 * sin(vUv.x * 18.0 + ph + uTime * 0.25) ;
                float a = pow(1.0 - x, 1.6) * smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.8, vUv.y) * s;
                gl_FragColor = vec4(col, a * al);
                #include <colorspace_fragment>
            }`,
    });
    const mesh = instances(g, m, list);
    mesh.renderOrder = 4;
    return mesh;
}
function instances(geo, mat, list) {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    const o = new THREE.Object3D();
    list.forEach((l, i) => {
        o.position.set(...l.p); o.rotation.set(...(l.r || [0, 0, 0])); o.scale.set(...l.s, 1); o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
    });
    mesh.frustumCulled = false;
    return mesh;
}

/** Entorno de reflejos horneado una vez por bioma */
export function bakeEnvironment(gl, { top, bottom, cards = [] }) {
    const scene = new THREE.Scene();
    const sky = new THREE.Mesh(
        new THREE.SphereGeometry(20, 16, 12),
        new THREE.ShaderMaterial({
            side: THREE.BackSide,
            uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) } },
            vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: 'varying vec3 d; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.35, 0.6, normalize(d).y)), 1.0); }',
        })
    );
    scene.add(sky);
    cards.forEach(({ p, s, c, k }) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
        m.position.set(...p);
        m.lookAt(0, 0, 0);
        scene.add(m);
    });
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(scene, 0.03, 0.1, 50, { size: 64 });
    pm.dispose();
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    return rt.texture;
}
