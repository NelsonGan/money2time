#!/usr/bin/env python3
"""Build the launch-screen banner, assets/splash.png: the app icon tile beside
the Money2Time wordmark, the same lockup as App Studio's BrandLockup (gap 0.26
of the tile, wordmark 0.52 of the tile).

The image is transparent; the splash background colour comes from the
expo-splash-screen entry in app.json. Android 12+ clips the splash icon to a
circle 2/3 of its 288dp canvas (192dp across), so app.json draws the banner
192dp wide there, which keeps the whole lockup inside the circle.

Requires Pillow. Run from apps/mobile: python3 scripts/generate-splash.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

MOBILE = Path(__file__).resolve().parent.parent
ICON = MOBILE / "assets/app-icons/classic/icon-light.png"
WORDMARK = MOBILE.parent / "app-studio/public/assets/icons/money2time-wordmark.png"
OUT = MOBILE / "assets/splash.png"

TILE = 460  # icon tile height in px; keeps the 243 px wordmark at or below its source size
GAP = round(TILE * 0.26)
WORD_H = round(TILE * 0.52)
SHADOW_OFFSET = round(TILE * 0.03)  # the tile's shadow drops this far
SHADOW_BLUR = TILE * 0.035  # Gaussian radius; the shadow fades out by about 3 radii
# Room for the whole shadow, equal on every side so the lockup stays centred.
PAD = math.ceil(SHADOW_OFFSET + 3 * SHADOW_BLUR)
SUPERSAMPLE = 4


def main() -> None:
    src = Image.open(ICON).convert("RGBA")
    # The icon art carries its own tile ~4.5% in from the edge: crop to it so the
    # banner shows one rounded tile, not two.
    inset = round(src.width * 0.045)
    icon = src.crop((inset, inset, src.width - inset, src.height - inset))
    icon = icon.resize((TILE, TILE), Image.LANCZOS)

    big = TILE * SUPERSAMPLE
    mask = Image.new("L", (big, big), 0)
    # iOS app icon corner: ~22.4% of the tile.
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, big - 1, big - 1), radius=round(big * 0.224), fill=255)
    mask = mask.resize((TILE, TILE), Image.LANCZOS)
    icon.putalpha(mask)

    word = Image.open(WORDMARK).convert("RGBA")
    word_w = round(word.width * WORD_H / word.height)
    word = word.resize((word_w, WORD_H), Image.LANCZOS)

    width = PAD + TILE + GAP + word_w + PAD
    height = PAD + TILE + PAD
    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))

    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    tile_shadow = Image.new("RGBA", (TILE, TILE), (26, 46, 42, 0))
    tile_shadow.putalpha(mask.point(lambda a: round(a * 0.16)))
    shadow.alpha_composite(tile_shadow, (PAD, PAD + SHADOW_OFFSET))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(SHADOW_BLUR)))

    canvas.alpha_composite(icon, (PAD, PAD))
    canvas.alpha_composite(word, (PAD + TILE + GAP, PAD + (TILE - WORD_H) // 2))
    canvas.save(OUT, optimize=True)
    print(f"Wrote {OUT.relative_to(MOBILE)} ({width}x{height})")


if __name__ == "__main__":
    main()
