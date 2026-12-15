import * as T from 'three';
import { bridges, isles, landmarks, guide, keeper, chest, lab, tokens, type Ride } from './atlas';

type Kit = {
    scene: T.Group;
    walker: T.Group;
    panes: T.Mesh[];
    box: (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        color: number,
        parent?: T.Object3D,
    ) => T.Mesh;
    cyl: (
        x: number,
        y: number,
        z: number,
        top: number,
        bottom: number,
        h: number,
        color: number,
        n?: number,
        parent?: T.Object3D,
    ) => T.Mesh;
    group: (x: number, y: number, z: number, parent?: T.Object3D) => T.Group;
    pine: (x: number, z: number, s: number) => void;
    height: (x: number, z: number) => number;
};
const ink = 0x193549,
    cream = 0xfff0cc,
    coral = 0xe85030,
    gold = 0xffbe37,
    blue = 0x087a82,
    wood = 0x905237;
export function scenery({ scene, walker, box, cyl, group, pine, height, panes }: Kit) {
    const lights = new T.MeshBasicMaterial({ color: 0x65c6d5 });
    function windowPane(mesh: T.Mesh) {
        mesh.material = lights;
        scene.attach(mesh);
    }
    panes.forEach(windowPane);
    for (const { x, z, rx, rz } of isles.slice(1)) {
        const base = group(x, 0, z);
        for (const [y, r, h, color] of [
            [-0.02, 1.09, 0.25, 0xf7b565],
            [0.13, 1.05, 0.13, 0xffe29a],
            [0.23, 1, 0.1, 0x9cbd56],
        ]) {
            cyl(0, y, 0, r - 0.04, r + 0.04, h, color, 22, base).scale.set(rx, 1, rz);
        }
        for (const side of [-1, 1]) {
            pine(x + side * 1.46, z - 1.06, 0.89);
            pine(x + side * 1.78, z - 0.5, 0.6);
            box(1.42 * side, 0.42, 0.9, 0.55, 0.28, 0.55, blue, base);
            cyl(1.42 * side, 0.73, 0.9, 0.35, 0.31, 0.42, 0x5a963e, 7, base);
        }
        box(0, 0.29, 0.93, 0.68, 0.04, 1.4, 0xffd88d, base);
    }
    for (const [a, b, u, v] of bridges) {
        const length = Math.hypot(u - a, v - b),
            count = Math.ceil(length / 0.23);
        const bridge = group(a, 0, b);
        bridge.rotation.y = Math.atan2(u - a, v - b);
        for (let i = 0; i <= count; i++) {
            const d = (length * i) / count;
            box(
                0,
                0.22,
                d,
                1.22,
                0.13,
                length / count - 0.012,
                i % 3 ? 0xc78451 : 0xebac64,
                bridge,
            );
            if (i % 4 === 0 || i === count)
                for (const k of [-1, 1]) {
                    cyl(0.59 * k, 0.18, d, 0.059, 0.07, 0.94, wood, 7, bridge);
                    cyl(0.59 * k, 0.63, d, 0.067, 0.067, 0.08, cream, 7, bridge);
                }
        }
        for (const k of [-1, 1]) box(0.59 * k, 0.53, length / 2, 0.04, 0.05, length, wood, bridge);
    }
    const [home, skill, office, school, city, mail] = landmarks.map((p) => group(p.x, 0.28, p.z));
    box(0, 0.47, 0, 1.36, 0.94, 1.18, cream, home);
    for (const k of [-1, 1])
        box(0.4 * k, 1.16, 0, 0.99, 0.12, 1.47, coral, home).rotation.z = -k * 0.54;
    box(0, 0.3, 0.6, 0.32, 0.6, 0.06, blue, home);
    box(0.42, 1.24, -0.28, 0.24, 0.62, 0.24, wood, home);
    box(0, 0.55, 0, 1.78, 1.1, 1.26, blue, skill);
    box(0, 1.15, 0, 2, 0.15, 1.43, cream, skill);
    box(0, 1.66, 0, 1.32, 0.84, 0.15, ink, skill);
    for (let i = 0; i < 4; i++)
        box(
            -0.18 + (i % 2) * 0.15,
            1.9 - i * 0.16,
            0.09,
            0.59 - i * 0.05,
            0.065,
            0.05,
            i % 2 ? gold : 0x70ffcc,
            skill,
        );
    for (const k of [-1, 0, 1]) {
        const floors = k === 0 ? 5 : k === 1 ? 3 : 2;
        for (let j = 0; j < floors; j++) {
            box(0.69 * k, 0.32 + j * 0.58, 0, 0.64, 0.58, 1.12, j % 2 ? ink : blue, office);
            windowPane(box(0.69 * k, 0.36 + j * 0.58, 0.57, 0.49, 0.31, 0.035, cream, office));
            box(0.69 * k, 0.6 + j * 0.58, 0, 0.72, 0.08, 1.2, cream, office);
        }
        box(k * 0.79, 0.65, 0, 0.78, 1.3, 1.2, k ? coral : cream, school);
        const h = k === 0 ? 2.55 : 1.72 + k * 0.37;
        box(k * 0.8, h / 2, 0, 0.77, h, 1.13, [gold, blue, coral][k + 1], city);
        box(k * 0.8, h, 0, 0.85, 0.12, 1.22, cream, city);
        for (let j = 0.4; j < h; j += 0.45)
            windowPane(box(k * 0.8, j, 0.59, 0.53, 0.22, 0.05, blue, city));
    }
    for (let i = -2; i <= 2; i++) cyl(0.45 * i, 0.69, 0.71, 0.09, 0.12, 1.3, cream, 10, school);
    box(0, 1.36, 0, 2.6, 0.14, 1.75, cream, school);
    cyl(0, 1.66, 0, 0, 1.87, 0.54, coral, 4, school).rotation.y = Math.PI / 4;
    cyl(0, 2.23, 0, 0.03, 0.03, 0.86, ink, 8, school);
    box(0.26, 2.49, 0, 0.48, 0.27, 0.035, blue, school);
    for (let i = 0; i < 5; i++)
        cyl(
            0,
            0.26 + i * 0.52,
            0,
            0.62 - i * 0.061,
            0.68 - i * 0.061,
            0.52,
            i % 2 ? coral : cream,
            12,
            mail,
        );
    cyl(0, 2.63, 0, 0.57, 0.57, 0.14, ink, 12, mail);
    windowPane(cyl(0, 2.94, 0, 0.34, 0.34, 0.53, gold, 12, mail));
    cyl(0, 3.31, 0, 0.04, 0.57, 0.29, coral, 12, mail);
    box(0.78, 0.4, 0.65, 0.11, 0.8, 0.11, wood, mail);
    box(0.78, 0.86, 0.65, 0.42, 0.38, 0.54, coral, mail);
    box(0.78, 0.94, 0.93, 0.29, 0.055, 0.04, ink, mail);
    box(0.78, 0.82, 0.935, 0.23, 0.085, 0.035, cream, mail);
    for (const k of [-1, 1]) {
        windowPane(box(k * 0.43, 0.56, 0.6, 0.26, 0.28, 0.035, gold, home));
        windowPane(box(k * 0.46, 0.64, 0.64, 0.62, 0.55, 0.035, gold, skill));
        windowPane(box(k * 0.8, 0.72, 0.61, 0.48, 0.55, 0.035, gold, school));
    }
    for (const [x, z] of [
        [1.15, 3.64],
        [-1.3, 1.19],
        [-3.9, 0.93],
        [3.44, 0.78],
        [1.97, -4.23],
        [-9.78, 1.05],
        [9.85, 1.08],
        [1.95, 8.7],
        [2.02, -8.65],
        [8.48, 9.34],
    ]) {
        const y = height(x, z);
        cyl(x, y + 0.49, z, 0.036, 0.062, 0.98, ink, 7);
        windowPane(box(x, y + 1, z, 0.19, 0.26, 0.19, gold, scene));
        cyl(x, y + 1.19, z, 0, 0.21, 0.17, ink, 6);
    }
    // Combine all glowing cube faces into a single instanced draw.
    const panesToBatch = scene.children.filter(
        (o): o is T.Mesh<T.BoxGeometry> =>
            o instanceof T.Mesh && o.material === lights && o.geometry instanceof T.BoxGeometry,
    );
    const windows = new T.InstancedMesh(new T.BoxGeometry(), lights, panesToBatch.length);
    const sizeMatrix = new T.Matrix4();
    panesToBatch.forEach((o, i) => {
        const { width, height, depth } = o.geometry.parameters;
        o.updateMatrix();
        windows.setMatrixAt(
            i,
            sizeMatrix.copy(o.matrix).scale(new T.Vector3(width, height, depth)),
        );
        scene.remove(o);
        o.geometry.dispose();
    });
    scene.add(windows);
    const beam = new T.Mesh(
        new T.ConeGeometry(0.92, 7, 18, 1, true),
        new T.MeshBasicMaterial({
            color: 0xffe49c,
            transparent: true,
            depthWrite: false,
            opacity: 0,
            side: T.DoubleSide,
        }),
    );
    const beacon = group(-0.65, 6.1, -3.45, scene);
    beam.position.z = 3.5;
    beam.rotation.x = -Math.PI / 2;
    beacon.add(beam);
    const people = [guide, keeper].map(({ x, z }, i) => {
        const g = group(x, 0.3, z, scene);
        cyl(0, 0.34, 0, 0.17, 0.25, 0.45, i ? blue : coral, 8, g);
        box(0, 0.7, 0, 0.38, 0.35, 0.36, 0xb8734d, g);
        for (const k of [-1, 1]) {
            box(0.09 * k, 0.1, 0, 0.13, 0.2, 0.16, ink, g);
            box(0.09 * k, 0.71, 0.185, 0.04, 0.055, 0.021, ink, g);
        }
        cyl(0, 0.9, 0, 0.22, 0.32, 0.16, i ? gold : cream, 10, g);
        const arm = group(0.2, 0.52, 0, g);
        box(0.12, 0, 0, 0.29, 0.11, 0.14, i ? blue : coral, arm);
        return { arm, g };
    });
    // A cutaway room beneath the hatch, visible from the lab camera.
    const room = group(lab.x, -6.8, lab.z);
    box(0, -0.1, 0, 11, 0.2, 9, ink, room);
    box(0, 2, -1, 11, 7, 0.18, blue, room);
    for (let i = -3; i <= 3; i++) {
        box(i * 1.25, 1, -0.81, 1.04, 1.8, 0.22, ink, room);
        for (let j = 0; j < 6; j++)
            box(i * 1.25, 0.35 + j * 0.25, -0.68, 0.83, 0.06, 0.06, j % 3 ? blue : gold, room);
    }
    box(-0.64, 0.59, 0.32, 2.63, 0.1, 1.1, wood, room);
    box(-0.64, 1.12, 0.28, 1.48, 0.97, 0.14, ink, room);
    for (let i = 0; i < 5; i++)
        box(
            -0.92 + (i % 2) * 0.18,
            1.41 - i * 0.14,
            0.36,
            0.72 - i * 0.064,
            0.053,
            0.025,
            i % 2 ? cream : gold,
            room,
        );
    for (const k of [-1, 1]) box(-0.64 + k * 0.94, 0.29, 0.32, 0.09, 0.6, 0.68, wood, room);
    // A small hidden rubber duck rides the wake near the chest.
    const duck = group(-6.85, 0, 2.74, scene);
    cyl(0, 0.04, 0, 0.16, 0.12, 0.15, gold, 8, duck);
    box(0, 0.16, 0.1, 0.16, 0.16, 0.16, gold, duck);
    box(0, 0.15, 0.21, 0.12, 0.06, 0.08, coral, duck);
    const treasure = group(chest.x, 0.3, chest.z, scene);
    box(0, 0.18, 0, 0.63, 0.36, 0.44, wood, treasure);
    const lid = group(0, 0.36, -0.22, treasure);
    box(0, 0.06, 0.22, 0.67, 0.15, 0.47, gold, lid);
    box(0, 0.28, 0.23, 0.11, 0.14, 0.05, gold, treasure);
    const hatch = group(lab.x, height(lab.x, lab.z), lab.z, scene);
    cyl(0, 0.05, 0, 0.55, 0.61, 0.1, ink, 8, hatch);
    for (let i = -2; i <= 2; i++) box(0, 0.115, 0.14 * i, 0.7, 0.045, 0.06, gold, hatch);
    const collectibles = tokens.map(({ x, z, name }, i) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = ['#0c2435', '#122020', '#ffcd32'][i];
        ctx.beginPath();
        ctx.arc(64, 64, 59, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = i ? '#fff' : '#67e1ff';
        ctx.lineWidth = 6;
        ctx.stroke();
        if (!i) {
            for (let a = 0; a < 3; a++) {
                ctx.beginPath();
                ctx.ellipse(64, 64, 44, 17, (a * Math.PI) / 3, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.fillStyle = ctx.strokeStyle;
            ctx.beginPath();
            ctx.arc(64, 64, 7, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.textAlign = 'center';
            ctx.font = 'bold 62px sans-serif';
            ctx.fillStyle = i === 1 ? 'white' : '#17232c';
            ctx.fillText(i === 1 ? name[0] : 'JS', 64, 86);
        }
        const map = new T.CanvasTexture(canvas);
        map.colorSpace = T.SRGBColorSpace;
        const sprite = new T.Sprite(
            new T.SpriteMaterial({ map, transparent: true, depthWrite: false }),
        );
        sprite.scale.setScalar(0.65);
        sprite.position.set(x, 1, z);
        scene.add(sprite);
        return sprite;
    });
    const vehicles = {
        Bike: group(0, 0, 0, walker),
        Car: group(0, 0, 0, walker),
        Boat: group(0, 0, 0, walker),
    };
    const { Bike, Car, Boat } = vehicles;
    for (const k of [-1, 1]) {
        cyl(0, 0.02, k * 0.48, 0.25, 0.25, 0.09, ink, 14, Bike).rotation.z = Math.PI / 2;
        cyl(0, 0.02, k * 0.48, 0.16, 0.16, 0.1, cream, 14, Bike).rotation.z = Math.PI / 2;
        box(0, 0.16, k * 0.29, 0.07, 0.07, 0.61, coral, Bike).rotation.x = k * 0.59;
        box(0.46 * k, 0.29, 0, 0.11, 0.21, 1.58, coral, Car);
        box(0.44 * k, 0.1, 0, 0.13, 0.26, 1.68, cream, Boat);
        for (const j of [-1, 1])
            cyl(0.46 * k, 0, 0.5 * j, 0.21, 0.21, 0.17, ink, 10, Car).rotation.z = Math.PI / 2;
    }
    box(0, 0.34, 0.42, 0.07, 0.68, 0.07, ink, Bike);
    box(0, 0.65, 0.42, 0.57, 0.07, 0.07, ink, Bike);
    box(0, 0.13, 0, 0.94, 0.29, 1.65, coral, Car);
    box(0, 0.33, 0.56, 0.9, 0.24, 0.51, gold, Car);
    for (const k of [-1, 1]) box(0.31 * k, 0.32, 0.83, 0.15, 0.13, 0.04, cream, Car);
    cyl(0, 0, 0, 0.57, 0.41, 0.33, coral, 8, Boat).scale.z = 1.9;
    box(0, 0.13, -0.89, 0.42, 0.47, 0.29, ink, Boat);
    const trails = new T.InstancedMesh(
        new T.BoxGeometry(0.012, 0.012, 1),
        new T.MeshBasicMaterial({
            color: 0xecfcff,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
        }),
        12,
    );
    trails.frustumCulled = false;
    walker.add(trails);
    const dust = new T.InstancedMesh(
        new T.IcosahedronGeometry(0.044),
        new T.MeshBasicMaterial({ color: 0xffffff }),
        12,
    );
    const grass = new T.Color(0x81a63e),
        sand = new T.Color(0xffda91),
        foam = new T.Color(0xe2ffff);
    let lastRide: Ride | undefined;
    dust.frustumCulled = false;
    scene.add(dust);
    const dummy = new T.Object3D();
    return function update(
        t: number,
        night: number,
        ride: Ride,
        speed: number,
        found: number,
        unlocked: boolean,
        reduced: boolean,
        airborne: boolean,
    ) {
        lights.color.setRGB(0.035 + night, 0.15 + night * 0.54, 0.21 - night * 0.06);
        beam.material.opacity = night * 0.13;
        beacon.rotation.y = t * 1.42;
        people.forEach(({ arm, g }, i) => {
            arm.rotation.z = 1 + 0.47 * Math.sin(t * 5 + i);
            g.rotation.y = Math.atan2(
                walker.position.x - g.position.x,
                walker.position.z - g.position.z,
            );
        });
        duck.position.y = Math.sin(t * 2) * 0.04;
        duck.rotation.y = Math.sin(t);
        lid.rotation.x = unlocked ? -1.38 : 0;
        hatch.visible = unlocked;
        collectibles.forEach((s, i) => {
            s.visible = !(found & (1 << i));
            s.position.y = 1.08 + 0.14 * Math.sin(2 * t + i);
        });
        Bike.visible = ride === 'Bike';
        Car.visible = ride === 'Car';
        Boat.visible = ride === 'Boat';
        trails.visible = !reduced && airborne && speed > 3;
        if (trails.visible) {
            for (let i = 0; i < 12; i++) {
                const progress = (t * 2 + i * 0.31) % 1;
                dummy.position.set(
                    (i % 2 ? 1 : -1) * (1.52 + (i % 3) * 0.39),
                    0.4 + Math.sin(i * 41),
                    2 - 5 * progress,
                );
                dummy.scale.set(1, 1, Math.sin(progress * Math.PI) * speed * 0.14);
                dummy.updateMatrix();
                trails.setMatrixAt(i, dummy.matrix);
            }
            trails.instanceMatrix.needsUpdate = true;
        }
        dust.visible = !airborne && !reduced && walker.visible && speed > 0.25;
        if (dust.visible) {
            if (ride !== lastRide) {
                for (let i = 0; i < 12; i++)
                    dust.setColorAt(i, ride === 'Boat' ? foam : i % 3 ? sand : grass);
                dust.instanceColor!.needsUpdate = true;
                lastRide = ride;
            }
            for (let i = 0; i < 12; i++) {
                const age = (t * 2.1 + i / 12) % 1;
                dummy.position
                    .set(Math.sin(i * 52) * (0.16 + age * 0.38), age * 0.29, -age * 1.27 - 0.16)
                    .applyQuaternion(walker.quaternion)
                    .add(walker.position);
                dummy.scale.setScalar((1 - age) * 1.65);
                dummy.updateMatrix();
                dust.setMatrixAt(i, dummy.matrix);
            }
            dust.instanceMatrix.needsUpdate = true;
        }
    };
}
