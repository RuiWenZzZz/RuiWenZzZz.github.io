/* The tabs and the 1+1D part of /papers/mixed-and-gapless/. The mathematics is in condensation.js. */
'use strict';
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const GROUPS = [[2], [2, 2], [4], [6], [8], [9], 'D4'];
let dims = [4], list = [], now = null, heat = .2;

/* ---- writing symbols ---- */
const Z = n => `ℤ<sub>${n}</sub>`;
const REP = 'Rep(<i>D</i><sub>4</sub>)', group = d => d === 'D4' ? REP : d.map(Z).join('×');
const sub = n => n === 1 ? '1' : dims.length > 1 && n === 4 ? 'ℤ<sub>2</sub>×ℤ<sub>2</sub>' : Z(n);
const pow = (s, n) => n ? `<i>${s}</i>${n > 1 ? `<sup>${n}</sup>` : ''}` : '';
const anyon = x => { const r = dims.length, s = x.map((n, i) => pow((i < r ? 'e' : 'm') + (i % r ? '′' : ''), n)).join(''); return s || '1'; };
const op = (s, at, p) => p ? (p > 1 || p < 0 ? `<i>${s}</i><span class="ss"><span>${p < 0 ? '−' + -p : p}</span><span><i>i</i>${at}</span></span>` : `<i>${s}</i><sub><i>i</i>${at}</sub>`) : '';

/* Generators of a group of anyons: pure charges and pure fluxes when they suffice. */
function generators(A) {
  const r = dims.length, all = [...dims, ...dims], add = (x, y) => x.map((v, i) => (v + y[i]) % all[i]);
  const ord = x => { let k = 1, p = x; while (p.some(v => v)) { p = add(p, x); k++; } return k; };
  const parts = x => (x.slice(0, r).some(v => v)) + (x.slice(r).some(v => v));
  const span = g => { let S = new Map([[all.map(() => 0).join(), all.map(() => 0)]]); for (let grew = 1; grew;) { grew = 0; for (const s of [...S.values()]) for (const y of g) { const z = add(s, y); if (!S.has(z.join())) { S.set(z.join(), z); grew = 1; } } } return S; };
  const pick = from => {
    const g = []; let S = span(g);
    for (const x of from.slice().sort((x, y) => ord(y) - ord(x) || x.filter(v => v).length - y.filter(v => v).length || x.reduce((s, v) => s + v, 0) - y.reduce((s, v) => s + v, 0)))
      if (!S.has(x.join())) { g.push(x); S = span(g); }
    return S.size === A.length ? g.map(x => ({ x, q: ord(x) })) : null;
  };
  return (pick(A.filter(x => parts(x) === 1)) || pick(A)).sort((g, h) => h.x.slice(0, r).some(v => v) - g.x.slice(0, r).some(v => v));
}
const gens = A => A.length === 1 ? '1' : generators(A).map(g => anyon(g.x)).join(', ');

/* The commuting projectors of the fixed-point state. */
function state(P) {
  if (P.rho) return P.rho;
  if (P.A.length === 1) return '<i>ρ</i> ∝ 1';
  const r = dims.length, g = generators(P.A), cluster = r > 1 && P.gapped && P.n === 1 && P.decorated;
  return '<i>ρ</i> ∝ ∏<sub><i>i</i></sub> ' + g.map(({ x, q }) => {
    const a = x.slice(0, r), b = x.slice(r); let s = '';
    if (cluster && a[1]) s = op('Z′', '−1', 1) + op('X', '', 1) + op('Z′', '', 1);
    else {
      a.forEach((p, j) => s += op(j ? 'Z′' : 'Z', '', p)); b.forEach((p, j) => s += op(j ? 'X′' : 'X', '', p));
      a.forEach((p, j) => s += op(j ? 'Z′' : 'Z', '+1', p && (2 * p === dims[j] ? p : -p)));
    }
    return q === 2 ? `<span class="nowrap">½(1 + ${s})</span>` : `<span class="nowrap"><sup>1</sup>⁄<sub>${q}</sub> ∑<sub><i>k</i>&lt;${q}</sub> (${s})<sup><i>k</i></sup></span>`;
  }).join(' ');
}

