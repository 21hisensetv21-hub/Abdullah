"""Composes the background music and fits it to the narration -> public/music/part-1.mp3, part-2.mp3

  python build_music.py 1      part 1
  python build_music.py 2      part 2

The music follows src/timings.json, so run this again after build_voice.py.
Needs: fluidsynth, a General MIDI soundfont (FluidR3_GM, MIT licence; both are
Ubuntu packages: fluidsynth fluid-soundfont-gm), pip install mido numpy scipy soundfile

Each section gets its own key, instruments and tempo. Under speech the music sits
about 16 dB below the voice. In the quizzes it plays at 120 beats a minute, so the
one-second countdown ticks land on the beat.
"""
import json, os, random, subprocess, sys, tempfile
from pathlib import Path
import mido, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, iirpeak, tf2sos

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "public" / "music"
FONT = os.environ.get("SOUNDFONT", "/usr/share/sounds/sf2/FluidR3_GM.sf2")
T = json.loads((HERE.parent / "src" / "timings.json").read_text())
FPS, SR = 30, 48000
PART = int(sys.argv[1]); ids = list(T); cut = ids.index("intro2")
T = {k: T[k] for k in (ids[:cut] if PART == 1 else ids[cut:])}

# ---- where everything happens, in seconds of the finished video
start, c = {}, 0
for sid, s in T.items():
    start[sid] = c / FPS; c += round(s["seconds"] * FPS)
END = c / FPS
def cue(sid, name): return start[sid] + max(0, round(T[sid]["cues"][name] * FPS) - 4) / FPS

EPIANO, VIBES, MARIMBA, GLOCK, NYLON, CLEAN, ABASS, PIZZ, HARP, STRINGS, PAD, KALIMBA = 4, 11, 12, 9, 24, 27, 32, 45, 46, 49, 89, 108
# first scene, key (0 = F), beats per minute, chord instrument, moving instrument, melody, drums 0-2
SECTIONS = [
    ("intro",       0,  92, EPIANO, NYLON,   VIBES,   2),
    ("layers",      0,  84, EPIANO, KALIMBA, None,    0),
    ("map",         0,  92, EPIANO, NYLON,   VIBES,   1),
    ("candida",     2,  84, EPIANO, NYLON,   None,    1),
    ("denture",     2,  88, NYLON,  MARIMBA, VIBES,   1),
    ("hivcmc",     -3,  84, EPIANO, HARP,    None,    1),
    ("quiz1",      -3, 120, None, None, None, 0),
    ("leukoplakia",-5,  80, EPIANO, HARP,    None,    1),
    ("pmdtx",       0,  86, NYLON,  KALIMBA, VIBES,   1),
    ("quiz2",       0, 120, None, None, None, 0),
    ("recap1",      0, 104, CLEAN,  MARIMBA, VIBES,   2),
    ("intro2",      3,  92, EPIANO, NYLON,   VIBES,   2),
    ("olpcause",    3,  84, EPIANO, KALIMBA, None,    1),
    ("olpdx",      -2,  88, NYLON,  MARIMBA, VIBES,   1),
    ("lichenoid",  -4,  84, EPIANO, HARP,    None,    1),
    ("quiz3",      -4, 120, None, None, None, 0),
    ("allergic",    1,  92, NYLON,  MARIMBA, VIBES,   1),
    ("geographic", -2,  90, EPIANO, KALIMBA, VIBES,   1),
    ("quiz4",      -2, 120, None, None, None, 0),
    ("numbers",     0, 104, CLEAN,  MARIMBA, VIBES,   2),
    ("outro",       0,  84, EPIANO, HARP,    None,    0),
]
SECTIONS = [s for s in SECTIONS if s[0] in T]
# chord = bass note, then upper notes, all in semitones above the key note
I, VI, IV, V, III, II, V13 = (0, (4, 7, 11, 14)), (-3, (4, 7, 11, 12)), (5, (4, 7, 9, 12)), (-5, (5, 9, 12, 14)), (4, (2, 7, 11, 14)), (2, (4, 5, 9, 12)), (-5, (4, 5, 9, 11))
LOOPS = [[I, VI, IV, V], [IV, III, II, V13], [VI, IV, I, V], [II, V13, I, VI]]
ROOT = 53  # F3

