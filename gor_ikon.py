#!/usr/bin/env python3
"""Påståendet: ikon + kortbild + og-bild, platt husstil, räknat i pixlar."""
import os

from PIL import Image, ImageDraw

AKCENT = (63, 125, 92)        # skogsgrön
MORK = (47, 92, 68)
PAPPER = (246, 241, 229)
VIT = (255, 255, 255)

UT = "/opt/data/projects/skolappar-next/pastaendet/public"


def bubbla(d, cx, cy, w, h, fyll, kontur):
    """Talenande pratbubbla: rundad rektangel + svans, enform."""
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2],
                        radius=w * 0.28, fill=fyll, outline=kontur, width=2)
    svans = [(cx - w * 0.10, cy + h / 2), (cx - w * 0.22, cy + h / 2 + w * 0.16),
             (cx + w * 0.06, cy + h / 2)]
    d.polygon(svans, fill=fyll)


def ruta(size):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    radie = size // 5
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radie, fill=AKCENT)
    return img, d


def ikon(size):
    img, d = ruta(size)
    u = size / 100.0
    # vit pratbubbla med utropstecken: tre former, grova konturer
    bubbla(d, size * 0.5, size * 0.44, 66 * u, 46 * u, VIT, MORK)
    # utropstecken i akcent
    bw = 10 * u
    d.rounded_rectangle([50 * u - bw / 2, 26 * u, 50 * u + bw / 2, 48 * u],
                        radius=bw / 2, fill=AKCENT)
    d.ellipse([50 * u - bw * 0.75, 52 * u, 50 * u + bw * 0.75, 52 * u + bw * 1.5], fill=AKCENT)
    # stjärna nere i hörnet av bubblan
    d.polygon(stjarna(50 * u + 22 * u, 60 * u, 9 * u), fill=(232, 181, 58))
    return img


def stjarna(cx, cy, r):
    import math
    punkter = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        a = -math.pi / 2 + i * math.pi / 5
        punkter.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return punkter


def storlek(im, storlekar):
    for s in storlekar:
        im.resize((s, s), Image.LANCZOS).save(f"{UT}/icon-{s}.png")


# --- ikonerna ---
i512 = ikon(512)
i512.save(f"{UT}/icon-512.png")
i512.resize((192, 192), Image.LANCZOS).save(f"{UT}/icon-192.png")
i512.resize((180, 180), Image.LANCZOS).save(f"{UT}/apple-touch-icon.png")
ikon(48).save(f"{UT}/favicon-48.png")

# maskable: samma yta men figuren flyttad in (80 % säker zon)
m = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
d = ImageDraw.Draw(m)
d.rounded_rectangle([0, 0, 511, 511], radius=102, fill=AKCENT)
d.rounded_rectangle([0, 0, 511, 511], radius=102, outline=MORK, width=6)
inner = ikon(512).resize((410, 410), Image.LANCZOS)
m.alpha_composite(inner, (51, 51))
m.save(f"{UT}/icon-maskable-512.png")
print("ikoner klara")