/* ---- what each algebra means ---- */
function names(P) {
  if (P.names) return P.names;
  if (P.gapped) { const s = P.n > 1 ? 'Gapped phase with spontaneous symmetry breaking' : P.decorated ? 'Gapped SPT' : 'Trivial gapped phase'; return [s, null]; }
  if (P.A.length === 1) return ['Gapless phase with no gapped symmetry', 'strong-to-weak symmetry breaking'];
  if (P.n > 1) return P.intrinsic ? ['Intrinsically gapless SSB phase', 'intrinsically mixed SSB phase'] : ['Gapless SSB phase', 'mixed SSB phase'];
  if (P.intrinsic) return ['Intrinsically gapless SPT', 'intrinsic average SPT'];
  return P.decorated ? ['Gapless SPT', 'average SPT'] : ['Trivial gapless SPT', 'trivial average SPT'];
}
function rows(P) {
  if (P.rows) return P.rows;
  const G = group(dims), H = sub(P.H.length), N = sub(P.N.length), M = sub(P.M), out = [];
  const charge = l => l.length > 1 ? 'charges' : 'charge', show = A => gens(A);
  const z = dims.map(() => 0), zero = [...z, ...z];
  if (P.n > 1) out.push([`${G} → ${H}`, 'broken',
    `Spontaneously broken, with ${P.n} ${P.gapped ? 'vacua' : 'universes'}. Correlations of ${show([zero, ...P.charges.filter(x => x.some(v => v))])} are constant.`,
    `Broken even as a weak symmetry. <i>C</i> is constant for ${show(P.charges)}.`]);
  else out.push([G, 'unbroken', 'No symmetry is broken.', 'The weak symmetry is unbroken.']);
  if (P.M > 1) {
    // The smallest charge of the gapless modes stands for all of them.
    const c = P.mobile.slice().sort((x, y) => x.filter(v => v).length - y.filter(v => v).length || x.reduce((s, v) => s + v, 0) - y.reduce((s, v) => s + v, 0))[0];
    out.push([M, 'acts on the gapless modes',
      `Acts faithfully on the gapless modes, ${P.k ? `with anomaly <i>ω</i> = ${P.k} in <i>H</i><sup>3</sup>(${M}, U(1)) = ${M}` : 'without an anomaly'}. ${anyon(c)} has power-law correlations.`,
      `Broken from strong to weak. For ${anyon(c)}, <i>C</i> vanishes and <i>R</i><sub>1</sub> is constant.`, 1]);
  } else out.push(['1', 'no gapless modes', 'Nothing is gapless.', 'There is nothing to heat, so the state stays pure.']);
  if (P.N.length > 1) out.push([N, 'acts on gapped modes', `Acts only on gapped modes. The string ${P.strings.length > 1 && generators(P.A).filter(g => g.x.slice(dims.length).some(v => v)).length > 1 ? 'orders' : 'order'} of ${generators(P.A).filter(g => g.x.slice(dims.length).some(v => v)).map(g => anyon(g.x)).join(' and ')} ${P.strings.length > 1 && generators(P.A).filter(g => g.x.slice(dims.length).some(v => v)).length > 1 ? 'are' : 'is'} constant.`,
    'Stays a strong symmetry, with the same string order.']);
  else out.push(['1', 'acts on gapped modes', 'No symmetry acts only on gapped modes.', 'No strong symmetry survives.']);
  return out;
}

/* ---- Rep(D4), from Section 4 of the paper ---- */
const ONE = k => `1<sub><i>${k}</i></sub>`, AN = (g, k) => `([${g === '1' ? g : `<i>${g}</i>`}], ${k === '1' ? 1 : ONE(k)})`, CAL = n => `𝒜<sub>${n}</sub>`;
const still = ['1', 'no gapless modes', 'Nothing is gapless.', 'There is nothing to heat, so the state stays pure.'];
const broke = (n, w, l) => [REP, 'broken', `Spontaneously broken, with ${n} ${w}.`, `Broken even as a weak symmetry. <i>C</i> is constant for ${l}.`];
const gap = (n, name, K, terms) => ({ id: 'd' + n, label: CAL(n), gapped: true, names: [`Gapped phase: ${name}`, null],
  rho: `<i>ρ</i> ∝ ∏<sub><i>j</i></sub> <span class="nowrap">(<i>g<sub>j</sub></i> ∈ ${K})</span> ${terms}` });
