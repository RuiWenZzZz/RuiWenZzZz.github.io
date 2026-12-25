/* The diagrams on /papers/qca/. */
'use strict';
{
const $ = id => document.getElementById(id);
const put = (id, html) => $(id).innerHTML = tex(html);
const pin = (x, y, w, h, html, c = '') => `<span class="${c}" style="left:${x * 100 / w}%;top:${y * 100 / h}%">${tex(html)}</span>`;
const press = (box, on) => document.querySelectorAll(`#${box} button`).forEach(b => b.setAttribute('aria-pressed', on(b)));

/* ---- which categories fit on a tensor product ---- */
const NO = ['Realization', 'None', 'The two ends of a symmetry operator would need dimensions that are not ratios of integers. A QCA cannot repair this.'];
const CATS = {
  fib: { name: 'Fibonacci', x: 30, y: 18, head: 'Not weakly integral', cards: [['Dimensions', '$1, \\, φ$', 'The golden ratio $φ = 1.618…$ has $φ^2 = 2.618…$, which is not an integer.'], ['Fusion rule', '$τ × τ = 1 + τ$', 'It has no version on a tensor product.'], ['Ends of $D_τ$', '$\\ldim · \\rdim = 2.618…$', 'This would have to be a ratio of integers.'], NO] },
  haa: { name: 'Haagerup', x: 70, y: 18, head: 'Not weakly integral', cards: [['Dimensions', '$1, \\, 3.303…$', 'There are three lines of each dimension. The square of $\\frac{3 + \\sqrt{13}}{2}$ is not an integer.'], ['Fusion rule', '$ρ × ρ = 1 + ρ + αρ + α^2ρ$', 'It has no version on a tensor product.'], ['Ends of $D_ρ$', '$\\ldim · \\rdim = 10.9…$', 'This would have to be a ratio of integers.'], NO] },
  ising: { name: 'Ising', x: 22, y: 53, head: 'Weakly integral', cards: [['Dimensions', '$1, \\, 1, \\, \\sqrt 2$', 'The duality $σ$ has $d_σ^2 = 2$.'], ['Fusion rule', '$D_σ D_σ = T\\,(1 + D_f)$', 'The other products hold exactly.'], ['Ends of $D_σ$', '$\\ldim · \\rdim = 1 · 2$', 'Cut $D_σ$ open. One end adds nothing to the Hilbert space, and the other adds a qubit.'], ['QCA', '$T$', 'It translates a chain of qubits by one site.']] },
  ty3: { name: '$\\TY(ℤ_3)$', x: 49, y: 53, head: 'Weakly integral', cards: [['Dimensions', '$1, \\, 1, \\, 1, \\, \\sqrt 3$', 'The duality $m$ has $d_m^2 = 3$.'], ['Fusion rule', '$D_m D_m = T\\,(1 + D_a + D_{a^2})$', 'The other products hold exactly.'], ['Ends of $D_m$', '$\\ldim · \\rdim = 1 · 3$', 'Cut $D_m$ open. One end adds nothing to the Hilbert space, and the other adds a qutrit.'], ['QCA', '$T$', 'It translates a chain of qutrits by one site.']] },
  so3: { name: '$\\SO(3)_2$', x: 77, y: 53, head: 'Weakly integral', cards: [['Dimensions', '$1, \\, 1, \\, 2, \\, \\sqrt 3, \\, \\sqrt 3$', 'The lines are $1$, $Z$, $Y$, $X$ and $X′$. The last two have $d^2 = 3$.'], ['Fusion rule', '$D_X D_X = U\\,(D_1 + D_Y)$', 'Products of two lines with $d = \\sqrt 3$ need a QCA. With a suitable choice of operators, all others hold exactly.'], ['Ends of $D_X$', '$\\ldim · \\rdim = 1 · 3$', 'This is one choice. Attaching a QCA to $D_X$ changes both numbers, but not their product.'], ['QCA', '$\\ind(U) = 3$', 'It has the index of a translation of qutrits.']] },
  s3: { name: '$\\Rep(S_3)$', x: 32, y: 82, head: 'Integral', cards: [['Dimensions', '$1, \\, 1, \\, 2$', 'They are the dimensions of the irreducible representations.'], ['Fusion rule', '$D_E D_E = 1 + D_s + D_E$', 'It holds exactly, like all the others.'], ['Ends of $D_E$', '$\\ldim · \\rdim = 2 · 2$', 'Both ends can add a qubit.'], ['QCA', 'None', 'The operators can be chosen so that no QCA appears.']] },
  ty22: { name: '$\\TY(ℤ_2×ℤ_2)$', x: 66, y: 82, head: 'Integral', cards: [['Dimensions', '$1, \\, 1, \\, 1, \\, 1, \\, 2$', 'This duality has an integer dimension.'], ['Fusion rule', '$D_m D_m = 1 + D_a + D_b + D_{ab}$', 'It holds exactly, like all the others.'], ['Ends of $D_m$', '$\\ldim · \\rdim = 2 · 2$', 'Both ends can add a qubit.'], ['QCA', 'None', 'The operators can be chosen so that no QCA appears.']] } };
const VERDICT = { 'Not weakly integral': 'No realization on a tensor product', 'Weakly integral': 'Realized up to QCAs', Integral: 'Realized exactly' };
$('map').insertAdjacentHTML('beforeend', Object.entries(CATS).map(([k, c]) => `<button data-k="${k}" class="${c.head === 'Integral' ? 'full' : ''}" style="left:${c.x}%;top:${c.y}%">${tex(c.name)}</button>`).join(''));
function choose(k) {
  const c = CATS[k]; press('map', b => b.dataset.k === k);
  put('category', `${c.name}<small>${c.head}. ${VERDICT[c.head]}</small>`); put('cards', c.cards.map(([h, big, text]) => `<div><h3>${h}</h3><p class="big">${big}</p><p>${text}</p></div>`).join(''));
}
$('map').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); };

