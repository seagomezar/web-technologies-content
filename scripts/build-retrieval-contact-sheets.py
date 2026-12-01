"""Build 5x4 contact sheets for all 20 slides of the On-Device Embeddings & Grounded RAG talk (ES & EN)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
font = ImageFont.truetype(str(root / 'slides-retrieval/assets/roboto-mono-400.ttf'), 18)

for lang in ('es', 'en'):
    slides = sorted((root / f'review/retrieval-{lang}').glob('slide-*.png'))
    assert len(slides) == 20, f'Expected 20 slides for {lang}, found {len(slides)}'
    columns = 5
    width = 384
    height = round(width * 9 / 16)
    gap = 18
    label = 30
    rows = (len(slides) + columns - 1) // columns
    canvas = Image.new('RGB', (gap + (width + gap) * columns, gap + (height + label + gap) * rows), '#f0f0f0')
    draw = ImageDraw.Draw(canvas)
    for i, path in enumerate(slides):
        x = gap + (i % columns) * (width + gap)
        y = gap + (i // columns) * (height + label + gap)
        image = Image.open(path).convert('RGB').resize((width, height), Image.Resampling.LANCZOS)
        canvas.paste(image, (x, y))
        draw.text((x, y + height + 5), path.stem, font=font, fill='#1e1e1e')
    out_path = root / 'review' / f'retrieval-contact-sheet-{lang}.jpg'
    canvas.save(out_path, quality=92)
    print(f'Saved {out_path.name} ({canvas.size[0]}x{canvas.size[1]})')