const RL = h => `<i>R</i><span class="ss"><span><i>${h}</i></span><span><i>j</i></span></span>`, LL = h => `<i>L</i><span class="ss"><span><i>${h}</i></span><span><i>j</i>+1</span></span>`, pr = t => `<span class="nowrap">½(1 + ${t})</span>`;
const V4 = 'ℤ<sub>2</sub><sup><i>ab</i></sup>', VV = 'ℤ<sub>2</sub><sup><i>a</i></sup>×ℤ<sub>2</sub><sup><i>b</i></sup>', Z4 = 'ℤ<sub>4</sub><sup><i>ca</i></sup>', D4 = '<i>D</i><sub>4</sub>';
const REPD4 = [
  { id: 'd1', label: '1', x: 50, y: 8, none: true, head: '𝒜 = 1', names: ['Gapless phase with no gapped symmetry', 'strong-to-weak symmetry breaking'], rho: '<i>ρ</i> ∝ 1', M: 0,
    rows: [[REP, 'unbroken', 'No symmetry is broken.', 'The weak symmetry is unbroken.'], [REP, 'acts on the gapless modes', 'The whole symmetry acts faithfully on the gapless modes.', 'Broken from strong to weak.', 1], ['1', 'acts on gapped modes', 'No line acts only on gapped modes.', 'No strong symmetry survives.']] },
  { id: 'd8', label: CAL(8), x: 22, y: 50, intrinsic: true, k: 1, head: `${CAL(8)} = 1 ⊕ ${AN('1', 'ca')} ⊕ ${AN('ab', 'a')} ⊕ ${AN('ab', 'c')}`, names: ['Intrinsically gapless SPT', 'intrinsic average SPT'],
    rho: `<i>ρ</i> = 2<sup>−<i>L</i></sup> ∏<sub><i>j</i></sub> ${pr(`<i>Z</i><span class="ss"><span>${ONE('ca')}</span><span><i>j</i></span></span>`)} ${pr(RL('ab') + `<i>Z</i><span class="ss"><span>${ONE('a')}</span><span><i>j</i></span></span>` + LL('ab'))}`,
    rows: [[REP, 'unbroken', 'No symmetry is broken.', 'The weak symmetry is unbroken.'],
      ['<i>E</i>', 'acts on the gapless modes', `Acts as two copies of the generator of a ℤ<sub>2</sub> with anomaly <i>ω</i> = 1 in <i>H</i><sup>3</sup>(ℤ<sub>2</sub>, U(1)) = ℤ<sub>2</sub>.`, 'Broken from strong to weak. <i>S</i><sub><i>E</i></sub> commutes with <i>ρ</i> but takes the values +2 and −2.', 1],
      [`${ONE('a')}, ${ONE('c')}, ${ONE('ca')}`, 'act on gapped modes', `Act only on gapped modes. The string orders of ${AN('1', 'ca')}, ${AN('ab', 'a')} and ${AN('ab', 'c')} are constant.`, 'Stay strong symmetries, with the same string orders.']] },
  { id: 'd20', label: CAL(20), x: 74, y: 50, intrinsic: true, k: 0, head: `${CAL(20)} = 1 ⊕ ${AN('ab', '1')} ⊕ ${AN('a', '1')}`, names: ['Intrinsically gapless SSB phase', 'intrinsically mixed SSB phase'],
    rho: `<i>ρ</i> ∝ ∏<sub><i>j</i></sub> ${pr(RL('a') + LL('a'))} ${pr(RL('b') + LL('b'))}`,
    rows: [broke(3, 'universes', `${AN('ab', '1')} and ${AN('a', '1')}`), ['ℤ<sub>2</sub>', 'acts on the gapless modes', 'Acts on Ising modes in each universe, without an anomaly.', 'Broken from strong to weak.', 1], ['1', 'acts on gapped modes', 'No line acts only on gapped modes.', 'No strong symmetry survives.']] },
  { ...gap(37, `${REP}/(ℤ<sub>2</sub>×ℤ<sub>2</sub>) symmetry breaking`, V4, pr(RL('ab') + LL('ab'))), x: 22, y: 92, head: `${CAL(37)} = 1 ⊕ ${AN('1', 'a')} ⊕ ${AN('1', 'c')} ⊕ ${AN('1', 'ca')} ⊕ ${AN('ab', '1')} ⊕ ${AN('ab', 'a')} ⊕ ${AN('ab', 'c')} ⊕ ${AN('ab', 'ca')}`,
    rows: [broke(2, 'vacua', AN('ab', '1')), still, [`${ONE('a')}, ${ONE('c')}, ${ONE('ca')}`, 'act on gapped modes', 'Act only on gapped modes.', 'Stay strong symmetries.']] },
  { ...gap(31, 'ℤ<sub>2</sub>×ℤ<sub>2</sub> symmetry breaking', VV, pr(RL('a') + LL('a')) + ' ' + pr(RL('b') + LL('b'))), x: 58, y: 92, head: `${CAL(31)} = 1 ⊕ ${AN('1', 'c')} ⊕ ${AN('ab', '1')} ⊕ ${AN('ab', 'c')} ⊕ 2${AN('a', '1')}`,
    rows: [broke(4, 'vacua', `${AN('ab', '1')} and ${AN('a', '1')}`), still, [ONE('c'), 'acts on gapped modes', 'Acts only on gapped modes.', 'Stays a strong symmetry.']] },
  { ...gap(33, `${REP} symmetry breaking`, D4, '<span class="nowrap"><sup>1</sup>⁄<sub>8</sub> ∑<sub><i>h</i></sub> ' + RL('h') + `<i>L</i><span class="ss"><span><i>h</i><sup>−1</sup></span><span><i>j</i>+1</span></span></span>`), x: 90, y: 92, head: `${CAL(33)} = 1 ⊕ ${AN('ab', '1')} ⊕ ${AN('a', '1')} ⊕ ${AN('c', '1')} ⊕ ${AN('ca', '1')}`,
    rows: [broke(5, 'vacua', 'all four flux classes'), still, ['1', 'acts on gapped modes', 'No line acts only on gapped modes.', 'No strong symmetry survives.']] }];
{
  const by = k => REPD4.find(P => P.id === 'd' + k), link = (k, up, down, next) => Object.assign(by(k), { above: up.map(by), below: down.map(by), next: next.map(by) });
  link(1, [], [8, 20, 37, 31, 33], [8, 20]); link(8, [1], [37], [37]); link(20, [1], [31, 33], [31, 33]); link(37, [1, 8], [], []); link(31, [1, 20], [], []); link(33, [1, 20], [], []);
}

