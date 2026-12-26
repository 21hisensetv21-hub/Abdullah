"""Turns script.txt into one audio file per scene plus exact cue timings.

The voice is Kokoro (Apache 2.0). faster-whisper listens to every line, to check
that the words are right and to find when each cue is spoken. pedalboard adds the
warmth and evenness of a treated recording.

  pip install kokoro faster-whisper pedalboard soundfile
  python build_voice.py                only scenes whose text changed
  python build_voice.py thrush quiz1   only these scenes
Both models download from huggingface.co on first use (about 1 GB).
"""
import warnings; warnings.filterwarnings("ignore")
import difflib, hashlib, json, os, re, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path
import numpy as np, soundfile as sf

HERE = Path(__file__).resolve().parent
SCRIPT = Path(os.environ.get("SCRIPT", HERE / "script.txt"))
OUT = Path(os.environ.get("VOICE_OUT", HERE.parent / "public" / "voice"))
TIMINGS = Path(os.environ.get("TIMINGS", HERE.parent / "src" / "timings.json"))
TAKES = Path(os.environ.get("TAKES", HERE / "takes"))           # one file per spoken line, so a small edit is quick
VOICE = os.environ.get("VOICE", "am_fenrir")
SPEED = float(os.environ.get("SPEED", "0.87"))
FASTEST = 4.1                                                   # syllables a second: a line read faster than this is read again, slower
HEAD, LINE_GAP, TAIL = 0.45, 0.65, 0.9                          # silence before, between and after the lines of a scene
SR = 24000
SAY = json.loads((HERE / "pronounce.json").read_text())         # word -> phonemes, for words the voice gets wrong
CUE = r"\{\w+\}"

def parse():
    scenes = []
    for raw in SCRIPT.read_text().splitlines():
        s = raw.strip()
        if s.startswith("## "): scenes.append({"id": s[3:].strip(), "lines": []})
        elif s and not s.startswith("#"): scenes[-1]["lines"].append(s)
    return scenes

_m = {}
def voice():
    if "tts" not in _m:
        import torch
        torch.set_num_threads(1)
        from kokoro import KPipeline
        _m["tts"] = KPipeline(lang_code=VOICE[0], repo_id="hexgrad/Kokoro-82M", device="cpu")
    return _m["tts"]
def ears():
    if "asr" not in _m:
        from faster_whisper import WhisperModel
        _m["asr"] = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=1)
    return _m["asr"]

