// ifta-fuel-tax — IFTA quarterly fuel tax arithmetic in plain JavaScript.
// No dependencies. Rates are supplied by the caller (take them from the
// current IFTA, Inc. tax rate matrix at iftach.org); none are bundled.

function num(v, name) {
  const n = Number(v ?? 0);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a finite number >= 0`);
  return n;
}

function roundTo(x, d) {
  if (d == null) return x;
  const f = 10 ** d;
  return Math.round((x + Number.EPSILON) * f) / f;
}

/**
 * Fleet MPG = total miles in all jurisdictions / total gallons bought.
 * @param {number} totalMiles
 * @param {number} totalGallons
 * @param {number|null} [decimals] round MPG to this many decimals (null = no rounding)
 */
export function fleetMpg(totalMiles, totalGallons, decimals = null) {
  const m = num(totalMiles, 'totalMiles');
  const g = num(totalGallons, 'totalGallons');
  if (g === 0) throw new RangeError('totalGallons must be > 0 to compute MPG');
  return roundTo(m / g, decimals);
}

/**
 * Net IFTA position for one jurisdiction.
 * taxable gallons = miles / mpg
 * tax due         = taxable gallons x (rate + surcharge)
 * credit          = gallons bought x rate   (surcharges are not credited)
 * net             = tax due - credit        (positive = owed, negative = credit)
 */
export function jurisdictionNet({ miles = 0, gallons = 0, rate, surcharge = 0 }, mpg) {
  const m = num(miles, 'miles');
  const g = num(gallons, 'gallons');
  const r = num(rate, 'rate');
  const s = num(surcharge, 'surcharge');
  if (!(mpg > 0)) throw new RangeError('mpg must be > 0');
  const taxableGallons = m / mpg;
  const taxDue = taxableGallons * (r + s);
  const credit = g * r;
  return { taxableGallons, taxDue, credit, net: taxDue - credit };
}

/**
 * Full quarterly IFTA calculation.
 * @param {Array<{code:string, miles?:number, gallons?:number, rate:number, surcharge?:number}>} rows
 * @param {{mpgDecimals?: number|null, gallonDecimals?: number|null, moneyDecimals?: number}} [opts]
 * @returns {{totalMiles:number, totalGallons:number, mpg:number, rows:Array, totalNet:number}}
 */
export function computeIfta(rows, opts = {}) {
  if (!Array.isArray(rows) || rows.length === 0) throw new TypeError('rows must be a non-empty array');
  const { mpgDecimals = null, gallonDecimals = null, moneyDecimals = 2 } = opts;
  const seen = new Set();
  let totalMiles = 0, totalGallons = 0;
  for (const r of rows) {
    if (!r || typeof r.code !== 'string' || !r.code) throw new TypeError('each row needs a code');
    if (seen.has(r.code)) throw new Error(`duplicate jurisdiction ${r.code}`);
    seen.add(r.code);
    totalMiles += num(r.miles, `${r.code}.miles`);
    totalGallons += num(r.gallons, `${r.code}.gallons`);
  }
  const mpg = fleetMpg(totalMiles, totalGallons, mpgDecimals);
  let totalNet = 0;
  const out = rows.map((r) => {
    const miles = num(r.miles, 'miles');
    const taxableGallons = roundTo(miles / mpg, gallonDecimals);
    const rate = num(r.rate, `${r.code}.rate`);
    const surcharge = num(r.surcharge, `${r.code}.surcharge`);
    const gallons = num(r.gallons, 'gallons');
    const taxDue = roundTo(taxableGallons * (rate + surcharge), moneyDecimals);
    const credit = roundTo(gallons * rate, moneyDecimals);
    const net = roundTo(taxDue - credit, moneyDecimals);
    totalNet += net;
    return { code: r.code, miles, gallons, rate, surcharge, taxableGallons, taxDue, credit, net };
  });
  return { totalMiles, totalGallons, mpg, rows: out, totalNet: roundTo(totalNet, moneyDecimals) };
}
