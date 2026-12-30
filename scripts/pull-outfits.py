#!/usr/bin/env python3
# Pulls the Jungle Runnahs outfits from the characters repo into the game.
# usage: python3 scripts/pull-outfits.py /path/to/characters
# Looks in characters/jungle-runnahs/ for one picture per character (png, webp or jpg), full body, see-through background.
# Name it after the character: ipo.png, erv.png, jessie.png, jay.png (or jason.png), buffbro.png (or buffbot.png) and so on.
# Writes art/outfits/<id>.webp plus art/outfits/list.json. The game uses an outfit when it's listed, and the old crew art when not.
import json, os, sys
from PIL import Image
src = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '../characters', 'jungle-runnahs')
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(here, 'art', 'outfits')
ALIAS = {'ozone': 'jessie', 'jason': 'jay', 'buffbot': 'buffbro', 'buff-bro': 'buffbro', 'buffbrobot': 'buffbro', 'monkeyjockey': 'monkey', 'monkey-jockey': 'monkey',
         'mystery-drone-pilot': 'pilot', 'drone-pilot': 'pilot', 'spaghetti-nonna': 'nonna', 'dirty-blakk': 'dirtyblakk', 'shock-bot': 'shockbot', 'relentless-fonk': 'fonk'}
ids = set(f[:-5] for f in os.listdir(os.path.join(here, 'art', 'crew')) if f.endswith('.webp'))
os.makedirs(out, exist_ok=True)
listing = {}
if os.path.isdir(src):
    for f in sorted(os.listdir(src)):
        name, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.webp', '.jpg', '.jpeg'): continue
        key = name.lower().replace('_', '-').replace(' ', '-')
        cid = ALIAS.get(key, key.replace('-', '') if key.replace('-', '') in ids else key)
        if cid not in ids: print('skipped, no character named', name); continue
        im = Image.open(os.path.join(src, f)).convert('RGBA')
        bb = im.getchannel('A').getbbox()
        if bb: im = im.crop(bb)
        if im.height > 768: im = im.resize((round(im.width * 768 / im.height), 768), Image.LANCZOS)
        im.save(os.path.join(out, cid + '.webp'), 'WEBP', quality=88)
        listing[cid] = cid + '.webp'; print(cid, '<-', f)
else:
    print('no jungle-runnahs folder in', os.path.dirname(src))
with open(os.path.join(out, 'list.json'), 'w') as fh: json.dump(listing, fh, indent=1)
print(len(listing), 'outfits listed')