notes, setup = [], []      # (time, channel, note, seconds, velocity), (time, channel, program)
CH = dict(chords=0, move=1, melody=2, bass=3, pad=4, strings=5, quizA=6, quizB=7, bell=8)
def play(t, ch, n, d, v):
    if t >= 0 and v > 0: notes.append((t, ch, int(n), max(d, .05), int(max(1, min(127, v)))))

def teaching(name, t0, t1, key, bpm, chords, move, melody, drums, r):
    bars = max(2, round((t1 - t0) * bpm / 240)); beat = (t1 - t0) / bars / 4; root = ROOT + key
    if root > 55: root -= 0
    setup.extend([(t0 - .05, CH["chords"], chords), (t0 - .05, CH["move"], move)] + ([(t0 - .05, CH["melody"], melody)] if melody else []))
    order = [LOOPS[k % 4] for k in r.sample(range(4), 4)]; hum = lambda: r.gauss(0, .006)
    swing = lambda e: e * .5 + (.08 if e % 2 else 0)            # swung eighth notes, in beats
    fig = r.choice([(0, 2, 1, 3, 2, 1, 3, 2), (0, 1, 2, 3, 2, 3, 1, 2), (3, 2, 1, 0, 1, 2, 3, 1)])
    tune = [r.choice([0, 2, 4, 7, 9]) for _ in range(5)]
    for b in range(bars):
        last = b == bars - 1; phrase = b // 4; loop = order[(phrase // 2) % 4]
        bass, up = (V13 if last and name != "numbers" else loop[b % 4]); at = t0 + b * 4 * beat
        full = phrase % 4 != 3 or drums == 2                   # every fourth phrase thins out, so it breathes
        for k, n in enumerate(up):                              # chords, gently strummed
            play(at + k * .018 + hum(), CH["chords"], root + n, beat * 2.4, 50 + r.randint(-4, 4))
            if b % 2 and full: play(at + beat * 2.58 + k * .012 + hum(), CH["chords"], root + n, beat * 1.2, 36 + r.randint(-4, 4))
        for n in up[:3]: play(at, CH["pad"], root + n, beat * 4.1, 40)
        play(at + hum(), CH["bass"], root - 12 + bass, beat * 1.7, 66)
        if full: play(at + beat * 2.5 + hum(), CH["bass"], root - 12 + bass + (7 if bass < 3 else 0), beat * 1.1, 52)
        if b >= 2 or name in ("intro", "intro2", "recap1", "numbers", "allergic"):  # moving part joins after two bars
            for e in range(8):
                if (e in (0, 3, 5, 6) if phrase % 2 == 0 else e != 4) and not (last and e > 5):
                    play(at + swing(e) * beat + hum(), CH["move"], root + 12 + up[fig[e]], beat * .9, 44 + (8 if e == 0 else 0) + r.randint(-6, 6))
        if melody and phrase % 2 == 0 and b % 4 in (0, 2) and not last:
            for k, e in enumerate((1, 3, 4) if b % 4 == 0 else (2, 3)):
                play(at + swing(e) * beat + hum(), CH["melody"], root + 12 + tune[(k + b % 4) % 5], beat * (1.6 if e == 4 else .8), 54 + r.randint(-4, 4))
        if drums and (b >= 2 or drums == 2):
            for q in (0, 2.5) if full else (0,): play(at + q * beat + hum(), 9, 36, .2, 54 if q == 0 else 40)
            for q in (1, 3): play(at + q * beat + hum(), 9, 37 if drums == 1 else 38, .2, 40 if drums == 1 else 46)
            for e in range(8): play(at + swing(e) * beat + hum(), 9, 70 if drums == 1 else 42, .1, (30 if e % 2 else 38) + r.randint(-4, 4))
        if last and t1 < END - 1:                               # a short harp run leads into the next section
            for k, n in enumerate((0, 4, 7, 9, 12, 16)): play(t1 - beat * 1.5 + k * beat * .25, CH["bell"], root + 7 + n, .8, 34 + k * 4)
    play(t0, CH["bell"], root + 24, 2.5, 46); play(t0 + .06, CH["bell"], root + 31, 2.5, 38)

