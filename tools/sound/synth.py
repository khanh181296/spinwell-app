"""Original music and sound effects for the app, synthesized from scratch (no samples)."""
import math, random, struct, wave, sys, os

SR = 22050
OUT = sys.argv[1]

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

class Track:
    def __init__(self, seconds): self.buf = [0.0] * int(seconds * SR)
    def add(self, start, samples, gain=1.0, wrap=True):
        i0 = int(start * SR); n = len(self.buf)
        for k, s in enumerate(samples):
            j = i0 + k
            if j >= n:
                if not wrap: break
                j %= n
            self.buf[j] += s * gain

def pluck(freq, dur=2.0, bright=0.5, decay=0.996, seed=0):
    rnd = random.Random(seed)
    p = max(2, int(SR / freq)); n = int(dur * SR)
    line = [rnd.uniform(-1, 1) for _ in range(p)]
    # soften the initial noise for a rounder tone
    for _ in range(int((1 - bright) * 4)):
        line = [(line[i] + line[i - 1]) * 0.5 for i in range(p)]
    out = [0.0] * n; idx = 0
    for i in range(n):
        a = line[idx]; b = line[(idx + 1) % p]
        line[idx] = decay * 0.5 * (a + b)
        out[i] = a; idx = (idx + 1) % p
    # short attack ramp to avoid clicks
    for i in range(min(40, n)): out[i] *= i / 40
    return out

def bar(freq, dur=1.2, partials=((1, 1.0, 6), (3.93, 0.35, 18), (9.2, 0.12, 40)), seed=0):
    n = int(dur * SR); out = [0.0] * n
    for ratio, amp, dk in partials:
        w = 2 * math.pi * freq * ratio / SR
        for i in range(n):
            out[i] += amp * math.sin(w * i) * math.exp(-dk * i / SR)
    for i in range(min(30, n)): out[i] *= i / 30
    return out

def pad(freq, dur, attack=0.6):
    n = int(dur * SR); out = [0.0] * n
    for ratio, amp in ((1, 1), (2, 0.3), (0.5, 0.4)):
        w = 2 * math.pi * freq * ratio / SR
        for i in range(n): out[i] += amp * math.sin(w * i + 0.3 * math.sin(2 * math.pi * 4.5 * i / SR))
    a = int(attack * SR)
    for i in range(n):
        env = min(1, i / a) * min(1, (n - i) / a)
        out[i] *= env * 0.25
    return out

def noise(dur, decay, seed=1, smooth=0.0, hp=True):
    rnd = random.Random(seed); n = int(dur * SR); out = []; prev = 0.0; lp = 0.0
    for i in range(n):
        x = rnd.uniform(-1, 1)
        lp = lp * smooth + x * (1 - smooth)
        y = (lp - prev) if hp else lp
        prev = lp
        out.append(y * math.exp(-decay * i / SR))
    return out

def kick(f0=130, f1=55, dur=0.35):
    n = int(dur * SR); out = []; ph = 0.0
    for i in range(n):
        t = i / SR; f = f1 + (f0 - f1) * math.exp(-t * 25)
        ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * math.exp(-t * 9))
    return out

def woodblock(f=900): return bar(f, 0.15, ((1, 1, 45), (1.6, 0.5, 60)))
def ching(): return bar(3100, 0.8, ((1, 0.6, 5), (1.47, 0.5, 6), (2.3, 0.3, 9)))
def shaker(): return [s * 0.6 for s in noise(0.08, 50, seed=random.randint(0, 999))]

def strum(notes, at, tr, gain=0.25, down=True, bright=0.55):
    order = notes if down else list(reversed(notes))
    for k, m in enumerate(order):
        tr.add(at + k * 0.014, pluck(midi(m), 1.4, bright, 0.994, seed=m + k), gain)

def melody_line(scale, rng, length, start_idx, steps=(-2, -1, -1, 1, 1, 2, 0)):
    idx = start_idx; out = []
    for _ in range(length):
        idx = max(0, min(len(scale) - 1, idx + rng.choice(steps)))
        out.append(scale[idx])
    return out

