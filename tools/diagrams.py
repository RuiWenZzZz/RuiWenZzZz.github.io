"""Colours the diagrams of the villain edition: emerald lines and glass, brass accents, parchment labels.

Usage: python3 tools/diagrams.py            recolours every picture in villain/pictures, in place
Reads the plain black, white and gold drawing, and does nothing to a picture that is already done.
"""
import re, sys
from pathlib import Path

INK, GOLD, NIGHT, LEAF = "#e6f3ea", "#f0b84a", "#050b08", "#8fbfa0"
LINE = "#3fb37c"    # drawn lines and outlines
FAINT = "#3f8a67"   # edges of boxes, axes
SPARK = "#7fdfa9"   # points and arrow heads
GLASS = "#1f9a5e"   # see-through faces
LABEL = "#d9c593"   # letters and formulas
BRASS = "#e9b03f"   # the one highlighted thing
RIM = "#ffe0a0"     # outline of a brass point

DEFS = (
    '<defs><radialGradient id="hall" cx=".5" cy=".42" r=".75"><stop stop-color="#0d2a1d"/><stop offset=".55" stop-color="#081710"/>'
    '<stop offset="1" stop-color="#040907"/></radialGradient>'
    '<linearGradient id="brass" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#f6cf78"/><stop offset=".5" stop-color="#d99b30"/>'
    '<stop offset="1" stop-color="#8f5c16"/></linearGradient>'
    '<filter id="glow" x="0" y="0" width="480" height="360" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="5"/>'
    '<feComponentTransfer result="b"><feFuncA type="linear" slope=".55"/></feComponentTransfer>'
    '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>\n'
)


def attr(tag, name):
    m = re.search(rf'\s{name}="([^"]*)"', tag)
    return m and m[1]


def put(tag, name, value):
    return re.sub(rf'(\s{name}=")[^"]*"', rf'\g<1>{value}"', tag, count=1)


def shape(m):
    tag = m[0]
    fill, stroke = attr(tag, "fill"), attr(tag, "stroke")
    see = float(attr(tag, "fill-opacity") or 1)
    if stroke == INK:
        faint = float(attr(tag, "stroke-opacity") or 1) < 0.65
        tag = put(tag, "stroke", RIM if fill == GOLD else FAINT if faint else LINE)
        if faint:
            tag = put(tag, "stroke-opacity", "0.8")
    elif stroke == GOLD:
        tag = put(tag, "stroke", BRASS)
    if fill == GOLD:
        tag = put(tag, "fill", "url(#brass)")
    elif fill == INK:
        tag = put(tag, "fill", GLASS if see < 0.6 else SPARK)
    elif fill == LEAF:
        tag = put(tag, "fill", GLASS)
    elif fill == NIGHT:
        tag = put(tag, "fill", "#06120c")
    return tag


def colour(svg):
    if 'id="hall"' in svg:
        return svg
    svg = re.sub(r"<g [^>]*>", lambda m: m[0].replace(INK, LABEL).replace(GOLD, BRASS), svg)
    ground = re.search(r'<path class="b"[^>]*d="M0 0H480V360H0Z"/>\n?', svg)
    head, rest = svg[:ground.start()], svg[ground.end():]
    rest = re.sub(r"<(?:path|circle|rect|ellipse|line|polygon) [^>]*>", shape, rest)
    rest = rest.replace("</svg>", "</g>\n</svg>")
    return head.rstrip("\n") + "\n" + DEFS + '<path fill="url(#hall)" d="M0 0H480V360H0Z"/>\n<g filter="url(#glow)">\n' + rest


if __name__ == "__main__":
    for f in sorted((Path(__file__).parent.parent / "villain" / "pictures").glob("*.svg")):
        f.write_text(colour(f.read_text()))
