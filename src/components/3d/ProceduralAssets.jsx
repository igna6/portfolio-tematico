import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';

// Ruido determinista simple para desplazar vértices orgánicamente
function hash3(x, y, z) {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
}

function displaceGeometry(geometry, amount = 0.08, seed = 1) {
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const n = (hash3(x + seed, y + seed, z + seed) - 0.5) * 2.0;
        pos.setXYZ(i, x + n * amount, y + n * amount * 0.5, z + n * amount);
    }
    geometry.computeVertexNormals();
    return geometry;
}

/**
 * 🌲 Bosque de pinos instanciado (2 draw calls totales para decenas de pinos)
 * Geometría compuesta: tronco cónico con textura rugosa + 3 niveles de follaje orgánico.
 */
export function InstancedPineForest({ trees = [], needleColor = '#1c3d22', trunkColor = '#3b2618', castShadow = false }) {
    const trunkRef = useRef();
    const foliage1Ref = useRef();
    const foliage2Ref = useRef();
    const foliage3Ref = useRef();

    const { trunkGeo, f1Geo, f2Geo, f3Geo, trunkMat, needleMat } = useMemo(() => {
        const tGeo = displaceGeometry(new THREE.CylinderGeometry(0.11, 0.24, 1.5, 7, 2), 0.02, 11);
        tGeo.translate(0, 0.75, 0);

        const c1 = displaceGeometry(new THREE.ConeGeometry(1.15, 1.8, 8, 2), 0.09, 23);
        c1.translate(0, 1.8, 0);

        const c2 = displaceGeometry(new THREE.ConeGeometry(0.9, 1.6, 8, 2), 0.08, 37);
        c2.translate(0, 2.75, 0);

        const c3 = displaceGeometry(new THREE.ConeGeometry(0.58, 1.35, 7, 2), 0.06, 53);
        c3.translate(0, 3.65, 0);

        const tMat = new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.94, metalness: 0.02 });
        const nMat = new THREE.MeshStandardMaterial({ color: needleColor, roughness: 0.86, metalness: 0.04 });

        return { trunkGeo: tGeo, f1Geo: c1, f2Geo: c2, f3Geo: c3, trunkMat: tMat, needleMat: nMat };
    }, [needleColor, trunkColor]);

    useEffect(() => {
        const dummy = new THREE.Object3D();
        const color = new THREE.Color();
        trees.forEach((t, i) => {
            const [x, y, z] = t.position;
            const s = t.scale ?? 1;
            const ry = t.rotation ? t.rotation[1] : (i * 1.618) % (Math.PI * 2);
            dummy.position.set(x, y, z);
            dummy.rotation.set(0, ry, 0);
            dummy.scale.setScalar(s);
            dummy.updateMatrix();

            trunkRef.current?.setMatrixAt(i, dummy.matrix);
            foliage1Ref.current?.setMatrixAt(i, dummy.matrix);
            foliage2Ref.current?.setMatrixAt(i, dummy.matrix);
            foliage3Ref.current?.setMatrixAt(i, dummy.matrix);

            // Variación sutil de tono por árbol
            const shade = 0.85 + hash3(x, z, i) * 0.3;
            color.set(needleColor).multiplyScalar(shade);
            foliage1Ref.current?.setColorAt(i, color);
            foliage2Ref.current?.setColorAt(i, color);
            foliage3Ref.current?.setColorAt(i, color);
        });

        [trunkRef, foliage1Ref, foliage2Ref, foliage3Ref].forEach((ref) => {
            if (ref.current) {
                ref.current.instanceMatrix.needsUpdate = true;
                if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
            }
        });
    }, [trees, needleColor]);

    useEffect(() => {
        return () => {
            trunkGeo.dispose();
            f1Geo.dispose();
            f2Geo.dispose();
            f3Geo.dispose();
            trunkMat.dispose();
            needleMat.dispose();
        };
    }, [trunkGeo, f1Geo, f2Geo, f3Geo, trunkMat, needleMat]);

    if (trees.length === 0) return null;

    return (
        <group>
            <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, trees.length]} castShadow={castShadow} receiveShadow />
            <instancedMesh ref={foliage1Ref} args={[f1Geo, needleMat, trees.length]} castShadow={castShadow} receiveShadow />
            <instancedMesh ref={foliage2Ref} args={[f2Geo, needleMat, trees.length]} castShadow={castShadow} receiveShadow />
            <instancedMesh ref={foliage3Ref} args={[f3Geo, needleMat, trees.length]} castShadow={castShadow} receiveShadow />
        </group>
    );
}

