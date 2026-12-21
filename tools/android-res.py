# Builds the Android launcher icons and splash screens from icons/icon-512.png.
# Run: python3 tools/android-res.py   (needs Pillow)
from PIL import Image
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
RES = os.path.join(ROOT, 'android/app/src/main/res')
BG = (11, 11, 20)
src = Image.open(os.path.join(ROOT, 'icons/icon-512.png')).convert('RGBA')
DENS = {'mdpi':1, 'hdpi':1.5, 'xhdpi':2, 'xxhdpi':3, 'xxxhdpi':4}
def rounded(img, r):
    m = Image.new('L', img.size, 0)
    from PIL import ImageDraw
    ImageDraw.Draw(m).rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], r, fill=255)
    out = Image.new('RGBA', img.size, (0, 0, 0, 0)); out.paste(img, (0, 0), m); return out
def circle(img):
    m = Image.new('L', img.size, 0)
    from PIL import ImageDraw
    ImageDraw.Draw(m).ellipse([0, 0, img.size[0] - 1, img.size[1] - 1], fill=255)
    out = Image.new('RGBA', img.size, (0, 0, 0, 0)); out.paste(img, (0, 0), m); return out
for d, k in DENS.items():
    s = round(48 * k)
    ic = src.resize((s, s), Image.LANCZOS)
    rounded(ic, s // 6).save(f'{RES}/mipmap-{d}/ic_launcher.png')
    circle(ic).save(f'{RES}/mipmap-{d}/ic_launcher_round.png')
    # adaptive icon foreground: 108dp canvas, art in the central 72dp safe zone (full bleed is fine: square art)
    f = round(108 * k)
    fg = src.resize((f, f), Image.LANCZOS)
    fg.save(f'{RES}/mipmap-{d}/ic_launcher_foreground.png')
# splash: dark background with the icon centred
for orient, (w, h) in {'land':(480, 320), 'port':(320, 480)}.items():
    for d, k in DENS.items():
        W, H = round(w * k), round(h * k)
        im = Image.new('RGB', (W, H), BG)
        s = round(min(W, H) * 0.42)
        ic = rounded(src.resize((s, s), Image.LANCZOS), s // 6)
        im.paste(ic, ((W - s) // 2, (H - s) // 2), ic)
        im.save(f'{RES}/drawable-{orient}-{d}/splash.png')
im = Image.new('RGB', (480, 480), BG); ic = rounded(src.resize((200, 200), Image.LANCZOS), 32); im.paste(ic, (140, 140), ic); im.save(f'{RES}/drawable/splash.png')
print('android resources written')
