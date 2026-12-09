import { FED, FICA, STATES, PLACES } from './data.js'

/** Tax on `x` from [rate, start] brackets; income below the first start is untaxed. */
export const brackets = (x, br) => br.reduce((t, [r, s], i) => { const end = br[i + 1]?.[1] ?? Infinity; return t + Math.max(0, Math.min(x, end) - s) * r }, 0)

/** Full 2026 breakdown for a yearly salary. status: 's' single, 'm' married filing jointly. */
export function taxes(gross, status, st) {
  const k = status === 'm' ? 1 : 0
  const fed = brackets(Math.max(0, gross - FED[status].ded), FED[status].br)
  const S = STATES[st]
  const state = S ? Math.max(0, brackets(Math.max(0, gross - S.ded[k]), status === 'm' ? S.m : S.s) - S.cr[k]) : 0
  const ss = Math.min(gross, FICA.ssBase) * FICA.ss
  const med = gross * FICA.med + Math.max(0, gross - FICA.addMedFrom[status]) * FICA.addMed
  const take = gross - fed - state - ss - med
  return { gross, fed, state, ss, med, take, rate: gross ? 1 - take / gross : 0 }
}

/** Take-home pay in "average US dollars": what it buys if prices were the US average (RPP = 100). */
export const real = (gross, status, place, st = place.st[0]) => taxes(gross, status, st).take / (place.r / 100)

/** Salary needed in place B to buy what `gross` buys in place A, after tax. */
export function equivalent(gross, status, A, B, stA = A.st[0], stB = B.st[0]) {
  const goal = real(gross, status, A, stA)
  let lo = 0, hi = 20_000_000
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; real(mid, status, B, stB) < goal ? lo = mid : hi = mid }
  return hi
}

export const place = name => PLACES.find(p => p.n === name) ?? null
export { PLACES, STATES }
