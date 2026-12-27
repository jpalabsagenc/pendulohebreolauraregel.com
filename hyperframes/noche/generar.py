# Crea los proyectos noche/es y noche/de a partir de plantilla.html, con la música y los efectos.
import json, os, re, shutil, subprocess, sys, wave
import numpy as np
A = os.path.dirname(os.path.abspath(__file__)); W = f'{A}/../../jpa-labs-video/public/web3d'
T = {
 'es': dict(lang='es', tamcer=38, cerrado='CERRADO', abierto='ABIERTO', f1='Tu negocio está cerrado.\nUn cliente te escribe.', negocio='Tu negocio', estado='responde al momento',
  m1='Hola, ¿tenéis cita\npara mañana?', m2='¡Hola! Sí. ¿Te va mejor a las\n10:30 o a las 16:00?', m3='A las 10:30, perfecto', m4='Hecho. ¡Hasta mañana!', ok1='Cita reservada', ok2='Mañana, 10:30 · Laura',
  ejemplo='Conversación de ejemplo', f3='Te levantas\ny la cita ya está.', hoy='Agenda de hoy', nueva='Nueva', libre='Libre', f4='¿Quién contesta\npor ti de noche?', cta='Comenta CITA', cta2='y te cuento cómo funciona\nJPA LABS'),
 'de': dict(lang='de', tamcer=28, cerrado='GESCHLOSSEN', abierto='OFFEN', f1='Dein Geschäft ist zu.\nEin Kunde schreibt dir.', negocio='Dein Geschäft', estado='antwortet sofort',
  m1='Hallo, habt ihr morgen\neinen Termin frei?', m2='Hallo! Ja. Passt dir 10:30\noder 16:00 Uhr besser?', m3='10:30 ist perfekt', m4='Erledigt. Bis morgen!', ok1='Termin gebucht', ok2='Morgen, 10:30 · Laura',
  ejemplo='Beispiel-Chat', f3='Du stehst auf und der\nTermin ist schon da.', hoy='Termine heute', nueva='Neu', libre='Frei', f4='Wer antwortet\nnachts für dich?', cta='Kommentiere TERMIN', cta2='und ich zeige dir, wie es geht\nJPA LABS'),
}
sr = 48000; x = np.zeros(sr * 15); rng = np.random.default_rng(3)
def pon(t, s): i = int(t * sr); x[i:i + len(s)] += s[:len(x) - i]
def tono(fs, d, v): t = np.arange(int(sr * d)) / sr; return v * sum(np.sin(2 * np.pi * f * t) for f in fs) / len(fs) * np.exp(-t * 9 / d) * np.minimum(1, t * 400)
def aire(d, v): n = int(sr * d); r = np.convolve(rng.standard_normal(n), np.ones(24) / 24, 'same'); return v * r * np.sin(np.pi * np.arange(n) / n) ** 2
for t in (2.5, 5.5): pon(t, tono([880, 1320], .35, .35)); pon(t + .09, tono([1175, 1760], .4, .3))
for t in (4, 6.75): pon(t, tono([520, 780], .3, .32))
for k, f in enumerate((784, 988, 1319)): pon(7.6 + k * .09, tono([f, f * 2], .7, .35))
for t in (1.85, 8.75, 11.65): pon(t, aire(.6, .9))
pon(12.1, tono([1568, 2093], .8, .3))
for l, d in T.items():
    p = f'{A}/{l}'; os.makedirs(p + '/assets', exist_ok=True)
    h = open(f'{A}/plantilla.html').read()
    for k, v in d.items(): h = h.replace(f'[[{k}]]', str(v))
    if l == 'de': h = h.replace('font-size:74px;line-height:146px', 'font-size:66px;line-height:146px')
    assert not __import__('re').search(r'\[\[\w+\]\]', h)
    open(p + '/index.html', 'w').write(h)
    shutil.copy(f'{A}/../prueba/hyperframes.json', p); json.dump({'id': 'noche-' + l, 'name': 'noche-' + l}, open(p + '/meta.json', 'w'))
    shutil.copy(f'{A}/../prueba/assets/gsap.min.js', p + '/assets'); shutil.copy(W + '/figtree.woff2', p + '/assets')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', W + '/musica.mp3', '-t', '15', '-af', 'afade=t=out:st=14.2:d=0.8', p + '/assets/musica.mp3'], check=True)
    with wave.open(p + '/assets/efectos.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32000).astype('<i2').tobytes())
