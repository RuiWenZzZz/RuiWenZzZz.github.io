/* The diagrams on /papers/time-reversal/. */
'use strict';
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const Z2T = 'ℤ_2^T', Z4T = 'ℤ_4^T', S3T = 'S_3^T', Z22T = `ℤ_2×${Z2T}`, Z32T = `ℤ_3×${Z2T}`, KRAMERS = '$T^2 = −1$';
const put = (id, html) => $(id).innerHTML = tex(html);

/* ---- the three types of simple objects, and what becomes of them when the category is complexified ----
   X is an object of the real category (a square). Its image is a sum of objects of another category, over C (circles).
   Each entry: name, End(X), complexified End(X), image of X, explanation, drawing. */
const ROW = 58, simple = (x, bar) => `<circle cx="${x}" cy="${ROW}" r="16" class="${bar ? 'open' : 'solid'}"/><text x="${x}" y="${ROW + 6}" class="${bar ? '' : 'dark'}">Y</text>${bar ? `<path d="M${x - 5} ${ROW - 11}H${x + 7}" class="bar"/>` : ''}`;
// Time reversal maps an object to itself: an arrow that returns to where it starts.
const loop = x => `<path d="M${x - 8} ${ROW - 18}C${x - 22} ${ROW - 46} ${x + 22} ${ROW - 46} ${x + 10} ${ROW - 24}" class="turn"/><path d="M${x + 6} ${ROW - 17}l-1 -11l10 5Z" class="head"/>`;
const plus = x => `<text x="${x}" y="${ROW + 6}" class="num">⊕</text>`, square = sign => `<text x="255" y="${ROW + 6}">T<tspan dy="-7" class="num">2</tspan><tspan dy="7" class="num"> = ${sign}</tspan></text>`;
const TYPES = [
  ['Real', 'ℝ', 'ℂ', 'Y', `$X$ stays simple. Time reversal maps $Y$ to itself, with $T^2 = 1$, so it is a singlet. An example is either $ℤ_3$ charge in $\\Rep(${S3T})$.`,
    simple(130) + loop(130) + square('1')],
  ['Complex', 'ℂ', 'ℂ ⊕ ℂ', 'Y ⊕ \\bar Y', `$X$ splits into two different simple objects, and time reversal exchanges them. An example is the pair of $ℤ_3$ charges in $\\Rep(${Z32T})$.`,
    simple(130) + plus(162) + simple(194, true) + `<path d="M137 ${ROW - 24}C148 ${ROW - 41} 176 ${ROW - 41} 187 ${ROW - 24}" class="turn"/><path d="M134 ${ROW - 18}l0 -11l9 6Z" class="head"/><path d="M190 ${ROW - 18}l0 -11l-9 6Z" class="head"/><text x="162" y="${ROW - 42}">T</text>`],
  ['Quaternionic', 'ℍ', 'M_2(ℂ)', 'Y ⊕ Y', `$X$ becomes two copies of the same simple object. Time reversal maps $Y$ to itself, but with ${KRAMERS}, so $Y$ cannot appear alone. This is a Kramers doublet. An example is $Q$ in $\\Rep(${Z4T})$, where $Y$ is the odd charge of $ℤ_2 = \\{1, T^2\\}$.`,
    simple(130) + plus(162) + simple(194) + loop(130) + loop(194) + square('−1')]];
$('types').innerHTML = `<div class="heads" aria-hidden="true"><span></span><svg viewBox="0 0 296 26"><text x="30" y="18">𝒞</text><text x="198" y="18">𝒞<tspan dy="-7" class="num">ℂ</tspan></text></svg></div>` + TYPES.map(([name, A, , , , drawing], t) => `<button data-t="${t}"><span>${name}<b>${tex(`$\\End(X) = ${A}$`)}</b></span><svg viewBox="0 0 296 88" aria-hidden="true"><rect x="102" y="1" width="193" height="86" rx="8" class="other"/><rect x="14" y="${ROW - 16}" width="32" height="32" rx="5" class="solid"/><text x="30" y="${ROW + 6}" class="dark">X</text><path d="M58 ${ROW - 5}v10M58 ${ROW}H84" class="maps"/><path d="M92 ${ROW}l-10 -5v10Z" class="end"/>${drawing}</svg></button>`).join('');
function setType(t) {
  const [, , big, parts, text] = TYPES[t]; document.querySelectorAll('#types button').forEach((b, k) => b.setAttribute('aria-pressed', k === t));
  put('tsum', `<span class="gap">$X ↦ ${parts}$</span> $\\End(X) ⊗_ℝ ℂ = ${big}$`); put('tkey', text);
}
$('types').onclick = e => { const b = e.target.closest('button'); if (b) setType(+b.dataset.t); };

