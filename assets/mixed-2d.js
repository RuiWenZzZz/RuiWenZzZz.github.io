/* The 2+1D part of /papers/mixed-and-gapless/. The mathematics is in channels.js. */
'use strict';
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const i = s => `<i>${s}</i>`, bar = s => `<i class="over">${s}</i>`, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const REP = 'Rep(ℤ<sub>2</sub>)';

/* What each order is as a gapless phase. Stacked orders use the sentence of each factor. */
const ISING = 'Ising*, the critical point of the ℤ<sub>2</sub>-gauged Ising model', KITAEV = 'Kitaev’s gapless spin liquid';
const GAPLESS = {
  Vec: 'Any gapless phase without emergent lines.', Rep: `${ISING}.`, sVec: `${KITAEV}.`, Rep2: 'Two copies of Ising*.', sRep: `${KITAEV}, stacked with Ising*.`,
  TCRep: 'A toric code stacked with Ising*.', TCs: `A toric code stacked with ${KITAEV}.`,
  pure: 'A gapped phase already has these lines. Gapless modes may be added, but no perturbation can remove the lines.' };
const NAME = { Vec: 'Vec', Rep: REP, sVec: 'sVec', TC: 'TC', F3: '3F', Rep2: 'Rep(ℤ<sub>2</sub>²)', sRep: `sVec ⊠ ${REP}`, TCRep: `TC ⊠ ${REP}`, TCs: 'TC ⊠ sVec', TC2: 'TC ⊠ TC' };

/* Names an abelian order from its size, its transparent lines and its fermions. */
function kind(lines, spin, clear) {
  const f = lines.filter(x => Math.abs(spin(x) % 1 - .5) < 1e-9).length, t = clear.length, n = lines.length;
  if (n === 1) return 'Vec';
  if (n === 2) return f ? 'sVec' : 'Rep';
  if (n === 4) return t === 1 ? (f === 3 ? 'F3' : 'TC') : f ? 'sRep' : 'Rep2';
  if (n === 8) return clear.some(x => Math.abs(spin(x) % 1 - .5) < 1e-9) ? 'TCs' : 'TCRep';
  return 'TC2';
}
const SPT = [0, .25].map(w => ({ dims: [2, 2], q: [1, 0], spin: x => x[0] * x[1] / 2 + (x[1] ? w : 0) }));
const PHASE = v => Math.abs(v) < 1e-9 ? '+' : Math.abs(v - .5) < 1e-9 ? '−' : Math.abs(v - .25) < 1e-9 ? 'i' : '−i';

