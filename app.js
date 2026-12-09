import { taxes, real, equivalent, place, PLACES } from './calc.js'

const $ = id => document.getElementById(id)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const num = s => { const v = parseFloat(String(s).replace(/[^0-9.]/g, '')); return isFinite(v) ? v : 0 }
const usd = v => (Math.round(v) < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US')
const pct = v => (Math.round(v * 10) / 10).toLocaleString('en-US') + '%'
const store = { get(k, d) { try { const v = localStorage.getItem('sal-' + k); return v == null ? d : JSON.parse(v) } catch { return d } }, set(k, v) { try { localStorage.setItem('sal-' + k, JSON.stringify(v)) } catch {} } }
function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; $('toasts').append(el); setTimeout(() => el.remove(), 3600) }

$('places').innerHTML = PLACES.map(p => `<option value="${esc(p.n)}"></option>`).join('')
$('hdrDate').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

/* state lives in the URL */
const q = new URLSearchParams(location.search)
const S = { a: num(q.get('a')) || 90000, b: num(q.get('b')) || 0, pa: place(q.get('pa')) ? q.get('pa') : 'Austin, TX', pb: place(q.get('pb')) ? q.get('pb') : 'San Francisco, CA', f: q.get('f') === 'm' ? 'm' : 's', per: 1, rk: 'm' }
const fmtIn = v => v ? v.toLocaleString('en-US') : ''
$('aAmt').value = fmtIn(S.a); $('bAmt').value = fmtIn(S.b); $('aPlace').value = S.pa; $('bPlace').value = S.pb
const link = () => `${location.origin}${location.pathname}?a=${S.a}&pa=${encodeURIComponent(S.pa)}&pb=${encodeURIComponent(S.pb)}${S.b ? `&b=${S.b}` : ''}&f=${S.f}`
const sync = () => history.replaceState(null, '', link().slice(location.origin.length) + location.hash)

/* multi-state metros: let the user pick the state they are taxed in */
function stSel(id, p) {
  const el = $(id); el.hidden = p.st.length < 2
  if (p.st.length > 1 && el.dataset.for !== p.n) { el.innerHTML = p.st.map(s => `<option>${s}</option>`).join(''); el.dataset.for = p.n }
  return p.st.length > 1 ? el.value : p.st[0]
}

function col(title, p, st, gross) {
  const t = taxes(gross, S.f, st), d = S.per, row = (k, v, cls = '') => `<div class="sal-li ${cls}"><span>${k}</span><b>${usd(v / d)}</b></div>`
  const seg = (v, c) => `<i class="${c}" style="flex:${Math.max(0, v)}"></i>`
  return `<article class="panel sal-col"><div><p class="caps">${esc(title)}</p><h3 class="t-h3">${esc(p.n)}${p.st.length > 1 ? ` <span class="muted small">(taxed in ${st})</span>` : ''}</h3></div>
    <div class="sal-stack" aria-hidden="true">${seg(t.take, 'k')}${seg(t.fed, 'f')}${seg(t.state, 's')}${seg(t.ss + t.med, 'p')}</div>
    ${row('Salary', gross)}${row('Federal income tax', -t.fed, 'f')}${row(`State income tax (${st})`, -t.state, 's')}${row('Social Security', -t.ss, 'p')}${row('Medicare', -t.med, 'p')}
    ${row('Take-home pay', t.take, 'tot')}
    <div class="sal-li"><span>Total tax rate</span><b>${pct(t.rate * 100)}</b></div>
    <div class="sal-li"><span>Prices vs US average</span><b>${p.r}</b></div>
    <div class="sal-li"><span>Housing vs US average</span><b>${p.h}</b></div>
    <div class="sal-li"><span>Take-home in US-average dollars</span><b>${usd(t.take / (p.r / 100) / d)}</b></div></article>`
}