/**
 * 🪨 Rocas orgánicas instanciadas (1 draw call para todas las rocas de un bioma)
 */
export function InstancedRocks({ rocks = [], color = '#4c4f54' }) {
    const meshRef = useRef();

    const { geo, mat } = useMemo(() => {
        const g = displaceGeometry(new THREE.DodecahedronGeometry(0.65, 1), 0.16, 71);
        g.scale(1.2, 0.72, 1.0);
        g.translate(0, 0.25, 0);
        g.computeVertexNormals();
        const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.08 });
        return { geo: g, mat: m };
    }, [color]);

    useEffect(() => {
        const dummy = new THREE.Object3D();
        const tint = new THREE.Color();
        rocks.forEach((r, i) => {
            const [x, y, z] = r.position;
            const s = r.scale ?? 1;
            const rot = r.rotation ?? [0, i * 1.1, 0];
            dummy.position.set(x, y, z);
            dummy.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
            dummy.scale.set(s, s * (0.85 + (i % 3) * 0.12), s);
            dummy.updateMatrix();
            meshRef.current?.setMatrixAt(i, dummy.matrix);

            tint.set(color).multiplyScalar(0.85 + hash3(x, z, i) * 0.3);
            meshRef.current?.setColorAt(i, tint);
        });
        if (meshRef.current) {
            meshRef.current.instanceMatrix.needsUpdate = true;
            if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
        }
    }, [rocks, color]);

    useEffect(() => {
        return () => {
            geo.dispose();
            mat.dispose();
        };
    }, [geo, mat]);

    if (rocks.length === 0) return null;

    return <instancedMesh ref={meshRef} args={[geo, mat, rocks.length]} receiveShadow />;
}

/**
 * 🌾 Matas de pasto/helechos instanciadas (1 draw call total)
 */
export function InstancedGrass({ items = [], color = '#3b6b28' }) {
    const meshRef = useRef();

    const { geo, mat } = useMemo(() => {
        // 3 hojas cruzadas en una sola geometría simple
        const g = new THREE.ConeGeometry(0.18, 0.48, 5, 1);
        g.translate(0, 0.22, 0);
        const m = new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0.02 });
        return { geo: g, mat: m };
    }, [color]);

    useEffect(() => {
        const dummy = new THREE.Object3D();
        const tint = new THREE.Color();
        items.forEach((item, i) => {
            dummy.position.set(item.x, item.y ?? 0, item.z);
            dummy.rotation.set(0, item.rotation ?? 0, (hash3(item.x, item.z, i) - 0.5) * 0.22);
            const s = item.scale ?? 1;
            dummy.scale.set(s * 1.15, s, s * 1.15);
            dummy.updateMatrix();
            meshRef.current?.setMatrixAt(i, dummy.matrix);

            tint.set(color).multiplyScalar(0.8 + hash3(i, item.x, item.z) * 0.4);
            meshRef.current?.setColorAt(i, tint);
        });
        if (meshRef.current) {
            meshRef.current.instanceMatrix.needsUpdate = true;
            if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
        }
    }, [items, color]);

    useEffect(() => {
        return () => {
            geo.dispose();
            mat.dispose();
        };
    }, [geo, mat]);

    if (items.length === 0) return null;

    return <instancedMesh ref={meshRef} args={[geo, mat, items.length]} receiveShadow />;
}

/**
 * 🪨 Lajas de piedra del sendero instanciadas (1 draw call en vez de 10 clones .glb)
 */
