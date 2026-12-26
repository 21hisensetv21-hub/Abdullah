"""Turns script.txt into one audio file per scene plus exact cue timings.

Needs the open Kokoro voice model (kokoro-v1.0.onnx, voices-v1.0.bin from
github.com/thewh1teagle/kokoro-onnx/releases) in the folder given by KOKORO_DIR,
and: pip install "misaki[en]" onnx onnxruntime soundfile numpy espeakng-loader

  python build_voice.py            only scenes whose text changed
  python build_voice.py --all      every scene
"""
import warnings; warnings.filterwarnings("ignore")
import hashlib, json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "public" / "voice"
TIMINGS = HERE.parent / "src" / "timings.json"
MODELS = Path(os.environ.get("KOKORO_DIR", HERE / "models"))
VOICE, SPEED, SR = "af_heart", float(os.environ.get("SPEED", "1.18")), 24000
HEAD, LINE_GAP, TAIL = 0.35, 0.3, 0.55

def parse():
    scenes, cur = [], None
    for raw in (HERE / "script.txt").read_text().splitlines():
        s = raw.strip()
        if s.startswith("## "):
            cur = {"id": s[3:].strip(), "lines": []}; scenes.append(cur)
        elif s and not s.startswith("#"):
            cur["lines"].append(s)
    return scenes

_state = {}
def load():
    if _state: return _state
    import espeakng_loader, numpy as np, onnx, onnxruntime as ort
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    from misaki import en, espeak
    from kokoro_onnx.tokenizer import Tokenizer
    m = onnx.load(str(MODELS / "kokoro-v1.0.onnx"))
    m.graph.output.append(onnx.helper.make_tensor_value_info("/encoder/Clip_output_0", onnx.TensorProto.FLOAT, None))
    o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.log_severity_level = 3
    _state.update(np=np, g2p=en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False)),
        sess=ort.InferenceSession(m.SerializeToString(), o, providers=["CPUExecutionProvider"]),
        voice=np.load(str(MODELS / "voices-v1.0.bin"))[VOICE], vocab=Tokenizer().vocab,
        fix=json.loads((HERE / "pronounce.json").read_text()))
    return _state

def speak(line):
    """One line -> audio, cue times, sentence captions (seconds from line start)."""
    st = load(); np = st["np"]
    cues, clean = [], ""
    for part in re.split(r"(\{\w+\})", line):
        if re.fullmatch(r"\{\w+\}", part): cues.append((part[1:-1], len(clean)))
        else: clean += part
    marked = re.sub(r"[A-Za-z][A-Za-z0-9']*", lambda w: f"[{w[0]}](/{st['fix'][w[0].lower()]}/)" if w[0].lower() in st["fix"] else w[0], clean)
    _, toks = st["g2p"](marked)
    # character offset -> phoneme offset
    chars, phon, c = [], "", 0
    for t in toks:
        i = clean.find(t.text, c); i = c if i < 0 else i
        chars.append((i, len(phon))); c = i + len(t.text)
        phon += (t.phonemes or "") + (" " if t.whitespace else "")
    ids, keep = [], []
    for k, ch in enumerate(phon):
        if ch in st["vocab"]: ids.append(st["vocab"][ch]); keep.append(k)
    assert len(ids) < 510, f"line too long: {clean[:60]}"
    missing = {ch for ch in phon if ch not in st["vocab"]}
    if missing: print("  unknown sounds", missing, "in", clean[:60])
    audio, dur = st["sess"].run(None, {"tokens": np.array([[0, *ids, 0]], dtype=np.int64),
        "style": np.array(st["voice"][len(ids)], dtype=np.float32).reshape(1, -1), "speed": np.array([SPEED], dtype=np.float32)})
    audio, dur = np.asarray(audio).reshape(-1), np.asarray(dur).reshape(-1)
    edge = np.concatenate([[0], np.cumsum(dur)]) * (len(audio) / dur.sum()) / SR
    def at(char):
        p = next((ph for ch, ph in chars if ch >= char), len(phon))
        n = next((j for j, k in enumerate(keep) if k >= p), len(keep))
        return float(edge[n + 1])
    # trim the model's own silence at both ends
    loud = np.flatnonzero(np.abs(audio) > 0.006)
    a, b = max(0, loud[0] - int(.03 * SR)), min(len(audio), loud[-1] + int(.06 * SR))
    off = a / SR
    times = {n: max(0.0, at(ch) - off) for n, ch in cues}
    caps = []
    for m in re.finditer(r"[^.?!]+(?:[.?!]+|$)", clean):
        s = m[0].strip()
        if s: caps.append([s, max(0.0, at(m.start() + len(m[0]) - len(m[0].lstrip())) - off)])
    for k, cp in enumerate(caps): cp.append(caps[k + 1][1] if k + 1 < len(caps) else (b - a) / SR)
    return audio[a:b], times, caps

def build(scene):
    import soundfile as sf
    st = load(); np = st["np"]
    buf, t, cues, caps = [np.zeros(int(HEAD * SR), np.float32)], HEAD, {}, []
    for i, line in enumerate(scene["lines"]):
        w = re.fullmatch(r"\[wait ([\d.]+) (\w+)\]", line)
        if w:
            cues[w[2]] = round(t, 3); n = int(float(w[1]) * SR)
            buf.append(np.zeros(n, np.float32)); t += n / SR; continue
        a, times, cp = speak(line)
        for k, v in times.items():
            assert k not in cues, f"cue {k} twice in {scene['id']}"
            cues[k] = round(t + v, 3)
        caps += [{"text": s, "start": round(t + x, 3), "end": round(t + y, 3)} for s, x, y in cp]
        buf.append(a.astype(np.float32)); t += len(a) / SR
        gap = LINE_GAP if i < len(scene["lines"]) - 1 else TAIL
        buf.append(np.zeros(int(gap * SR), np.float32)); t += int(gap * SR) / SR
    wav = OUT / f"{scene['id']}.wav"; sf.write(wav, np.concatenate(buf), SR)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", "-b:a", "96k", str(wav.with_suffix(".mp3"))], check=True)
    wav.unlink()
    return scene["id"], {"hash": scene["hash"], "seconds": round(t, 3), "cues": cues, "captions": caps}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    old = json.loads(TIMINGS.read_text()) if TIMINGS.exists() else {}
    fix = (HERE / "pronounce.json").read_text()
    scenes = parse()
    for s in scenes: s["hash"] = hashlib.sha1(("\n".join(s["lines"]) + fix + f"{VOICE}{SPEED}{HEAD}{LINE_GAP}{TAIL}").encode()).hexdigest()[:12]
    todo = [s for s in scenes if "--all" in sys.argv or old.get(s["id"], {}).get("hash") != s["hash"] or not (OUT / f"{s['id']}.mp3").exists()]
    todo.sort(key=lambda s: -sum(map(len, s["lines"])))
    with ProcessPoolExecutor(4) as ex: old.update(dict(ex.map(build, todo)))
    TIMINGS.write_text(json.dumps({s["id"]: old[s["id"]] for s in scenes}, indent=1, ensure_ascii=False))
    total = sum(old[s["id"]]["seconds"] for s in scenes)
    print(f"{len(todo)} scenes voiced, total {int(total // 60)}:{total % 60:04.1f}")
