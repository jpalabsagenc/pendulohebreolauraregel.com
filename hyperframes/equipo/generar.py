# Monta equipo/es y equipo/de: voz con una pausa para el cartel, música, efectos, subtítulos palabra a palabra y tiempos.
import json, os, re, shutil, subprocess, wave
import numpy as np
A = os.path.dirname(os.path.abspath(__file__)); F = A + '/fuentes'; sr = 48000
MUS = A + '/../../jpa-labs-video/public/web3d/musica.mp3'
IC = ['<path d="M8 40l3-12L32 7l9 9-21 21z"/>', '<rect x="5" y="12" width="27" height="24" rx="5"/><path d="M32 21l11-6v18l-11-6"/>', '<rect x="17" y="4" width="14" height="25" rx="7"/><path d="M9 22a15 15 0 0 0 30 0M24 37v7"/>', '<path d="M17 37V9l22-4v27"/><circle cx="11" cy="37" r="6"/><circle cx="33" cy="32" r="6"/>']
T = {
 'es': dict(lang='es', guion='¿Qué pasa si le pides a la IA un equipo de marketing entero para tu negocio? Que pasas de un anuncio así, a uno así. Le dices: prepárame la campaña de San Valentín de mi floristería. Primero piensa las ideas: tres anuncios, cada uno con su enfoque. Y luego se reparten el trabajo: textos, vídeo, voz y música. ¿No te convence? Se lo dices: que parezca grabado con el móvil. Y lo rehace. Esto lo montamos en JPA Labs. Comenta equipo y te cuento cómo.',
  corte=20.72, marcas=dict(a=4.98, b=7.02, c=8.0, t1=8.95, t1f=11.55, d=12.0, id=13.0, paso=.95, e=15.98, h=22.28, t2=22.5, t2f=24.75, u=25.2, z=26.35, cta=28.6), w=[18.18, 18.84, 19.52, 20.08], g=20.98,
  e1='Un equipo de marketing\nentero, hecho con IA', e2='¿No te gusta? Pídelo', e3='Comenta “EQUIPO”\ny te cuento cómo', antes1='SAN VALENTÍN<br>OFERTA!!!', antes2='Flores para tu amor', antes3='LLÁMANOS YA', saludo='¿Qué preparamos hoy?', demo='Demo',
  p1='Prepárame la campaña de San Valentín de mi floristería.', p2='Parece demasiado un anuncio. Que parezca grabado con el móvil.', ideas='Tu campaña: tres anuncios,<br>cada uno con su enfoque', equipo='Tu equipo de marketing',
  L=[('La pareja', 'Risas, nieve y un ramo de tulipanes'), ('El despiste', '«Aún llegas a tiempo de reservar»'), ('Hecho a mano', 'Cómo se prepara cada ramo')],
  R=[('Textos', 'Escribe los titulares'), ('Vídeo', 'Monta los tres anuncios'), ('Voz', 'Graba la locución'), ('Música', 'Compone la canción')]),
 'de': dict(lang='de', guion='Was passiert, wenn du die KI um ein ganzes Marketing-Team für dein Geschäft bittest? Aus so einer Werbung wird so eine. Du sagst: Plan mir die Valentinstag-Kampagne für meinen Blumenladen. Zuerst kommen die Ideen: drei Anzeigen, jede mit eigenem Ansatz. Dann teilen sie sich die Arbeit auf: Texte, Video, Stimme und Musik. Gefällt dir nicht? Sag es einfach: Es soll wie mit dem Handy gefilmt aussehen. Und schon ist es neu. Das bauen wir bei JPA Labs. Kommentiere Team und ich zeige dir, wie.',
  corte=23.3, marcas=dict(a=5.44, b=7.72, c=9.1, t1=9.95, t1f=12.7, d=13.6, id=14.75, paso=1.1, e=18.5, h=24.74, t2=25.3, t2f=27.7, u=28.1, z=30.5, cta=33.1), w=[20.64, 21.28, 22.04, 22.64], g=23.62,
  e1='Ein ganzes Marketing-Team,\ngebaut mit KI', e2='Gefällt dir nicht? Sag’s', e3='Kommentiere “TEAM”\nund ich zeige dir, wie', antes1='<span style="font-size:92px">VALENTINSTAG</span><br>AKTION!!!', antes2='Blumen für deinen Schatz', antes3='JETZT ANRUFEN', saludo='Was machen wir heute?', demo='Demo',
  p1='Plan mir die Valentinstag-Kampagne für meinen Blumenladen.', p2='Wirkt zu sehr wie Werbung. Es soll wie mit dem Handy gefilmt aussehen.', ideas='Deine Kampagne: drei Anzeigen,<br>jede mit eigenem Ansatz', equipo='Dein Marketing-Team',
  L=[('Das Paar', 'Lachen, Schnee und ein Strauss Tulpen'), ('Die Vergesslichen', '«Noch kannst du reservieren»'), ('Von Hand gebunden', 'So entsteht jeder Strauss')],
  R=[('Texte', 'Schreibt die Schlagzeilen'), ('Video', 'Schneidet die drei Anzeigen'), ('Stimme', 'Spricht den Text ein'), ('Musik', 'Komponiert den Song')]),
}
PAUSA = 1.0
def audio(p, af='anull'):
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-af', af, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, 'f4').copy()
for l, d in T.items():
    c = d['corte']; m = lambda t: round(t + (PAUSA if t > c else 0), 3)
    crudas = json.load(open(f'{F}/palabras_{l}.json')); pal = []
    for a, b, w in crudas:
        if w.startswith('-'): pal[-1][1] = b; pal[-1][2] += w
        else: pal.append([a, b, w])
    g = d['guion'].split(); assert len(g) == len(pal), (l, len(g), len(pal), [(x[2], y) for x, y in zip(pal, g) if x[2].lower()[:2] != y.lower()[:2]])
    P = []
    for i, (p, w) in enumerate(zip(pal, g)):
        sig = pal[i + 1][0] if i + 1 < len(pal) else p[1] + .6
        P.append([m(p[0]), m(sig) if sig - p[1] < .35 and not p[0] < c < sig else round(m(p[0]) + p[1] - p[0] + .25, 3), re.sub(r'[¿?.,:«»!]', '', w).upper()])
    v = audio(f'{F}/{l}.mp3'); n = int(c * sr); v = np.concatenate([v[:n], np.zeros(int(PAUSA * sr), 'f4'), v[n:]])
    fin = round(len(v) / sr + .7, 2); N = int(fin * sr); x = np.zeros(N); x[:len(v)] = v / np.abs(v).max() * .85
    K = {k: (t if k == 'paso' else m(t)) for k, t in d['marcas'].items()}; K.update(w=[m(t) for t in d['w']], f=round(c + .02, 3), g=m(d['g'] ) - .04, fin=fin)
    mu = audio(MUS); loop = mu[:16 * sr]; f = int(.02 * sr); cama = np.tile(loop, 4)[:N]; e = np.clip((N - np.arange(N)) / (sr * .8), 0, 1)
    sube = np.interp(np.arange(N) / sr, [K['f'] - .1, K['f'], K['g'] - .1, K['g'] + .15], [.13, .5, .5, .13]); x += cama * sube * e
    rng = np.random.default_rng(1)
    def pon(t, s):
        i = int(t * sr); s = s[:N - i]; x[i:i + len(s)] += s
    def tono(h, dur, vol): t = np.arange(int(sr * dur)) / sr; return vol * np.sin(2 * np.pi * h * t) * np.exp(-t * 8 / dur) * np.minimum(1, t * 500)
    def aire(dur, vol): k = int(sr * dur); return vol * np.convolve(rng.standard_normal(k), np.ones(20) / 20, 'same') * np.sin(np.pi * np.arange(k) / k) ** 2
    def clic(vol): k = int(sr * .02); return vol * rng.standard_normal(k) * np.exp(-np.arange(k) / (sr * .003))
    for t in (K['a'], K['b'], K['c'], K['e'], K['h'], K['z']): pon(max(0, t - .12), aire(.3, .45))
    for i in range(3): pon(K['id'] + i * K['paso'], tono(620 + 90 * i, .25, .16))
    for i, t in enumerate(K['w']): pon(t, tono([660, 784, 988, 1175][i], .35, .2))
    for a, b, tx in ((K['t1'], K['t1f'], d['p1']), (K['t2'], K['t2f'], d['p2'])):
        for i in range(0, len(tx), 2): pon(a + (b - a) * i / len(tx), clic(.09 + .03 * (i % 3)))
    pon(K['f'], tono(58, .9, .55)); pon(K['f'], aire(.25, .5)); k = int(sr * .06); pon(K['u'], clic(.3)); pon(K['u'] + .07, clic(.22)); pon(K['cta'], tono(1319, .5, .16))
    p = f'{A}/{l}'; os.makedirs(p + '/assets', exist_ok=True)
    with wave.open(p + '/assets/voz.wav', 'wb') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(x / max(1, np.abs(x).max() / .97), -1, 1) * 32000).astype('<i2').tobytes())
    vid = lambda i, f, a, b, s=0: f'<video class="fv" id="v{i}" src="assets/{f}" muted playsinline data-start="{a:.3f}" data-duration="{b - a:.3f}" data-media-start="{s}" data-track-index="{i}"></video>'
    ops = dict(videos=vid(1, 'f1.mp4', 0, min(K['a'], 5.1)) + vid(2, 'f2.mp4', min(K['a'], 5.1), K['c'] + .1) + vid(3, 'f1.mp4', K['f'], K['h'] + .1, 1.0) + vid(4, 'f2.mp4', K['u'] + .3, fin),
      lista=''.join(f'<div class="idea" id="i{i}"><b>{i}</b><div><strong>{a}</strong><span class="mk">{b}</span></div></div>' for i, (a, b) in enumerate(d['L'], 1)),
      filas=''.join(f'<div class="fila" id="r{i}"><div class="ic"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#1d1b18" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">{IC[i-1]}</svg></div><strong><span class="mk" style="margin:0">{a}</span></strong><p>{b}</p><div class="bar"><i></i></div><svg class="gi" viewBox="0 0 52 52"><circle cx="26" cy="26" r="20"/><path d="M10 27l11 11 21-23"/></svg></div>' for i, (a, b) in enumerate(d['R'], 1)),
      dur=fin, K=json.dumps(K), P=json.dumps(P, ensure_ascii=False), TX=json.dumps([d['p1'], d['p2']], ensure_ascii=False))
    h = open(A + '/plantilla.html').read()
    for k, val in {**{k: v for k, v in d.items() if isinstance(v, str)}, **ops}.items(): h = h.replace(f'[[{k}]]', str(val))
    q = re.findall(r'\[\[[A-Za-z]\w*\]\]', h); assert not q, q
    open(p + '/index.html', 'w').write(h); shutil.copy(A + '/../prueba/hyperframes.json', p); json.dump({'id': 'equipo-' + l, 'name': 'equipo-' + l}, open(p + '/meta.json', 'w'))
    shutil.copy(A + '/../prueba/assets/gsap.min.js', p + '/assets')
    for a, b in (('figtree.woff2',) * 2, ('archivo.woff2',) * 2, ('ad.jpg',) * 2, ('ugc.jpg',) * 2, ('f1.mp4',) * 2, ('f2.mp4',) * 2, (f'anuncio_{l}.png', 'anuncio.png'), (f'calle_{l}.jpg', 'calle.jpg')): shutil.copy(f'{F}/{a}', f'{p}/assets/{b}')
    print(l, fin, K)