/* Turns an abelian theory into what the page draws. */
function abelian(theory, parent, label, order, spots) {
  const g = channelGraph(theory), { braid, key, spin } = g, q = theory.q;
  const lines = order.map(x => ({ x, key: key(x), name: label(x) })), at = new Map(lines.map((l, n) => [l.key, n])), idx = B => B.map(x => at.get(key(x))).sort((a, b) => a - b);
  const out = g.phases.map((P, n) => {
    const keep = idx(P.B), clear = idx(P.transparent), lost = idx(g.lines.filter(x => P.B.every(y => braid(x, y) < 1e-9)));
    const o = { n, keep, clear, lost, spot: spots[n] };
    if (!q) {
      o.kind = kind(P.B, spin, P.transparent); o.pure = P.transparent.length === 1;
      o.name = NAME[o.kind]; o.easy = !o.pure && g.phases.at(-1).to.includes(P);
    } else {
      const neutral = P.B.filter(x => braid(x, q) < 1e-9), add = (x, y) => x.map((v, k) => (v + y[k]) % theory.dims[k]), half = neutral.filter(x => key(add(x, x)) === key(q));
      const rep = []; for (const l of lines) if (neutral.some(x => key(x) === l.key) && !rep.some(x => key(add(x, q)) === l.key)) rep.push(l.x);
      const seen = rep.filter(x => rep.every(y => braid(x, y) < 1e-9)), flux = P.B.filter(x => braid(x, q) > 1e-9);
      const square = flux.length ? flux.map(x => add(x, x)).find(y => key(y) !== key(q) && y.some(v => v)) : null, plain = flux.some(x => !add(x, x).some(v => v) || key(add(x, x)) === key(q));
      o.kind = kind(rep, spin, seen); o.strong = flux.length > 0; o.pure = P.transparent.length === 1;
      o.name = NAME[o.kind]; o.rep = rep.map(x => lines[at.get(key(x))].name); o.seen = seen.filter(x => x.some(v => v)).map(x => lines[at.get(key(x))].name);
      o.half = half.length ? lines[at.get(key(rep.find(x => half.some(y => key(x) === key(y)))))].name : null;
      o.square = square && !plain ? lines[Math.min(at.get(key(square)), at.get(key(add(square, q))))].name : null;
      o.twist = o.square && !flux.some(x => Math.abs(spin(x) % 1) < 1e-9);
      o.easy = !o.pure && SPT.some(T => g.maps(P.B, [[0, 0], [1, 0], [0, 1], [1, 1]], false, T));
    }
    return o;
  });
  g.phases.forEach((P, n) => { out[n].to = P.to.map(Q => g.phases.indexOf(Q)); out[n].two = P.twoWay.map(Q => g.phases.indexOf(Q)); });
  return { lines, parent, q: q && label(q), phases: out, value: (a, b) => PHASE(braid(lines[a].x, lines[b].x)), edges: g.edges.map(([a, b, t]) => [g.phases.indexOf(a), g.phases.indexOf(b), t]) };
}

/* Double Ising has non-abelian lines, so its phases and arrows are listed by hand, from Section 5.5 of the paper. */
function doubleIsing() {
  const L = ['1', i('ψ'), i('σ')], R = ['', bar('ψ'), bar('σ')], lines = [];
  for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) lines.push({ a, b, name: b ? (a ? L[a] : '') + R[b] : L[a] });
  const one = (x, y) => x === 2 && y === 2 ? 0 : (x === 1 && y === 2) || (x === 2 && y === 1) ? -1 : 1;
  const value = (m, n) => { const v = one(lines[m].a, lines[n].a) * one(lines[m].b, lines[n].b); return v > 0 ? '+' : v < 0 ? '−' : '0'; };
  const is = n => `Ising<sub>${n}</sub>`, p = i('ψ'), pb = bar('ψ'), s = i('σ'), sb = bar('σ');
  // keep: 0 = 1, 1 = psi, 2 = sigma, 3 = psi-bar, 4 = psi psi-bar, 5 = sigma psi-bar, 6 = sigma-bar, 7 = psi sigma-bar, 8 = sigma sigma-bar
  const raw = [
    ['𝒵(Ising)', [0, 1, 2, 3, 4, 5, 6, 7, 8], [50, 6], 1, 'pure'],
    [`${is(1)} ⊠ sVec`, [0, 1, 2, 3, 4, 5], [17, 28], 0, `Ising order stacked with ${KITAEV}.`],
    [`⟨${s}${sb}⟩`, [0, 1, 3, 4, 8], [50, 28], 0, `The critical point where ${p}${pb} condenses out of the double Ising order.`],
    [`sVec ⊠ ${is(15)}`, [0, 1, 3, 4, 6, 7], [83, 28], 0, `Ising order stacked with ${KITAEV}.`],
    [is(1), [0, 1, 2], [9, 52], 1, 'pure'], [is(9), [0, 1, 5], [28, 52], 1, 'pure'],
    [`⟨${p}, ${pb}⟩`, [0, 1, 3, 4], [50, 52], 0, GAPLESS.sRep, `sVec ⊠ ${REP}`],
    [is(7), [0, 3, 7], [72, 52], 1, 'pure'], [is(15), [0, 3, 6], [91, 52], 1, 'pure'],
    ['sVec', [0, 1], [30, 76], 0, GAPLESS.sVec], [REP, [0, 4], [70, 76], 0, GAPLESS.Rep], ['Vec', [0], [50, 95], 1, GAPLESS.Vec]];
  const edges = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [1, 6], [2, 6], [3, 6], [3, 7], [3, 8], [4, 9], [5, 9], [6, 9, true], [7, 9], [8, 9], [6, 10], [9, 11], [10, 11, true]];
  const reach = raw.map(() => new Set()); edges.forEach(([a, b, t]) => { reach[a].add(b); if (t) reach[b].add(a); });
  raw.forEach((_, k) => raw.forEach((_, a) => { if (reach[a].has(k)) reach[k].forEach(b => reach[a].add(b)); }));
  const all = lines.map((_, n) => n);
  return { lines, parent: 'the double Ising order', value, edges: edges.map(([a, b, t]) => [a, b, !!t]), phases: raw.map(([name, keep, spot, pure, gapless, full], n) => {
    const to = [...reach[n]].filter(m => m !== n);
    return { n, name, full, keep, spot, pure: !!pure, gapless: gapless === 'pure' ? GAPLESS.pure : gapless, clear: keep.filter(a => keep.every(b => value(a, b) === '+')), lost: all.filter(a => keep.every(b => value(a, b) === '+')), to, two: to.filter(m => reach[m].has(n)), easy: n === 10, trivial: n === 11 };
  }) };
}