def quiz(name, t0, t1, key, r):
    root = ROOT + key; C = T[name]["cues"]; n = 1
    edges = []
    while f"q{n}" in C: edges.append((cue(name, f"q{n}") if n > 1 else t0, cue(name, f"w{n}"), cue(name, f"a{n}"), cue(name, f"q{n + 1}") if f"q{n + 1}" in C else t1)); n += 1
    for q, (qs, w, a, e) in enumerate(edges):
        for k in (-3, 4, 7, 11): play(qs, CH["strings"], root + k, w - qs, 50)           # held while the question is read
        for k in range(int((w - qs) / 1.0)): play(qs + k, CH["quizB"], root + (-15 if k % 2 == 0 else -8), .4, 48)
        steps = int(round((a - w) / .25))                                                 # 120 bpm: a tick every second beat
        line = (0, 7, 12, 7, 3, 7, 12, 15) if q % 2 == 0 else (0, 3, 7, 12, 10, 7, 3, 7)
        for s in range(steps):
            lift = (s // 8) * 2 % 5
            play(w + s * .25, CH["quizA"], root + 9 + line[s % 8] + lift, .2, 62 if s % 4 == 0 else 48)
            if s % 2 == 0: play(w + s * .25, CH["quizB"], root - 15 + lift + (0 if s % 8 < 4 else 7), .3, 66)
            play(w + s * .25, 9, 70, .1, 36 if s % 2 else 46)
        for k, m in enumerate((0, 4, 7, 11, 14, 19)): play(a + k * .055, CH["bell"], root + 12 + m, 1.6, 58 - k * 2)   # answer
        for k in (0, 4, 7, 11): play(a, CH["chords"], root + k, min(3.2, e - a), 54)
        play(a, CH["bass"], root - 12, 1.8, 66)

def ending(t0, key):
    root = ROOT + key; mid = (t0 + END) / 2
    for t, (b, up), d in ((t0, IV, mid - t0), (mid, I, END - mid + 1)):
        for k, n in enumerate(up):
            play(t + k * .03, CH["chords"], root + n, d, 54); play(t, CH["pad"], root + n, d, 46)
        play(t, CH["bass"], root - 12 + b, d, 64)
    for k, n in enumerate((0, 4, 7, 11, 12, 16, 19, 24)): play(mid + k * .09, CH["bell"], root + 12 + n, 2.5, 56)

for i, (name, key, bpm, chords, move, melody, drums) in enumerate(SECTIONS):
    t0 = start[name]; t1 = start[SECTIONS[i + 1][0]] if i + 1 < len(SECTIONS) else END; r = random.Random(name)
    if name.startswith("quiz"): setup.append((t0, CH["chords"], VIBES)); quiz(name, t0, t1, key, r)
    elif name == "recap1":
        z = cue(name, "z"); teaching(name, t0, z, key, bpm, chords, move, melody, drums, r); setup.append((z - .05, CH["chords"], EPIANO)); ending(z, key)
    elif name == "outro": setup.append((t0 - .05, CH["chords"], EPIANO)); ending(t0, key)
    else: teaching(name, t0, t1, key, bpm, chords, move, melody, drums, r)

# ---- write MIDI, play it with the soundfont
ev = []
fixed = {CH["bass"]: ABASS, CH["pad"]: PAD, CH["strings"]: STRINGS, CH["quizA"]: PIZZ, CH["quizB"]: ABASS, CH["bell"]: HARP}
for ch, p in fixed.items(): ev.append((0, 0, mido.Message("program_change", channel=ch, program=p)))
ev.append((0, 0, mido.Message("program_change", channel=9, program=40)))           # brush kit
for ch, vol, pan, rev in ((0, 92, 58, 60), (1, 70, 84, 64), (2, 74, 44, 74), (3, 92, 64, 14), (4, 54, 64, 80), (5, 62, 64, 80), (6, 88, 72, 40), (7, 92, 60, 14), (8, 66, 50, 84), (9, 62, 66, 24)):
    for cc, v in ((7, vol), (10, pan), (91, rev)): ev.append((0, 1, mido.Message("control_change", channel=ch, control=cc, value=v)))
for t, ch, p in setup: ev.append((max(0, t), 2, mido.Message("program_change", channel=ch, program=p)))
for t, ch, n, d, v in notes:
    ev.append((t, 4, mido.Message("note_on", channel=ch, note=n, velocity=v))); ev.append((t + d, 3, mido.Message("note_off", channel=ch, note=n)))
ev.sort(key=lambda e: (e[0], e[1]))
mid = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mid.tracks.append(tr); prev = 0
for t, _, m in ev:
    tick = round(t * 960); tr.append(m.copy(time=tick - prev)); prev = tick
with tempfile.TemporaryDirectory() as d:
    mid.save(f"{d}/m.mid")
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(SR), "-o", "synth.cpu-cores=4", "-o", "synth.polyphony=512", "-F", f"{d}/m.wav", FONT, f"{d}/m.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    a, _ = sf.read(f"{d}/m.wav", dtype="float32")
N = int(END * SR); a = np.pad(a, ((0, max(0, N - len(a))), (0, 0)))[:N]

# ---- tone: no rumble, less in the speech range, softer top
sos = [butter(2, 55, "hp", fs=SR, output="sos"), butter(2, 7500, "lp", fs=SR, output="sos")]
for s in sos: a = sosfilt(s, a, axis=0)
b_, a_ = iirpeak(2200, .7, fs=SR); a = a - .4 * sosfilt(tf2sos(b_, a_), a, axis=0)

# ---- level: even out the sections, then sit under the voice
def rms(x): return 10 * np.log10(np.mean(x ** 2) + 1e-12)
gain = np.zeros(N, np.float32); marks = [start[s[0]] for s in SECTIONS] + [END]
for s, e in zip(marks, marks[1:]):
    seg = a[int(s * SR):int(e * SR)]; gain[int(s * SR):int(e * SR)] = -26 - rms(seg)
speech = [(start[i] + x["start"], start[i] + x["end"]) for i, s in T.items() for x in s["captions"]]
UNDER, OPEN = float(os.environ.get("UNDER", "-7")), 0.0          # dB while someone speaks, dB in a real pause
duck = np.full(N, OPEN, np.float32); merged = []
for s, e in speech:
    if merged and s - merged[-1][1] < 1.6: merged[-1][1] = e
    else: merged.append([s, e])
for s, e in merged: duck[max(0, int((s - .25) * SR)):int((e + .1) * SR)] = UNDER
def smooth(x, sec):                                              # moving average, no clicks at the joins
    n = int(sec * SR); p = np.cumsum(np.concatenate([np.full(n, x[0]), x, np.full(n, x[-1])]).astype(np.float64)); return ((p[n:] - p[:-n]) / n)[n // 2:n // 2 + len(x)]
a = a * (10 ** ((smooth(gain, .6) + smooth(duck, .5)) / 20))[:, None].astype(np.float32)
fade = int(1.2 * SR); a[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5; a[:240] *= np.linspace(0, 1, 240)[:, None]
OUT.mkdir(parents=True, exist_ok=True); wav = OUT / f"part-{PART}.wav"; sf.write(wav, a, SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-b:a", "128k", str(OUT / f"part-{PART}.mp3")], check=True); wav.unlink()
print(f"{len(notes)} notes, {END:.1f}s, peak {np.abs(a).max():.2f}, {sum(e - s for s, e in merged) / END:.0%} of the time under speech")