def phrase_song(scale, rng, bars, beats_per_bar, rhythm_choices):
    """A A' B A structure so the loop sounds composed rather than random"""
    def make_phrase(start):
        notes = []
        for b in range(2):
            rh = rng.choice(rhythm_choices)
            pitches = melody_line(scale, rng, len(rh), start)
            notes.append(list(zip(rh, pitches)))
            start = scale.index(pitches[-1])
        return notes
    mid = len(scale) // 2
    A = make_phrase(mid); B = make_phrase(mid + 2 if mid + 2 < len(scale) else mid)
    A2 = [A[0], [(r, p) for r, p in A[1][:-1]] + [(A[1][-1][0], scale[mid - 2])]]
    form = A + A2 + B + A
    return form[:bars]

def render_melody(tr, form, beat, inst, gain, bar_beats):
    for b, notes in enumerate(form):
        for offset, pitch in notes:
            tr.add((b * bar_beats + offset) * beat, inst(pitch), gain)

def finish(tr, name, peak=0.8):
    m = max(1e-9, max(abs(s) for s in tr.buf))
    path = os.path.join(OUT, name + '.wav')
    with wave.open(path, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s / m * peak)) * 32767)) for s in tr.buf))
    print('wrote', name, round(len(tr.buf) / SR, 1), 's')

# ---------------- music ----------------

def vietnamese():
    rng = random.Random(11); beat = 60 / 76; bars = 8; tr = Track(bars * 4 * beat)
    scale = [60, 62, 65, 67, 69, 72, 74, 77, 79]  # northern pentatonic (C D F G A)
    rhythms = [[0, 1, 1.5, 2, 3], [0, 0.5, 1, 2.5, 3], [0, 1.5, 2, 3, 3.5]]
    form = phrase_song(scale, rng, bars, 4, rhythms)
    def tranh(p):  # dan tranh: bright pluck with a grace note bend
        return pluck(midi(p), 2.2, 0.75, 0.9965, seed=p)
    render_melody(tr, form, beat, tranh, 0.55, 4)
    for b in range(bars):
        root = [48, 53, 55, 48, 50, 53, 55, 48][b]
        tr.add(b * 4 * beat, pad(midi(root), 4 * beat + 0.4), 0.9)
        tr.add(b * 4 * beat + 2 * beat, pluck(midi(root + 12), 1.5, 0.3, 0.995, seed=b), 0.3)
        tr.add(b * 4 * beat + 3.5 * beat, woodblock(1100), 0.12)
    return tr

def chinese():
    rng = random.Random(22); beat = 60 / 88; bars = 8; tr = Track(bars * 4 * beat)
    scale = [62, 64, 66, 69, 71, 74, 76, 78, 81]  # gong mode on D (D E F# A B)
    rhythms = [[0, 0.5, 1, 2, 3], [0, 1, 1.5, 2, 2.5, 3], [0, 0.75, 1, 2, 3.5]]
    form = phrase_song(scale, rng, bars, 4, rhythms)
    zheng = lambda p: pluck(midi(p), 2.0, 0.85, 0.9962, seed=p * 3)
    # opening glissando, guzheng style
    for k, p in enumerate(scale): tr.add(k * 0.045, zheng(p), 0.25)
    render_melody(tr, form, beat, zheng, 0.5, 4)
    for b in range(bars):
        root = [50, 57, 54, 57, 50, 55, 57, 50][b]
        for q in (0, 2): tr.add((b * 4 + q) * beat, pluck(midi(root), 1.8, 0.35, 0.995, seed=root + q), 0.35)
        for q in (1, 3): tr.add((b * 4 + q) * beat, woodblock(950), 0.18)
    return tr

def korean():
    rng = random.Random(33); beat = 60 / 132; bars = 8; tr = Track(bars * 6 * beat)
    scale = [55, 57, 60, 62, 64, 67, 69, 72, 74]  # pyeongjo-like (G A C D E)
    rhythms = [[0, 2, 3, 5], [0, 1, 2, 3, 4], [0, 3, 4, 5]]
    form = phrase_song(scale, rng, bars, 6, rhythms)
    gaya = lambda p: pluck(midi(p), 2.0, 0.55, 0.9958, seed=p * 5)
    render_melody(tr, form, beat, gaya, 0.55, 6)
    for b in range(bars):  # semachi feel: deong . kung . deok-kung
        s = b * 6 * beat
        tr.add(s, kick(110, 60), 0.5); tr.add(s, noise(0.12, 30, seed=b, smooth=0.2), 0.22)
        tr.add(s + 3 * beat, kick(120, 70), 0.35)
        tr.add(s + 4 * beat, noise(0.08, 45, seed=b + 9, smooth=0.1), 0.2)
        tr.add(s + 5 * beat, kick(120, 70), 0.3)
        tr.add(s, pad(midi([43, 48, 43, 50, 43, 48, 50, 43][b]), 6 * beat + 0.3), 0.6)
    return tr

