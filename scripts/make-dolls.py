# Cuts each Jungle Runnahs wardrobe T-pose still (tpose-input/jungle/<name>-tpose.png) into a paper-doll fighter:
# body (head, torso, hips), upper arms, forearms, thighs, shins, each with the pin it swings on.
# Writes art/fight/dolls/<crew id>/<part>.webp and art/fight/dolls/dolls.json. Used for crew who have no 3D model yet.
# usage: python3 scripts/make-dolls.py
import json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tpose-input', 'jungle')
OUT = os.path.join(ROOT, 'art', 'fight', 'dolls')
NAMES = {'buffbro': 'buffbot', 'dia': 'dia', 'dirtyblakk': 'dirtyblakk', 'erv': 'erv', 'jeff': 'jeff', 'mantis': 'mantis', 'monkey': 'monkeyjockey',
         'nonna': 'nonna', 'pilot': 'pilot', 'ryan': 'ryan', 'shockbot': 'shockbot', 'tank': 'tank'}
H = 720
out = {}
for cid, fn in NAMES.items():
    im = Image.open(os.path.join(SRC, fn + '-tpose.png')).convert('RGBA')
    k = H / im.height; im = im.resize((round(im.width * k), H), Image.LANCZOS)
    A = np.array(im); M = A[:, :, 3] > 110
    ys, xs = np.where(M); top, bot, lef, rig = ys.min(), ys.max(), xs.min(), xs.max()
    span = np.array([(np.ptp(np.where(M[y])[0]) if M[y].any() else 0) for y in range(H)])
    band = np.where(span > 0.62 * (rig - lef))[0]
    ay0, ay1 = band.min(), band.max()
    cx = int(np.median(xs[(ys > ay1 + 10) & (ys < ay1 + 120)]))
    # torso edges just under the armpits
    yt = min(ay1 + 12, bot)
    row = M[yt]; tl = cx; tr = cx
    while tl > 0 and row[tl - 1]: tl -= 1
    while tr < M.shape[1] - 1 and row[tr + 1]: tr += 1
    # crotch: the last row where the middle is solid
    cy = ay1 + 20
    for y in range(ay1 + 20, bot):
        if M[y, cx - 2:cx + 3].all(): cy = y
        elif y > cy + 6: break
    cy = min(cy, bot - 60)
    knee = cy + (bot - cy) * 0.5
    def arm_center(x):
        col = np.where(M[ay0 - 10:ay1 + 25, int(x)])[0]
        return (ay0 - 10 + col.mean()) if len(col) else (ay0 + ay1) / 2
    parts = {}
    yy, xx = np.mgrid[0:H, 0:A.shape[1]]
    def save(name, mask, pin, extra=None):
        m = mask & M
        ys2, xs2 = np.where(m)
        if not len(ys2): return
        y0, y1, x0, x1 = ys2.min(), ys2.max() + 1, xs2.min(), xs2.max() + 1
        P = A.copy(); P[:, :, 3] = np.where(m, A[:, :, 3], 0)
        os.makedirs(os.path.join(OUT, cid), exist_ok=True)
        Image.fromarray(P[y0:y1, x0:x1]).save(os.path.join(OUT, cid, name + '.webp'), quality=88, method=6)
        d = {'w': int(x1 - x0), 'h': int(y1 - y0), 'px': float(pin[0] - x0), 'py': float(pin[1] - y0), 'jx': float(pin[0]), 'jy': float(pin[1])}
        if extra: d.update(extra)
        parts[name] = d
    # arms: the image's left arm is the fighter's right arm
    for side, name in ((0, 'R'), (1, 'L')):
        edge = tl if side == 0 else tr
        far = lef if side == 0 else rig
        L = abs(edge - far); sgn = -1 if side == 0 else 1
        ex = edge + sgn * 0.43 * L; hx = far - sgn * 0.07 * L
        sy, ey, hy = arm_center(edge + sgn * 6), arm_center(ex), arm_center(hx)
        inband = (yy > ay0 - 40) & (yy < ay1 + 60)
        out_of_torso = (xx < edge + 3) if side == 0 else (xx > edge - 3)
        upper = inband & out_of_torso & ((xx >= ex - 8) if side == 0 else (xx <= ex + 8))
        fore = inband & ((xx <= ex + 8) if side == 0 else (xx >= ex - 8))
        save('upperarm' + name, upper, (edge, sy))
        save('forearm' + name, fore, (ex, ey), {'hx': float(hx), 'hy': float(hy)})
    # legs
    for side, name in ((0, 'R'), (1, 'L')):
        half = (xx < cx) if side == 0 else (xx >= cx)
        lx = np.where(M[int(cy) + 25] & ((np.arange(A.shape[1]) < cx) if side == 0 else (np.arange(A.shape[1]) >= cx)))[0]
        hipx = lx.mean() if len(lx) else cx + (-20 if side == 0 else 20)
        kx_cols = np.where(M[int(knee)] & ((np.arange(A.shape[1]) < cx) if side == 0 else (np.arange(A.shape[1]) >= cx)))[0]
        kx = kx_cols.mean() if len(kx_cols) else hipx
        thigh = half & (yy >= cy - 22) & (yy <= knee + 8)
        shin = half & (yy >= knee - 8)
        save('thigh' + name, thigh, (hipx, cy - 12))
        save('shin' + name, shin, (kx, knee))
    body = (((xx >= tl - 2) & (xx <= tr + 2)) | (yy < ay0 - 6)) & (yy <= cy + 6)
    save('body', body, (cx, cy))
    out[cid] = {'w': int(A.shape[1]), 'h': H, 'cx': float(cx), 'fy': float(bot), 'top': float(top), 'parts': parts}
    print(cid, 'arms', ay0, ay1, 'torso', tl, tr, 'crotch', cy, 'feet', bot)
json.dump(out, open(os.path.join(OUT, 'dolls.json'), 'w'), indent=1)
