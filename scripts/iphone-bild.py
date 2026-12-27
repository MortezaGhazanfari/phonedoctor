#!/usr/bin/env python3
"""Erzeugt das Vorher/Nachher-iPhone für die Startseite als SVG.

iPhone 18 Pro Max (Frontansicht) in Burgunder, eigenes Hintergrundbild (kein Apple-Wallpaper).
`iphone18-nachher.svg` = intaktes Display, `iphone18-vorher.svg` = gleiches Gerät mit gesprungenem Glas.
Beide haben exakt dieselbe Geometrie, damit der Schieberegler deckungsgleich ist.

Aufruf: python3 scripts/iphone-bild.py
"""
import math
import random
from pathlib import Path

ZIEL = Path(__file__).resolve().parent.parent / 'src' / 'assets'
W, H = 400, 840  # Seitenverhältnis wie Pro Max (ca. 77,6 × 163 mm)

# Gehäuse, Rand, Display
BODY = dict(x=8, y=4, w=384, h=832, r=66)
BEZEL = 7    # sichtbarer Metallrand
RAND = 9     # schwarzer Displayrand
SX, SY = BODY['x'] + BEZEL + RAND, BODY['y'] + BEZEL + RAND
SW, SH = BODY['w'] - 2 * (BEZEL + RAND), BODY['h'] - 2 * (BEZEL + RAND)
SR = BODY['r'] - BEZEL - RAND + 2


