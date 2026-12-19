import assert from 'node:assert/strict';
import test from 'node:test';
import { dhakaMonth, tenure } from '../components/tenure.ts';

test('an October start advances at midnight in Dhaka, including the January rollover', () => {
    for (const [instant, expected] of [
        ['2026-10-01T00:00:00+06:00', '1 mo'],
        ['2026-12-31T17:59:59.999Z', '3 mos'],
        ['2026-12-31T18:00:00Z', '4 mos'],
        ['2027-01-31T17:59:59.999Z', '4 mos'],
        ['2027-01-31T18:00:00Z', '5 mos'],
        ['2027-09-01T00:00:00+06:00', '1 yr'],
        ['2027-10-01T00:00:00+06:00', '1 yr 1 mo'],
    ]) {
        assert.equal(tenure('2026-10', dhakaMonth(new Date(instant))), expected, instant);
    }
});

test('completed roles use their inclusive end month', () => {
    assert.equal(tenure('2025-02', '2026-03'), '1 yr 2 mos');
    assert.equal(tenure('2026-04', '2026-09'), '6 mos');
});
