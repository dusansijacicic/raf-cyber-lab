"""Pravi web verzije RAF fotografija i logotipa za prezentaciju.

Originali (velike fotografije i logo fajlovi) stoje u materijali/slike-original/
i ne idu ni u git ni na Vercel. Skripta pravi manje JPEG kopije bez EXIF
podataka (uklanja i GPS lokaciju sa telefona) i SVG logotipe u public/raf/.

Pokretanje iz foldera raf-cyber-lab:
    python scripts/make-raf-media.py
Potrebno: Pillow i PyMuPDF (pip install pillow pymupdf).
"""
import re
import sys
from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'materijali' / 'slike-original'
OUT = ROOT / 'public' / 'raf'
LOGO_PDF = 'RAF logotip Latinica Color horizontalni sa R (1).AI.pdf'
RAF_BLUE = '#004282'

# original -> (ime web verzije, najduža stranica u pikselima)
PHOTOS = {
    'OSS IT.jpg': ('it-terminal.jpg', 1600),
    'OAS RN.jpg': ('rn-pokazivaci.jpg', 1000),
    'MAS RI.jpg': ('ri-elektronika.jpg', 1000),
    '20221121_132343.jpg': ('si-laboratorija.jpg', 1000),
    'Pocetna OAS.jpg': ('is-laboratorija.jpg', 1000),
    '20201023-IMG_9918.jpg': ('md-kamera.jpg', 1000),
    '20250620_103806.jpg': ('raf-laboratorija.jpg', 1400),
    '4.jpg': ('game-dev-club.jpg', 1100),
    '20251212_163048.jpg': ('game-dev-unity.jpg', 900),
    '20251208_114422.jpg': ('radionica-arduino.jpg', 1000),
    'DOK M.jpg': ('muzicki-studio.jpg', 1000),
    'IMG_7942.jpg': ('md-sito-stampa.jpg', 1000),
    'MAS M 2.jpg': ('robot-instalacija.jpg', 900),
    'OSS IT 2.jpg': ('it-tastature.jpg', 1000),
}


def make_photo(source: Path, target: Path, max_side: int) -> None:
    with Image.open(source) as image:
        # Telefon čuva rotaciju u EXIF-u; primeni je pre brisanja metapodataka.
        image = ImageOps.exif_transpose(image).convert('RGB')
        image.thumbnail((max_side, max_side), Image.LANCZOS)
        # Bez exif= argumenta Pillow ne upisuje EXIF (ni GPS) u novu datoteku.
        image.save(target, 'JPEG', quality=76, optimize=True, progressive=True)


def clean_svg(svg: str, color: str) -> str:
    svg = re.sub(r'\s+xmlns:inkscape="[^"]*"', '', svg)
    svg = re.sub(r'\s+inkscape:[a-z]+="[^"]*"', '', svg)
    svg = re.sub(r'(<svg[^>]*?)\s+width="[^"]*"\s+height="[^"]*"', r'\1', svg, count=1)
    return svg.replace(f'fill="{RAF_BLUE}"', f'fill="{color}"')


def make_logos() -> None:
    page = fitz.open(SOURCE / LOGO_PDF)[0]
    svg = page.get_svg_image(text_as_path=True)
    if f'fill="{RAF_BLUE}"' not in svg:
        sys.exit(f'Logo više nema očekivanu boju {RAF_BLUE}; proveri izvorni PDF.')
    (OUT / 'raf-logo.svg').write_text(clean_svg(svg, RAF_BLUE), encoding='utf-8')
    # Beli logo za tamnu traku: bez praznog prostora oko crteža, da natpis bude krupniji.
    white = re.sub(r'viewBox="[^"]*"', 'viewBox="3 5 137.5 23"', clean_svg(svg, '#ffffff'), count=1)
    (OUT / 'raf-logo-belo.svg').write_text(white, encoding='utf-8')
    # Znak bez teksta: isti crtež, samo uži viewBox (x 3-33, y 7-28 u PDF jedinicama).
    for name, color in (('raf-znak-belo.svg', '#ffffff'), ('raf-znak.svg', RAF_BLUE)):
        mark = re.sub(r'viewBox="[^"]*"', 'viewBox="3 7 30 21"', clean_svg(svg, color), count=1)
        (OUT / name).write_text(mark, encoding='utf-8')


def main() -> None:
    if not SOURCE.is_dir():
        sys.exit(f'Nema foldera sa originalima: {SOURCE}')
    OUT.mkdir(parents=True, exist_ok=True)
    missing = [name for name in [*PHOTOS, LOGO_PDF] if not (SOURCE / name).is_file()]
    if missing:
        sys.exit('Nedostaju originali: ' + ', '.join(missing))
    for name, (target, max_side) in PHOTOS.items():
        make_photo(SOURCE / name, OUT / target, max_side)
    make_logos()
    total = sum(f.stat().st_size for f in OUT.iterdir())
    print(f'public/raf: {len(list(OUT.iterdir()))} fajlova, ukupno {total / 1024 / 1024:.1f} MB')


if __name__ == '__main__':
    main()