/* ---- the twisted pentagon ---- */
const F = (x, star) => star ? `(F^{${x}})^*` : `F^{${x}}`, pin = (x, y, html, w, h, c = '') => `<span class="${c}" style="left:${x * 100 / w}%;top:${y * 100 / h}%">${tex(html)}</span>`;
function drawPentagon(anti) {
  // A tree is a leaf (0 to 3) or a pair of trees. It is drawn with its leaves on top and its root at the bottom.
  const W = 23, H = 62, trees = [[[[[0, 1], 2], 3], 62, 250], [[[0, [1, 2]], 3], 150, 84], [[0, [[1, 2], 3]], 350, 84], [[0, [1, [2, 3]]], 438, 250], [[[0, 1], [2, 3]], 250, 400]];
  const span = t => typeof t === 'number' ? [t, t] : [span(t[0])[0], span(t[1])[1]];
  const at = (t, x, y) => { const [l, r] = span(t); return [x + W * ((l + r) / 2 - 1.5), y - H / 2 + H * (r - l) / 3]; };
  const branch = (t, x, y) => typeof t === 'number' ? '' : t.map(c => { const [a, b] = at(c, x, y), [u, v] = at(t, x, y); return `<path d="M${a} ${b}L${u} ${v}" class="line${c === 0 && anti ? ' anti' : ''}"/>` + branch(c, x, y); }).join('');
  const draw = ([t, x, y]) => branch(t, x, y) + `<path d="M${x} ${y + H / 2}v14" class="line"/>` + [...'abcd'].map((l, k) => `<text x="${x + W * (k - 1.5)}" y="${y - H / 2 - 8}"${!k && anti ? ' class="anti"' : ''}>${l}</text>`).join('');
  const arrow = (p, q, hot) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], e = [q[0] - 9 * u[0], q[1] - 9 * u[1]];
    return `<path d="M${p}L${e}" class="move${hot ? ' hot' : ''}"/><path d="M${q}L${e[0] - 6 * u[1]} ${e[1] + 6 * u[0]}L${e[0] + 6 * u[1]} ${e[1] - 6 * u[0]}Z" class="tip${hot ? ' hot' : ''}"/>`; };
  // In the middle: what happens when F is pulled across the line a.
  const c = anti ? ' anti' : '', cross = `<path d="M196 192V272M318 192V272" class="line wide${c}"/><text x="196" y="183" class="big${c}">a</text><text x="318" y="183" class="big${c}">a</text>`;
  $('penta').innerHTML = trees.map(draw).join('') + arrow([84, 192], [112, 140]) + arrow([203, 84], [297, 84]) + arrow([388, 140], [416, 192], anti) + arrow([100, 305], [196, 378]) + arrow([304, 378], [400, 305]) + cross;
  const p = (x, y, s, k) => pin(x, y, s, 500, 470, k);
  $('ptags').innerHTML = p(62, 150, `$${F('a,b,c')}$`) + p(250, 60, `$${F('a,bc,d')}$`) + p(448, 150, `$${F('b,c,d', anti)}$`, anti ? 'hot' : '') + p(120, 366, `$${F('ab,c,d')}$`) + p(386, 366, `$${F('a,b,cd')}$`) + p(anti ? 261 : 257, 232, anti ? '$F = F^*$' : '$F = F$', 'big');
  document.querySelectorAll('#linear button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === anti));
  put('pentagon', `$${anti ? `\\hot{${F('b,c,d', true)}}` : F('b,c,d')}\\, ${F('a,bc,d')}\\, ${F('a,b,c')}$\u200b$= ${F('a,b,cd')}\\, ${F('ab,c,d')}$`);
  put('sign', anti ? `Take all four lines to be time reversal $T$ itself, with $T ⊗ T = 1$. The equation becomes $F^* F = 1$. Every phase solves it, and rescaling the junctions removes the phase. $${Z2T}$ has no anomaly in 1+1 dimensions.`
    : `Take all four lines to be a unitary $ℤ_2$ line $g$. The equation becomes $F^2 = 1$, so $F = ±1$. The sign cannot be removed. It is the anomaly of $ℤ_2$ in 1+1 dimensions.`);
}
$('linear').onclick = e => { const b = e.target.closest('button'); if (b) drawPentagon(+b.dataset.t); };