export function InstancedStonePath({ stones = [], color = '#6b665e' }) {
    const meshRef = useRef();

    const { geo, mat } = useMemo(() => {
        const g = displaceGeometry(new THREE.CylinderGeometry(0.55, 0.62, 0.1, 7, 1), 0.05, 97);
        g.scale(1.25, 1, 0.88);
        g.computeVertexNormals();
        const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.05 });
        return { geo: g, mat: m };
    }, [color]);

    useEffect(() => {
        const dummy = new THREE.Object3D();
        stones.forEach((st, i) => {
            const [x, y, z] = st.position;
            const s = st.scale ?? 1;
            const ry = st.rotation ? st.rotation[1] : 0;
            dummy.position.set(x, y, z);
            dummy.rotation.set(0, ry, 0);
            dummy.scale.set(s, s, s);
            dummy.updateMatrix();
            meshRef.current?.setMatrixAt(i, dummy.matrix);
        });
        if (meshRef.current) {
            meshRef.current.instanceMatrix.needsUpdate = true;
        }
    }, [stones]);

    useEffect(() => {
        return () => {
            geo.dispose();
            mat.dispose();
        };
    }, [geo, mat]);

    if (stones.length === 0) return null;

    return <instancedMesh ref={meshRef} args={[geo, mat, stones.length]} receiveShadow />;
}

/**
 * 🌿 Helechos arqueados del bosque instanciados (Geometría compuesta de 5 frondas en 1 draw call)
 */
export function InstancedForestFerns({ ferns = [], color = '#245932' }) {
    const meshRef = useRef();

    const { geo, mat } = useMemo(() => {
        // Hoja arqueada con curvatura orgánica
        const g = new THREE.PlaneGeometry(0.18, 0.75, 2, 5);
        g.translate(0, 0.375, 0);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i);
            const t = y / 0.75;
            // Afinar punta y arquear hacia afuera
            pos.setX(i, pos.getX(i) * (1.0 - t * 0.78));
            pos.setZ(i, Math.pow(t, 1.8) * 0.34);
        }
        g.computeVertexNormals();
        const m = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.82,
            metalness: 0.04,
            side: THREE.DoubleSide
        });
        return { geo: g, mat: m };
    }, [color]);

    useEffect(() => {
        const dummy = new THREE.Object3D();
        const tint = new THREE.Color();
        const bladesPerFern = 5;
        let idx = 0;
        ferns.forEach((f, fi) => {
            const [fx, fy, fz] = f.position;
            const s = f.scale ?? 1;
            const baseRot = f.rotation ?? fi * 0.9;
            for (let b = 0; b < bladesPerFern; b++) {
                const angle = baseRot + (b / bladesPerFern) * Math.PI * 2;
                dummy.position.set(fx, fy, fz);
                dummy.rotation.set(0.35 + (b % 2) * 0.14, angle, 0);
                dummy.scale.setScalar(s * (0.85 + (b % 3) * 0.12));
                dummy.updateMatrix();
                meshRef.current?.setMatrixAt(idx, dummy.matrix);

                tint.set(color).multiplyScalar(0.8 + hash3(fx, fz, b) * 0.4);
                meshRef.current?.setColorAt(idx, tint);
                idx++;
            }
        });
        if (meshRef.current) {
            meshRef.current.instanceMatrix.needsUpdate = true;
            if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
        }
    }, [ferns, color]);

    useEffect(() => {
        return () => {
            geo.dispose();
            mat.dispose();
        };
    }, [geo, mat]);

    if (ferns.length === 0) return null;

    return <instancedMesh ref={meshRef} args={[geo, mat, ferns.length * 5]} receiveShadow />;
}

/**
 * 🪨 Monolito rúnico tallado con base escalonada, musgo de contacto y runa emisiva
 */
export function ProceduralRuneStone({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, glowColor = '#34d399' }) {
    const { bodyGeo, plinthGeo, mossGeo } = useMemo(() => {
        const b = displaceGeometry(new THREE.CylinderGeometry(0.28, 0.42, 1.85, 7, 4), 0.045, 131);
        b.scale(1.1, 1, 0.72);
        b.translate(0, 1.05, 0);

        const p = displaceGeometry(new THREE.CylinderGeometry(0.54, 0.65, 0.24, 8, 1), 0.03, 19);
        p.translate(0, 0.12, 0);

        const m = displaceGeometry(new THREE.TorusGeometry(0.46, 0.09, 6, 12), 0.025, 43);
        m.rotateX(Math.PI / 2);
        m.translate(0, 0.18, 0);

        return { bodyGeo: b, plinthGeo: p, mossGeo: m };
    }, []);

    useEffect(() => {
        return () => {
            bodyGeo.dispose();
            plinthGeo.dispose();
            mossGeo.dispose();
        };
    }, [bodyGeo, plinthGeo, mossGeo]);

    return (
        <group position={position} rotation={rotation} scale={scale}>
            <mesh geometry={plinthGeo} receiveShadow>
                <meshStandardMaterial color="#2b3330" roughness={0.94} metalness={0.08} />
            </mesh>
            <mesh geometry={bodyGeo} castShadow receiveShadow>
                <meshStandardMaterial color="#38423f" roughness={0.88} metalness={0.12} />
            </mesh>
            <mesh geometry={mossGeo} receiveShadow>
                <meshStandardMaterial color="#1d4d2f" roughness={0.95} metalness={0.02} />
            </mesh>
            {/* Grabado rúnico frontal emisivo */}
            <mesh position={[0, 1.18, 0.28]}>
                <boxGeometry args={[0.07, 0.62, 0.03]} />
                <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.32, 0.28]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.26, 0.06, 0.03]} />
                <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
        </group>
    );
}