function render() {
  const A = place(S.pa), B = place(S.pb)
  $('err').hidden = !!(A && B); if (!A || !B) { $('err').textContent = `Pick a place from the list${!A ? ': "' + S.pa + '" not found' : ''}${!B ? ': "' + S.pb + '" not found' : ''}.`; return }
  const sa = stSel('aSt', A), sb = stSel('bSt', B)
  const eq = equivalent(S.a, S.f, A, B, sa, sb)
  $('rTop').textContent = `${A.n.split(',')[0]} → ${B.n.split(',')[0]}`
  if (S.b) {
    const ra = real(S.a, S.f, A, sa), rb = real(S.b, S.f, B, sb), diff = rb / ra - 1
    $('rBig').textContent = (diff >= 0 ? '+' : '−') + pct(Math.abs(diff) * 100)
    $('rSub').textContent = 'buying power'
    $('rLine').innerHTML = `The <span class="n">${usd(S.b)}</span> offer in ${esc(B.n)} is worth ${Math.abs(diff) < 0.005 ? 'about the same as' : `<span class="n">${pct(Math.abs(diff) * 100)} ${diff > 0 ? 'more' : 'less'}</span> than`} ${usd(S.a)} in ${esc(A.n)}.`
    $('rMeta').innerHTML = `<span>To match your pay, the offer would need to be ${usd(eq)}</span><span>That's ${usd(Math.abs(rb - ra))} a year ${diff >= 0 ? 'more' : 'less'} in US-average dollars</span>`
  } else {
    $('rBig').textContent = usd(eq)
    $('rSub').textContent = `needed in ${B.n.split(',')[0]}`
    $('rLine').innerHTML = `<span class="n">${usd(S.a)}</span> in ${esc(A.n)} buys the same as <span class="n">${usd(eq)}</span> in ${esc(B.n)}, after taxes and prices.`
    const ta = taxes(S.a, S.f, sa), tb = taxes(eq, S.f, sb)
    $('rMeta').innerHTML = `<span>Take-home ${usd(ta.take)} vs ${usd(tb.take)}</span><span>Prices ${B.r > A.r ? 'higher' : 'lower'} by ${pct(Math.abs(B.r / A.r - 1) * 100)}, housing by ${pct(Math.abs(B.h / A.h - 1) * 100)}</span><span>Type an offer amount to compare a real offer</span>`
  }
  document.title = `${usd(S.a)} in ${A.n} vs ${B.n} · Salary Compare`
  $('cols').innerHTML = col('Now', A, sa, S.a) + col(S.b ? 'Offer' : 'Same buying power', B, sb, S.b || eq)
  rank(A, sa); sync()
}

function rank(A, sa) {
  const base = real(S.a, S.f, A, sa)
  const list = PLACES.filter(p => p.t === S.rk).map(p => ({ p, v: real(S.a, S.f, p) })).sort((x, y) => y.v - x.v)
  $('rankTitle').textContent = `Where ${usd(S.a)} goes furthest`
  $('rankSub').textContent = `Take-home pay in US-average dollars, ${S.f === 'm' ? 'married filing jointly' : 'single'}. Your current place: ${usd(base)}. Multi-state metros use the first state's tax.`
  const li = ({ p, v }) => `<li><button type="button" data-n="${esc(p.n)}"><span>${esc(p.n)}</span><b>${usd(v)}</b><em class="${v >= base ? 'up' : 'down'}">${v >= base ? '+' : '−'}${pct(Math.abs(v / base - 1) * 100)}</em></button></li>`
  $('best').innerHTML = list.slice(0, 10).map(li).join('')
  $('worst').innerHTML = list.slice(-10).reverse().map(li).join('')
}

/* share image */
async function saveImg() {
  await document.fonts.ready
  const c = document.createElement('canvas'), W = 1080, H = 1080, g = c.getContext('2d'); c.width = W; c.height = H
  g.fillStyle = '#121110'; g.fillRect(0, 0, W, H); g.fillStyle = '#c2410c'; g.fillRect(0, 0, W, 10)
  g.fillStyle = '#9b948b'; g.font = '500 28px "Space Grotesk"'; g.fillText('SALARY COMPARE', 72, 130)
  g.fillStyle = '#bdb6ad'; g.font = '400 40px "Space Grotesk"'; g.fillText(`${$('rTop').textContent}`, 72, 260)
  g.fillStyle = '#f4f1ec'; g.font = 'italic 400 150px Newsreader'; g.fillText($('rBig').textContent, 72, 450)
  g.fillStyle = '#bdb6ad'; g.font = '400 40px "Space Grotesk"'; g.fillText($('rSub').textContent, 72, 530)
  const words = $('rLine').textContent.split(' '); let line = '', y = 680; g.fillStyle = '#f4f1ec'; g.font = 'italic 400 46px Newsreader'
  for (const w of words) { if (g.measureText(line + w).width > W - 144) { g.fillText(line, 72, y); line = ''; y += 62 } line += w + ' ' } g.fillText(line, 72, y)
  g.fillStyle = '#9b948b'; g.font = '400 24px "Space Grotesk"'; g.fillText('2026 US taxes · BEA Regional Price Parities 2024', 72, H - 64)
  const a = document.createElement('a'); a.download = 'salary-compare.png'; a.href = c.toDataURL('image/png'); a.click()
}