/* ---- gapped phases and domain walls ----
   A row of "walls" belongs to one phase. Every letter is an elementary wall to another phase, given by the algebra of
   symmetric operators on it: R (one state), C (two states that T exchanges) or H (a Kramers doublet).
   The entry of a phase with itself lists the defects inside it. */
const FOUR = 'Two lines, $1$ and $Q$. $Q$ is a Kramers doublet, and $Q ⊗ Q = 4 · 1$.';
const REAL3 = [`$\\Rep(${S3T})$`, 'Three invertible lines with $ℤ_3$ fusion rules. All of them are real.'], COMPLEX3 = ['$\\Rep_ℝ(ℤ_3)$', 'Two lines, $1$ and $C$. $C$ is complex, and $C ⊗ C = 2 · 1 + C$.'];
const GRAPHS = {
  two: { spots: [[50, 10], [14, 86], [86, 86]], walls: ['CC C C', 'C R H', 'C H R'],
    defects: [[`$\\Vec_{${Z2T}}$`, 'Two invertible lines: $1$ and the domain wall $T$.', 'z2'], [`$\\Rep(${Z2T}) = \\Vec_ℝ$`, 'Only the trivial line.'], [`$\\Rep(${Z2T}) = \\Vec_ℝ$`, 'Only the trivial line.']] },
  four: { spots: [[50, 9], [50, 52], [14, 90], [86, 90]], walls: ['CCCC CC C C', 'CC CCCC CC CC', 'C CC RH C', 'C CC C RH'],
    defects: [[`$\\Vec_{${Z4T}}$`, 'Four invertible lines: $1$, $T$, $T^2$ and $T^3$.', 'z4'],
      [`$\\Vec_{${Z22T}}^α$`, 'Four invertible lines: $1$, $a$, $T$ and $aT$. They have a mixed anomaly $α$.', 'z22'], [`$\\Rep(${Z4T})$`, FOUR], [`$\\Rep(${Z4T})$`, FOUR]] },
  six: { spots: [[31, 9], [10, 50], [90, 50], [69, 9], [31, 91], [69, 91]],
    walls: ['CCCCCC CCC CCC CC C C', 'CCC RC HC C R H', 'CCC HC RC C H R', 'CC C C CCCCCC CCC CCC', 'C R H CCC RRR HHH', 'C H R CCC HHH RRR'],
    defects: [[`$\\Vec_{${S3T}}$`, 'Six invertible lines, three of them anti-linear. They form the group $S_3$.', 's3'], COMPLEX3, COMPLEX3, [`$\\Vec_{${Z32T}}$`, 'Six invertible lines, three of them anti-linear. All of them commute.', 'z3'], REAL3, REAL3] } };

/* The same graph serves two symmetries when they are related by gauging. Then only the names of the phases differ.
   A phase is [unbroken symmetry, label, number of vacua, what time reversal does]. */