NUM = dict(zip("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(), range(20)))
def words(text): return [w for w in re.findall(r"[a-z0-9']+", text.lower().replace("-", " "))]
def syllables(text): return sum(max(1, len(re.findall(r"[aeiouy]+", re.sub(r"e\b", "", w)))) for w in words(text))
def sound(w):
    """Rough sound of a word, so 'leukodema' and 'leukoedema' count as the same."""
    w = str(NUM.get(w, w)).replace("'", "")
    for a, b in (("ph", "f"), ("oe", "e"), ("ae", "e"), ("ck", "k"), ("ch", "k"), ("c", "k"), ("q", "k"), ("x", "ks"), ("z", "s"), ("y", "i")): w = w.replace(a, b)
    return re.sub(r"(.)\1+", r"\1", re.sub(r"[aeiou]+", "a", w))
def heard(path, clean):
    """How well the take matches the text (0-1), the mismatches, and the start time of every written word."""
    hint = "Dental lecture: " + ", ".join(sorted({w for w in re.findall(r"[A-Za-z-]{8,}", clean)})[:14])
    segs, _ = ears().transcribe(str(path), word_timestamps=True, beam_size=1, initial_prompt=hint, condition_on_previous_text=False)
    got = [(x, w.start, w.end) for s in segs for w in s.words for x in words(w.word)]
    want = words(clean); A, B = [sound(w) for w in want], [sound(g[0]) for g in got]
    m = difflib.SequenceMatcher(None, "".join(A), "".join(B), autojunk=False); score = m.ratio()
    s = difflib.SequenceMatcher(None, A, B, autojunk=False); at = [None] * len(want); miss = []
    for op, i, j, k, l in s.get_opcodes():
        if op == "equal":
            for d in range(j - i): at[i + d] = got[k + d][1]
        else:
            miss.append(f"{' '.join(want[i:j])} -> {' '.join(g[0] for g in got[k:l])}")
            t0 = got[k][1] if k < len(got) else (got[-1][2] if got else 0); t1 = got[l][1] if l < len(got) else (got[-1][2] if got else 0)
            for d in range(j - i): at[i + d] = t0 + (t1 - t0) * d / (j - i)
    return score, miss, at

def take(line):
    """One line read aloud -> wav file and word times, kept in takes/."""
    clean = re.sub(CUE, "", line).strip()
    spoken = re.sub(r"[A-Za-z][A-Za-z0-9']*", lambda w: f"[{w[0]}](/{SAY[w[0].lower()]}/)" if w[0].lower() in SAY else w[0], clean)
    key = hashlib.sha1(f"{spoken}|{VOICE}|{SPEED}|{FASTEST}".encode()).hexdigest()[:12]
    wav, meta = TAKES / f"{key}.wav", TAKES / f"{key}.json"
    if meta.exists() and wav.exists(): return wav, json.loads(meta.read_text())
    TAKES.mkdir(parents=True, exist_ok=True)
    def read(speed):
        a = np.concatenate([r.audio.numpy() for r in voice()(spoken, voice=VOICE, speed=speed)]).astype(np.float32)
        loud = np.flatnonzero(np.abs(a) > 0.006)
        return a[max(0, loud[0] - int(.04 * SR)):loud[-1] + int(.10 * SR)]
    a = read(SPEED); rate = syllables(clean) / (len(a) / SR)
    if rate > FASTEST: a = read(max(.76, SPEED * FASTEST / rate))
    sf.write(wav, a, SR)
    score, miss, at = heard(wav, clean)
    info = {"text": clean, "score": round(score, 3), "miss": miss, "at": [round(x, 3) for x in at], "rate": round(len(words(clean)) / (len(a) / SR) * 60), "seconds": round(len(a) / SR, 3)}
    meta.write_text(json.dumps(info, ensure_ascii=False)); return wav, info

def polish(a):
    """Even out the level, add a little warmth and air, and a trace of room so it is not bone dry."""
    from pedalboard import Compressor, HighpassFilter, HighShelfFilter, LowShelfFilter, Pedalboard, Reverb
    return Pedalboard([
        HighpassFilter(75), LowShelfFilter(190, 1.5), Compressor(threshold_db=-24, ratio=2.2, attack_ms=8, release_ms=140),
        HighShelfFilter(6500, 1.5), Reverb(room_size=.12, damping=.7, wet_level=.035, dry_level=.97, width=0)])(a, SR)

def build(scene):
    buf, t, cues, caps, rates = [np.zeros(int(HEAD * SR), np.float32)], HEAD, {}, [], []
    for i, line in enumerate(scene["lines"]):
        w = re.fullmatch(r"\[wait ([\d.]+) (\w+)\]", line)
        if w:
            cues[w[2]] = round(t, 3); n = int(float(w[1]) * SR); buf.append(np.zeros(n, np.float32)); t += n / SR; continue
        wav, info = take(line); a = sf.read(wav, dtype="float32")[0]
        for pos in re.finditer(CUE, line):
            k = len(words(re.sub(CUE, "", line[:pos.start()]))); name = pos[0][1:-1]
            assert name not in cues, f"cue {name} twice in {scene['id']}"
            cues[name] = round(t + (info["at"][k] if 0 < k < len(info["at"]) else 0 if k == 0 else info["seconds"]), 3)
        clean = info["text"]; sents = [m for m in re.finditer(r"[^.?!]+(?:[.?!]+|$)", clean) if words(m[0])]
        st = [info["at"][len(words(clean[:m.start()]))] if words(clean[:m.start()]) else 0 for m in sents] + [info["seconds"]]
        caps += [{"text": m[0].strip(), "start": round(t + st[k], 3), "end": round(t + max(st[k + 1], st[k] + .2), 3)} for k, m in enumerate(sents)]
        buf.append(a); t += len(a) / SR
        gap = LINE_GAP if i < len(scene["lines"]) - 1 else TAIL
        buf.append(np.zeros(int(gap * SR), np.float32)); t += int(gap * SR) / SR
    OUT.mkdir(parents=True, exist_ok=True); wav = OUT / f"{scene['id']}.wav"; sf.write(wav, polish(np.concatenate(buf)), SR)
    chain = "loudnorm=I=-16:TP=-1.5:LRA=11"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-af", chain, "-ar", "48000", "-ac", "1", "-b:a", "112k", str(wav.with_suffix(".mp3"))], check=True)
    wav.unlink()
    return {"hash": scene["hash"], "seconds": round(t, 3), "cues": cues, "captions": caps}

if __name__ == "__main__":
    old = json.loads(TIMINGS.read_text()) if TIMINGS.exists() else {}
    scenes = parse(); want = sys.argv[1:]; t0 = time.time()
    for s in scenes: s["hash"] = hashlib.sha1(("\n".join(s["lines"]) + json.dumps(SAY, sort_keys=True) + f"{VOICE}{SPEED}{FASTEST}{HEAD}{LINE_GAP}{TAIL}").encode()).hexdigest()[:12]
    todo = [s for s in scenes if (s["id"] in want if want else old.get(s["id"], {}).get("hash") != s["hash"] or not (OUT / f"{s['id']}.mp3").exists())]
    lines = [l for s in todo for l in s["lines"] if not l.startswith("[wait")]
    with ProcessPoolExecutor(4, mp_context=get_context("spawn")) as pool: done = list(pool.map(take, lines, chunksize=4))
    for _, info in done:
        if info["score"] < .97: print(f"  check {info['score']}: {info['miss']} in: {info['text'][:70]}")
    for n, s in enumerate(todo, 1):
        old[s["id"]] = build(s)
        TIMINGS.write_text(json.dumps({x["id"]: old[x["id"]] for x in scenes if x["id"] in old}, indent=1, ensure_ascii=False))
        print(f"{n}/{len(todo)} {s['id']} {old[s['id']]['seconds']:.1f}s, {(time.time() - t0) / 60:.1f} min", flush=True)
    total = sum(v["seconds"] for v in old.values())
    print(f"{len(todo)} scenes voiced, total {int(total // 60)}:{total % 60:04.1f}")