/* ---- the anyon chain: lines act from above, circuits from below ----
   Every leg 1 + f is a pair of sigma lines. One circuit passes the left one to the neighbour on the left.
   A strand is followed as [leg, half]: half 0 is the left sigma and half 1 the right one. */
let times = 2, leg = 3;
function drawCircuit() {
  const W = 520, H = 400, X = k => 62 + 84 * k, TOP = 112, A = [[158, 214], [262, 318]], END = 366; let s = '', hot = '', knots = '', tags = '', above = '';
  const add = (d, on) => { if (on) hot += d; else s += d; };
  for (let k = -1; k <= 6; k++) {
    // halves[r] says which of the two strands in leg k came from the chosen leg, after r circuits
    const from = r => [0, 1].map(j => { const h = 2 * k + j + r; return Math.floor(h / 2) === leg; });
    const any = r => from(r).some(Boolean);
    add(`M${X(k)} ${TOP}V${times ? A[0][0] : END}`, any(0));
    for (let r = 0; r < times; r++) {
      const [a, b] = A[r], f = from(r);
      add(`M${X(k)} ${a}L${X(k - 1)} ${b}`, f[0]); add(`M${X(k)} ${a}V${b}`, f[1]);
      add(`M${X(k)} ${b}V${r + 1 < times ? A[r + 1][0] : END}`, any(r + 1));
      knots += `<circle cx="${X(k)}" cy="${a}" r="5" class="split"/><circle cx="${X(k)}" cy="${b}" r="5" class="merge"/>`;
    }
    if (k >= 0 && k < 5) { const n = from(times).filter(Boolean).length; knots += `<circle cx="${X(k)}" cy="${END}" r="9" class="end${n === 2 ? ' hot' : n ? ' half' : ''}"/>`; }
  }
  for (let r = 0; r < times; r++) { const y = 74 - 36 * r; above += `M14 ${y}H440`; tags += pin(450, y, W, H, '$𝒟_σ$', 'left') + pin(450, (A[r][0] + A[r][1]) / 2, W, H, '$U_σ$', 'left'); }
  const targets = [1, 2, 3, 4].map(k => `<path d="M${X(k)} ${TOP}V${END}" class="hit" data-k="${k}" tabindex="0" role="button" aria-pressed="${k === leg}" aria-label="Leg ${k + 1}"/>`).join('');
  $('circuit').innerHTML = `<clipPath id="rim"><path d="M14 0H440V400H14Z"/></clipPath><g clip-path="url(#rim)"><path d="${s}" class="wire"/><path d="${above}" class="wire line"/><path d="M14 ${TOP}H440" class="spine"/><path d="${hot}" class="wire hot"/>${knots}</g>${targets}`;
  $('circuittags').innerHTML = tags + pin(450, TOP, W, H, 'chain', 'left') + pin(X(0) + 32, 135, W, H, '$1 ⊕ f$') + pin(X(1) - 54, (A[0][0] + A[0][1]) / 2 - 8, W, H, '$σ$') + pin(X(1) + 13, (A[0][0] + A[0][1]) / 2 + 8, W, H, '$σ$');
  press('times', b => +b.dataset.n === times);
  put('circuitkey', times === 1 ? 'Click a leg to follow it. One duality: the line $𝒟_σ$ is fused into the chain from above, and this changes the sector. The circuit $U_σ$ below changes it back. It splits every leg into two $σ$ lines and passes one of them to the left. Half of the ' + (document.documentElement.dataset.accent || 'coral') + ' site has moved.'
    : 'Click a leg to follow it. Two dualities: above the chain, the two $σ$ lines fuse to $1 + f$, exactly as in the category. Below it, the ' + (document.documentElement.dataset.accent || 'coral') + ' site has been passed on as a whole, one half at a time: $U_σ^2 = T$.');
}
$('times').onclick = e => { const b = e.target.closest('button'); if (b) { times = +b.dataset.n; drawCircuit(); } };
$('circuit').onclick = e => { const k = e.target.dataset.k; if (k) { leg = +k; drawCircuit(); } };
$('circuit').onkeydown = e => { const k = e.target.dataset?.k; if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); leg = +k; drawCircuit(); $('circuit').querySelector(`[data-k="${k}"]`).focus(); } };

choose('ising'); drawCircuit();
}