const only = '$T$ preserves the only vacuum.', none = n => `None of the ${n} vacua is invariant.`, swap = 'It exchanges the two vacua.';
const ALL = '\\{1\\}';   // the trivial group: everything is broken
const VIEWS = {
  z2: { graph: 'two', name: Z2T, phases: [[ALL, '', 2, swap], [Z2T, 'trivial', 1, only], [Z2T, 'Haldane', 1, `${only} The ends of the chain have ${KRAMERS}.`]] },
  z4: { graph: 'four', name: Z4T, dual: 'z22', gauge: 'ℤ_2', phases: [[ALL, '', 4, none('four')], ['ℤ_2', '', 2, swap], [Z4T, 'trivial', 1, only], [Z4T, 'SPT', 1, `${only} The ends of the chain have $T^4 = −1$.`]] },
  z22: { graph: 'four', name: Z22T, extra: 'mixed anomaly', dual: 'z4', gauge: 'ℤ_2', phases: [['ℤ_2', '', 2, swap], [ALL, '', 4, none('four')],
    ['\\{1, T\\}', '', 2, `$T$ preserves both vacua. Because of the anomaly, one of them is a Haldane chain relative to the other.`], ['\\{1, aT\\}', '', 2, `$aT$ preserves both vacua. Because of the anomaly, one of them is a Haldane chain relative to the other.`]] },
  s3: { graph: 'six', name: S3T, dual: 'z3', gauge: 'ℤ_3', phases: [[ALL, '', 6, none('six')], [Z2T, 'trivial', 3, 'Each vacuum is preserved by one of the three time reversals.'], [Z2T, 'Haldane', 3, 'Each vacuum is preserved by one of the three time reversals, and is a Haldane chain.'],
    ['ℤ_3', '', 2, swap], [S3T, 'trivial', 1, only], [S3T, 'Haldane', 1, `${only} The ends of the chain have ${KRAMERS}.`]] },
  z3: { graph: 'six', name: Z32T, dual: 's3', gauge: 'ℤ_3', phases: [['ℤ_3', '', 2, swap], [Z32T, 'trivial', 1, only], [Z32T, 'Haldane', 1, `${only} The ends of the chain have ${KRAMERS}.`],
    [ALL, '', 6, none('six')], [Z2T, 'trivial', 3, '$T$ preserves all three vacua.'], [Z2T, 'Haldane', 3, `$T$ preserves all three vacua, and each is a Haldane chain.`]] } };
const VACUA = { 1: 'one vacuum', 2: 'two vacua', 3: 'three vacua', 4: 'four vacua', 6: 'six vacua' };
let view = 'z4', now = 1;
const full = v => `$${v.name}$` + (v.extra ? ` with a ${v.extra}` : '');
/* "CCH" becomes "2 C + H" */
const count = w => [...'RCH'].filter(c => w.includes(c)).map(c => { const n = w.split(c).length - 1; return (n > 1 ? n + ' ' : '') + { R: 'ℝ', C: 'ℂ', H: 'ℍ' }[c]; }).join(' + ');

