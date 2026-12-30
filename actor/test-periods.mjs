import assert from 'node:assert/strict';
import { periods } from './periods.mjs';

const day = new Date('2026-12-30T12:00Z');
const quarters = periods('quarter', 1094, day);
assert.equal(quarters.length, 12);
assert.deepEqual(quarters[0], { name: '2024 Q1', from: '2024-01-01', to: '2024-03-31', finished: true });
assert.deepEqual(quarters[11], { name: '2026 Q4', from: '2026-10-01', to: '2026-12-30', finished: false });
assert.deepEqual(periods('month', 70, day).map((p) => p.name), ['2026-11', '2026-12']);
assert.equal(periods('year', 1094, day)[0].name, '2024');
assert.deepEqual(periods('month', 40, new Date('2026-03-01T00:00Z')).map((p) => p.to), ['2026-02-28', '2026-03-01']);
console.log('ok');