const toric = (e, m, t = '') => e && m ? i('f') + t : e ? i('e') + t : m ? i('m') + t : '', join = s => s || '1';
const pair = [[0, 0], [1, 0], [0, 1], [1, 1]], four = pair.flatMap(b => pair.map(a => [...a, ...b]));
const qs = (a, b) => (a ? i('q') : '') + (b ? i('s') : '');
const CASES = {
  toric: { title: 'Toric code', make: () => abelian({ dims: [2, 2], spin: x => x[0] * x[1] / 2 }, 'the toric code', x => join(toric(...x)), pair, [[50, 8], [20, 50], [80, 50], [50, 92]]) },
  two: { title: 'Two toric codes', make: () => abelian({ dims: [2, 2, 2, 2], spin: x => (x[0] * x[1] + x[2] * x[3]) / 2 }, 'two toric codes', x => join(toric(x[0], x[1]) + toric(x[2], x[3], '′')), four,
    [[50, 6], [28, 28], [72, 28], [36, 52], [10, 52], [65, 52], [92, 52], [28, 76], [72, 76], [50, 95]]) },
  ising: { title: 'Double Ising', make: doubleIsing },
  plain: { title: 'Toric code, neutral anyons', set: true, make: () => abelian({ dims: [2, 2, 2, 2], q: [0, 0, 1, 0], spin: x => (x[0] * x[1] + x[2] * x[3]) / 2 }, 'the toric code with a ℤ<sub>2</sub> symmetry that acts trivially on its anyons', x => join(toric(x[0], x[1]) + qs(x[2], x[3])), four,
    [[50, 7], [50, 36], [14, 36], [86, 36], [14, 66], [50, 66], [86, 66], [50, 94]]) },
  half: { title: `Toric code, ${i('e')} with half a charge`, set: true, make: () => abelian({ dims: [4, 4], q: [2, 0], spin: x => x[0] * x[1] / 4 }, `the toric code in which ${i('e')} carries half a ℤ<sub>2</sub> charge`, x => join(toric(x[0] % 2, x[1] > 1) + qs(x[0] > 1, x[1] % 2)),
    [0, 2, 1, 3].flatMap(b => [0, 1, 2, 3].map(a => [a, b])), [[50, 7], [20, 36], [56, 36], [85, 36], [12, 66], [72, 66], [40, 66], [56, 94]]) } };
let now, T, P;