/* ---- the sandwich ---- */
const D = [112, -62], H0 = 196, Y = 292, X0 = 22, X1 = 172, X2 = 346;
const at = (x, u, v) => [x + D[0] * u, Y - H0 * v + D[1] * u].map(t => t.toFixed(1)).join(' ');
const quad = (a, b, c, d) => `M${a}L${b}L${c}L${d}Z`;
const face = x => quad(at(x, 0, 0), at(x, 1, 0), at(x, 1, 1), at(x, 0, 1));
const slab = (p, q, o) => `<path d="${quad(at(p, 0, 0), at(q, 0, 0), at(q, 1, 0), at(p, 1, 0))}" fill="#fff" fill-opacity="${o}"/><path d="${quad(at(p, 0, 1), at(q, 0, 1), at(q, 1, 1), at(p, 1, 1))}" fill="#fff" fill-opacity="${o * 1.5}"/><path d="M${at(p, 0, 0)}L${at(q, 0, 0)}M${at(p, 1, 0)}L${at(q, 1, 0)}M${at(p, 0, 1)}L${at(q, 0, 1)}M${at(p, 1, 1)}L${at(q, 1, 1)}" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" fill="none"/>`;
const NU = 9, NV = 13, cells = Array.from({ length: NU * NV }, () => Math.random()), target = cells.map(() => Math.random());
let warm = 0;
function drawBox() {
  $('box').innerHTML = `<g stroke-linejoin="round">${slab(X0, X1, .08)}${slab(X1, X2, .03)}
    <path d="${face(X0)}" fill="#fff" fill-opacity=".9" stroke="#fff" stroke-width="1.8"/>
    <path d="${face(X1)}" fill="var(--coral)" fill-opacity=".94" stroke="var(--coral)" stroke-width="1.8"/>
    <path d="${face(X2)}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-width="1.8"/><g id="cells">${cells.map((_, n) => { const i = n % NU, j = n / NU | 0; return `<path d="${quad(at(X2, i / NU, j / NV), at(X2, (i + 1) / NU, j / NV), at(X2, (i + 1) / NU, (j + 1) / NV), at(X2, i / NU, (j + 1) / NV))}" fill="#fff"/>`; }).join('')}</g><g id="waves" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round">${'<path/>'.repeat(6)}</g></g>`;
  const tag = (x, y, t, c = '') => `<span class="t ${c}" style="left:${x / 4.8}%;top:${y / 3.3}%">${t}</span>`, mid = x => x + D[0] / 2, my = Y - H0 / 2 + D[1] / 2;
  $('tags').innerHTML = tag(mid(X0), my, '𝒞', 'dark') + tag(mid(X1), my, '𝒜', 'dark') + tag((X0 + D[0] + X1) / 2 - 18, Y + 20, '𝒵(𝒞)') + tag((X1 + D[0] + X2) / 2 - 26, Y + 20, '𝒵(𝒞)/𝒜');
}
/* The slider of the club sandwich. It changes only the picture. */
function setWarm(s) {
  warm = s; const words = s <= 0 ? 'gapless phase' : s >= 1 ? 'maximally mixed' : 'mixed phase';
  $('T1').setAttribute('aria-valuetext', words); $('T1').parentNode.querySelector('output').textContent = words; paint(clock);
}
/* The order that is left after condensing. */
function reduced(P) {
  const w = P.k ? '<i>ω</i>' : '', vec = (g, up) => up ? `𝒵(Vec<span class="ss"><span>${up}</span><span>${g}</span></span>)` : `𝒵(Vec<sub>${g}</sub>)`;
  if (P.gapped) return ['Trivial', '𝒜 is Lagrangian, so no gapless modes are left to heat.'];
  if (dims === 'D4') return P.none ? [`𝒵(${REP})`, 'Nothing is condensed.'] : [vec('ℤ<sub>2</sub>', w), 'The order <span class="nowrap">𝒵(𝒞)/𝒜</span> of the club sandwich. Its boundary carries the gapless modes.'];
  return [vec(dims.length > 1 && P.M === 4 ? group(dims) : Z(P.M), w), P.A.length === 1 ? 'Nothing is condensed.' : 'The order <span class="nowrap">𝒵(𝒞)/𝒜</span> of the club sandwich. Its boundary carries the gapless modes.'];
}
function paint(ms) {
  const w = $('waves'); if (!w) return;
  const s = warm, t = ms / 1000, rough = Math.min(1, s * 1.6);
  [...w.children].forEach((p, j) => {
    const v0 = (j + .5) / 6, pts = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, wave = Math.sin(6.6 * u - 1.1 * t + j * .9) * .045;
      const noise = (Math.sin(i * 12.9 + j * 78.2 + Math.floor(t * 7) * 3.7) * 43758.5) % 1;
      pts.push(at(X2, u, Math.min(.99, Math.max(.01, v0 + wave * (1 - s) + noise * .075 * rough))));
    }
    p.setAttribute('d', 'M' + pts.join('L')); p.style.opacity = Math.max(0, 1 - 1.15 * s);
  });
  [...$('cells').children].forEach((c, n) => c.setAttribute('fill-opacity', (cells[n] * .95 * Math.min(1, s * 1.15)).toFixed(3)));
}

