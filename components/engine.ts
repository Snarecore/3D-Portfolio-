import * as T from 'three';
import { height, island, walkingHeight } from './island';
import { stops } from '../content';

export type Mode = 'overview' | 'walk' | 'fly' | 'race' | 'map';
export type Commands = {
    mode: Mode;
    selected: number;
    paused: boolean;
    reduce: boolean;
    reset: number;
    zoom: number;
    target: number;
    keys: Set<string>;
};
export type Flight = { rings: number; time: number; direction: number; distance: number };
export const gates = [
    [-0.55, 1.2],
    [-3.9, -1.3],
    [-2, -4.8],
    [3, -4.55],
    [5.95, 0.84],
    [1.3, 4.65],
];
const { sin, cos, atan2, hypot, max, min } = Math;
const cap = T.MathUtils.clamp;
export function startEngine(
    root: HTMLElement,
    world: boolean,
    c: Commands,
    events: {
        ready: () => void;
        near: (n: number) => void;
        race: (flight: Flight, done: boolean) => void;
    },
) {
    const renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: world ? 'high-performance' : 'default',
    });
    const canvas = renderer.domElement;
    root.prepend(canvas);
    const stage = new T.Scene(),
        camera = new T.PerspectiveCamera(32, 1, 0.08, 180);
    const { scene, walker, wings, legs, arms, anim } = island();
    stage.add(scene, new T.HemisphereLight(0xfff6e9, 0xffe0ce, 1.77));
    const sun = new T.DirectionalLight(0xfff1d2, 2.33);
    sun.position.set(-7, 14, 6);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
        left: -12,
        right: 12,
        top: 12,
        bottom: -12,
        near: 0.1,
        far: 45,
    });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.00038;
    sun.shadow.normalBias = 0.024;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    stage.add(sun);
    const ring = new T.Mesh(
        new T.TorusGeometry(1.05, 0.088, 9, 42),
        new T.MeshBasicMaterial({ color: 0xffb324 }),
    );
    stage.add(ring);
    const inner = new T.Mesh(
        new T.TorusGeometry(0.93, 0.026, 6, 42),
        new T.MeshBasicMaterial({ color: 0xfffcdb }),
    );
    ring.add(inner);
    const markerNodes = Array.from(root.querySelectorAll<HTMLElement>('[data-pin]'));
    const screen = markerNodes.map(() => new T.Vector2());
    const mini = root.querySelector<HTMLElement>('[data-you]');
    let width = 0,
        h = 0,
        visible = true,
        last = 0,
        frame = 0,
        t = 0,
        started = false,
        intro = 0;
    const resize = new ResizeObserver(() => {
        width = root.clientWidth;
        h = root.clientHeight;
        if (!width || !h) return;
        renderer.setPixelRatio(min(window.devicePixelRatio, world ? 1.65 : 2));
        renderer.setSize(width, h, false);
        camera.aspect = width / h;
        camera.updateProjectionMatrix();
    });
    resize.observe(root);
    const observer = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    observer.observe(root);
    let yaw = -0.23,
        pitch = 0.55,
        zoom = 1,
        drag = false,
        px = 0,
        py = 0,
        zoomPrev = c.zoom;
    const down = (e: PointerEvent) => {
        drag = true;
        px = e.clientX;
        py = e.clientY;
        canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
        if (!drag || c.paused || c.mode === 'map' || c.selected >= 0) return;
        yaw -= (e.clientX - px) * 0.007;
        pitch = cap(pitch + (e.clientY - py) * 0.006, 0.2, 1.38);
        px = e.clientX;
        py = e.clientY;
    };
    const up = () => (drag = false);
    function wheel(e: WheelEvent) {
        if (!world || c.paused) return;
        e.preventDefault();
        zoom = cap(zoom * Math.exp(e.deltaY * 0.0011), 0.49, 1.6);
    }
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('lostpointercapture', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    const focus = new T.Vector3(),
        goal = new T.Vector3(),
        pos = new T.Vector3(),
        projected = new T.Vector3();
    const w = walker.position;
    w.set(1.45, 0.28, 4.9);
    const velocity = new T.Vector2();
    let stride = 0;
    let prevMode: Mode = 'overview',
        reset = -1,
        vy = 0,
        jump = 0,
        near = -1,
        lastGate = 0,
        raceTime = 0,
        raceUpdate = 0,
        destination = -1;
    const pressed = (...keys: string[]) => keys.some((k) => c.keys.has(k));
    function tick(now: number) {
        frame = requestAnimationFrame(tick);
        if (!width || !h || !visible || document.hidden || now - last < (world ? 14 : 31)) return;
        const dt = min(0.07, (now - last) / 1000);
        last = now;
        const { mode, selected, reduce } = c;
        const overhead = mode === 'map',
            race = mode === 'race',
            flying = mode === 'fly' || race;
        const moving = mode === 'walk' || flying;
        if (c.reset !== reset || prevMode !== mode) {
            near = -1;
            velocity.set(0, 0);
            if (!moving || !['fly', 'walk'].includes(prevMode) || race) {
                yaw = moving ? 0 : -0.23;
                pitch = moving ? 0.48 : 0.55;
                zoom = 1;
            }
            if (race) {
                w.set(1.45, 4.1, 4.9);
                lastGate = 0;
                raceTime = 0;
                raceUpdate = 0;
            }
            if (!moving) walker.rotation.y = Math.PI;
            if (c.target >= 0 && moving) destination = c.target;
            else destination = -1;
            if (!moving || flying) {
                jump = 0;
                vy = 0;
            }
            prevMode = mode;
            reset = c.reset;
        }
        if (zoomPrev !== c.zoom) {
            zoom = cap(zoom * Math.pow(0.82, c.zoom - zoomPrev), 0.49, 1.6);
            zoomPrev = c.zoom;
        }
        if (!reduce && !c.paused) t += dt;
        if (!reduce || !started) anim.forEach((a) => a(t));
        const dist =
            (width / h < 1 ? 9.85 : 9.45) /
            Math.tan((camera.fov * Math.PI) / 360) /
            min(camera.aspect, 1.27);
        walker.visible = moving || overhead;
        wings.visible = flying || destination >= 0;
        ring.visible = race && lastGate < gates.length;
        intro =
            reduce || drag || moving || selected >= 0 || overhead ? 1 : min(1, intro + dt * 0.8);
        const opening = (1 - intro) ** 3;
        let angle = yaw + opening * 0.57,
            tilt = pitch + opening * 0.71,
            r = dist * zoom * (world ? 1.26 : 1.13) * (1 + opening * 0.16);
        goal.set(0, 1.17, 0);
        if (overhead) {
            tilt = 1.555;
            angle = 0;
            goal.y = 0;
            r = dist * 1.21;
        } else if (moving) {
            if (c.paused) velocity.set(0, 0);
            let speed = 0;
            if (!c.paused && selected < 0) {
                let dx = +pressed('d', 'arrowright') - +pressed('a', 'arrowleft');
                let dz = +pressed('s', 'arrowdown') - +pressed('w', 'arrowup');
                const mag = hypot(dx, dz);
                if (mag) {
                    dx /= mag;
                    dz /= mag;
                    destination = -1;
                    c.target = -1;
                }
                speed = (pressed('shift') ? 5.1 : 2.7) * (flying ? 1.32 : 1);
                let ux = cos(yaw) * dx + sin(yaw) * dz,
                    uz = -sin(yaw) * dx + cos(yaw) * dz;
                if (destination >= 0) {
                    const target = stops[destination],
                        gx = target.x - w.x,
                        gz = target.z + 1.26 - w.z,
                        ds = hypot(gx, gz);
                    if (ds < 0.15 || reduce) {
                        w.x = target.x;
                        w.z = target.z + 1.26;
                        destination = -1;
                        c.target = -1;
                        walker.rotation.y = Math.PI;
                    } else {
                        ux = gx / ds;
                        uz = gz / ds;
                        speed = min(ds / dt, 5.8);
                    }
                }
                const walking = !flying && destination < 0;
                if (walking) {
                    const response = reduce ? 1 : 1 - Math.exp(-dt * (mag ? 17 : 26));
                    velocity.x += (ux * speed - velocity.x) * response;
                    velocity.y += (uz * speed - velocity.y) * response;
                    if (!mag && velocity.lengthSq() < 0.0025) velocity.set(0, 0);
                }
                const prevX = w.x,
                    prevZ = w.z;
                w.x += (walking ? velocity.x : ux * speed) * dt;
                w.z += (walking ? velocity.y : uz * speed) * dt;
                const bound = hypot(w.x / (flying ? 8.12 : 6.63), w.z / (flying ? 6.72 : 5.45));
                if (bound > 1) {
                    w.x /= bound;
                    w.z /= bound;
                }
                if (walking) {
                    for (const stop of stops) {
                        const ax = w.x - stop.x,
                            az = w.z - stop.z,
                            d = hypot(ax, az),
                            minDist =
                                stop.place === 'Lighthouse'
                                    ? 1.13
                                    : stop.place === 'Pier'
                                      ? 0.58
                                      : 0.9;
                        if (d >= minDist) continue;
                        // Slide along the perimeter even on a nearly head-on approach.
                        const normal = d > 0.001 ? atan2(az, ax) : Math.PI / 2;
                        const tangent = velocity.y * cos(normal) - velocity.x * sin(normal);
                        const assist = mag
                            ? max(0, velocity.length() * 0.55 - Math.abs(tangent))
                            : 0;
                        const slide = normal + ((tangent < 0 ? -1 : 1) * assist * dt) / minDist;
                        w.x = stop.x + cos(slide) * minDist;
                        w.z = stop.z + sin(slide) * minDist;
                    }
                    if (pressed(' ') && jump === 0) vy = 4.8;
                    vy -= dt * 13;
                    jump += vy * dt;
                    if (jump <= 0) {
                        jump = 0;
                        vy = 0;
                    }
                }
                const distance = hypot(w.x - prevX, w.z - prevZ);
                if (distance > dt * 0.05) {
                    const facing = walking ? atan2(w.x - prevX, w.z - prevZ) : atan2(ux, uz);
                    const delta = facing - walker.rotation.y;
                    walker.rotation.y +=
                        atan2(sin(delta), cos(delta)) *
                        (walking && !reduce ? 1 - Math.exp(-dt * 18) : 1);
                }
                const targetY = walking ? walkingHeight(w.x, w.z) : 4.05;
                w.y = T.MathUtils.damp(w.y, targetY + jump, reduce ? 80 : walking ? 24 : 13, dt);
                if (walking && !jump) stride += distance * 5.2;
                const swing =
                    walking && !reduce && !jump
                        ? sin(stride) * min(0.82, (distance / dt) * 0.24)
                        : 0;
                legs.forEach((leg, i) => {
                    const step = i ? -swing : swing;
                    const rate = reduce || !walking ? 80 : 28;
                    leg.rotation.x = T.MathUtils.damp(
                        leg.rotation.x,
                        !walking ? -0.45 : jump ? (i ? 0.42 : -0.55) : step,
                        rate,
                        dt,
                    );
                    arms[i].rotation.x = T.MathUtils.damp(
                        arms[i].rotation.x,
                        -step * 0.76,
                        rate,
                        dt,
                    );
                });
                if (race && lastGate < gates.length) {
                    raceTime += dt;
                    raceUpdate += dt;
                    const [gx, gz] = gates[lastGate],
                        ds = hypot(gx - w.x, gz - w.z),
                        dir = atan2(gx - w.x, w.z - gz);
                    ring.position.set(gx, 4.6, gz);
                    ring.rotation.y = -dir;
                    ring.rotation.z = t * 1.6;
                    const hit = ds < 0.91;
                    if (hit) lastGate++;
                    if (hit || raceUpdate > 0.09) {
                        events.race(
                            { rings: lastGate, time: raceTime, direction: dir + yaw, distance: ds },
                            lastGate === gates.length,
                        );
                        raceUpdate = 0;
                    }
                }
            }
            let closest = -1,
                minDistance = 1.84;
            if (!flying && destination < 0)
                stops.forEach((s, i) => {
                    const d = hypot(s.x - w.x, s.z - w.z);
                    if (d < minDistance) {
                        closest = i;
                        minDistance = d;
                    }
                });
            if (near !== closest) {
                near = closest;
                events.near(near);
            }
            goal.set(w.x, w.y + 0.73, w.z);
            r = 9 * zoom;
            if (!flying) {
                tilt = cap(pitch + 0.36, 0.58, 1.38);
                r = max(5.5, (camera.aspect < 1 ? 10.5 : 9) * zoom);
            }
            if (race) {
                tilt = max(0.62, pitch);
                r = 12 * zoom;
            }
            if (mini) {
                mini.style.left = 50 + w.x * 5.58 + '%';
                mini.style.top = 50 + w.z * 6.3 + '%';
            }
        }
        if (selected >= 0) {
            const p = stops[selected];
            const lighthouse = p.place === 'Lighthouse';
            goal.set(p.x, height(p.x, p.z) + (lighthouse ? 2.6 : 1), p.z);
            angle = -0.46;
            tilt = 0.5;
            r = (lighthouse ? 15 : 10.5) * (width < 700 ? 1.2 : 1);
            if (width > 700) {
                goal.x += r * 0.13;
                goal.z += r * 0.065;
            } else goal.y -= 1.28;
        }
        pos.set(sin(angle) * cos(tilt) * r, sin(tilt) * r, cos(angle) * cos(tilt) * r).add(goal);
        const step = !started || reduce ? 1 : 1 - Math.exp(-dt * (moving ? 10 : 6));
        focus.lerp(goal, step);
        camera.position.lerp(pos, step);
        camera.lookAt(focus);
        camera.updateMatrixWorld();
        if (!moving && selected < 0)
            for (const [index, el] of markerNodes.entries()) {
                const i = Number(el.dataset.pin),
                    p = stops[i];
                projected
                    .set(
                        p.x,
                        height(p.x, p.z) +
                            (overhead
                                ? 0.8
                                : [
                                      1.95, 2.06, 1.7, 2.24, 3.3, 1.64, 1.62, 3.02, 1.43, 1.53,
                                      6.23, 1.55,
                                  ][i]),
                        p.z,
                    )
                    .project(camera);
                screen[index].set(((projected.x + 1) * width) / 2, ((1 - projected.y) * h) / 2);
            }
        // Spread nearby labels at steep angles and on narrow screens.
        if (!moving && selected < 0) {
            const spacing = width < 760 ? 33 : 43;
            for (let n = 0; n < 5; n++)
                screen.forEach((v, i) => {
                    for (let j = 0; j < i; j++) {
                        const u = screen[j],
                            distance = v.distanceTo(u);
                        if (distance >= spacing) continue;
                        const delta = v
                            .clone()
                            .sub(u)
                            .normalize()
                            .multiplyScalar((spacing - distance) * 0.5);
                        v.add(delta);
                        u.sub(delta);
                    }
                });
            markerNodes.forEach((el, i) => {
                const v = screen[i];
                el.style.left = v.x + 'px';
                el.style.top = v.y + 'px';
                el.style.visibility = v.y < 20 || v.y > h || v.x < 0 || v.x > width ? 'hidden' : '';
            });
        }
        renderer.render(stage, camera);
        if (!started) {
            started = true;
            events.ready();
        }
    }
    frame = requestAnimationFrame(tick);
    return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        resize.disconnect();
        canvas.remove();
        stage.traverse((o) => {
            if (o instanceof T.Mesh) {
                o.geometry.dispose();
                o.material.dispose();
            }
        });
        sun.shadow.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
    };
}
