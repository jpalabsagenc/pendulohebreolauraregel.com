# Pinta los anuncios «después» y pega el cartel en la foto de la parada de tranvía.
import os, cv2, numpy as np, subprocess, json
A = os.path.dirname(os.path.abspath(__file__)); F = A + '/fuentes'
T = {'es': ('Dilo con<br>tulipanes.', 'Ramos de San Valentín<br>desde CHF 39', 'Reservar'), 'de': ('Sag es mit<br>Tulpen.', 'Valentinssträusse<br>ab CHF 39', 'Reservieren')}
tareas = []
for l, (t, s, b) in T.items():
    for n, H, HI in (('anuncio', 1125, 700), ('cartel', 1680, 1210)):
        h = open(A + '/anuncio.html').read()
        if n == 'cartel': h = h.replace('<span>[[b]]</span>', '')
        for k, v in dict(H=H, HI=HI, t=t, s=s, b=b).items(): h = h.replace(f'[[{k}]]', str(v))
        p = f'{A}/_{n}_{l}.html'; open(p, 'w').write(h); tareas.append(dict(p=p, o=f'{F}/{n}_{l}.png', h=H))
js = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const t of JSON.parse(process.argv[1])){const p=await b.newPage({viewport:{width:900,height:t.h}});await p.goto('file://'+t.p);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:t.o})}await b.close()})()"
subprocess.run(['node', '-e', js, json.dumps(tareas)], check=True)
for t in tareas: os.remove(t['p'])
c = cv2.imread(F + '/calle.png').astype(np.float32); R = np.maximum(c[..., 0], c[..., 2])
m = ((c[..., 1] - R) > 70).astype('u1') * 255; m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9)))
k = max(cv2.findContours(m, 0, 2)[0], key=cv2.contourArea); q = np.array([[462, 801], [1062, 799], [1059, 1919], [468, 1920]], np.float32)
masc = np.zeros(m.shape, 'u1'); cv2.drawContours(masc, [k], -1, 255, -1); masc = cv2.dilate(masc, np.ones((7, 7)))
c[..., 1] = np.minimum(c[..., 1], c[..., 0] * .5 + c[..., 2] * .55)  # quita el reflejo verde
borde = cv2.GaussianBlur(masc, (0, 0), 1.2).astype(np.float32)[..., None] / 255
for l in T:
    a = cv2.imread(f'{F}/cartel_{l}.png'); h, w = a.shape[:2]
    M = cv2.getPerspectiveTransform(np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32), q + np.array([[-4, -4], [4, -4], [4, 4], [-4, 4]], np.float32))
    W = cv2.warpPerspective(a, M, (c.shape[1], c.shape[0]), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) * 1.04
    luz = cv2.GaussianBlur(W * borde, (0, 0), 70) * .35
    o = np.clip(c * (1 - borde) + W * borde + luz * (1 - borde), 0, 255)
    cv2.imwrite(f'{F}/calle_{l}.jpg', cv2.resize(o[300:2500, 150:1388].astype('u1'), (1080, 1919), interpolation=cv2.INTER_AREA), [1, 92])
