import { computeIfta } from '../src/index.js';

// Example quarter. Rates are illustrative inputs: copy the current ones for
// your quarter from the IFTA, Inc. tax rate matrix before filing.
const result = computeIfta([
  { code: 'TX', miles: 4200, gallons: 900, rate: 0.20 },
  { code: 'OK', miles: 1800, gallons: 0, rate: 0.19 },
  { code: 'KY', miles: 1000, gallons: 200, rate: 0.22, surcharge: 0.105 },
]);
console.log(JSON.stringify(result, null, 2));
