import * as THREE from 'three';
import { Kit, box, cyl, ball, torus, lathe, tube } from './kit';
import { buildHead, FACE } from './head';
import { M } from './materials';

const SKIN = FACE.skin, HAIR = FACE.hairLight, CLOAK = '#3f6b3c', VEST = '#a8642c', SHIRT = '#efe2c4', PANTS = '#5b4630';

/** Hobbit viajero: la cara y el pelo de Ignacio (head.js), capa élfica, mochila, bastón y pies grandes. Mide 1.15 y mira hacia +z */
export function createHobbit() {
    const root = new THREE.Group();
    const part = (fn, p = [0, 0, 0]) => {
        const k = new Kit(9);
        fn(k);
        const g = new THREE.Group();
        for (const [n, geo] of Object.entries(k.build())) {
            const m = new THREE.Mesh(geo, M[n]);
            m.receiveShadow = false;
            g.add(m);
        }
        g.position.set(...p);
        root.add(g);
        return g;
    };

    const leg = (side) => part((k) => {
        k.add(tube([[0, 0.02, 0], [0, -0.14, 0.01], [0, -0.24, 0]], [0.088, 0.07], 8, 10), { c: PANTS, c2: '#46351f', j: 0 });
        k.add(torus(0.068, 0.014, 6.29, 6, 14), { p: [0, -0.235, 0], r: [1.57, 0, 0], c: '#7a6040', j: 0 });
        k.add(cyl(0.042, 0.046, 0.12, 10), { p: [0, -0.28, 0], c: SKIN, j: 0 });
        k.add(ball(0.085, 14, 10), { p: [side * 0.012, -0.335, 0.055], s: [0.82, 0.5, 1.5], c: SKIN, c2: FACE.skinLow, j: 0 });
        for (let i = 0; i < 5; i++) k.add(ball(0.022, 7, 6), { p: [side * 0.012 + (i - 2) * 0.026, -0.348, 0.165 - Math.abs(i - 2) * 0.008], c: SKIN, j: 0 });
        for (let i = 0; i < 9; i++) k.add(ball(0.018, 5, 4), { p: [side * 0.012 + (k.rand() - 0.5) * 0.08, -0.298, 0.05 + k.rand() * 0.06], c: HAIR, j: 0.05 });
    }, [side * 0.09, 0.38, 0]);

    const legs = [leg(-1), leg(1)];

    const body = part((k) => {
        k.add(lathe([[0.001, 0], [0.15, 0.005], [0.178, 0.06], [0.18, 0.14], [0.158, 0.24], [0.125, 0.31], [0.07, 0.345], [0.001, 0.35]], 20), { s: [1, 1, 0.86], c: VEST, c2: '#7d451b', j: 0 });
        k.add(tube([[0, 0.34, 0.075], [0, 0.22, 0.152], [0, 0.08, 0.162]], [0.035, 0.05], 8, 8), { s: [1, 1, 0.97], c: SHIRT, j: 0 });
        for (const y of [0.1, 0.17, 0.24]) k.add(ball(0.013, 8, 6), { p: [0.06, y, 0.153 - (y - 0.1) * 0.16], c: '#ffd27a', b: 'metal', j: 0 });
        k.add(torus(0.172, 0.022, 6.29, 7, 24), { p: [0, 0.045, 0], r: [1.57, 0, 0], s: [1, 0.87, 1.3], c: '#4a2f1a', j: 0 });
        k.add(box(0.055, 0.05, 0.02, 0.008), { p: [0, 0.045, 0.168], c: '#ffcf6b', b: 'metal', j: 0 });
        // Mochila con manta y sartén
        k.add(box(0.25, 0.25, 0.14, 0.05), { p: [0, 0.2, -0.24], c: '#8a5f36', c2: '#5f3e20', j: 0 });
        k.add(box(0.26, 0.11, 0.15, 0.04), { p: [0, 0.3, -0.24], c: '#9d7044', j: 0 });
        k.add(cyl(0.055, 0.055, 0.34, 12), { p: [0, 0.4, -0.23], r: [0, 0, 1.57], c: '#b9483a', c2: '#7f2b25', j: 0 });
        for (const x of [-0.1, 0.1]) k.add(torus(0.058, 0.008, 6.29, 5, 14), { p: [x, 0.4, -0.23], r: [0, 1.57, 0], c: '#4a2f1a', j: 0 });
        k.add(cyl(0.085, 0.07, 0.022, 16), { p: [0.14, 0.15, -0.25], r: [0, 0, 1.45], c: '#6b6864', b: 'metal', j: 0 });
        k.add(cyl(0.009, 0.009, 0.15, 6), { p: [0.15, 0.29, -0.25], c: '#6b6864', b: 'metal', j: 0 });
    }, [0, 0.36, 0]);

    // Capa: media campana con pliegues
    const cape = part((k) => {
        const g = new THREE.CylinderGeometry(0.1, 0.27, 0.5, 26, 8, true, Math.PI * 0.62, Math.PI * 0.76);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const t = 0.5 - p.getY(i) / 0.5, a = Math.atan2(p.getX(i), p.getZ(i)), f = 1 + Math.cos(a * 11) * 0.06 * t;
            p.setXYZ(i, p.getX(i) * f * 1.12, p.getY(i), p.getZ(i) * f - 0.12 * Math.sin(Math.min(1, t * 1.7) * 1.57) - 0.02);
        }
        g.computeVertexNormals();
        k.add(g, { p: [0, -0.25, 0], c: CLOAK, c2: '#27452a', j: 0 });
        k.add(torus(0.108, 0.031, 6.29, 8, 24), { p: [0, 0.0, 0.0], r: [1.45, 0, 0], c: '#4b7a45', j: 0 });
        k.add(ball(0.022, 8, 6), { p: [0, -0.01, 0.125], s: [1, 1.4, 0.6], c: '#8ff0c0', b: 'glow', j: 0 });
    }, [0, 0.69, 0]);
    cape.children.forEach((m) => { if (m.material === M.matte) m.material = capeMat; });

    const arm = (side) => part((k) => {
        k.add(ball(0.056, 12, 10), { p: [0, -0.002, 0], c: SHIRT, j: 0 });
        k.add(tube([[0, 0, 0], [side * 0.035, -0.11, 0.0], [side * 0.03, -0.21, 0.03]], [0.052, 0.045], 8, 9), { c: SHIRT, c2: '#cdbb94', j: 0 });
        k.add(torus(0.042, 0.013, 6.29, 6, 12), { p: [side * 0.03, -0.205, 0.03], r: [1.4, 0, 0], c: '#d9c79f', j: 0 });
        k.add(ball(0.04, 10, 8), { p: [side * 0.03, -0.245, 0.045], c: SKIN, j: 0 });
        if (side > 0) {
            k.add(tube([[0.07, -0.62, 0.1], [0.045, -0.24, 0.075], [0.1, 0.14, 0.04], [0.085, 0.27, 0.03], [0.12, 0.33, 0.04]], (t) => 0.017 + t * 0.01, 18, 7), { c: '#8b6238', c2: '#5b3c1e', j: 0 });
            k.add(ball(0.03, 8, 6), { p: [0.118, 0.345, 0.04], c: '#ffe2a0', b: 'glow', j: 0 });
        }
    }, [side * 0.155, 0.665, 0]);
    const arms = [arm(-1), arm(1)];

    const head = part(buildHead, [0, 0.755, 0]);

    // Sombra de contacto
    const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2),
        new THREE.ShaderMaterial({
            transparent: true, depthWrite: false,
            vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: 'varying vec2 v; void main(){ float d = length(v - 0.5) * 2.0; gl_FragColor = vec4(0.02, 0.02, 0.03, smoothstep(1.0, 0.1, d) * 0.6); }',
        })
    );
    shadow.position.y = 0.03;
    root.add(shadow);

    let gait = 0, walk = 0;
    /** speed 0..1 mezcla reposo y caminata */
    const animate = (dt, t, speed) => {
        walk += (speed - walk) * Math.min(1, dt * 7);
        gait += dt * (4 + walk * 6.5) * walk;
        const s = Math.sin(gait), c = Math.cos(gait);
        legs[0].rotation.x = s * 0.62 * walk;
        legs[1].rotation.x = -s * 0.62 * walk;
        arms[0].rotation.x = -s * 0.5 * walk;
        arms[1].rotation.x = s * 0.22 * walk - 0.12;
        arms[0].rotation.z = -0.12;
        arms[1].rotation.z = 0.16;
        const bob = Math.abs(c) * 0.026 * walk, br = Math.sin(t * 1.9) * 0.006;
        body.position.y = 0.36 + bob;
        body.rotation.z = s * 0.03 * walk;
        body.scale.y = 1 + br;
        cape.position.y = 0.69 + bob + br;
        cape.rotation.x = 0.05 + walk * 0.13 + Math.sin(t * 2.3) * 0.02;
        arms[0].position.y = arms[1].position.y = 0.665 + bob;
        head.position.y = 0.755 + bob + br * 1.5;
        head.rotation.y = Math.sin(t * 0.6) * 0.14 * (1 - walk);
        head.rotation.x = -0.13 * (1 - walk);
        head.rotation.z = Math.sin(t * 0.43) * 0.04;
    };
    animate(0.016, 0, 0);
    return { root, animate };
}