/* wiring */
const amt = (id, k) => { $(id).addEventListener('input', e => { S[k] = num(e.target.value); render() }); $(id).addEventListener('blur', e => { e.target.value = fmtIn(S[k]) }) }
amt('aAmt', 'a'); amt('bAmt', 'b')
for (const [id, k] of [['aPlace', 'pa'], ['bPlace', 'pb']]) {
  $(id).addEventListener('change', e => { S[k] = e.target.value.trim(); render() })
  $(id).addEventListener('input', e => { if (place(e.target.value)) { S[k] = e.target.value; render() } })
  $(id).addEventListener('focus', e => e.target.select())
}
$('aSt').onchange = $('bSt').onchange = render
$('form').onsubmit = e => e.preventDefault()
document.querySelector('.sal-opts .seg').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; S.f = b.dataset.f; document.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); render() }
document.querySelector('#breakdown .seg').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; S.per = +b.dataset.p; document.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); render() }
document.querySelector('#rank .seg').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; S.rk = b.dataset.k; document.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); render() }
document.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === S.f))
$('swap').onclick = () => { [S.pa, S.pb] = [S.pb, S.pa]; if (S.b) [S.a, S.b] = [S.b, S.a]; $('aPlace').value = S.pa; $('bPlace').value = S.pb; $('aAmt').value = fmtIn(S.a); $('bAmt').value = fmtIn(S.b); render() }
$('rand').onclick = () => { const ms = PLACES.filter(p => p.t === 'm'); S.pb = ms[Math.floor(Math.random() * ms.length)].n; $('bPlace').value = S.pb; render() }
$('rank').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; S.pb = b.dataset.n; $('bPlace').value = S.pb; render(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
const copy = () => navigator.clipboard?.writeText(link()).then(() => toast('Link copied'), () => toast(link()))
$('copyLink').onclick = copy; $('copyLink2').onclick = copy; $('saveImg').onclick = saveImg

const top = PLACES.filter(p => p.t === 'm').sort((a, b) => b.r - a.r)[0], low = PLACES.filter(p => p.t === 'm').sort((a, b) => a.r - b.r)[0]
$('topR').textContent = top.r; $('topN').textContent = top.n
$('topLine').innerHTML = `Prices in ${esc(top.n)} run <span class="n">${pct(top.r - 100)}</span> above the US average. In ${esc(low.n)}, the cheapest metro, they run ${pct(100 - low.r)} below.`

/* theme, studio popup (shared with the other RTX Studios sites) */
const theme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
const paintTheme = () => { $('themeBtn').innerHTML = theme() === 'dark' ? '☀' : '☾'; $('themeBtn').setAttribute('aria-label', theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme') }
$('themeBtn').onclick = () => { const t = theme() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('theme', t); paintTheme() }
paintTheme()
const tabs = [...document.querySelectorAll('.tab')]
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) tabs.forEach(t => t.hash === '#' + en.target.id ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')) }), { rootMargin: '-45% 0px -50% 0px' })
;['top', 'breakdown', 'rank', 'how'].forEach(id => io.observe($(id)))
const SITES = [['Days Until', 'Countdowns to any date, holiday or event.', 'https://days-until-3pa.pages.dev', 'D'], ['Rigscope', 'Simulate and compare GPU and RAM builds.', 'https://rigscope.pages.dev', 'R'], ['By The Second', 'The world, counted live.', 'https://bythesecond.pages.dev', 'S'], ['Inflation Time Machine', 'What everyday things cost, then and now.', 'https://inflationtime.pages.dev', '$'], ['Who Knows', 'Post questions and share answers.', 'https://whoknows-app.pages.dev', '?']]
$('sites').innerHTML = SITES.map(([n, d, u, i]) => `<a class="site-link" href="${u}" target="_blank" rel="noopener noreferrer"><span class="site-ico" style="background:#c2410c" aria-hidden="true">${i}</span><span><b style="font-weight:500">${esc(n)}</b><br><span class="small muted">${esc(d)}</span></span><span class="btn btn--secondary btn--sm">Visit</span></a>`).join('')
const av = $('avatar'), fb = () => { av.onerror = null; av.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#1b1a19"/><circle cx="60" cy="46" r="20" fill="#bdb6ad"/><path d="M20 112c4-26 22-38 40-38s36 12 40 38z" fill="#bdb6ad"/><rect x="38" y="92" width="44" height="16" rx="8" fill="#c2410c"/><text x="60" y="104" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11" fill="#fff">RTX</text></svg>') }
av.onerror = fb; if (av.complete && !av.naturalWidth) fb()
let prev
const open = () => { prev = document.activeElement; $('studio').hidden = false; $('studio').classList.add('open'); document.documentElement.classList.add('lock'); $('studio').querySelector('.m-close').focus() }
const close = () => { $('studio').hidden = true; $('studio').classList.remove('open'); document.documentElement.classList.remove('lock'); prev?.focus() }
$('rtxBtn').onclick = open; $('studio').onclick = e => { if (e.target.closest('[data-close]')) close() }
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('studio').hidden) close() })

render()
