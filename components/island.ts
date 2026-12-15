import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cvBoard, stops } from '../content';
import { scenery } from './world/scenery';

export const hills = [
    [0, 0, 6.85, 5.55, 0.28],
    [-0.8, -2.9, 3.1, 2.15, 1.05],
    [-0.65, -3.45, 1.86, 1.47, 1.83],
    [-4.5, -3, 1.53, 1.48, 0.95],
    [2.9, -3.15, 1.7, 1.43, 0.92],
];
export function height(x: number, z: number) {
    let h = 0;
    for (const [cx, cz, w, d, y] of hills) {
        const t = Math.hypot((x - cx) / w, (z - cz) / d);
        h = Math.max(h, T.MathUtils.smoothstep(1.12 - t, 0, 0.27) * y);
    }
    return h;
}

// Follow the visible stair treads instead of the hill underneath them.
export function walkingHeight(x: number, z: number) {
    const ground = Math.max(0.28, height(x, z));
    const stairs = 0.41 + T.MathUtils.clamp((-z - 0.9) / 0.19, 0, 11) * 0.132;
    const blend = 1 - T.MathUtils.smoothstep(Math.abs(x + 0.65), 0.36, 0.58);
    if (z > -0.8 || z < -3.1) return ground;
    return T.MathUtils.lerp(ground, Math.max(ground + 0.04, stairs), blend);
}

