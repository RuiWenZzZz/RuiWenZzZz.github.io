/* The mathematics behind the 2+1D part of the interactive page for arXiv:2612.02573.

   An abelian theory is a finite group of lines x with spins t(x), in units of a full turn.
   A decohered phase keeps a subgroup of the lines. With a Z2 symmetry the lines include the
   charge q, which every phase keeps.
   A local channel from B2 to B1 exists exactly when there is a braided functor B1 -> B2, which for
   abelian lines is a homomorphism that preserves the spins (and q). channelGraph finds all of them. */
function channelGraph({ dims, spin, q }) {
  const add = (x, y) => x.map((v, i) => (v + y[i]) % dims[i]), key = x => x.join('');
  let lines = [[]];
  for (const d of dims) lines = lines.flatMap(x => [...Array(d).keys()].map(v => [...x, v]));
  const near = (a, b) => Math.abs(a - b - Math.round(a - b)) < 1e-9;
  const braid = (x, y) => { const v = spin(add(x, y)) - spin(x) - spin(y); return v - Math.floor(v + 1e-9); };
  const span = (set, x) => {
    const out = new Map(set.map(y => [key(y), y]));
    for (let p = x; !out.has(key(p)); p = add(p, x)) for (const y of set) { const z = add(p, y); out.set(key(z), z); }
    return [...out.values()];
  };
  const id = set => set.map(key).sort().join(' ');
  const start = q ? span([lines[0]], q) : [lines[0]], found = new Map([[id(start), start]]), queue = [start];
  while (queue.length) { const A = queue.pop(); for (const x of lines) if (!A.some(y => key(y) === key(x))) { const B = span(A, x), k = id(B); if (!found.has(k)) { found.set(k, B); queue.push(B); } } }

  /* Is there a spin-preserving homomorphism A -> B? With onto, one that is an isomorphism.
     B may belong to another theory T, such as a Z2 SPT. */
  const maps = (A, B, onto, T) => {
    const tSpin = T ? T.spin : spin, tq = T ? T.q : q, tAdd = T ? (x, y) => x.map((v, i) => (v + y[i]) % T.dims[i]) : add, one = B.find(y => y.every(v => !v));
    if (onto && A.length !== B.length) return false;
    const grow = (dom, f) => {                                          // f is defined on the subgroup dom
      const x = A.find(y => !f.has(key(y)));
      if (!x) return !onto || new Set([...f.values()].map(key)).size === B.length;
      for (const y of B) {
        if (!near(spin(x), tSpin(y))) continue;
        const g = new Map(f), next = [...dom]; let ok = true;
        for (let p = x, r = y, n = 0; ok && n < 64; p = add(p, x), r = tAdd(r, y), n++) {
          for (const d of dom) {
            const u = add(p, d), v = tAdd(r, f.get(key(d)));
            if (g.has(key(u))) { if (key(g.get(key(u))) !== key(v)) { ok = false; break; } }
            else if (!near(spin(u), tSpin(v))) { ok = false; break; }
            else { g.set(key(u), v); next.push(u); }
          }
          if (dom.some(d => key(d) === key(p))) break;
        }
        if (ok && grow(next, g)) return true;
      }
      return false;
    };
    const f = new Map([[key(lines[0]), one]]);
    if (q) f.set(key(q), tq);
    return grow(q ? start : [lines[0]], f);
  };

  /* One phase for every equivalence class of subgroups. The first one found with the simplest lines stands for it. */
  const simple = B => B.reduce((s, x) => s + x.filter(v => v).length, 0) + B.reduce((s, x, i) => s + x.reduce((t, v, j) => t + v * (j + 1), 0), 0) / 1e4;
  const phases = [];
  for (const B of [...found.values()].sort((a, b) => b.length - a.length || simple(a) - simple(b))) {
    const same = phases.find(P => maps(B, P.B, true));
    if (same) same.copies.push(B); else phases.push({ B, copies: [B] });
  }
  for (const P of phases) {
    P.transparent = P.B.filter(x => P.B.every(y => near(braid(x, y), 0)));
    P.to = phases.filter(Q => Q !== P && maps(Q.B, P.B));                // phases that a channel can reach from P
  }
  for (const P of phases) P.twoWay = P.to.filter(Q => Q.to.includes(P));
  /* Lines of the picture: remove one generator at a time. Every other channel is a composition of these. */
  const inside = (A, B) => A.length < B.length && A.every(x => B.some(y => key(x) === key(y)));
  const edges = [];
  for (const P of phases) for (const Q of phases) {
    if (P === Q || !Q.copies.some(A => inside(A, P.B))) continue;
    if (phases.some(R => R !== P && R !== Q && R.copies.some(C => inside(C, P.B) && Q.copies.some(A => inside(A, C))))) continue;
    edges.push([P, Q, P.twoWay.includes(Q)]);
  }
  return { phases, edges, lines, braid, key, maps, spin };
}
if (typeof module !== 'undefined') module.exports = { channelGraph };
