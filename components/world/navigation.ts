export const isles = [
    { x: 0, z: 0, rx: 6.6, rz: 5.48, name: 'Main Island' },
    { x: -11, z: 0.65, rx: 2.45, rz: 2.35, name: 'Skills Island' },
    { x: 11, z: 0.65, rx: 2.45, rz: 2.35, name: 'Experience Island' },
    { x: 1.2, z: -10, rx: 2.65, rz: 2.4, name: 'Education Island' },
    { x: 1.45, z: 10, rx: 2.85, rz: 2.35, name: 'Project City' },
    { x: 9, z: 8, rx: 2.25, rz: 2.25, name: 'Contact Island' },
];
export const bridges = [
    [-6, 0.65, -9.1, 0.65],
    [6, 0.65, 9.1, 0.65],
    [1.2, -4.8, 1.2, -8.25],
    [1.45, 4.9, 1.45, 8.15],
    [3.6, 9.65, 7.35, 8.4],
];
export const mapX = (x: number) => 50 + x * 3.25;
export const mapY = (z: number) => 50 + z * 3.45;
export function islandAt(x: number, z: number, padding = 0) {
    return isles.find(
        (s) => Math.hypot((x - s.x) / (s.rx + padding), (z - s.z) / (s.rz + padding)) <= 1,
    );
}
export function nearestGround(x: number, z: number) {
    let distance = Infinity,
        px = x,
        pz = z;
    function consider(a: number, b: number) {
        const d = Math.hypot(a - x, b - z);
        if (d < distance) {
            distance = d;
            px = a;
            pz = b;
        }
    }
    for (const s of isles) {
        const dx = x - s.x,
            dz = z - s.z;
        const scale = Math.max(1, Math.hypot(dx / s.rx, dz / s.rz));
        consider(s.x + dx / scale, s.z + dz / scale);
    }
    for (const [a, b, u, v] of bridges) {
        const dx = u - a,
            dz = v - b;
        const k = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
        const ox = x - a - k * dx,
            oz = z - b - k * dz;
        const scale = Math.max(1, Math.hypot(ox, oz) / 0.46);
        consider(x - ox + ox / scale, z - oz + oz / scale);
    }
    return { x: px, z: pz };
}
export function openWater(x: number, z: number) {
    for (const s of isles) {
        const dx = x - s.x,
            dz = z - s.z;
        const d = Math.hypot(dx / (s.rx + 0.52), dz / (s.rz + 0.52));
        if (d < 1)
            return d < 0.001
                ? { x: s.x, z: s.z + s.rz + 0.53 }
                : { x: s.x + dx / d, z: s.z + dz / d };
    }
    return { x, z };
}