def japanese():
    rng = random.Random(44); beat = 60 / 68; bars = 8; tr = Track(bars * 4 * beat)
    scale = [62, 63, 67, 69, 70, 74, 75, 79, 81]  # in scale (D Eb G A Bb)
    rhythms = [[0, 2, 3], [0, 1, 2.5], [0, 1.5, 3]]
    form = phrase_song(scale, rng, bars, 4, rhythms)
    koto = lambda p: pluck(midi(p), 2.8, 0.7, 0.9972, seed=p * 7)
    render_melody(tr, form, beat, koto, 0.6, 4)
    for b in range(bars):
        root = [50, 50, 55, 50, 51, 50, 55, 50][b]
        tr.add(b * 4 * beat, pad(midi(root), 4 * beat + 0.5, 1.0), 1.0)
        tr.add(b * 4 * beat, pluck(midi(root - 12), 2.5, 0.25, 0.997, seed=b), 0.3)
        if b % 2 == 1: tr.add(b * 4 * beat + 3 * beat, bar(2200, 1.5, ((1, 0.5, 3), (2.76, 0.3, 4))), 0.12)
    return tr

def thai():
    rng = random.Random(55); beat = 60 / 116; bars = 8; tr = Track(bars * 4 * beat)
    scale = [62, 64, 66, 69, 71, 74, 76, 78, 81]
    rhythms = [[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], [0, 0.5, 1, 2, 2.5, 3], [0, 0.5, 1.5, 2, 3, 3.5]]
    form = phrase_song(scale, rng, bars, 4, rhythms)
    ranat = lambda p: bar(midi(p), 0.7, ((1, 1, 9), (3.93, 0.3, 22), (9.2, 0.1, 50)))
    # ranat ek plays the line in octaves
    render_melody(tr, form, beat, ranat, 0.45, 4)
    render_melody(tr, [[(o, p - 12) for o, p in bar_] for bar_ in form], beat, ranat, 0.25, 4)
    for b in range(bars):
        s = b * 4 * beat
        for q in range(4): tr.add(s + q * beat, ching() if q % 2 == 0 else noise(0.05, 80, seed=q, smooth=0.0), 0.12 if q % 2 == 0 else 0.08)
        tr.add(s, kick(100, 55), 0.45); tr.add(s + 2.5 * beat, kick(100, 55), 0.3)
    return tr

def western():
    beat = 60 / 104; bars = 8; tr = Track(bars * 4 * beat)
    chords = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]] * 2
    basses = [36, 43, 45, 41] * 2
    lead_scale = [67, 69, 72, 74, 76, 79, 81]
    rng = random.Random(66)
    form = phrase_song(lead_scale, rng, bars, 4, [[0, 1, 1.5, 3], [0, 0.5, 1, 2], [0, 2, 2.5, 3]])
    for b in range(bars):
        s = b * 4 * beat
        for k, (off, down) in enumerate([(0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1)]):
            strum(chords[b], s + off * beat, tr, 0.16, bool(down))
        tr.add(s, pluck(midi(basses[b]), 1.6, 0.2, 0.996, seed=b), 0.5)
        tr.add(s + 2 * beat, pluck(midi(basses[b] + 7), 1.2, 0.2, 0.996, seed=b + 1), 0.4)
        for q in range(8): tr.add(s + q * beat / 2, shaker(), 0.12)
    render_melody(tr, form, beat, lambda p: bar(midi(p), 0.9, ((1, 1, 5), (2, 0.2, 9), (4, 0.05, 20))), 0.3, 4)
    return tr

