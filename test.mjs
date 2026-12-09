import assert from 'node:assert/strict'
import { taxes, equivalent, real, place, PLACES, brackets } from './calc.js'
const near = (a, b, d = 0.5) => assert.ok(Math.abs(a - b) <= d, `${a} vs ${b}`)

// $100k single in Texas (no state tax): taxable 83,900 -> 1,240 + 4,560 + 7,370 = 13,170; FICA 6,200 + 1,450
const tx = taxes(100000, 's', 'TX')
near(tx.fed, 13170); assert.equal(tx.state, 0); near(tx.ss, 6200); near(tx.med, 1450); near(tx.take, 79180)
// Social Security stops at the 2026 wage base; extra Medicare 0.9% above $200k single
near(taxes(300000, 's', 'TX').ss, 184500 * 0.062); near(taxes(300000, 's', 'TX').med, 300000 * 0.0145 + 100000 * 0.009)
// Illinois flat 4.95% after $2,925 exemption
near(taxes(100000, 's', 'IL').state, (100000 - 2925) * 0.0495)
// Delaware: nothing below the first bracket start ($2,000)
near(brackets(1500, [[0.022, 2000], [0.039, 5000]]), 0); near(brackets(3000, [[0.022, 2000], [0.039, 5000]]), 22)
// Utah's standard deduction is a credit: 4.5% of 100k minus $966
near(taxes(100000, 's', 'UT').state, 4500 - 966)
// married: wider brackets, so less tax than single on the same pay
assert.ok(taxes(150000, 'm', 'CA').fed < taxes(150000, 's', 'CA').fed)

// equivalence is symmetric and a cheaper place needs less pay
const A = place('Austin, TX'), B = place('San Francisco, CA')
assert.ok(A && B)
const e = equivalent(90000, 's', A, B)
assert.ok(e > 90000)
near(real(e, 's', B), real(90000, 's', A), 1)
near(equivalent(e, 's', B, A), 90000, 1)
assert.equal(PLACES.length, 438)
console.log('salary tests passed; $90k Austin = $' + Math.round(e).toLocaleString() + ' San Francisco')