export function island(full: boolean) {
    const scene = new T.Group(),
        land = new T.Group();
    const anim: ((time: number) => void)[] = [];
    let seed = 127;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tau = Math.PI * 2;
    const red = 0xe84b28,
        white = 0xfff3d6,
        navy = 0x213b43,
        yellow = 0xffb52d,
        wood = 0x925335,
        teal = 0x027071;
    const paints = new Map<number, T.MeshStandardMaterial>();
    function mesh(
        g: T.BufferGeometry,
        c: number,
        x: number,
        y: number,
        z: number,
        parent: T.Object3D = land,
    ) {
        if (!paints.has(c))
            paints.set(
                c,
                new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.91 }),
            );
        const obj = new T.Mesh(g, paints.get(c));
        obj.position.set(x, y, z);
        parent.add(obj);
        obj.castShadow = obj.receiveShadow = true;
        return obj;
    }
    const box = (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        c: number,
        p?: T.Object3D,
    ) => mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p);
    const cyl = (
        x: number,
        y: number,
        z: number,
        top: number,
        bottom: number,
        h: number,
        c: number,
        n = 12,
        p?: T.Object3D,
    ) => mesh(new T.CylinderGeometry(top, bottom, h, n), c, x, y, z, p);
    function stone(x: number, y: number, z: number, s: number, c: number, p?: T.Object3D) {
        const obj = mesh(new T.DodecahedronGeometry(s, 0), c, x, y, z, p);
        obj.rotation.set(rand(), rand(), rand());
        return obj;
    }
    function line(a: number[], b: number[], r: number, c: number, p?: T.Object3D) {
        const v = new T.Vector3(...a),
            u = new T.Vector3(...b).sub(v),
            m = v.addScaledVector(u, 0.5);
        const bar = cyl(m.x, m.y, m.z, r, r, u.length(), c, 6, p);
        bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u.normalize());
        return bar;
    }
    function group(x: number, y: number, z: number, p: T.Object3D = land) {
        const g = new T.Group();
        g.position.set(x, y, z);
        p.add(g);
        return g;
    }
    // Faceted shorelines share the same outline between successive strata.
    function shelf(x: number, z: number, w: number, d: number, layers: number[][]) {
        const n = 42;
        const outline = Array.from({ length: n }, (_, i) => {
            const a = (tau * i) / n,
                r = 1 + rand() * 0.075 + 0.035 * Math.sin(a * 5);
            return [Math.cos(a) * w * r, Math.sin(a) * d * r];
        });
        for (let k = 1; k < layers.length; k++) {
            const [y, s, c] = layers[k],
                [by, bs] = layers[k - 1],
                points: number[] = [];
            const v = (i: number, b = false) => [
                outline[i % n][0] * (b ? bs : s),
                b ? by : y,
                outline[i % n][1] * (b ? bs : s),
            ];
            for (let i = 0; i < n; i++) {
                points.push(
                    ...v(i, true),
                    ...v(i),
                    ...v(i + 1),
                    ...v(i, true),
                    ...v(i + 1),
                    ...v(i + 1, true),
                );
                if (k === layers.length - 1) points.push(0, y, 0, ...v(i + 1), ...v(i));
            }
            const geo = new T.BufferGeometry();
            geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
            geo.computeVertexNormals();
            mesh(geo, c, x, 0, z);
        }
    }
    shelf(0, 0, 8.55, 7.3, [
        [-1.58, 0.88],
        [-1.4, 0.96, 0x084659],
        [-0.55, 1, 0x087685],
        [-0.34, 1, 0x119caa],
        [-0.24, 0.99, 0x30c1c3],
        [-0.23, 0.87, 0x6cd7cc],
    ]);
    shelf(0, 0, 7.05, 5.86, [
        [-0.25, 1.04],
        [-0.15, 1.01, 0xfff3d0],
        [0.05, 0.968, 0xf4d193],
        [0.26, 0.92, 0x9eae48],
        [0.28, 0.91, 0xa7c35b],
    ]);
    for (const [x, z, w, d, h] of hills.slice(1))
        shelf(x, z, w, d, [
            [0.18, 1.05],
            [h - 0.22, 0.98, 0x967455],
            [h - 0.08, 0.95, 0xbb9667],
            [h, 0.91, 0x92b246],
        ]);
    for (let i = 0; i < 185; i++) {
        const a = rand() * tau,
            k = 0.87 + rand() * 0.105;
        box(
            Math.sin(a) * 8.45 * k,
            -0.217,
            Math.cos(a) * 7.2 * k,
            rand() * 0.31 + 0.04,
            0.015,
            0.035,
            rand() < 0.6 ? 0xc5f7e9 : 0x3bb5b3,
        );
    }
    for (let i = 0; i < 68; i++) {
        const a = rand() * tau,
            k = 0.97 + 0.15 * rand();
        if (Math.sin(a) > 0.15 && Math.sin(a) < 0.6 && Math.cos(a) > 0.5) continue;
        stone(
            Math.sin(a) * 6.84 * k,
            -0.14,
            Math.cos(a) * 5.69 * k,
            rand() * 0.38 + 0.09,
            [0x697572, 0x94927e, 0xc3ac8c][i % 3],
        );
    }
    function pine(x: number, z: number, s: number) {
        const y = Math.max(0.28, height(x, z));
        cyl(x, y + 0.28 * s, z, 0.058 * s, 0.082 * s, 0.6 * s, wood, 6);
        const col = [0x135843, 0x167358, 0x326739, 0x277859, 0x194d43][Math.floor(rand() * 5)];
        for (let i = 0; i < 3; i++)
            cyl(x, y + (0.68 + i * 0.33) * s, z, 0.01, (0.48 - i * 0.07) * s, 0.95 * s, col, 7);
    }
    const paths = [
        [-5.25, 0.35],
        [-3.9, 0.55],
        [-2.65, 1.09],
        [-1.7, 1.63],
        [0.2, 1.95],
        [1.9, 1.78],
        [3.6, 1.25],
        [4.8, 0.48],
    ];
    function road(ps: number[][], w = 0.35) {
        const curve = new T.CatmullRomCurve3(ps.map(([x, z]) => new T.Vector3(x, 0, z)));
        const list = curve.getPoints(55);
        for (let j = 1; j < list.length; j++) {
            const a = list[j - 1],
                b = list[j];
            const tile = box(
                (a.x + b.x) / 2,
                0.304,
                (a.z + b.z) / 2,
                w,
                0.033,
                a.distanceTo(b) + 0.095,
                0xf1cd88,
            );
            tile.rotation.y = Math.atan2(a.x - b.x, a.z - b.z);
        }
    }
    road(paths, 0.46);
    road(
        [
            [-0.25, 2],
            [-0.82, 1],
            [-0.55, 0.1],
            [-0.69, -1.15],
        ],
        0.37,
    );
    road([
        [1.9, 1.8],
        [2, 2.35],
        [1.65, 3.5],
        [1.4, 5.5],
    ]);
    for (let i = 0; i < 12; i++) {
        const z = -0.9 - i * 0.19;
        const y = walkingHeight(-0.65, z) - 0.075;
        box(-0.65, y, z, 0.8, 0.15, 0.225, i % 2 ? 0xffde9e : 0xeac087);
    }
    for (let i = 0; i < 190; i++) {
        const x = rand() * 13 - 6.5,
            z = rand() * 10 - 5.1;
        if (
            Math.hypot(x / 6.4, z / 5.35) > 1 ||
            stops.some((a) => Math.hypot(x - a.x, z - a.z) < 1.12) ||
            paths.some(([a, b]) => Math.hypot(x - a, z - b) < 1.02) ||
            Math.abs(x) < 1.32 ||
            (x > 1.05 && x < 2.35 && z > 1)
        )
            continue;
        if (i % 3 === 0) stone(x, height(x, z), z, 0.13 + rand() * 0.22, 0x639545);
        else pine(x, z, 0.34 + rand() * 0.74);
    }
    for (let i = 0; i < 200; i++) {
        const x = rand() * 12 - 6,
            z = rand() * 9 - 4.5;
        if (Math.hypot(x / 6.3, z / 5.15) < 1)
            box(x, height(x, z) + 0.025, z, 0.05, 0.07, 0.05, i % 3 === 0 ? white : yellow);
    }
    const board = group(cvBoard.x, height(cvBoard.x, cvBoard.z), cvBoard.z);
    board.rotation.y = 0.52;
    for (const side of [-1, 1]) box(side * 0.31, 0.55, 0, 0.08, 1.2, 0.1, wood, board);
    const glass = box(0, 0.85, 0.14, 0.82, 0.8, 0.025, white, board);
    glass.material = new T.MeshStandardMaterial({
        color: 0x91efff,
        opacity: 0.22,
        transparent: true,
        roughness: 0.08,
    });
    board.updateWorldMatrix(true, false);
    scene.attach(glass);
    box(0, 0.85, 0, 0.92, 0.86, 0.12, navy, board);
    box(0, 1.31, 0, 1.04, 0.09, 0.26, red, board);
    box(0, 0.85, 0.07, 0.68, 0.73, 0.03, white, board);
    box(-0.16, 1.03, 0.09, 0.18, 0.18, 0.02, teal, board);
    for (let i = 0; i < 5; i++)
        box(i < 2 ? 0.12 : 0, 1.08 - i * 0.12, 0.09, i < 2 ? 0.23 : 0.49, 0.04, 0.02, navy, board);

    // A striped beacon, lantern gallery, catwalk and keeper's house.
    const tower = group(-0.65, 1.83, -3.45);
    cyl(0, 0.1, 0, 0.99, 1.06, 0.22, navy, 16, tower);
    for (let i = 0; i < 5; i++)
        cyl(
            0,
            0.52 + i * 0.68,
            0,
            0.736 - i * 0.062,
            0.8 - i * 0.062,
            0.68,
            i % 2 ? red : white,
            16,
            tower,
        );
    for (let i = 0; i < 3; i++)
        box(0, 0.49 + 1.33 * i, 0.77 - 0.12 * i, 0.23, 0.4, 0.066, navy, tower);
    cyl(0, 3.65, 0, 0.78, 0.54, 0.19, navy, 16, tower);
    cyl(0, 3.78, 0, 0.79, 0.79, 0.1, white, 16, tower);
    for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12;
        cyl(Math.cos(a) * 0.74, 3.98, Math.sin(a) * 0.74, 0.018, 0.018, 0.33, navy, 5, tower);
    }
    mesh(new T.TorusGeometry(0.74, 0.025, 5, 24), navy, 0, 4.15, 0, tower).rotation.x = Math.PI / 2;
    cyl(0, 4.24, 0, 0.43, 0.43, 0.87, 0xffca47, 10, tower);
    for (let i = 0; i < 8; i++)
        cyl(
            0.44 * Math.cos((i * tau) / 8),
            4.24,
            0.44 * Math.sin((i * tau) / 8),
            0.035,
            0.035,
            0.9,
            navy,
            6,
            tower,
        );
    cyl(0, 4.74, 0, 0.53, 0.61, 0.16, navy, 16, tower);
    cyl(0, 5, 0, 0.07, 0.66, 0.43, red, 16, tower);
    cyl(0, 5.4, 0, 0.025, 0.035, 0.52, navy, 6, tower);
    stone(0, 5.69, 0, 0.09, yellow, tower);
    const lamp = group(-0.65, 6.12, -3.45, scene);
    cyl(0, 0, 0.46, 0.115, 0.115, 0.06, 0xfff9a2, 8, lamp).rotation.x = Math.PI / 2;
    anim.push((t) => (lamp.rotation.y = t * 1.42));
    const panes: T.Mesh[] = [];
    function house(x: number, z: number, s: number, roof: number, c: number, angle: number) {
        const g = group(x, height(x, z), z);
        g.rotation.y = angle;
        g.scale.setScalar(s);
        box(0, 0.51, 0, 1.5, 1.02, 1.1, c, g);
        for (const k of [-1, 1]) {
            box(0, 1.22, 0.343 * k, 1.78, 0.116, 0.88, roof, g).rotation.x = k * 0.603;
            box(0.785, 0.58, 0, 0.04, 0.41, 0.42, navy, g);
            panes.push(box(0.44 * k, 0.55, 0.559, 0.29, 0.34, 0.045, navy, g));
            box(0.44 * k, 0.55, 0.59, 0.03, 0.33, 0.02, white, g);
            box(0.44 * k, 0.55, 0.59, 0.28, 0.03, 0.02, white, g);
        }
        cyl(0, 1.02, 0, 0.55, 0.55, 1.5, c, 3, g).rotation.z = Math.PI / 2;
        box(0, 0.37, 0.575, 0.345, 0.74, 0.08, wood, g);
        box(0.5, 1.5, -0.15, 0.22, 0.6, 0.23, wood, g);
        return g;
    }
    const market = house(-3.4, 1.65, 1.04, red, white, 0.25);
    for (let i = 0; i < 8; i++)
        box(-0.7 + i * 0.2, 0.91, 0.78, 0.2, 0.105, 0.52, i % 2 ? white : red, market).rotation.x =
            0.34;
    const hospital = house(4.9, -0.85, 1.08, teal, white, -0.5);
    box(0, 1.03, 0.79, 0.68, 0.54, 0.08, white, hospital);
    box(0, 1.03, 0.85, 0.38, 0.114, 0.05, red, hospital);
    box(0, 1.03, 0.86, 0.114, 0.38, 0.05, red, hospital);
    house(-5.35, -0.55, 0.81, 0x873726, 0xffc55e, 0.72);
    house(2.75, -3.15, 0.84, red, white, -0.4);
    house(4.65, 2.5, 0.79, red, 0xffd487, -0.5);
    house(-0.45, 3.25, 0.72, teal, white, 0.24);
    house(2.65, 3.65, 0.62, red, white, -0.42);
    const shop = house(-2.66, 3.55, 0.68, teal, 0xffd999, 0.36);
    for (let i = 0; i < 6; i++)
        box(
            -0.625 + i * 0.25,
            0.97,
            0.74,
            0.25,
            0.09,
            0.45,
            i % 2 ? white : teal,
            shop,
        ).rotation.x = 0.36;
    const radio = group(-4.4, 0.95, -3.1);
    for (const k of [-1, 1]) {
        line([k * 0.4, 0, 0], [0, 2.77, 0], 0.071, red, radio);
        for (let i = 0; i < 4; i++)
            line(
                [k * (0.38 - i * 0.077), i * 0.52, 0],
                [-k * (0.29 - i * 0.077), (i + 1) * 0.52, 0],
                0.045,
                white,
                radio,
            );
    }
    stone(0, 2.82, 0, 0.15, red, radio);
    const mill = group(1.55, 0.28, 0.15);
    cyl(0, 0.98, 0, 0.31, 0.59, 1.96, white, 10, mill);
    cyl(0, 2.25, 0, 0.03, 0.56, 0.7, red, 10, mill);
    box(0, 0.4, 0.51, 0.34, 0.8, 0.1, wood, mill);
    const rotor = group(1.55, 2.19, 0.74, scene);
    stone(0, 0, 0, 0.158, yellow, rotor);
    for (let i = 0; i < 4; i++) {
        const blade = group(0, 0, 0, rotor);
        blade.rotation.z = (tau * i) / 4;
        box(0, 0.68, 0, 0.065, 1.36, 0.052, wood, blade);
        box(0.12, 0.9, 0, 0.22, 0.93, 0.045, white, blade);
        for (let j = 0; j < 5; j++)
            box(0.12, 0.5 + j * 0.19, 0.03, 0.24, 0.023, 0.025, wood, blade);
    }
    anim.push((t) => (rotor.rotation.z = -t * 0.54));
    for (let j = 0; j < 12; j++) {
        const z = 4.65 + j * 0.195;
        box(1.45, 0.18, z, 0.92, 0.13, 0.178, j % 2 ? 0xb57340 : 0xb88151);
        if (j % 5 === 0)
            for (const side of [-1, 1])
                cyl(1.45 + side * 0.44, 0.11, z, 0.077, 0.077, 0.83, wood, 7);
    }
    function yacht(x: number, z: number, s: number) {
        const g = group(x, -0.16, z, scene);
        g.scale.setScalar(s);
        g.rotation.y = -0.45;
        const hull = cyl(0, 0.08, 0, 0.72, 0.56, 0.32, red, 8, g);
        hull.scale.z = 0.42;
        cyl(0, 0.27, 0, 0.74, 0.74, 0.08, white, 8, g).scale.z = 0.42;
        box(0, 0.99, 0, 0.04, 1.42, 0.04, wood, g);
        for (const k of [-1, 1]) {
            const geo = new T.BufferGeometry();
            geo.setAttribute(
                'position',
                new T.Float32BufferAttribute(
                    [0.04 * k, 1.64, 0, k * 0.62, 0.42, 0, k * 0.04, 0.42, 0],
                    3,
                ),
            );
            geo.computeVertexNormals();
            const sail = mesh(geo, k === 1 ? white : yellow, 0, 0, 0, g);
            sail.material.side = T.DoubleSide;
        }
        anim.push((t) => {
            g.rotation.z = 0.057 * Math.sin(t * 2 + x);
            g.position.y = -0.16 + Math.sin(t * 1.6) * 0.042;
        });
    }
    yacht(-2.32, 6.22, 0.96);
    yacht(6.58, 3.79, 0.72);
    // A striped balloon with a small woven basket.
    const balloon = group(5.61, 4.05, -3.95, scene);
    for (let i = 0; i < 12; i++)
        mesh(
            new T.SphereGeometry(0.8, 4, 10, (i * tau) / 12, tau / 12 + 0.001),
            i % 2 ? white : red,
            0,
            0,
            0,
            balloon,
        ).scale.y = 1.16;
    cyl(0, -0.88, 0, 0.46, 0.205, 0.43, red, 12, balloon);
    for (const x of [-0.16, 0.16]) line([x, -1.06, 0], [x, -1.41, 0], 0.019, navy, balloon);
    box(0, -1.48, 0, 0.39, 0.3, 0.35, wood, balloon);
    anim.push((t) => {
        balloon.position.y = 4.25 + 0.22 * Math.sin(t * 0.73);
        balloon.rotation.y = t * 0.23;
    });
    for (let j = 0; j < 6; j++) {
        const g = group(0, 0, 0, scene);
        for (const k of [-1, 1]) line([0, 0, 0], [0.24 * k, 0.1, 0.08], 0.027, navy, g);
        anim.push((t) => {
            const a = t * 0.17 + j * 0.32;
            g.position.set(
                Math.sin(a) * 6.25,
                5.3 + 0.32 * Math.sin(t * 2 + j) - j * 0.245,
                Math.cos(a) * 3.25,
            );
            g.rotation.y = a + 1.57;
            g.rotation.x = 0.18 * Math.sin(t * 4 + j);
        });
    }
    const walker = group(0, 0, 0, scene);
    const updateScenery = full
        ? scenery({ scene, walker, panes, box, cyl, group, pine, height: walkingHeight })
        : undefined;
    // Bake stationary architecture into one draw call, retaining per-face colors.
    land.updateMatrixWorld(true);
    const geos: T.BufferGeometry[] = [];
    land.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return;
        const g: T.BufferGeometry = obj.geometry.index
            ? obj.geometry.toNonIndexed()
            : obj.geometry.clone();
        g.applyMatrix4(obj.matrixWorld);
        g.deleteAttribute('uv');
        const colors = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < colors.length; i += 3) obj.material.color.toArray(colors, i);
        g.setAttribute('color', new T.BufferAttribute(colors, 3));
        geos.push(g);
        obj.geometry.dispose();
    });
    const terrain = new T.Mesh(
        mergeGeometries(geos),
        new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }),
    );
    terrain.receiveShadow = terrain.castShadow = true;
    scene.add(terrain);
    geos.forEach((g) => g.dispose());
    const arms = [-1, 1].map((k) => {
        const arm = group(0.247 * k, 0.635, 0, walker);
        box(0, -0.165, 0, 0.13, 0.33, 0.2, yellow, arm);
        return arm;
    });
    const legs = [-1, 1].map((k) => {
        const leg = group(k * 0.115, 0.35, 0, walker);
        box(0, -0.155, 0, 0.165, 0.29, 0.17, navy, leg);
        box(0, -0.295, 0.03, 0.18, 0.105, 0.25, wood, leg);
        return leg;
    });
    cyl(0, 0.48, 0, 0.21, 0.24, 0.42, yellow, 8, walker);
    box(0, 0.52, -0.22, 0.32, 0.34, 0.15, teal, walker);
    const head = group(0, 0.86, 0, walker);
    box(0, 0, 0, 0.46, 0.41, 0.435, 0xc78152, head);
    box(0, 0.03, -0.14, 0.48, 0.25, 0.18, navy, head);
    for (const k of [-1, 1]) {
        box(k * 0.108, 0.01, 0.22, 0.047, 0.064, 0.02, navy, head);
        box(0.063 * k, 0.61, 0.225, 0.022, 0.16, 0.018, white, walker);
        box(0, -0.35, 0.03, 0.19, 0.046, 0.26, white, legs[k === 1 ? 1 : 0]);
    }
    cyl(0, 0.24, 0, 0.22, 0.372, 0.21, red, 12, head);
    box(0, 0.14, 0.205, 0.44, 0.052, 0.24, red, head);
    box(0, 0.675, -0.133, 0.46, 0.16, 0.28, yellow, walker);
    const wings = group(0, 0.72, -0.16, walker);
    for (const k of [-1, 1]) {
        const edge = [k * 1.53, 0.25, -0.62],
            nose = [0, 0.03, 0.74],
            tail = [0, 0, -0.48],
            crease = [k * 0.95, 0.08, -0.35];
        for (const [a, b, c, color] of [
            [nose, crease, edge, red],
            [nose, tail, crease, white],
        ] as const) {
            const geo = new T.BufferGeometry();
            geo.setAttribute(
                'position',
                new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...b], 3),
            );
            geo.computeVertexNormals();
            mesh(geo, color, 0, 0, 0, wings);
        }
        line(nose, edge, 0.027, navy, wings);
        line([0, -0.14, -0.1], crease, 0.018, wood, wings);
    }
    wings.visible = false;
    walker.visible = false;
    return { scene, walker, legs, arms, wings, head, anim, updateScenery };
}