def world():
    beat = 60 / 112; bars = 8; tr = Track(bars * 4 * beat)
    scale = [60, 62, 64, 67, 69, 72, 74, 76, 79]
    rng = random.Random(77)
    form = phrase_song(scale, rng, bars, 4, [[0, 0.5, 1, 2, 3], [0, 1, 1.5, 2.5, 3], [0, 0.5, 1.5, 2, 3]])
    marimba = lambda p: bar(midi(p), 0.9, ((1, 1, 7), (4, 0.25, 25), (10, 0.06, 60)))
    render_melody(tr, form, beat, marimba, 0.5, 4)
    roots = [48, 45, 41, 43] * 2
    for b in range(bars):
        s = b * 4 * beat
        for q in range(4):
            tr.add(s + q * beat, marimba(roots[b] + (0, 7, 12, 7)[q]), 0.3)
            tr.add(s + q * beat + beat / 2, shaker(), 0.1)
        tr.add(s, kick(), 0.35)
    return tr


def classroom():
    """Bouncy ukulele, marimba hook and hand claps: playful classroom energy"""
    beat = 60 / 124; bars = 8; tr = Track(bars * 4 * beat)
    chords = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]] * 2
    basses = [36, 33, 29, 31] * 2
    hook = [(0, 76), (0.5, 79), (1, 81), (1.5, 79), (2, 76), (3, 72), (3.5, 74)]
    answer = [(0, 77), (0.5, 76), (1, 74), (2, 72), (2.5, 74), (3, 76)]
    marimba = lambda p: bar(midi(p), 0.8, ((1, 1, 7), (4, 0.25, 25), (10, 0.06, 60)))
    for b in range(bars):
        s = b * 4 * beat
        for off, down in [(0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1), (3.5, 0)]:
            strum(chords[b], s + off * beat, tr, 0.13, bool(down), 0.7)
        tr.add(s, pluck(midi(basses[b]), 1.4, 0.2, 0.996, seed=b), 0.5)
        tr.add(s + 2 * beat, pluck(midi(basses[b] + 7), 1.0, 0.2, 0.996, seed=b + 1), 0.4)
        tr.add(s, kick(120, 50, 0.25), 0.4); tr.add(s + 2 * beat, kick(120, 50, 0.25), 0.3)
        for q in (1, 3):
            tr.add(s + q * beat, noise(0.12, 38, seed=b * 7 + q, smooth=0.3), 0.3)
        for q in range(8): tr.add(s + q * beat / 2, shaker(), 0.08)
        line = hook if b % 2 == 0 else answer
        shift = 0 if b < 4 else (-3 if b % 4 == 1 else 0)
        for off, p in line: tr.add(s + off * beat, marimba(p + shift), 0.32)
        if b % 4 == 3: tr.add(s + 3.5 * beat, ching(), 0.12)
    return tr

def focus():
    """Calm lo-fi keys with a soft tick: background while the countdown runs"""
    beat = 60 / 84; bars = 8; tr = Track(bars * 4 * beat)
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]] * 2
    keys = lambda p: bar(midi(p), 2.2, ((1, 1, 2.5), (2, 0.25, 4), (3, 0.08, 7)))
    rng = random.Random(88)
    for b in range(bars):
        s = b * 4 * beat
        for k, m in enumerate(chords[b]): tr.add(s + k * 0.03, keys(m), 0.16)
        tr.add(s, pad(midi(chords[b][0] - 12), 4 * beat + 0.4, 0.8), 0.7)
        for q in range(4): tr.add(s + q * beat, woodblock(1800), 0.05)
        tr.add(s, kick(90, 45, 0.3), 0.25); tr.add(s + 2.5 * beat, kick(90, 45, 0.3), 0.18)
        for q in (1, 3): tr.add(s + q * beat, noise(0.1, 40, seed=b + q, smooth=0.5), 0.12)
        for off in rng.sample([0.5, 1.5, 2, 3, 3.5], 2):
            tr.add(s + off * beat, keys(rng.choice(chords[b]) + 12), 0.1)
    return tr

# ---------------- effects ----------------

def sfx_spin():
    dur = 3.6; total = 5 * 360 + 180; seg = 45; tr = Track(dur + 0.2)
    k = 1
    while True:
        a = k * seg
        if a >= total: break
        # invert angle(t) = total * (1 - (1 - t)^3)
        t = 1 - (1 - a / total) ** (1 / 3)
        tr.add(t * dur, woodblock(1500 + 300 * (1 - t)), 0.5 + 0.3 * (1 - t), wrap=False)
        k += 1
    return tr