/* ---- the diagram of algebras ---- */
function drawHasse() {
  const box = document.querySelector('.hasse'), rep = dims === 'D4';
  const level = P => { let n = P.A.length, l = 0; for (let p = 2; n > 1; p++) while (n % p === 0) { n /= p; l++; } return l; };
  const rowsOf = []; if (!rep) list.forEach(P => (rowsOf[level(P)] ??= []).push(P));
  const kind = P => P.n * 100 + (P.decorated ? 50 : 0) + P.M;
  rowsOf.forEach((row, l) => {
    row.sort((a, b) => kind(a) - kind(b));
    const stagger = row.length > 6;
    row.forEach((P, i) => { P.x = row.length === 1 ? 50 : 7 + 86 * (i / (row.length - 1)); P.y = 8 + 84 * l / (rowsOf.length - 1) + (stagger ? (i % 2 ? 8.5 : -8.5) : 0); });
  });
  $('which').innerHTML = rep ? `The diagram shows part of the ${REP} case: the two intrinsic phases in the paper and the gapped phases that contain them.` : 'The diagram shows every condensable algebra, smallest at the top.';
  box.classList.toggle('dense', list.length > 12);
  box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${list.flatMap(P => P.next.map(Q => `<line x1="${P.x}" y1="${P.y}" x2="${Q.x}" y2="${Q.y}" stroke="#fff" vector-effect="non-scaling-stroke" data-e="${P.id}|${Q.id}"/>`)).join('')}</svg>`
    + list.map((P, i) => `<button data-i="${i}" class="${P.gapped ? 'full' : P.intrinsic ? 'intr' : ''}" style="left:${P.x}%;top:${P.y}%">${P.label || gens(P.A)}</button>`).join('');
}
function pick(P) {
  now = P;
  document.querySelectorAll('.hasse button').forEach((b, i) => b.setAttribute('aria-pressed', list[i] === P));
  // Bright lines: everything that can be reached from here by condensing more, or by channels.
  const line = new Set([P, ...P.above, ...P.below].map(Q => Q.id));
  document.querySelectorAll('.hasse line').forEach(l => {
    const [a, b] = l.dataset.e.split('|'), on = line.has(a) && line.has(b) && !(P.above.some(Q => Q.id === a) && P.below.some(Q => Q.id === b));
    l.setAttribute('stroke', on ? 'var(--coral)' : '#fff'); l.setAttribute('stroke-width', on ? 3 : 1.2); l.setAttribute('stroke-opacity', on ? 1 : .4);
  });
  const [g, m] = names(P);
  $('alg').innerHTML = `${P.head || '𝒜 = ' + P.A.map(anyon).join(' ⊕ ')}<small>${g}${m ? `, or ${m}` : ''}</small>`;
  $('rows').innerHTML = rows(P).map(([s, what, a, b, hot]) => `<tr${hot ? ' class="hot"' : ''}><td><b>${s}</b>${what}</td><td data-l="Gapless">${a}</td><td data-l="Mixed">${b}</td></tr>`).join('');
  $('alg').classList.toggle('long', !!P.head && P.head.length > 60);
  $('rho').innerHTML = state(P);
  $('rnote').innerHTML = dims === 'D4' ? '<i>R</i> and <i>L</i> multiply the group element on a site from the right and the left, and <i>Z</i> multiplies by a character.' : 'This is the state at infinite temperature, in a fixed charge sector. <i>Z</i> and <i>X</i> are the clock and shift operators on each site.';
  [$('red').innerHTML, $('rednote').innerHTML] = reduced(P);
}
function choose(d, want) {
  dims = d; list = d === 'D4' ? REPD4 : phases(d);
  document.querySelectorAll('#panel-1d .groups button').forEach((b, i) => b.setAttribute('aria-pressed', String(GROUPS[i]) === String(d)));
  drawHasse();
  if (d === 'D4') return pick(list.find(P => P.id === 'd' + (want || 8)));
  pick(list.find(P => want ? generators(P.A).length === 1 && P.A.some(x => x.join() === want) && P.intrinsic : 0) || list.find(P => P.intrinsic) || list.find(P => P.decorated && !P.gapped) || list[0]);
}

/* ---- the chart ---- */
const RS = [2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64], LOW = 1e-3, cold = correlators(0, RS);
let data = cold;
const temp = s => s >= 1 ? Infinity : 2 * s / (1 - s);
const say = s => s <= 0 ? 'T = 0' : s >= 1 ? 'T = ∞' : `T = ${temp(s) < 10 ? temp(s).toFixed(2) : Math.round(temp(s))} J`;
const num = v => v < 1e-4 ? '< 0.0001' : v.toFixed(4);
function drawPlot() {
  const svg = $('plot'), W = svg.clientWidth, HH = svg.clientHeight, l = 46, r = 92, t = 14, b = 44;
  if (!W) return;
  const x = v => l + (W - l - r) * Math.log(v / 2) / Math.log(32), y = v => t + (HH - t - b) * Math.log(1 / v) / Math.log(1 / LOW);
  // A curve that drops below the axis is cut where it crosses it.
  // Steep segments are drawn as exponentials, the others as straight lines on the logarithmic axes.
  const fine = f => data.flatMap((q, i) => i && f(data[i - 1]) > 2.5 * f(q) ? [.25, .5, .75, 1].map(w => ({ r: data[i - 1].r + w * (q.r - data[i - 1].r), v: f(data[i - 1]) ** (1 - w) * f(q) ** w })) : [{ r: q.r, v: f(q) }]);
  const path = f0 => { let d = '', p = null; const f = q => q.v; for (const q of fine(f0)) { const v = f(q); if (v >= LOW) d += (d ? 'L' : 'M') + x(q.r) + ' ' + y(v); else { if (p && f(p) >= LOW && v > 0) { const w = Math.log(f(p) / LOW) / Math.log(f(p) / v), rr = Math.exp(Math.log(p.r) * (1 - w) + Math.log(q.r) * w); d += 'L' + x(rr) + ' ' + y(LOW); } break; } p = q; } return d; };
  const ticks = [1, .1, .01, .001], last = data.at(-1), series = [['string order', 1, '--c1', () => 1], ['<tspan font-style="italic">R</tspan><tspan font-size="11" dy="4">1</tspan>', last.R, '--c2', q => q.R], ['|<tspan font-style="italic">C</tspan>|', last.C, '--c3', q => q.C]];
  // End labels are moved apart when two curves finish close together.
  const ys = series.map(s => y(Math.max(s[1], LOW))); if (ys[1] - ys[0] < 20) ys[1] = ys[0] + 20; if (Math.abs(ys[2] - ys[1]) < 20) ys[2] < ys[1] ? ys[1] = ys[2] + 20 : ys[2] = ys[1] + 20;
  let out = ticks.map((v, i) => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${l - 8}" y="${y(v) + 5}" text-anchor="end" fill="var(--soft)">${v}</text>`).join('');
  out += [2, 4, 8, 16, 32, 64].map(v => `<text x="${x(v)}" y="${HH - b + 22}" text-anchor="middle" fill="var(--soft)">${v}</text>`).join('') + `<text x="${(l + W - r) / 2}" y="${HH - 2}" text-anchor="middle" fill="var(--soft)">distance <tspan font-style="italic">r</tspan></text>`;
  out += `<path d="M${cold.map(q => x(q.r) + ' ' + y(q.C)).join('L')}" fill="none" stroke="var(--c3)" stroke-opacity=".5" stroke-width="1.2"/>`;
  out += [...series.keys()].reverse().map(i => [series[i], i]).map(([[n, , c, f], i]) => `<path d="${path(f)}" fill="none" stroke="var(${c})" stroke-width="2.5" stroke-linejoin="round"${i || last.R < .95 ? '' : ' stroke-dasharray="9 9"'}/>`
    + (n.includes('C') && last.C < LOW ? '' : `<text x="${W - r + 8}" y="${ys[i] + 5}" fill="var(--ink)">${n}</text>`)).join('');
  if (last.C < LOW) { if (data[0].C < LOW) out += `<text x="${x(2) + 10}" y="${HH - b - 10}" fill="var(--ink)">|<tspan font-style="italic">C</tspan>| ${heat >= 1 ? '= 0' : 'is below 0.001'}</text>`; else { const i = data.findIndex(v => v.C < LOW), p = data[Math.max(i - 1, 0)], q = data[i], k = i ? Math.log(p.C / 4e-3) / Math.log(p.C / Math.max(q.C, 1e-99)) : 0; out += `<text x="${x(Math.exp(Math.log(p.r) + k * (Math.log(q.r) - Math.log(p.r)))) + 12}" y="${y(4e-3) + 5}" fill="var(--ink)">|<tspan font-style="italic">C</tspan>|</text>`; } }
  out += '<line id="hair" stroke="var(--soft)" hidden/>';
  svg.innerHTML = out;
  svg.onpointermove = e => {
    const px = e.clientX - svg.getBoundingClientRect().left, q = data.reduce((a, c) => Math.abs(x(c.r) - px) < Math.abs(x(a.r) - px) ? c : a), h = $('hair'), tip = $('tip');
    h.removeAttribute('hidden'); for (const k of ['x1', 'x2']) h.setAttribute(k, x(q.r)); h.setAttribute('y1', t); h.setAttribute('y2', HH - b);
    tip.hidden = false; tip.innerHTML = `<i>r</i> = ${q.r}<br>string order 1<br><i>R</i><sub>1</sub> ${num(q.R)}<br>|<i>C</i>| ${num(q.C)}`;
    tip.style.left = Math.min(W - tip.offsetWidth, x(q.r) + 12) + 'px'; tip.style.top = y(.06) + 'px';
  };
  svg.onpointerleave = () => { $('tip').hidden = true; $('hair')?.setAttribute('hidden', ''); };
}
function setHeat(s) {
  heat = s; data = s <= 0 ? cold : correlators(Math.min(temp(s), 1e9), RS);
  for (const id of ['T2']) { $(id).value = s; $(id).setAttribute('aria-valuetext', say(s)); $(id).parentNode.querySelector('output').innerHTML = say(s).replace('T', '<i>T</i>').replace('J', '<i>J</i>'); }
  $('vals').innerHTML = data.map(q => `<tr><td>${q.r}</td><td>1</td><td>${num(q.R)}</td><td>${num(q.C)}</td></tr>`).join('');
  drawPlot();
}