/* ---- the braiding picture ---- */
function drawBraid() {
  const n = T.lines.length, keep = new Set(P.keep), clear = new Set(P.clear.filter(k => k));   // the trivial line 1 is always transparent, so it stays uncoloured
  $('braid').className = n > 9 ? 'many' : ''; $('braid').style.setProperty('--n', n); $('braid').style.maxWidth = n < 9 ? '21rem' : '';
  const head = (k, c = '') => `<b class="${c}${keep.has(k) ? '' : ' off'}"><span>${T.lines[k].name}</span></b>`;
  let h = '<b class="top"></b>' + T.lines.map((_, k) => head(k, 'top')).join('');
  for (let a = 0; a < n; a++) { h += head(a); for (let b = 0; b < n; b++) { const on = keep.has(a) && keep.has(b), v = T.value(a, b); h += `<u data-c="${a},${b}" class="${on ? (clear.has(a) || clear.has(b) ? 'clear ' : '') + { '+': 'p', '−': 'm', 'i': 'j', '−i': 'j', '0': 'z' }[v] : 'off'}"><span>${on && (n <= 9 || v.includes('i')) ? v.replace('i', '<i>i</i>') : ''}</span></u>`; } }
  $('braid').innerHTML = h; readCell();
}
function readCell(a, b) {
  const L = T.lines;
  if (a === undefined) { const t = P.clear.filter(k => k).length; $('cell').innerHTML = `${T.lines.length === 9 ? 'The normalized <i>S</i>-matrix: the phase from taking one line around another, averaged over their fusion channels. ' + (document.documentElement.dataset.accent ? 'Bright green is −1 and dark green is +1.' : 'White is −1 and pale is +1.') + ' Two <i>σ</i> lines fuse to 1 or <i>ψ</i> with opposite phases, which average to 0' : `The phase from taking one line around another${T.lines.length > 9 ? ', with columns in the same order as rows' : ''}. ${document.documentElement.dataset.accent ? 'Bright green is −1, dark green is +1' : 'White is −1, pale is +1'}${now === 'half' ? ', and <i>i</i> or −<i>i</i> is written in' : ''}`}. ${P.keep.length < L.length ? 'Faint cells belong to lines lost to decoherence. ' : ''}${t ? (document.documentElement.dataset.accent ? 'Gold' : 'Coral') + ' marks the transparent lines, which braid trivially with everything left.' : 'No line is transparent.'}`; return; }
  const on = P.keep.includes(a) && P.keep.includes(b), v = T.value(a, b);
  $('cell').innerHTML = on ? `${L[a].name} around ${L[b].name}: ${v === '+' ? '+1, no effect' : v === '0' ? 'average 0, because the phases of the fusion channels cancel' : v === '−' ? '−1' : v.replace('i', '<i>i</i>')}.` : `${P.keep.includes(a) ? L[b].name : L[a].name} does not survive in this phase.`;
}

