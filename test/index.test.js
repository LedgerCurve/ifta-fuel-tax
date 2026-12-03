import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fleetMpg, jurisdictionNet, computeIfta } from '../src/index.js';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('fleet MPG', () => {
  close(fleetMpg(10000, 1600), 6.25);
  assert.equal(fleetMpg(10000, 1500, 2), 6.67);
  assert.throws(() => fleetMpg(100, 0), RangeError);
});

test('single jurisdiction: owed, credit, surcharge not credited', () => {
  const r = jurisdictionNet({ miles: 1000, gallons: 0, rate: 0.5 }, 5);
  close(r.taxableGallons, 200); close(r.taxDue, 100); close(r.net, 100);
  const c = jurisdictionNet({ miles: 0, gallons: 100, rate: 0.5 }, 5);
  close(c.net, -50);
  const s = jurisdictionNet({ miles: 500, gallons: 100, rate: 0.2, surcharge: 0.1 }, 5);
  close(s.taxDue, 30); close(s.credit, 20); close(s.net, 10);
});

test('two-state quarter balances to tax at the higher-rate state', () => {
  // 6,000 mi, 1,000 gal => 6 MPG. Drove 3,000 mi in each; bought all fuel in B.
  const res = computeIfta([
    { code: 'A', miles: 3000, gallons: 0, rate: 0.6 },
    { code: 'B', miles: 3000, gallons: 1000, rate: 0.3 },
  ]);
  assert.equal(res.mpg, 6);
  assert.equal(res.rows[0].net, 300);   // 500 gal x 0.60
  assert.equal(res.rows[1].net, -150);  // 500 x 0.30 - 1000 x 0.30
  assert.equal(res.totalNet, 150);
});

test('net is zero when fuel is bought exactly where it is burned at a uniform rate', () => {
  const res = computeIfta([
    { code: 'A', miles: 1200, gallons: 200, rate: 0.4 },
    { code: 'B', miles: 1800, gallons: 300, rate: 0.4 },
  ]);
  assert.equal(res.totalNet, 0);
});

test('rounding options', () => {
  const res = computeIfta([
    { code: 'A', miles: 1000, gallons: 150, rate: 0.5 },
  ], { mpgDecimals: 2, gallonDecimals: 0 });
  assert.equal(res.mpg, 6.67);
  assert.equal(res.rows[0].taxableGallons, 150);
});

test('validation', () => {
  assert.throws(() => computeIfta([]), TypeError);
  assert.throws(() => computeIfta([{ code: 'A', miles: -1, gallons: 1, rate: 0.1 }]), RangeError);
  assert.throws(() => computeIfta([{ code: 'A', miles: 1, gallons: 1, rate: 0.1 }, { code: 'A', miles: 1, gallons: 1, rate: 0.1 }]));
});