/* ---- wiring ---- */
let clock = 0, seen = true, lastStep = 0;
const groups = document.querySelector('#panel-1d .groups');
groups.innerHTML = GROUPS.map((d, i) => `<button data-g="${i}">${group(d)}</button>`).join('');
groups.onclick = e => { const b = e.target.closest('button'); if (b) choose(GROUPS[b.dataset.g]); };
document.querySelector('.hasse').onclick = e => { const b = e.target.closest('button'); if (b) pick(list[b.dataset.i]); };
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const [d, w] = b.dataset.go.split(':'); choose(d === 'D4' ? d : [+d], w); document.querySelector('#panel-1d .lab').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); });

/* ---- the Rep(D4) chain ---- */
// Elements are [x, y, z] for a^x b^y c^z. Each acts on the square that carries the glyph.
const mul = (g, h) => { const [x, y] = g[2] ? [h[1], h[0]] : h; return [(g[0] + x) % 2, (g[1] + y) % 2, (g[2] + h[2]) % 2]; };
const say4 = g => ({ '000': '1', '100': 'a', '010': 'b', '110': 'ab', '001': 'c', '011': 'ca', '101': 'cb', '111': 'abc' })[g.join('')];
const glyph = g => { let m = [1, 0, 0, 1]; if (g[2]) m = [0, 1, 1, 0]; const sx = g[1] ? -1 : 1, sy = g[0] ? -1 : 1; m = [m[0] * sx, m[1] * sy, m[2] * sx, m[3] * sy]; return `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path transform="matrix(${m.join(' ')} 0 0)" d="M-5 9V-8H7M-5 0H4" fill="none" stroke="currentColor" stroke-width="3.4"/></svg>`; };
const CHAR = { a: g => (g[0] + g[1]) % 2 ? -1 : 1, c: g => g[2] ? -1 : 1, ca: g => (g[0] + g[1] + g[2]) % 2 ? -1 : 1, E: g => g[2] || g[0] !== g[1] ? 0 : g[0] ? -2 : 2 };
const coin = () => Math.random() < .5 ? 1 : 0, LEN = 6, CHAIN = {
  8: { name: 'Intrinsic average SPT', spread: { a: [[1, 1]], c: [[1, 1]], ca: [[1, 1]], E: [[2, 1 / 2], [-2, 1 / 2]] },
    text: `<p>In the ${CAL(8)} state every <i>g<sub>j</sub></i> lies in ${Z4} = {1, <i>ca</i>, <i>ab</i>, <i>cb</i>}. The three one-dimensional lines always equal 1, so they are strong. <i>S</i><sub><i>E</i></sub> is +2 or −2 with equal weight, so it is only weak.</p>`,
    draw: () => { for (;;) { const k = Array.from({ length: LEN }, () => [[0, 0, 0], [0, 1, 1], [1, 1, 0], [1, 0, 1]][Math.random() * 4 | 0]), h = k.reduce(mul); if (CHAR.a(h) === 1) return k; } } },
  20: { name: 'Intrinsically mixed SSB', spread: { a: [[1, 1 / 2], [-1, 1 / 2]], c: [[1, 2 / 3], [-1, 1 / 3]], ca: [[1, 1 / 2], [-1, 1 / 2]], E: [[2, 1 / 6], [0, 2 / 3], [-2, 1 / 6]] },
    text: `<p>In the ${CAL(20)} state no line has a single value, so none is strong. The fluxes [<i>ab</i>] and [<i>a</i>] are long-range ordered, which gives <i>n</i> = 3. Any gapped phase it can come from has 4 or 5 vacua.</p>`,
    draw: () => { const even = Math.random() < 2 / 3; for (;;) { const k = Array.from({ length: LEN }, () => [coin(), coin(), coin()]); if ((k.reduce((s, g) => s + g[2], 0) % 2 === 0) === even) return k; } } } };