/* ---- the channel graph ---- */
const tag = p => !T.q ? '' : `<small>${p.half ? '½, ' : ''}${p.strong ? (p.square ? `${i('s')}² = ${p.square}${p.twist ? ', twisted' : ''}` : 'strong') : 'SWSSB'}</small>`;
function drawGraph() {
  document.querySelector('.graph').innerHTML = `<svg aria-hidden="true"></svg>` + T.phases.map(p => `<button data-n="${p.n}" class="${p.pure ? 'full' : p.easy ? '' : 'intr'}" style="left:${p.spot[0]}%;top:${p.spot[1]}%">${p.name}${tag(p)}</button>`).join('');
  $('gkey').innerHTML = `The channel graph, with ${T.parent} at the top. Arrows are local channels${T.q ? ' that respect the strong symmetry' : ''}, and ${document.documentElement.dataset.accent || 'coral'} ones run both ways. ${document.documentElement.dataset.accent ? 'Green' : 'White'} phases are pure, and dashed ones are intrinsically mixed. Phases out of reach from the selected one are dimmed.${now === 'half' ? ` ½ marks an anyon with half a charge, and ${i('s')} is the symmetry flux.` : ''}${T.q ? ' SWSSB means that ℤ<sub>2</sub> is broken from strong to weak.' : ''}`;
}
function drawEdges() {
  const box = document.querySelector('.graph'), svg = box.querySelector('svg'), W = box.clientWidth, H = box.clientHeight; if (!W) return;
  const nodes = [...box.querySelectorAll('button')].map(b => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth / 2 + 4, h: b.offsetHeight / 2 + 4 }));
  const clip = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.min(a.w / Math.abs(dx || 1e-9), a.h / Math.abs(dy || 1e-9)); return [a.x + dx * k, a.y + dy * k]; };
  const tip = ([x, y], [u, v], c) => { const d = Math.hypot(x - u, y - v), p = (x - u) / d, q = (y - v) / d; return `<path d="M${x} ${y}L${x - 9 * p + 4.5 * q} ${y - 9 * q - 4.5 * p}L${x - 9 * p - 4.5 * q} ${y - 9 * q + 4.5 * p}Z" fill="${c}"/>`; };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const live = new Set([P.n, ...P.to]);
  svg.innerHTML = T.edges.map(([a, b, two]) => { const s = clip(nodes[a], nodes[b]), e = clip(nodes[b], nodes[a]), c = two ? 'var(--coral)' : '#fff', on = live.has(a) && live.has(b); return `<g opacity="${on ? (two ? 1 : .85) : .25}"><path d="M${s}L${e}" stroke="${c}" stroke-width="${two ? 3 : 1.6}"/>${tip(e, s, c)}${two ? tip(s, e, c) : ''}</g>`; }).join('');
}

