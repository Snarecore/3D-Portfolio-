import test from 'node:test';
import assert from 'node:assert/strict';
import {
    bridges,
    isles,
    nearestGround,
    openWater,
    islandAt,
    mapX,
    mapY,
} from '../components/world/navigation.ts';

test('each bridge connects two shores without gaps in the walking surface', () => {
    for (const [x, z, u, v] of bridges) {
        assert.ok(islandAt(x, z));
        assert.ok(islandAt(u, v));
        assert.notEqual(islandAt(x, z), islandAt(u, v));
        for (let k = 0; k <= 100; k++) {
            const a = x + ((u - x) * k) / 100,
                b = z + ((v - z) * k) / 100;
            const target = nearestGround(a, b);
            assert.ok(Math.hypot(a - target.x, b - target.z) < 1e-6);
        }
    }
});
test('landing, boarding and map coordinates work at every island', () => {
    for (const s of isles) {
        const water = openWater(s.x, s.z);
        assert.equal(islandAt(water.x, water.z), undefined);
        assert.deepEqual(nearestGround(s.x, s.z), { x: s.x, z: s.z });
        assert.ok(Math.hypot(mapX(s.x) - 50, mapY(s.z) - 50) < 50);
    }
});
test('projections stay stable when switching between vehicles across the map', () => {
    for (let x = -16; x <= 16; x += 0.5)
        for (let z = -14; z <= 14; z += 0.5) {
            const ground = nearestGround(x, z),
                projected = nearestGround(ground.x, ground.z);
            assert.ok(Math.hypot(ground.x - projected.x, ground.z - projected.z) < 1e-6);
            const water = openWater(x, z);
            assert.equal(islandAt(water.x, water.z), undefined);
        }
});