function drawGraph() {
  const V = VIEWS[view], G = GRAPHS[V.graph];
  put('phases', '<svg aria-hidden="true"></svg><div></div>' + V.phases.map(([u, label, n], k) => `<button data-k="${k}" class="${G.defects[k][2] ? 'full' : ''}" style="left:${G.spots[k][0]}%;top:${G.spots[k][1]}%">$${u}$<small>${label || n + ' vacua'}</small></button>`).join(''));
  put('twin', V.dual ? `${full(V)} and ${full(VIEWS[V.dual])} share this graph, because gauging $${V.gauge}$ turns one into the other.` : '');
  $('twin').hidden = !V.dual;
}
function drawWalls() {
  const box = $('phases'), svg = box.querySelector('svg'), W = box.clientWidth, H = box.clientHeight; if (!W) return;
  const G = GRAPHS[VIEWS[view].graph], P = G.spots.map(([x, y]) => [x * W / 100, y * H / 100]), row = G.walls[now].split(' ');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); let faint = '', bright = '', labels = '';
  P.forEach(([x, y], a) => P.forEach(([u, v], b) => { if (b <= a) return; const d = `M${x} ${y}L${u} ${v}`; if (a === now || b === now) bright += d; else faint += d; }));
  P.forEach(([x, y], k) => { if (k !== now) labels += `<span style="left:${(x + P[now][0]) / 2}px;top:${(y + P[now][1]) / 2}px">${tex(`$${count(row[k])}$`)}</span>`; });
  svg.innerHTML = `<path d="${faint}" class="faint"/><path d="${bright}" class="bright"/>`; box.querySelector('div').innerHTML = labels;
}
function pick(k) {
  now = k; const V = VIEWS[view], G = GRAPHS[V.graph], [u, label, n, what] = V.phases[k], [name, lines, symmetry] = G.defects[k], whole = u === V.name;
  document.querySelectorAll('#phases button').forEach((b, j) => b.setAttribute('aria-pressed', j === k)); drawWalls();
  put('phase', `$${V.name}$ ${u === ALL ? 'completely broken' : whole ? 'unbroken' : `broken to $${u}$`}<small>${label ? { trivial: 'Trivial phase', Haldane: 'Haldane phase', SPT: 'Symmetry-protected phase' }[label] + ', ' + VACUA[n] : VACUA[n].replace(/^./, c => c.toUpperCase())}</small>`);
  const cards = [['Time reversal', symmetry ? 'Broken' : 'Unbroken', what], ['Symmetric defects', name, lines],
    symmetry ? ['Type', 'Galois-real', `$\\End(1) = ℂ$, because time reversal is broken. Numbers are conjugated by the anti-linear lines.`] : ['Type', '$ℝ$-real', `$\\End(1) = ℝ$, because time reversal is unbroken.`],
    !symmetry ? ['As a symmetry', 'None', `The operators of a time-reversal symmetry form a Galois-real category. An <span class="nowrap">$ℝ$-real</span> one describes defects only.`]
    : symmetry === view ? ['As a symmetry', 'The symmetry itself', 'In the completely broken phase, the defects are the symmetry operators.']
    : ['As a symmetry', `$${VIEWS[symmetry].name}$` + (VIEWS[symmetry].extra ? `, ${VIEWS[symmetry].extra}` : ''), `This is what becomes of $${V.name}$ when $${V.gauge}$ is gauged. Phases and walls stay the same, and only the names change.`, symmetry]];
  put('cards', cards.map(([h, big, text, go]) => `<div><h3>${h}</h3><p class="big">${big}</p><p>${text}</p>${go ? `<p class="jump"><button data-view="${go}">Use this symmetry</button></p>` : ''}</div>`).join(''));
}
function open(v, k) {
  view = v; document.querySelectorAll('#symmetries button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  drawGraph(); pick(k);
}
put('symmetries', Object.entries(VIEWS).map(([k, v]) => `<button data-view="${k}">$${v.name}$${v.extra ? `, ${v.extra}` : ''}</button>`).join(''));
// The first phase shown is the most broken one that is not the symmetry itself, if there is one.
$('symmetries').onclick = e => { const b = e.target.closest('button'); if (b) open(b.dataset.view, { z2: 2, z4: 1, z22: 0, s3: 3, z3: 0 }[b.dataset.view]); };
$('phases').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.k); };
$('cards').onclick = e => { const b = e.target.closest('[data-view]'); if (!b) return; open(b.dataset.view, now); $('symmetries').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); };

