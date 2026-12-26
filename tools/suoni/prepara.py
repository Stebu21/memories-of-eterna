#!/usr/bin/env python3
"""Builds the sound packs of the game: suoni/*.bin and js/suoni-dati.js.

Usage: python3 tools/suoni/prepara.py SOURCES
SOURCES holds the unpacked npm packages tiny-orchestra, @minicut/music-samples-1 and -2, game-sound-effects,
@fastmotion/sfx (all sounds CC0) and FluidR3_GM.sf2 (MIT). Needs ffmpeg, fluidsynth, numpy and soundfile.
Every sound is a mono MP3; a pack is just the files one after the other, and the index says where each one is.
"""
import json, os, re, struct, subprocess, sys, tempfile
import numpy as np, soundfile as sf

SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
TO = SRC + '/tiny-orchestra/package/samples/'
GS = SRC + '/game-sound-effects/package/public/sounds/'
FM = SRC + '/_fastmotion_sfx/package/sounds/'
MC = SRC + '/_minicut_music-samples-%d/package/VSCO-2-CE/'
SF2 = SRC + '/deb/x/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 44100
TMP = tempfile.mkdtemp()
NOTE = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def leggi(p):
    w = f'{TMP}/r.wav'
    run('ffmpeg', '-y', '-i', p, '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_f32le', w)
    return sf.read(w, dtype='float32')[0]


def mp3(x, kb=80):
    w, m = f'{TMP}/w.wav', f'{TMP}/w.mp3'
    sf.write(w, np.clip(x, -1, 1), SR, 'PCM_24')
    run('ffmpeg', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-map_metadata', '-1', '-id3v2_version', '0', m)
    return open(m, 'rb').read()


def sfuma(x, a=0.002, b=0.03):
    x = x.copy()
    n, m = int(a * SR), min(len(x) // 2, int(b * SR))
    if n: x[:n] *= np.linspace(0, 1, n)
    x[-m:] *= np.linspace(1, 0, m) ** 1.5
    return x


def rms(x):
    """loudest 400 ms: how strong a sound feels"""
    n = min(len(x), int(0.4 * SR))
    c = np.cumsum(np.concatenate([[0], x.astype('f8') ** 2]))
    return float(np.sqrt((c[n:] - c[:-n]).max() / n))


def anello(x, a, b, xf=0.35):
    """makes x[a:b] loop without a seam: the end melts into what comes before the start"""
    i, j, n = int(a * SR), int(b * SR), int(xf * SR)
    y = x[: j + int(0.25 * SR)].copy()
    k = np.linspace(0, 1, n)
    y[j - n : j] = x[j - n : j] * np.cos(k * np.pi / 2) + x[i - n : i] * np.sin(k * np.pi / 2)
    y[j:] = x[i : i + len(y) - j]
    return y


# ---------- instruments ----------
man = json.load(open(TO + 'manifest.json'))['instruments']
PACK, INDEX = {}, {}  # one pack for each instrument, one for percussion, effects and places


def metti(pack, dati):
    L = PACK.setdefault(pack, [])
    off = sum(len(d) for d in L)
    L.append(dati)
    return [off, len(dati)]


def segna(pack, nome, s):
    INDEX.setdefault(pack, {})[nome] = s


SCELTI = {
    'violini': ('violins', 'G3-f D4-f A4-f E5-f B5-f D6-f'), 'viole': ('violas', 'C3 G3 D4 A4 E5'), 'celli': ('celli', 'C2 G2 D3 A3 E4 B4'),
    'bassi': ('basses', 'E1 As1 E3 Fs2'), 'pizz': ('violinsPizz', 'G3 D4 A4 E5 B5'), 'pizzb': ('celliPizz', 'C2 G2 D3 A3 E4'),
    'arpa': ('harp', 'F2 C3 G3 D4 A4 E5 B5 F6'), 'flauto': ('flute', 'C4 A4 E5 A5 E6'), 'oboe': ('oboe', 'As3 F4 As4 F5 As5'),
    'clarinetto': ('clarinet', 'D3 As3 F4 D5 As5'), 'fagotto': ('bassoon', 'As1 F2 C3 G3 Ds4'), 'corno': ('horn', 'G2 D3 A3 C4 D5 F5'),
    'tromba': ('trumpet', 'A3 Ds4 As4 F5 C6'), 'trombone': ('trombone', 'As1 F2 D3 As2 F3 C4'), 'glock': ('glockenspiel', 'G5 C6 G6 C7'),
    'marimba': ('marimba', 'F2 G3 F4 C5 B5'), 'timpani': ('timpani', 'F2 B2 E3 G3'), 'rullo': ('timpaniRoll', 'A2 E3'),
}
for nome, (k, note) in SCELTI.items():
    s, by = [], {x['file'].split('/')[1][:-4]: x for x in man[k]['samples']}
    for n in note.split():
        m = by[n]
        r = [*metti(nome, open(TO + m['file'], 'rb').read()), m['midi'], m.get('tune', 0)]
        if 'loopStart' in m: r += [m['loopStart'], m['loopEnd']]
        s.append(r)
    segna(nome, nome, s)
for nome, fs in {'piatti': 'cymbal/crash1', 'piattip': 'cymbal/soft1', 'onda': 'cymbal/swell1', 'gran': 'bassdrum/hit1', 'granp': 'bassdrum/soft1', 'rullante': 'snare/hit1 snare/hit2',
                 'triangolo': 'triangle/hit1', 'legnetto': 'woodblock/hit1'}.items():
    segna('percussioni', nome, [[*metti('percussioni', open(TO + f + '.mp3', 'rb').read()), 0, 0] for f in fs.split()])
segna('percussioni', 'tamburello', [[*metti('percussioni', open(GS + f'freesound/tambourine-{i}.mp3', 'rb').read()), 0, 0] for i in (1, 2)])
segna('percussioni', 'mani', [[*metti('percussioni', open(GS + f'opengameart/clap-{i}.mp3', 'rb').read()), 0, 0] for i in (1, 2)])

# short bows for the battles
s = []
for n, midi in (('C1', 36), ('G1', 43), ('D2', 50), ('A2', 57), ('E3', 64), ('B3', 71), ('F4', 77)):
    for rr in (1, 2):
        x = leggi(MC % 2 + f'Strings/Cello Section/spic/spic_{n}_v2_RR{rr}.wav')
        on = np.argmax(np.abs(x) > 0.08 * np.abs(x).max())
        x = sfuma(x[max(0, on - 180) : on + int(0.75 * SR)], 0.002, 0.25)
        s.append([*metti('spicc', mp3(x * 0.16 / rms(x))), midi, 0])
segna('spicc', 'spicc', s)


def fluid(prog, midi, vel, sec, coda, bank=0):
    """one note of the soundfont, dry"""
    d = 480
    ev = b''.join([b'\x00\xb0\x00' + bytes([bank]), b'\x00\xc0' + bytes([prog]), b'\x00\x90' + bytes([midi, vel])])
    def vlq(n):
        o = [n & 127]
        while n := n >> 7: o.insert(0, 128 | (n & 127))
        return bytes(o)
    ev = b'\x00\xff\x51\x03\x07\xa1\x20' + ev + vlq(int(sec * d * 2)) + b'\x80' + bytes([midi, 0]) + vlq(int(coda * d * 2)) + b'\xff\x2f\x00'
    f, w = f'{TMP}/n.mid', f'{TMP}/n.wav'
    open(f, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, d) + b'MTrk' + struct.pack('>I', len(ev)) + ev)
    run('fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '1', '-r', str(SR), '-F', w, SF2, f)
    x = sf.read(w, dtype='float32')[0].mean(1)
    on = np.argmax(np.abs(x) > 0.004 * np.abs(x).max())
    return x[max(0, on - 90) :]


def cent(x, midi):
    """how far from the right pitch, on average, in the held part"""
    y = x[int(0.3 * SR) : int(0.3 * SR) + 3 * SR]
    X = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 20)) ** 2
    f = np.fft.rfftfreq(1 << 20, 1 / SR)
    f0 = 440 * 2 ** ((midi - 69) / 12)
    s = w = 0
    for h in (1, 2, 3):
        m = (f > f0 * h * 2 ** (-0.05)) & (f < f0 * h * 2 ** 0.05)
        c = 1200 * np.log2(f[m] / (f0 * h))
        s, w = s + (c * X[m]).sum(), w + X[m].sum()
    return int(round(s / w))