def sfx_win():
    tr = Track(1.6)
    for k, m in enumerate([72, 76, 79, 84]):
        tr.add(k * 0.09, bar(midi(m), 1.2, ((1, 1, 4), (2, 0.3, 6), (3, 0.1, 9))), 0.5, wrap=False)
    tr.add(0.36, bar(midi(88), 1.2, ((1, 0.6, 3), (2.76, 0.3, 5))), 0.3, wrap=False)
    tr.add(0.36, ching(), 0.2, wrap=False)
    return tr

def sfx_tap():
    tr = Track(0.12)
    tr.add(0, bar(1200, 0.1, ((1, 1, 60), (2.2, 0.3, 90))), 1, wrap=False)
    return tr

def sfx_add():
    tr = Track(0.7)
    tr.add(0, bar(midi(79), 0.6, ((1, 1, 8), (2, 0.2, 12))), 0.6, wrap=False)
    tr.add(0.1, bar(midi(84), 0.6, ((1, 1, 8), (2, 0.2, 12))), 0.6, wrap=False)
    return tr

def sfx_timer():
    tr = Track(2.4)
    for k in range(3):
        for m in (84, 91):
            tr.add(k * 0.7, bar(midi(m), 0.9, ((1, 1, 5), (2.76, 0.25, 8))), 0.45, wrap=False)
    return tr

def sfx_badge():
    tr = Track(1.8)
    for k, m in enumerate([72, 79, 84, 88, 91, 96]):
        tr.add(k * 0.07, bar(midi(m), 1.0, ((1, 1, 5), (2.76, 0.2, 9))), 0.35, wrap=False)
    tr.add(0.45, ching(), 0.25, wrap=False)
    return tr

def sfx_whoosh():
    tr = Track(0.45)
    n = noise(0.45, 0, seed=4, smooth=0.85, hp=False)
    for i in range(len(n)):
        t = i / len(n); n[i] *= math.sin(math.pi * t) ** 2
    tr.add(0, n, 1, wrap=False)
    return tr


def sfx_drumroll():
    """Snare roll that swells while names shuffle, ending on a cymbal hit"""
    dur = 1.7; tr = Track(dur + 0.9); t = 0.0; k = 0
    while t < dur:
        level = 0.25 + 0.6 * (t / dur) ** 1.5
        tr.add(t, noise(0.06, 55, seed=k, smooth=0.15), level, wrap=False)
        t += 0.032; k += 1
    tr.add(dur, kick(140, 50, 0.4), 0.8, wrap=False)
    tr.add(dur, [s * 0.6 for s in noise(0.9, 4, seed=99, smooth=0.0)], 0.5, wrap=False)
    return tr

def sfx_tick():
    tr = Track(0.15)
    tr.add(0, woodblock(1400), 0.8, wrap=False)
    return tr

def sfx_fanfare():
    """Brassy ta-da for time's up"""
    tr = Track(2.2)
    brass = lambda p, d: bar(midi(p), d, ((1, 1, 3), (2, 0.6, 4), (3, 0.4, 5), (4, 0.2, 7)))
    for at, p, d in [(0, 67, 0.3), (0.15, 67, 0.3), (0.3, 67, 0.3), (0.45, 72, 1.6)]:
        for h in (0, 4, 7): tr.add(at, brass(p + h, d), 0.3, wrap=False)
    tr.add(0.45, ching(), 0.3, wrap=False)
    tr.add(0.45, kick(130, 50), 0.6, wrap=False)
    return tr

jobs = dict(
    music_classroom=classroom, music_focus=focus,
    sfx_drumroll=sfx_drumroll, sfx_tick=sfx_tick, sfx_fanfare=sfx_fanfare,
    music_world=world, music_vietnamese=vietnamese, music_chinese=chinese, music_korean=korean,
    music_japanese=japanese, music_thai=thai, music_western=western,
    sfx_spin=sfx_spin, sfx_win=sfx_win, sfx_tap=sfx_tap, sfx_add=sfx_add,
    sfx_timer=sfx_timer, sfx_badge=sfx_badge, sfx_whoosh=sfx_whoosh,
)
only = sys.argv[2:] or list(jobs)
for name in only: finish(jobs[name](), name, 0.7 if name.startswith('music') else 0.85)