/* ---- the SymTFT: an anyon line leaves the boundary, crosses the sheet of time reversal and ends in the other vacuum ---- */
const swapped = { e: 'm', m: 'e' }, bulk = { act: 'e', cond: 'e' };
/* The symmetry on the boundary and the reason, for each action of time reversal and each condensed anyon. */
function explain(act, a) {
  const b = swapped[a];
  if (act === 'x') return ['\\TY_{\\bar ℂ}(ℤ_2)', `The sheet turns $${a}$ into $${b}$, so $${a}$ is condensed in one vacuum and $${b}$ in the other. The line where the sheet ends has no inverse. Its square is $1 + f$, where $f$ is the fermion $em$.`];
  if (act === 't') return [Z22T, `The line $${b}$ generates $ℤ_2$. Crossing $T$ twice does nothing to $${a}$, and $T ⊗ T = 1$.`];
  if (act === a) return [Z4T, `Crossing $T$ twice multiplies $${a}$ by $−1$, and so does crossing $${b}$. On the boundary this means $T ⊗ T = ${b}$.`];
  return [Z22T, `The line $${b}$ generates $ℤ_2$, and $T ⊗ T = 1$. But $${b}$ is a Kramers doublet, and this is the mixed anomaly.`, ', mixed anomaly'];
}
function drawCode() {
  const { act, cond: a } = bulk, b = act === 'x' ? swapped[a] : a, D = [156, -96], H = 168, Y = 296, A = 62, B = 470;
  const P = (x, u, v) => [x + D[0] * u, Y - H * v + D[1] * u], s = p => p.map(t => t.toFixed(1)).join(' '), quad = (...p) => `M${p.map(s).join('L')}Z`;
  const face = (p, q) => quad(P(A, p, 0), P(A, q, 0), P(A, q, 1), P(A, p, 1)), edge = (u, v) => `M${s(P(A, u, v))}L${s(P(B, u, v))}`;
  const arc = t => P(A + 205 * Math.sin(Math.PI * t), .2 + .6 * t, .42), path = (p, q) => 'M' + Array.from({ length: 31 }, (_, k) => s(arc(p + (q - p) * k / 30))).join('L');
  const [cx, cy] = arc(.5), end = t => { const [x, y] = arc(t); return `<circle cx="${x}" cy="${y}" r="5" class="end"/>`; };
  $('quiche').innerHTML = `<defs><linearGradient id="qfade" gradientUnits="userSpaceOnUse" x1="320" x2="492" y1="0" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="qmask" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="330"><path d="M0 0H500V330H0Z" fill="url(#qfade)"/></mask></defs>
    <g mask="url(#qmask)"><path d="${quad(P(A, 0, 0), P(B, 0, 0), P(B, 1, 0), P(A, 1, 0))}" class="floor"/><path d="${edge(1, 0)}${edge(1, 1)}" class="edge"/></g>
    <path d="${face(.5, 1)}" class="vac two"/><path d="${path(.5, 1)}" class="anyon ${b}"/>${end(1)}
    <g mask="url(#qmask)"><path d="${quad(P(A, .5, 0), P(B, .5, 0), P(B, .5, 1), P(A, .5, 1))}" class="sheet"/><path d="${edge(.5, 0)}${edge(.5, 1)}" class="rim"/></g>
    <path d="${face(0, .5)}" class="vac"/><path d="M${s(P(A, .5, 0))}L${s(P(A, .5, 1))}" class="seam"/>
    <path d="${path(0, .5)}" class="anyon ${a}"/>${end(0)}<circle cx="${cx}" cy="${cy}" r="6.5" class="cross"/>
    <g mask="url(#qmask)"><path d="${edge(0, 0)}${edge(0, 1)}" class="edge"/></g>`;
  const tag = (x, y, t, c) => pin(x, y, t, 500, 330, c), [fx, fy] = arc(.22), [bx, by] = arc(.78);
  $('qtags').innerHTML = tag(fx, fy - 15, `$${a}$`) + tag(bx, by - 15, `$${b}$`) + tag(P(A, .5, 1)[0] + 20, P(A, .5, 1)[1] + 22, '$T$') + (act === a ? tag(cx + 46, cy, KRAMERS) : '') + tag(88, 314, 'boundary') + tag(330, 314, 'toric code');
  document.querySelectorAll('#codes button').forEach(k => k.setAttribute('aria-pressed', k.dataset.act === act || k.dataset.cond === a));
  const [name, why, extra = ''] = explain(act, a); put('qkey', `<p class="eq">Symmetry: $${name}$${extra}</p><p class="note">${why}</p>`);
}
$('codes').onclick = e => { const b = e.target.closest('button'); if (b) { Object.assign(bulk, b.dataset); drawCode(); } };
setType(2); drawPentagon(1); drawCode(); open('z4', 1);
const fit = new ResizeObserver(drawWalls); fit.observe($('phases'));
}
