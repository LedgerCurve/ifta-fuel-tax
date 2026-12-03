# ifta-fuel-tax

IFTA quarterly fuel tax arithmetic in plain JavaScript — no dependencies.

- Fleet MPG from total miles and total gallons
- Taxable gallons per jurisdiction (miles ÷ fleet MPG)
- Tax due, tax-paid credit and net owed/credit per jurisdiction
- Surcharges (charged on taxable gallons, never credited)
- Optional rounding of MPG, taxable gallons and money

**Interactive version:** [Free IFTA Fuel Tax Calculator by State](https://ledgercurve.github.io/ifta-calculator/) — the current quarter's diesel rate matrix is pre-filled for the 48 contiguous US states; runs in the browser, nothing stored.

Rates are **not bundled**: they change every quarter, so pass in the rates for the quarter you are filing, taken from the IFTA, Inc. tax rate matrix at [iftach.org](https://www.iftach.org/).

## Install

No package registry release yet. Copy `src/index.js` into your project, or clone:

```bash
git clone https://github.com/LedgerCurve/ifta-fuel-tax.git
cd ifta-fuel-tax
npm test            # Node 18+
node examples/basic.js
```

## Usage

```js
import { computeIfta, fleetMpg, jurisdictionNet } from './src/index.js';

const result = computeIfta([
  { code: 'TX', miles: 4200, gallons: 900, rate: 0.20 },
  { code: 'OK', miles: 1800, gallons: 0,   rate: 0.19 },
  { code: 'KY', miles: 1000, gallons: 200, rate: 0.22, surcharge: 0.105 },
]);
// result.mpg      -> 6.3636 (7,000 mi / 1,100 gal)
// TX net -48.00 (credit), OK net 53.74 (owed), KY net 7.07 (owed)
// result.totalNet -> 12.81
```

The rates in this example are inputs for illustration — always use the matrix for your own quarter.

### Row fields

| Field | Meaning |
|---|---|
| `code` | Jurisdiction code, e.g. `TX` (must be unique) |
| `miles` | Miles driven in that jurisdiction this quarter (taxable + non-taxable as your base jurisdiction requires) |
| `gallons` | Tax-paid gallons bought in that jurisdiction |
| `rate` | Fuel tax rate, $ per gallon, from the quarter's matrix |
| `surcharge` | Optional surcharge rate, $ per gallon (charged, not credited) |

### Options

| Option | Default | Effect |
|---|---|---|
| `mpgDecimals` | `null` | Round fleet MPG (e.g. `2`) if your base jurisdiction requires it |
| `gallonDecimals` | `null` | Round taxable gallons per jurisdiction |
| `moneyDecimals` | `2` | Round tax due, credit and net |

## Formulas

1. Fleet MPG = total miles in all jurisdictions ÷ total gallons bought
2. Taxable gallons = jurisdiction miles ÷ fleet MPG
3. Tax due = taxable gallons × (rate + surcharge)
4. Credit = gallons bought there × rate
5. Net = tax due − credit (positive = owed, negative = credit). Your base jurisdiction nets every row on one return.

A worked explanation is on the [IFTA calculator page](https://ledgercurve.github.io/ifta-calculator/).

## Tests

`npm test` runs `node --test` and checks fleet MPG, owed/credit/surcharge cases, a two-state quarter that nets to tax at the higher-rate state, a zero-net quarter at a uniform rate, rounding options and input validation.

## Limitations

- Fuel tax only: no weight-distance taxes (e.g. Oregon, Kentucky, New Mexico, New York), UCR, or penalties/interest for late returns.
- One fuel type per call; run it once per fuel type.
- An estimate for planning and checking; not tax advice and not a filing tool. Confirm figures with your base jurisdiction.

## Related

- [Ledger & Curve calculators](https://ledgercurve.github.io/) — IFTA, UK side hustle tax, state corporate tax, bond DV01
- [bond-math](https://github.com/LedgerCurve/bond-math) · [uk-side-hustle-tax](https://github.com/LedgerCurve/uk-side-hustle-tax)

## License

MIT — see [LICENSE](LICENSE).