/* ---- the facts about a phase ---- */
function cards() {
  const L = k => T.lines[k].name, names = k => k.map(L), short = k => k.length > 6 ? `${k.length} lines` : names(k).join(', '), two = P.two.map(n => T.phases[n]), full = p => (p.full || p.name) + (T.q ? `, ${p.strong ? 'strong' : 'SWSSB'}` : '');
  const back = two.length ? ` It is connected in both directions to ${list(two.map(full))}.` : '';
  const clear = P.clear.filter(k => k), lost = P.lost.filter(k => k);
  if (!T.q) {
    const trivial = P.keep.length === 1;
    $('order').innerHTML = `ℬ = ${P.full || P.name}<small>${trivial ? 'Trivial order' : P.pure ? 'Pure topological order' : P.easy ? 'Mixed topological order, not intrinsic' : 'Intrinsically mixed topological order'}</small>`;
    return [['Surviving lines', short(P.keep), trivial ? 'Resetting every qubit leaves only the trivial line.' : `Closed loops of these lines are strong 1-form symmetries of <i>ρ</i>. ${lost.length ? `They are left when ${lost.length > 4 ? `the ${lost.length} lines that braid trivially with them` : list(names(lost))} ${lost.length > 1 ? 'proliferate' : 'proliferates'} in ${T.parent}.` : `This is ${T.parent} without decoherence.`}`],
      ['Transparent lines', clear.length ? short(clear) : 'None', clear.length ? `${clear.length > 1 ? 'They braid' : 'It braids'} trivially with every surviving line. No pure gapped order can contain only these lines.` : trivial ? 'Nothing is left to braid.' : 'The braiding of the lines is nondegenerate, as in any pure gapped order.'],
      ['As a mixed phase', trivial ? 'Product state' : P.pure ? 'Pure' : P.easy ? 'Not intrinsic' : 'Intrinsically mixed', (trivial ? 'Every other phase here can be reset to it.' : P.easy ? 'A local channel prepares it from a product state.' : 'No local channel can prepare it from a product state.') + back],
      ['As a gapless phase', '', trivial ? GAPLESS.Vec : P.gapless || (P.pure ? GAPLESS.pure : GAPLESS[P.kind])]];
  }
  const anyons = P.rep.filter(x => x !== '1');
  $('order').innerHTML = `${P.name} with ${P.strong ? 'strong ℤ<sub>2</sub> symmetry' : 'ℤ<sub>2</sub> broken from strong to weak'}<small>${P.pure ? (anyons.length ? 'Pure symmetry-enriched order' : 'Pure ℤ<sub>2</sub> SPT') : P.easy ? 'Mixed phase, not intrinsic' : 'Intrinsically mixed SET'}</small>`;
  return [['Topological order ℬ', P.name, anyons.length ? `The anyons are ${list(anyons)}${P.seen.length ? `, and ${list(P.seen)} ${P.seen.length > 1 ? 'are' : 'is'} transparent among them` : ''}.` : 'No nontrivial anyon survives.'],
    ['ℤ<sub>2</sub> symmetry', P.strong ? 'Strong' : 'Strong to weak', P.strong ? `${i('q')} braids with a symmetry flux, so the charge is conserved exactly. As a gapless phase, ℤ<sub>2</sub> acts only on gapped modes.` : `${i('q')} is transparent: charge has proliferated. As a gapless phase, ℤ<sub>2</sub> acts on the gapless modes.`],
    ['Fractionalization', P.half ? `${P.half} × ${P.half} = ${i('q')}` : P.square ? `flux² = ${P.square}` : 'None', P.half ? `Two ${P.half} anyons carry one unit of charge, so each carries half.${P.square ? ` Equivalently, two symmetry fluxes fuse into ${P.square}.` : ''}` : P.square ? `Two symmetry fluxes fuse into ${P.square}, up to charge.${P.twist ? ' This phase is its partner stacked with a ℤ<sub>2</sub> SPT.' : ''}` : P.strong ? 'Anyons carry whole charges, and two symmetry fluxes fuse into 1 or a charge.' : 'Anyons carry whole charges.'],
    ['As a mixed phase', P.pure ? 'Pure' : P.easy ? 'Not intrinsic' : 'Intrinsically mixed', (P.pure ? (anyons.length ? 'No symmetric local channel can prepare it from a ℤ<sub>2</sub> SPT.' : 'A gapped state without anyons.') : P.easy ? 'A symmetric local channel prepares it from a ℤ<sub>2</sub> SPT.' : 'No symmetric local channel can prepare it from a ℤ<sub>2</sub> SPT.') + back]];
}
function pick(n) {
  P = T.phases[n]; const live = new Set([n, ...P.to]);
  document.querySelectorAll('.graph button').forEach((b, k) => { b.setAttribute('aria-pressed', k === n); b.classList.toggle('dim', !live.has(k)); });
  $('cards').innerHTML = cards().map(([h, big, text]) => `<div><h3>${h}</h3>${big ? `<p class="big">${big}</p>` : ''}<p>${text}</p></div>`).join('');
  drawBraid(); drawEdges();
}
function show(name, n) {
  now = name; T = CASES[name].data ??= CASES[name].make();
  document.querySelectorAll('[data-case]').forEach(b => b.setAttribute('aria-pressed', b.dataset.case === name));
  drawGraph(); pick(n ?? 0);
}

/* ---- wiring ---- */
for (const [id, set] of [['orders', false], ['sets', true]]) $(id).innerHTML = Object.entries(CASES).filter(([, c]) => !!c.set === set).map(([k, c]) => `<button data-case="${k}">${c.title}</button>`).join('');
$('panel-2d').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.case) show(b.dataset.case);
  else if (b.dataset.n) pick(+b.dataset.n);
  else if (b.dataset.show) { const [k, n] = b.dataset.show.split(':'); show(k, n && +n); document.querySelector('.picks').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); }

};
for (const ev of ['pointermove', 'pointerdown']) $('braid').addEventListener(ev, e => { const c = e.target.closest('[data-c]'); if (c) readCell(...c.dataset.c.split(',').map(Number)); });
$('braid').addEventListener('pointerleave', () => readCell());
show('toric', 2);
const fit = new ResizeObserver(drawEdges); fit.observe(document.querySelector('.graph'));
document.fonts?.ready.then(drawEdges);
}