/**
 * 🪵 Tocón viejo con raíces orgánicas y corteza rugosa (contacto realista con el suelo)
 */
export function ProceduralMossyStump({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) {
    const { trunkGeo, mossGeo, rootGeos } = useMemo(() => {
        const t = displaceGeometry(new THREE.CylinderGeometry(0.32, 0.44, 0.68, 9, 3), 0.035, 89);
        t.translate(0, 0.34, 0);

        const m = displaceGeometry(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 9, 1), 0.02, 5);
        m.translate(0, 0.68, 0);

        const roots = [0, 1.3, 2.7, 4.1, 5.2].map((ang, i) => {
            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(Math.cos(ang) * 0.34, 0.28, Math.sin(ang) * 0.34),
                new THREE.Vector3(Math.cos(ang) * 0.56, 0.09, Math.sin(ang) * 0.56),
                new THREE.Vector3(Math.cos(ang + 0.15) * 0.78, 0.0, Math.sin(ang + 0.15) * 0.78),
            ]);
            const rg = new THREE.TubeGeometry(curve, 6, 0.075 - i * 0.006, 5, false);
            rg.computeVertexNormals();
            return rg;
        });

        return { trunkGeo: t, mossGeo: m, rootGeos: roots };
    }, []);

    useEffect(() => {
        return () => {
            trunkGeo.dispose();
            mossGeo.dispose();
            rootGeos.forEach((g) => g.dispose());
        };
    }, [trunkGeo, mossGeo, rootGeos]);

    return (
        <group position={position} rotation={rotation} scale={scale}>
            <mesh geometry={trunkGeo} castShadow receiveShadow>
                <meshStandardMaterial color="#3c281a" roughness={0.94} metalness={0.02} />
            </mesh>
            <mesh geometry={mossGeo} receiveShadow>
                <meshStandardMaterial color="#2b5224" roughness={0.92} metalness={0.02} />
            </mesh>
            {rootGeos.map((rg, i) => (
                <mesh key={i} geometry={rg} receiveShadow>
                    <meshStandardMaterial color="#342216" roughness={0.95} metalness={0.02} />
                </mesh>
            ))}
        </group>
    );
}

/**
 * 🪨 Estalactitas de caverna instanciadas para el techo de Moria (1 draw call)
 */
export function InstancedStalactites({ items = [], color = '#1c1f26' }) {
    const meshRef = useRef();

    const { geo, mat } = useMemo(() => {
        const g = displaceGeometry(new THREE.ConeGeometry(0.28, 1.9, 6, 3), 0.05, 211);
        g.rotateX(Math.PI);
        g.translate(0, -0.95, 0);
        const m = new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0.15 });
        return { geo: g, mat: m };
    }, [color]);

    useEffect(() => {
        const dummy = new THREE.Object3D();
        items.forEach((item, i) => {
            const [x, y, z] = item.position;
            const s = item.scale ?? 1;
            dummy.position.set(x, y, z);
            dummy.rotation.set(0, i * 1.3, 0);
            dummy.scale.set(s * 0.85, s, s * 0.85);
            dummy.updateMatrix();
            meshRef.current?.setMatrixAt(i, dummy.matrix);
        });
        if (meshRef.current) {
            meshRef.current.instanceMatrix.needsUpdate = true;
        }
    }, [items]);

    useEffect(() => {
        return () => {
            geo.dispose();
            mat.dispose();
        };
    }, [geo, mat]);

    if (items.length === 0) return null;

    return <instancedMesh ref={meshRef} args={[geo, mat, items.length]} />;
}