const capeMat = M.matte.clone();
capeMat.side = THREE.DoubleSide;
capeMat.onBeforeCompile = M.matte.onBeforeCompile;
capeMat.customProgramCacheKey = M.matte.customProgramCacheKey;

/** Lleva al hobbit por una curva: t 0..1 marca hasta dónde llegó */
export function createWalker(hobbit, points, y) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    let cur = 0, yaw = null;
    return {
        reset(t) { cur = t; yaw = null; },
        update(dt, time, target, endYaw, turn = 0) {
            const prev = cur;
            cur += (target - cur) * Math.min(1, dt * 3.2);
            const v = Math.abs(cur - prev) * curve.getLength() / Math.max(dt, 0.001);
            curve.getPointAt(Math.min(1, Math.max(0, cur)), a);
            curve.getTangentAt(Math.min(1, Math.max(0, cur)), b);
            const dir = target < cur - 0.004 ? -1 : 1;
            let want = Math.atan2(b.x * dir, b.z * dir);
            // Al detenerse mira a la cámara (o al ángulo pedido)
            if (v < 0.8 && endYaw != null) want = endYaw.isVector3 ? Math.atan2(endYaw.x - a.x, endYaw.z - a.z) + turn : endYaw;
            if (yaw == null) yaw = want;
            const d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
            yaw += d * Math.min(1, dt * 6);
            hobbit.root.position.set(a.x, y ? y(a.x, a.z) : a.y, a.z);
            hobbit.root.rotation.y = yaw;
            hobbit.animate(dt, time, Math.min(1, v / 1.1));
        },
        position: a,
    };
}
