/* Typesets formulas written between dollar signs, such as $D_x^2 = \sqrt{n}$. The output is MathML, which
   browsers draw themselves, in the font STIX Two Math. Use $$...$$ for a displayed formula.
   Type symbols directly (ℤ σ ⊗ × −). Commands: \sqrt{} \frac{}{} \bar{} \hot{} (coral) \, (thin space) \{ \}
   and any other \name, which is set upright, such as \End or \Rep. */
'use strict';
const tex = (() => {
  const OPEN = '([⟨{', CLOSE = ')]⟩}|', BIN = '=+−·×⊗⊕⊠/↦';
  const attr = 'stretchy="false" lspace="0" rspace="0"';
  function mathml(src, display) {
    const t = src.replace(/-/g, '−').replace(/(\S)×(?=\S)/g, '$1\\x ').match(/\\[A-Za-z]+|\\.|\d+(?:\.\d+)?|\S/gu) || []; let k = 0;
    const group = small => { if (t[k] !== '{') return atom(small); k++; const s = row('}', small); k++; return s; };
    const op = (c, small, unary) => {
      if (c === '−' && unary) return `<mo form="prefix" lspace="0" rspace="0">−</mo>`;
      return small || c === '/' ? `<mo lspace="0" rspace="0" stretchy="false">${c}</mo>` : `<mo${c === '·' ? ' lspace=".2em" rspace=".2em"' : ''} stretchy="false">${c === '·' ? '⋅' : c}</mo>`;
    };
    function atom(small, unary) {
      const c = t[k++];
      if (c === '{') { k--; return group(small); }
      if (c === '\\sqrt') return `<msqrt>${group(small)}</msqrt>`;
      if (c === '\\frac') return `<mfrac>${group(small)}${group(small)}</mfrac>`;
      if (c === '\\bar') return `<mover accent="true">${group(small)}<mo stretchy="true">‾</mo></mover>`;
      if (c === '\\hot') return `<mrow class="mhot">${group(small)}</mrow>`;
      if (c === '\\x') return `<mo lspace="${small ? 0 : '.12em'}" rspace="${small ? 0 : '.12em'}">×</mo>`;   // a product of groups, written without spaces
      if (c === '\\,') return '<mspace width=".17em"></mspace>';
      if (c === '\\{' || c === '\\}') return `<mo ${attr}>${c[1]}</mo>`;
      if (c[0] === '\\') return `<mi class="word">${c.slice(1)}</mi>`;
      if (/\d/.test(c)) return `<mn>${c}</mn>`;
      if ('∑∏'.includes(c)) return `<mo rspace=".15em">${c}</mo>`;
      if (c === ',') return `<mo separator="true" lspace="0" rspace="${small ? '.08em' : '.22em'}">,</mo>`;
      if (c === '*') return '<mo lspace="0" rspace="0">∗</mo>';
      if (BIN.includes(c)) return op(c, small, unary);
      if (OPEN.includes(c) || CLOSE.includes(c)) return `<mo ${attr}>${c}</mo>`;
      return /[a-zA-Zα-ω]/.test(c) ? `<mi>${c}</mi>` : `<mi mathvariant="normal">${c}</mi>`;
    }
    function row(end, small) {
      const out = []; let unary = true;
      while (k < t.length && t[k] !== end) {
        const c = t[k]; let s = atom(small, unary), down, up; unary = BIN.includes(c) || OPEN.includes(c) || c === ',';
        while (t[k] === '_' || t[k] === '^' || t[k] === '′') {
          if (t[k] === '′') { k++; s = `<mrow>${s}<mo lspace="0" rspace="0">′</mo></mrow>`; } else if (t[k++] === '_') down = group(true); else up = group(true);
        }
        // Indices on a bracket or on a letter with a tail keep their normal height, as in TeX.
        if (CLOSE.includes(c) && (up || down) || /[gjpqy]/.test(c) && down && !up) { out.push(s); s = '<mrow></mrow>'; }
        const big = '∑∏'.includes(c) && display, [u, o, b] = big ? ['munder', 'mover', 'munderover'] : ['msub', 'msup', 'msubsup'];
        out.push(down && up ? `<${b}>${s}${down}${up}</${b}>` : down ? `<${u}>${s}${down}</${u}>` : up ? `<${o}>${s}${up}</${o}>` : s);
      }
      return out.length === 1 ? out[0] : `<mrow>${out.join('')}</mrow>`;
    }
    return `<math${display ? ' displaystyle="true"' : ''}>${row()}</math>`;
  }
  // Punctuation next to a formula stays on the same line.
  return s => s.replace(/(\(?)(\$\$?)([^$]+)\2([,.;:)]*)/g, (_, a, d, f, z) => { const m = mathml(f, d.length > 1); return a || z ? `<span class="nowrap">${a}${m}${z}</span>` : m; });
})();
{
  const walk = document.createTreeWalker(document.querySelector('main').parentNode, NodeFilter.SHOW_TEXT), found = [];
  while (walk.nextNode()) if (walk.currentNode.data.includes('$') && !walk.currentNode.parentNode.closest('script,style')) found.push(walk.currentNode);
  for (const n of found) { const box = document.createElement('template'); box.innerHTML = tex(n.data); n.replaceWith(box.content); }

  // Chrome reserves room for its tallest root sign even when it draws a short one. Give the unused part back.
  const trim = () => document.querySelectorAll('msqrt:not([style])').forEach(m => {
    const size = parseFloat(getComputedStyle(m).fontSize), gap = m.getBoundingClientRect().right - m.lastElementChild.getBoundingClientRect().right;
    if (gap > 1) m.style.marginRight = `${-gap / size + .04}em`;
  });
  document.fonts.load('1em "STIX Two Math"').then(() => { trim(); new MutationObserver(trim).observe(document.body, { childList: true, subtree: true }); });
}