let state4 = 8;
$('dpick').innerHTML = [8, 20].map(k => `<button data-k="${k}">${CHAIN[k].name}, ${CAL(k)}</button>`).join('');
function draw4() {
  const S = CHAIN[state4], k = S.draw(), h = k.reduce(mul), sign = v => v > 0 ? '+' + v : v < 0 ? '−' + -v : '0';
  document.querySelectorAll('#dpick button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === state4));
  $('dtext').innerHTML = S.text;
  $('dchain').innerHTML = k.map(g => `<span>${glyph(g)}<i>${say4(g)}</i></span>`).join('') + `<span class="hol">${glyph(h)}<em>holonomy <i>${say4(h)}</i></em></span>`;
  $('dvals').innerHTML = Object.keys(CHAR).map(n => `<tr><td><i>S</i><sub>${n === 'E' ? '<i>E</i>' : ONE(n)}</sub></td><td>${sign(CHAR[n](h))}</td><td><div class="bar">${S.spread[n].map(([v, w]) => `<span style="flex:${w}"${v === CHAR[n](h) ? ' class="on"' : ''}>${sign(v)}</span>`).join('')}</div>${S.spread[n].length === 1 ? 'strong' : 'weak'}</td></tr>`).join('');
}
$('dpick').onclick = e => { const b = e.target.closest('button'); if (b) { state4 = +b.dataset.k; draw4(); } };
$('dnew').onclick = draw4;
draw4();

/* ---- the two tabs ---- */
const TABS = ['1d', '2d'];
function open(t, write) {
  for (const k of TABS) { const on = k === t; $('panel-' + k).hidden = !on; $('tab-' + k).setAttribute('aria-selected', on); $('tab-' + k).tabIndex = on ? 0 : -1; }
  if (write) try { history.replaceState(null, '', '#' + t); } catch { }
}
document.querySelector('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) open(b.dataset.tab, 1); };
document.querySelector('.tabs').onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const t = TABS.find(k => $('panel-' + k).hidden); open(t, 1); $('tab-' + t).focus(); };
const fromHash = () => { const t = location.hash.slice(1); if (TABS.includes(t)) open(t); };
open('1d'); fromHash(); addEventListener('hashchange', fromHash);
$('T1').oninput = e => setWarm(+e.target.value);
$('T2').oninput = e => setHeat(+e.target.value);
drawBox(); choose([4]); setHeat(.2); setWarm(0);
const sized = new ResizeObserver(drawPlot); sized.observe($('plot'));
const watch = new IntersectionObserver(e => seen = e[0].isIntersecting); watch.observe($('box'));
const step = ms => {
  if (seen && !calm.matches && ms - lastStep > 40) {
    lastStep = clock = ms;
    cells.forEach((c, n) => { cells[n] += (target[n] - c) * .25; if (Math.abs(target[n] - c) < .05) target[n] = Math.random(); });
    paint(ms);
  }
  requestAnimationFrame(step);
};
requestAnimationFrame(step);
}
