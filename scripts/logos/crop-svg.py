#!/usr/bin/env python3
"""Crops an SVG to the drawing inside a region: crop-svg.py in.svg out.svg [x0 y0 x1 y1 as fractions of the image].

Renders the SVG with Inkscape, finds the bounding box of everything drawn inside the region (alpha > 1%), and
rewrites the root viewBox (and width/height) to that box, in the SVG's own units. Prints the new viewBox."""
import re
import subprocess
import sys
import tempfile

src, dst = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = (float(v) for v in (sys.argv[3:7] if len(sys.argv) >= 7 else (0, 0, 1, 1)))
svg = open(src, encoding='utf-8').read()
tag = re.search(r'<svg\b[^>]*>', svg, re.S)
head = tag.group(0)


def attr(name):
    found = re.search(r'\s' + name + r'="([^"]*)"', head)
    return found.group(1) if found else None


def number(value):
    return float(re.match(r'[-\d.]+', value).group(0))


view = attr('viewBox')
if view:
    vx, vy, vw, vh = (float(v) for v in re.split(r'[\s,]+', view.strip()))
else:
    vx, vy, vw, vh = 0.0, 0.0, number(attr('width')), number(attr('height'))

# Render with the viewBox as the coordinate system: width/height set to the viewBox size times a scale.
scale = 2400 / vw
render = re.sub(r'\s(width|height|viewBox)="[^"]*"', '', head)
render = render[:-1] + f' viewBox="{vx} {vy} {vw} {vh}" width="{vw * scale:.3f}" height="{vh * scale:.3f}">'
with tempfile.TemporaryDirectory() as tmp:
    open(f'{tmp}/r.svg', 'w', encoding='utf-8').write(svg.replace(head, render, 1))
    subprocess.run(['inkscape', f'{tmp}/r.svg', '--export-type=png', f'--export-filename={tmp}/r.png'], check=True, capture_output=True)
    width, height = (int(v) for v in subprocess.run(['magick', 'identify', '-format', '%w %h', f'{tmp}/r.png'], capture_output=True, text=True, check=True).stdout.split())
    rx, ry = int(width * x0), int(height * y0)
    rw, rh = int(width * x1) - rx, int(height * y1) - ry
    trim = subprocess.run(
        ['magick', f'{tmp}/r.png', '-crop', f'{rw}x{rh}+{rx}+{ry}', '+repage', '-alpha', 'extract', '-threshold', '1%', '-format', '%@', 'info:'],
        capture_output=True, text=True, check=True,
    ).stdout
tw, th, tx, ty = (int(v) for v in re.match(r'(\d+)x(\d+)\+(\d+)\+(\d+)', trim).groups())
pad = 1  # one rendered pixel, so antialiased edges aren't cut
bx = vx + (rx + tx - pad) / scale
by = vy + (ry + ty - pad) / scale
bw = (tw + 2 * pad) / scale
bh = (th + 2 * pad) / scale
box = f'{bx:.3f} {by:.3f} {bw:.3f} {bh:.3f}'
out = re.sub(r'\s(width|height|viewBox)="[^"]*"', '', head)
out = out[:-1] + f' viewBox="{box}" width="{bw:.3f}" height="{bh:.3f}">'
open(dst, 'w', encoding='utf-8').write(svg.replace(head, out, 1))
print(f'{dst} viewBox {box} ratio {bw / bh:.4f}')