def rrect(x, y, w, h, r, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" ry="{r}" {extra}/>'


def defs():
    return f'''
  <defs>
    <!-- Metallrand Burgunder: Licht von links oben -->
    <linearGradient id="rand" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b24a5a"/>
      <stop offset="0.18" stop-color="#7d2232"/>
      <stop offset="0.5" stop-color="#4f1220"/>
      <stop offset="0.82" stop-color="#7a2131"/>
      <stop offset="1" stop-color="#2e0911"/>
    </linearGradient>
    <linearGradient id="randKante" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e08a96" stop-opacity="0.9"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="1" stop-color="#e08a96" stop-opacity="0.5"/>
    </linearGradient>
    <linearGradient id="taste" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3a0c16"/>
      <stop offset="0.5" stop-color="#93364a"/>
      <stop offset="1" stop-color="#4a101c"/>
    </linearGradient>
    <!-- Eigenes Hintergrundbild: warme Farbwellen in Burgunder und Kupfer -->
    <radialGradient id="glut1" cx="0.25" cy="0.3" r="0.6">
      <stop offset="0" stop-color="#ff7a59" stop-opacity="0.95"/>
      <stop offset="0.45" stop-color="#b3263f" stop-opacity="0.7"/>
      <stop offset="1" stop-color="#2a0710" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glut2" cx="0.8" cy="0.72" r="0.55">
      <stop offset="0" stop-color="#ffb36b" stop-opacity="0.85"/>
      <stop offset="0.5" stop-color="#8f1d35" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#1a050a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="grund" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b0509"/>
      <stop offset="0.55" stop-color="#3d0b17"/>
      <stop offset="1" stop-color="#0d0205"/>
    </linearGradient>
    <linearGradient id="welle" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffd1a6" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffd1a6" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ffd1a6" stop-opacity="0"/>
    </linearGradient>
    <!-- Glasreflexion -->
    <linearGradient id="glas" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="0.35" stop-color="#ffffff" stop-opacity="0.03"/>
      <stop offset="0.6" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.05"/>
    </linearGradient>
    <filter id="weich" filterUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="wellenblur" filterUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><feGaussianBlur stdDeviation="2.2"/></filter>
    <clipPath id="screen">{rrect(SX, SY, SW, SH, SR)}</clipPath>
  </defs>'''


def tasten():
    # links: Aktionstaste, Lauter, Leiser – rechts: Seitentaste, Kamerasteuerung
    t = []
    for y, h in [(170, 40), (232, 66), (312, 66)]:
        t.append(rrect(BODY['x'] - 3.5, y, 6, h, 2.5, 'fill="url(#taste)"'))
    for y, h in [(262, 104), (520, 58)]:
        t.append(rrect(BODY['x'] + BODY['w'] - 2.5, y, 6, h, 2.5, 'fill="url(#taste)"'))
    return '\n  '.join(t)


def gehaeuse():
    b = BODY
    return f'''
  {tasten()}
  {rrect(b['x'], b['y'], b['w'], b['h'], b['r'], 'fill="url(#rand)"')}
  {rrect(b['x'] + 0.8, b['y'] + 0.8, b['w'] - 1.6, b['h'] - 1.6, b['r'] - 0.8, 'fill="none" stroke="url(#randKante)" stroke-width="1.4"')}
  {rrect(b['x'] + BEZEL, b['y'] + BEZEL, b['w'] - 2 * BEZEL, b['h'] - 2 * BEZEL, b['r'] - BEZEL, 'fill="#050304"')}'''


def wallpaper():
    # sanfte, seidige Farbbänder (glatte Bézier-Kurven, keine Zacken)
    def band(y0, hub, breite, op):
        x0, x1 = SX - 60, SX + SW + 60
        xm = (x0 + x1) / 2
        # zwei Bögen mit gespiegelten Kontrollpunkten = durchgehend glatte Welle
        d = (f'M {x0} {y0} C {x0 + 110} {y0 - hub} {xm - 110} {y0 + hub} {xm} {y0} '
             f'C {xm + 110} {y0 - hub} {x1 - 110} {y0 + hub * 0.6} {x1} {y0 - hub * 0.2}')
        return (f'<path d="{d}" fill="none" stroke="#ff9a6b" stroke-opacity="{op * 0.45}" stroke-width="{breite * 3}" filter="url(#weich)"/>'
                f'<path d="{d}" fill="none" stroke="url(#welle)" stroke-width="{breite}" opacity="{op}" filter="url(#wellenblur)"/>'
                f'<path d="{d}" fill="none" stroke="#ffe4cc" stroke-opacity="{op * 0.7}" stroke-width="1.2"/>')
    baender = band(SY + SH * 0.42, 70, 14, 0.9) + band(SY + SH * 0.6, 55, 9, 0.7) + band(SY + SH * 0.78, 60, 12, 0.6)
    return f'''
  <g clip-path="url(#screen)">
    {rrect(SX, SY, SW, SH, SR, 'fill="url(#grund)"')}
    <ellipse cx="{SX + SW * 0.28}" cy="{SY + SH * 0.33}" rx="{SW * 0.75}" ry="{SH * 0.32}" fill="url(#glut1)" filter="url(#weich)"/>
    <ellipse cx="{SX + SW * 0.78}" cy="{SY + SH * 0.72}" rx="{SW * 0.7}" ry="{SH * 0.3}" fill="url(#glut2)" filter="url(#weich)"/>
    {baender}
  </g>'''


def statusleiste():
    y = SY + 30
    akku_x = SX + SW - 46
    return f'''
  <g font-family="-apple-system, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif" fill="#ffffff">
    <g transform="translate({SX + SW - 108} {y - 6})">
      <rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/>
      <rect x="10" y="3.5" width="3" height="8.5" rx="1"/><rect x="15" y="1" width="3" height="11" rx="1"/>
    </g>
    <path d="M {SX + SW - 76} {y + 1} a 10 10 0 0 1 14 0 l -2 2 a 7 7 0 0 0 -10 0 z M {SX + SW - 72} {y + 4.6} a 4.4 4.4 0 0 1 6 0 l -3 3 z"/>
    <rect x="{akku_x}" y="{y - 5}" width="24" height="12" rx="3.5" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.2"/>
    <rect x="{akku_x + 2}" y="{y - 3}" width="17" height="8" rx="2"/>
    <rect x="{akku_x + 25}" y="{y - 1.5}" width="1.8" height="5" rx="0.9" fill-opacity="0.55"/>
  </g>
  <rect x="{W / 2 - 46}" y="{SY + 14}" width="92" height="28" rx="14" fill="#000000"/>
  <circle cx="{W / 2 + 30}" cy="{SY + 28}" r="5" fill="#0b0b12"/>
  <circle cx="{W / 2 + 30}" cy="{SY + 28}" r="2.2" fill="#1d2440"/>
  <g font-family="-apple-system, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif" fill="#ffffff" text-anchor="middle">
    <text x="{W / 2}" y="{SY + 118}" font-size="19" font-weight="500" fill-opacity="0.85">Phone Doctor</text>
    <text x="{W / 2}" y="{SY + 210}" font-size="92" font-weight="600" letter-spacing="-2" fill-opacity="0.92">10:30</text>
  </g>
  <rect x="{W / 2 - 62}" y="{SY + SH - 18}" width="124" height="5" rx="2.5" fill="#ffffff" fill-opacity="0.75"/>'''


def glas():
    return f'''
  <g clip-path="url(#screen)">
    <path d="M {SX} {SY} L {SX + SW * 0.72} {SY} L {SX} {SY + SH * 0.42} Z" fill="url(#glas)"/>
  </g>'''


def risse(seed=18):
    rnd = random.Random(seed)
    linien, scherben = [], []

    def strahl(cx, cy, winkel, laenge):
        pts = [(cx, cy)]
        x, y, a = cx, cy, winkel
        gesamt = 0
        while gesamt < laenge:
            schritt = rnd.uniform(14, 34)
            a += rnd.uniform(-0.22, 0.22)
            x += math.cos(a) * schritt
            y += math.sin(a) * schritt
            gesamt += schritt
            pts.append((x, y))
            if x < SX - 5 or x > SX + SW + 5 or y < SY - 5 or y > SY + SH + 5:
                break
        return pts

    def pfad(pts):
        return 'M ' + ' L '.join(f'{x:.1f} {y:.1f}' for x, y in pts)

    for (cx, cy, n, maxl) in [(SX + SW * 0.66, SY + SH * 0.58, 24, 620), (SX + SW * 0.16, SY + SH * 0.86, 15, 360)]:
        winkel = sorted(rnd.uniform(0, 2 * math.pi) for _ in range(n))
        strahlen = [strahl(cx, cy, a, rnd.uniform(maxl * 0.35, maxl)) for a in winkel]
        for s in strahlen:
            linien.append((pfad(s), rnd.uniform(0.6, 1.2)))
            # kurze Abzweigungen
            for _ in range(rnd.randint(0, 2)):
                if len(s) > 3:
                    i = rnd.randint(2, len(s) - 2)
                    bx, by = s[i]
                    ab = strahl(bx, by, math.atan2(by - cy, bx - cx) + rnd.choice([-1, 1]) * rnd.uniform(0.5, 1.1), rnd.uniform(30, 110))
                    linien.append((pfad(ab), rnd.uniform(0.5, 0.9)))
        # Spinnennetz-Ringe nahe dem Einschlag
        for ring in [8, 16, 26, 38, 54, 74, 100, 132]:
            for i in range(len(strahlen)):
                if rnd.random() < (0.8 if ring < 60 else 0.45):
                    a1, a2 = strahlen[i], strahlen[(i + 1) % len(strahlen)]
                    def punkt(s, r):
                        acc = 0
                        for j in range(1, len(s)):
                            seg = math.dist(s[j - 1], s[j])
                            if acc + seg >= r:
                                t = (r - acc) / seg
                                return (s[j - 1][0] + (s[j][0] - s[j - 1][0]) * t, s[j - 1][1] + (s[j][1] - s[j - 1][1]) * t)
                            acc += seg
                        return None
                    p1, p2 = punkt(a1, ring * rnd.uniform(0.85, 1.15)), punkt(a2, ring * rnd.uniform(0.85, 1.15))
                    if p1 and p2:
                        mx, my = (p1[0] + p2[0]) / 2 + rnd.uniform(-3, 3), (p1[1] + p2[1]) / 2 + rnd.uniform(-3, 3)
                        linien.append((f'M {p1[0]:.1f} {p1[1]:.1f} Q {mx:.1f} {my:.1f} {p2[0]:.1f} {p2[1]:.1f}', rnd.uniform(0.5, 0.9)))
        # Splitter direkt am Einschlag
        for _ in range(16):
            r0 = rnd.uniform(2, 18)
            a = rnd.uniform(0, 2 * math.pi)
            px, py = cx + math.cos(a) * r0, cy + math.sin(a) * r0
            poly = ' '.join(f'{px + math.cos(a + k * 2.1 + rnd.uniform(-.4, .4)) * rnd.uniform(2, 6):.1f},{py + math.sin(a + k * 2.1 + rnd.uniform(-.4, .4)) * rnd.uniform(2, 6):.1f}' for k in range(3))
            scherben.append(f'<polygon points="{poly}" fill="#ffffff" fill-opacity="{rnd.uniform(0.25, 0.6):.2f}"/>')
        scherben.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="7" fill="#ffffff" fill-opacity="0.55"/>')

    schatten = ''.join(f'<path d="{d}" transform="translate(0.7 0.9)"/>' for d, _ in linien)
    hell = ''.join(f'<path d="{d}" stroke-width="{w:.2f}"/>' for d, w in linien)
    return f'''
  <g clip-path="url(#screen)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#000000" stroke-opacity="0.55" stroke-width="1.4">{schatten}</g>
    <g stroke="#ffffff" stroke-opacity="0.82">{hell}</g>
    {''.join(scherben)}
  </g>'''


def svg(kaputt: bool) -> str:
    titel = 'iPhone 18 Pro Max in Burgunder mit gesprungenem Display' if kaputt else 'iPhone 18 Pro Max in Burgunder mit neuem Display'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{titel}">
  <title>{titel}</title>{defs()}{gehaeuse()}{wallpaper()}{statusleiste()}{risse() if kaputt else ''}{glas()}
</svg>
'''


if __name__ == '__main__':
    (ZIEL / 'iphone18-nachher.svg').write_text(svg(False), encoding='utf-8')
    (ZIEL / 'iphone18-vorher.svg').write_text(svg(True), encoding='utf-8')
    print('geschrieben:', ZIEL / 'iphone18-vorher.svg', ZIEL / 'iphone18-nachher.svg')