for nome, prog, note, sec, ciclo in (
    ('chitarra', 24, (40, 46, 52, 57, 62, 67, 72, 78), 3.0, 0), ('fisa', 21, (43, 50, 57, 62, 67, 72, 78), 4.2, 1), ('coro', 52, (43, 50, 55, 60, 65, 70, 75), 4.2, 1),
    ('organo', 19, (36, 43, 50, 57, 64, 71, 77), 4.2, 1), ('celesta', 8, (60, 67, 74, 81, 88), 2.2, 0), ('campane', 14, (50, 57, 62, 69), 4.5, 0),
    ('piano', 0, (33, 41, 48, 55, 62, 69, 76, 83), 3.2, 0), ('dolce', 74, (60, 66, 72, 78, 84), 4.2, 1), ('taiko', 116, (36, 48), 2.0, 0),
):
    s = []
    for m in note:
        x = fluid(prog, m, 96, sec, 0.6)
        if ciclo:
            x = anello(x, 1.3, 3.3)
            x = sfuma(x, 0, 0.02)
        else:
            x = sfuma(x[: int(sec * SR)], 0, 0.4)
        r = [*metti(nome, mp3(x * 0.15 / rms(x))), m, cent(x, m) if nome in ('coro', 'fisa', 'organo') else 0]
        if ciclo: r += [1.3, 3.3]
        s.append(r)
    segna(nome, nome, s)

# ---------- effects ----------
E = {}


def eff(nome, *files, da=0, a=None, coda=0.05, kb=72, forte=0.2):
    s = []
    for f in files:
        x = leggi((FM + f + '.flac') if os.path.exists(FM + f + '.flac') else GS + f + '.mp3')
        x = x[int(da * SR) : int(a * SR) if a else None]
        on = np.argmax(np.abs(x) > 0.02 * np.abs(x).max())
        fine = len(x) - np.argmax(np.abs(x[::-1]) > 0.006 * np.abs(x).max())
        x = sfuma(x[max(0, on - 60) : fine], 0.001, coda)
        g = min(forte / rms(x), 0.97 / np.abs(x).max())
        s.append(metti('effetti', mp3(x * g, kb)))
    segna('effetti', nome, s)


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'effetti.py')).read())

# ---------- packs ----------
for k, L in PACK.items():
    open(f'{ROOT}/suoni/{k}.bin', 'wb').write(b''.join(L))
    print(k, len(L), 'sounds', sum(map(len, L)) // 1024, 'KB')
js = json.dumps(INDEX, separators=(',', ':'))
js = re.sub(r'"(\w+)":', r'\1:', js).replace('},', '},\n').replace(']],', ']],\n')
open(f'{ROOT}/js/suoni-dati.js', 'w').write('// Fatto da tools/suoni/prepara.py: dove sta ogni suono nei pacchetti. [inizio, lunghezza, nota, cent, ciclo da, a]\nexport const SUONI = ' + js + ';\n')
