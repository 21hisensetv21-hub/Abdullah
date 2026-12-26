---
name: anime-studio
description: Runs a small anime studio from one chat. Turns an idea into a finished anime shot or short episode by picking from 18 GitHub repos (skills, open models, libraries) for script, characters, shot list, key drawings, colour, motion, clean-up, voice, music and edit. Use when the user wants an anime clip, opening, fight scene, manga page brought to life, talking character, cel shaded 3D hero, smoother or sharper anime footage, or wants to know which anime tool runs on their computer. Checks the machine first, says honestly what needs a graphics card, times motion in drawings and frames, and looks at its own frames before calling a shot done.
license: MIT
---

# Anime Studio

Goal: one anime shot that a stranger would watch twice. Then the next one.

An anime shot is a small number of good drawings, held for the right time. So this skill counts **drawings and
frames**, not adjectives. The repos are departments. Most shots need two or three of them, never all 18.

Checked against the READMEs and docs on 2026-12-24. Repos change, so open the README before you install.

## Ground rules

- **Original characters only.** No existing characters, no "in the style of" a studio, a show or a living artist.
  Describe the look itself: line weight, number of tones, palette, light.
- **Voices need consent.** Clone only the user's own voice or one they have written permission for. Never a real actor.
- **Ask once before installing.** Name, what for, size, licence, and whether it costs money. Model files are often tens of GB.
- **Paid services need a yes per job.** Say the price first, make the smallest draft first.
- **Look at the frames.** Open the PNG. "It rendered" is not a check.
- **Say what is true.** What was drawn by code, what came from a model, what still looks wrong. Label AI video as AI where the platform asks for it.

## 1. Check the machine first

```bash
nvidia-smi --query-gpu=name,memory.total --format=csv
ffmpeg -version
node -v
python --version
git --version
blender --version
```

A missing command is an answer, not an error. Then pick the lane and tell the user which one you picked.

| Lane | What works well | What to skip |
|---|---|---|
| **No graphics card** | all the skills, Claude Animation Base, Sakuga VFX, HyperFrames, three-vrm, Blender | local video models. Use a hosted service only if the user agrees to pay |
| **6 to 8 GB** | the above, Video2X, RIFE, ControlNet in low memory mode, See-through (4-bit), ACE-Step without the big language model, Wan2.2 5B inside ComfyUI | 14B video models from their own repos |
| **12 to 16 GB** | See-through at full precision, ACE-Step with a planner model, the 12 GB build of AniSora V3.1 | the official Wan2.2 14B commands |
| **24 GB** | Wan2.2 TI2V-5B with the official command | Wan2.2 T2V, I2V and S2V 14B as documented |
| **80 GB** | Wan2.2 T2V, I2V and S2V 14B with the official commands | nothing |

Where a project gives a number, we used it (See-through, ACE-Step, Wan2.2, AniSora, ControlNet). RIFE and Video2X give none: test on a short cut. ComfyUI can run big models on small cards by moving weights in and out
of memory. It works, but it is slower. Do a 2 second test before you promise a time.

On a Mac: the READMEs of See-through, Wan2.2 and AniSora give no Mac install, and Video2X is for Windows and Linux. ComfyUI, ACE-Step, GPT-SoVITS (on the CPU)
and everything that runs in a browser do work there.

## 2. The 18, by department

| Repo | Kind | Take it for | It will not |
|---|---|---|---|
| [AI Anime Series](https://github.com/10291124jcjc-dotcom/ai-anime-series) | skill | one line to script, character sheets, panel grid, timed prompts | make the video itself: that goes to a paid service with your key |
| [Shuohao Skills](https://github.com/eternityspring/shuohao-skills) | 7 skills | character bible, reference sheets, screenplay, storyboard | work in English by default: it is Chinese first |
| [DirectorSKILL](https://github.com/wuwangzhang1216/DirectorSKILL) | skill | shot list, blocking, camera reasons, repair notes | render anything |
| [style2paints](https://github.com/lllyasviel/style2paints) | Windows app | colouring clean line art, in layers | take commands from an agent: it is a window you click in |
| [ControlNet](https://github.com/lllyasviel/ControlNet) | image model | a still that follows a pose, sketch or line art | keep a face the same across frames |
| [See-through](https://github.com/shitagaki-lab/see-through) | image model | one character picture to a PSD of up to 23 layers | rig or move them |
| [Claude Animation Base](https://github.com/JohnHeibel/ClaudeAnimationBase) | code kit | painted 2D animation written in code | draw detailed realistic anatomy for you |
| [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) | code library + skill | impact flash, smears, focus lines, smoke, debris | draw characters. It was built for web buttons, we borrow its effects core |
| [Wan2.2](https://github.com/Wan-Video/Wan2.2) | video model | moving a character with a real person's acting, picture to video | run its 14B models on a normal card with the official commands |
| [AniSora](https://github.com/bilibili/Index-anisora) | video model | an anime still that starts to move | follow a long multi-shot scene. Think 5 seconds |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | app | running and joining most of these models on one canvas | choose a good look for you |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | Blender add-on | 3D set, camera, light, layout frames to draw over | work without Blender installed |
| [three-vrm](https://github.com/pixiv/three-vrm) | JS library | a cel shaded 3D character in the browser, with a face that acts | make the character. You bring a .vrm file |
| [Video2X](https://github.com/k4yt3x/video2x) | app | bigger, cleaner lines | bring back detail that was never drawn |
| [RIFE](https://github.com/hzwer/ECCV2022-RIFE) | video model | drawings in between | improve acting. It often ruins it, see step 7 |
| [GPT-SoVITS](https://github.com/bilibili/GPT-SoVITS) | voice model | lines in a cloned voice: English, Japanese, Korean, Cantonese, Chinese | move the lips |
| [ACE-Step 1.5](https://github.com/ACE-Music/ACE-Step-1.5) | music model | an opening song, 10 seconds to 10 minutes | make a 3 second sting. Ask for 10 and cut |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | code kit + skills | titles, cuts on the beat, final MP4 | generate drawings |

## 3. The order of work

Do not jump ahead. A wrong pose costs a minute in pencil and an hour in colour.

| # | Step | Deliver this | Usual department |
|---|---|---|---|
| 1 | Idea | one sentence with a change in it: who wants what, what goes wrong | you |
| 2 | Script and characters | lines with seconds, one model sheet per hero | AI Anime Series, Shuohao Skills |
| 3 | Shots | table: shot, seconds, size, camera, what is new for the viewer | DirectorSKILL |
| 4 | Layout and key pencils | first, extreme and last pose per shot, in line only | MCP for Blender, ControlNet, Claude Animation Base |
| 5 | Colour | colour script strip, then finished keys | style2paints, ControlNet, ComfyUI |
| 6 | Motion | the shot moving, on the timing from step 3 | AniSora, Wan2.2, See-through, Claude Animation Base, three-vrm |
| 7 | Impact and clean-up | hits, then sharper, then smoother only where it helps | Sakuga VFX, Video2X, RIFE |
| 8 | Sound | voice, lips, effects, music | GPT-SoVITS, ACE-Step |
| 9 | Edit | cut on the beat, titles, MP4 | HyperFrames, ffmpeg |

**Stop and show the user** after steps 3, 4 and 5. Those are the cheap moments to change your mind.

### Which route for motion

- Character talks or acts, small moves: one good drawing, **See-through** layers, move them in code.
- Whole body, cloth, hair, 5 seconds: **AniSora**, or **Wan2.2** from a still.
- You can act it out on a phone: **Wan2.2 Animate**, your movement drives the drawing.
- Must be exact and repeatable, or no graphics card: **Claude Animation Base**.
- Turning hero, many angles, game or web: **three-vrm**, or **MCP for Blender**.

### The model sheet

Before shot one, write the hero down in 6 lines and paste the same lines into every prompt, word for word: age and build,
hair shape and colour, eyes, clothes top to bottom, one odd detail that proves it is them, 5 hex colours.
Draw front, side and back on white. Every later picture is made from this sheet, never from another shot.

## 4. Commands per department

Run each repo in its own folder and its own Python environment. They fight over package versions.
The blocks are written for Bash. On Windows use Git Bash, or run the lines one by one in PowerShell without `&&` and `\`.

### Skills (no graphics card)

```bash
git clone https://github.com/10291124jcjc-dotcom/ai-anime-series.git ~/.claude/skills/ai-anime-series
git clone https://github.com/wuwangzhang1216/DirectorSKILL.git ~/.claude/skills/cinematic-director
git clone https://github.com/eternityspring/shuohao-skills.git && cd shuohao-skills && ./scripts/install.sh
npx skills add finktheartist/sakuga-vfx
npx hyperframes skills update
```

- Windows: `install.sh` needs a Bash shell. Or copy the folders inside `skills` to `$HOME\.claude\skills` by hand.
- The DirectorSKILL folder must be called `cinematic-director`. Use it plain: skip its overlays named after real directors.
- AI Anime Series, free offline test from its folder: `python scripts/drama.py examples/rain-stop/story.json --out build/rain`.
  Its video scripts only preview until you add `--submit`, which creates a paid job.
- Shuohao `character-refs` needs an image model (your ComfyUI, an OpenAI key or your own command). The other skills only write.
- Restart Claude Code after adding skills.

### Claude Animation Base

```bash
git clone https://github.com/JohnHeibel/ClaudeAnimationBase.git && cd ClaudeAnimationBase
npm install
node render.mjs --strip=2.1:2.6 --cols=6 --w=320 --out=out/check/strip.jpg
node render.mjs --clip --out=out/video.mp4
```

Needs Node, Chrome and ffmpeg. Read its `ANIMATION_GUIDE.md` first. It renders at 24 fps, and `onTwos(t)` holds each drawing for two
frames. No graphics card: add `--soft-gl` and avoid the watercolour fills. The kit ships with Claude's mascot: draw your own hero.

### Sakuga VFX as film effects

Load the skill's `core.js` with a plain script tag. For exact frames stop its clock and step it yourself:

```js
SakugaFX.paused = true;                         // no live clock
Object.assign(SakugaFX.P, { accent: '#000', ink: '#000', line: '#000' }); // black hit, the default is pink and navy
SakugaFX.impactFlash(960, 540, { r: 220 });     // the hit
SakugaFX.focusLines(960, 540, { rx: 300, ry: 200, outer: 1100 });
SakugaFX.advance(1 / 24);                       // one film frame, then take the picture
```

Also there: `smearTrail`, `groundSlamSmoke`, `yutaponCubes`, `windRibbon`, `slash`. It uses `Math.random`, so seed that before
the script loads or two renders will differ. If the system asks for reduced motion, it draws no effects at all.

### ControlNet

Easiest inside ComfyUI: follow the [official ControlNet tutorial](https://docs.comfy.org/tutorials/controlnet/controlnet).
Useful models for us: `control_v11p_sd15_openpose` (pose), `control_v11p_sd15s2_lineart_anime` (anime line art), `control_v11p_sd15_scribble`.

The original repo, for people who want it: `conda env create -f environment.yaml`, `conda activate control`, then `python gradio_pose2image.py`.
That page takes a **photo** and finds the pose in it. For a hand-drawn stick figure use ComfyUI. 8 GB cards need its low memory mode.
It is built on Stable Diffusion 1.5, which has its own licence.

### See-through

Follow the README for the exact PyTorch line and the `common/assets` link (step 4), then from the repo root:

```bash
python inference/scripts/inference_psd.py --srcp hero.png --save_to_psd --group_offload
pip install -r requirements-inference-bnb.txt
python inference/scripts/inference_psd_quantized.py --srcp hero.png --save_to_psd
```

First line: about 10 GB of video memory. Last line: about 8 GB. Output: `workspace/layerdiff_output/`. Rigging is a separate job, its README lists tools for that.

### AniSora V3.2

```bash
git clone https://github.com/bilibili/Index-anisora.git && cd Index-anisora/anisoraV3.2
conda create -n wan_gpu python=3.10 && conda activate wan_gpu
pip install -r req-fastvideo.txt && pip install -r requirements.txt && pip install -e .
python generate_txt_new.py --task i2v-A14B --size 1280*720 --ckpt_dir Index-anisora-V3.2 \
  --prompt_list data/my_shot.txt --save_dir out --sample_steps 8 --sample_shift 5 --sample_guide_scale 1 \
  --ckpt_dir_lowname low_noise_model --ckpt_dir_highname high_noise_model --base_seed 4096 --frame_num 81
```

- One shot per line, in this order: `description. aesthetic score: 5.5. motion score: 3.0. There is no text in the video.@@path/to/still.png&&0`.
  The README text shows the picture first. The code and the sample file want the **prompt first**.
- `&&0` means the still is the first frame, `&&0.5` the middle, `&&1` the last. 81 frames at 16 fps are about 5 seconds.
- Motion score 2 to 4. The README gives no memory figure for V3.2, and it is built on a 14B model: expect to need a big card.
  For 12 GB there is a V3.1 build, linked in its news list.

### Wan2.2

```bash
git clone https://github.com/Wan-Video/Wan2.2.git && cd Wan2.2 && pip install -r requirements.txt
huggingface-cli download Wan-AI/Wan2.2-TI2V-5B --local-dir ./Wan2.2-TI2V-5B
python generate.py --task ti2v-5B --size 1280*704 --ckpt_dir ./Wan2.2-TI2V-5B --offload_model True \
  --convert_model_dtype --t5_cpu --image key.png --prompt "..."
```

24 GB with that command, about 8 GB through the ComfyUI template. For your own acting on a drawn hero use **Animate-14B**: first
`preprocess_data.py`, then `generate.py --task animate-14B` (install `requirements_animate.txt` too), or the "Wan2.2 Animate" template in ComfyUI. Speech to video is `s2v-14B`.

### ComfyUI

Install the [desktop app](https://www.comfy.org/download), or:

```bash
git clone https://github.com/Comfy-Org/ComfyUI.git && cd ComfyUI
pip install -r requirements.txt
python main.py
```

NVIDIA cards need a current PyTorch (cu130 or newer), see its `docs/installation.md`. Start from an official template, save the workflow JSON next to the shot.
Partner nodes are paid services. `--disable-partner-nodes` turns them off.

### MCP for Blender

```bash
uvx mcp-for-blender setup
claude mcp add blender uvx mcp-for-blender
```

First line sets up everything, the second is the manual way for Claude Code. Needs Blender 3.0+ and [uv](https://docs.astral.sh/uv/). It can run any Python inside Blender, so save the file first and work
in your own collection. Set `DISABLE_TELEMETRY=true` to switch off its anonymous usage record.

### three-vrm

```bash
npm install three @pixiv/three-vrm
```

Load with `GLTFLoader` and `VRMLoaderPlugin`. The face: `vrm.expressionManager.setValue('aa', 0.8)`. Presets for lips are `aa ih ou ee oh`, for mood `happy angry sad relaxed surprised`, plus `blink`.
Hair and cloth springs remember the last step, so for film frames always start at 0 and call `vrm.update(1 / 24)` once per frame. Check the licence inside the .vrm file.

### Video2X

```bash
video2x -i cut.mp4 -o cut_big.mp4 -p realesrgan -s 4 --realesrgan-model realesr-animevideov3
```

Any card with Vulkan, a CPU with AVX2, Windows or Linux. Windows also has an installer with a window.

### RIFE

```bash
git clone https://github.com/hzwer/ECCV2022-RIFE.git && cd ECCV2022-RIFE
pip3 install -r requirements.txt
python3 inference_video.py --exp=3 --video=cut_8fps.mp4
```

Python 3.11 or older, newer ones cannot install the pinned numpy. `--exp=3` means 8 times: 8 fps in, 64 out. Bring it to 60 with ffmpeg. The model file is a manual download into `train_log/`. For anime the authors point to newer models in
[Practical-RIFE](https://github.com/hzwer/Practical-RIFE) (Python 3.11 or older), where `--multi=5` turns 12 drawings into 60.

### GPT-SoVITS

```bash
git clone https://github.com/bilibili/GPT-SoVITS.git && cd GPT-SoVITS
conda create -n GPTSoVits python=3.10 && conda activate GPTSoVits
bash install.sh --device CU128 --source HF
python webui.py en_US
```

Windows: `pwsh -F install.ps1 -Device CU128 -Source HF`, or the ready package. No card: `CPU`. The reference clip must be **3 to 10 seconds**, dry, one speaker, with its exact text.
Training on 1 minute gets closer. For many lines start `python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml` and call `/tts`.

### ACE-Step 1.5

```bash
git clone https://github.com/ACE-Music/ACE-Step-1.5.git && cd ACE-Step-1.5
uv sync
uv run acestep
```

Page on port 7860, API with `uv run acestep-api` on 8001. Python 3.11 or 3.12. It picks settings for your card, from under 6 GB up. Fix the BPM and the length yourself (`bpm`, `audio_duration`), because the edit is built on them.

### HyperFrames

```bash
npx hyperframes init episode-01
npx hyperframes beats --json
npx hyperframes check --json
npx hyperframes render -o episode-01.mp4
```

Node 22.19+ and ffmpeg. `beats` reads the music in the project and writes the beat times. Its skills may ask to send a usage note: the user may say no.

### style2paints

A Windows download, linked in its README. Export clean black lines on white, colour with hint dots, save the layers. The last release is V4.5, V5 was never released.

## 5. Timing: write it in frames

Work at 24 fps and note how long each **drawing** stays.

| Thing | Start here |
|---|---|
| Normal acting | on twos: 12 drawings a second, each held 2 frames |
| Calm talk, moods | on threes, with a still body and a moving mouth |
| Fast action, camera moves, effects | on ones for a moment, then back |
| Wind-up before a hit | 6 to 10 frames |
| Smear | 1 frame, 2 at most |
| Impact frame | 1 to 2 frames, two values only, black and white or one hot colour |
| Freeze after the hit | 4 to 8 frames, only the camera shakes |
| Settle | 8 to 14 frames, hair and cloth stop last |
| Blink | close 2, shut 2, open 3 |
| A shot people must read | at least 1.5 seconds |

An honest hit in 34 frames: wind-up 8, smear 1, impact 2, freeze 6, debris and settle 17.

Hold a clip on twos, and count its real drawings:

```bash
ffmpeg -nostdin -y -i raw.mp4 -vf "fps=12,fps=24" -c:v libx264 -crf 14 -pix_fmt yuv420p twos.mp4
ffmpeg -nostdin -i twos.mp4 -vf mpdecimate -an -f null -
```

The last `frame=` number is roughly how many different drawings there are. Two seconds on twos should give about 24.

## 6. Line and colour

- **Three weights of line.** Outline thick, inside lines half of that, far things thinnest. No outline on sky, light or far hills.
- Line colour is a dark version of the fill, not pure black, except on purpose.
- **Two tones and one accent** per material: base, one hard shadow, one small light. Soft gradients only in skies and glow.
- One key light per scene. Its direction does not change when the camera cuts.
- **Colour script:** before any final frame, make one strip with a small flat picture per shot. If two moods look the same there, fix them there.
- Check in grey. The hero must be readable in one glance at 160 pixels wide:

```bash
ffmpeg -nostdin -y -ss 1.2 -i shot.mp4 -vf "format=gray,scale=160:-2" -frames:v 1 grey.png
```

## 7. Sharper and smoother, in this order

1. Finish the picture first. Upscaling makes mistakes bigger.
2. Pull out the real drawings, so held frames are not counted twice: `ffmpeg -nostdin -y -i twos.mp4 -vf fps=12 -an drawings.mp4`.
3. Upscale the drawings (Video2X).
4. Smooth **only** what a machine or a camera moves: jets, trains, pans, smoke, water. Keep faces, punches and impact frames on twos.
5. Run every shot on its own. Smoothing across a cut melts two pictures into one.

If you feed RIFE a clip where each drawing is doubled, it moves, stops, moves, stops. Step 2 is the fix.

## 8. Voice, lips, music

- Record or make the voice **before** the mouth. The mouth follows the sound, never the other way round.
- Anime lips are simple: closed, half, open. Three drawings on twos or threes, shut on M, B and P, shut in every pause.
  None of the 18 is a lip sync tool for 2D drawings. In code, switch the three mouths from the word times. In 3D use the lip presets of three-vrm. Wan2.2 `s2v-14B` does it as video, on a very big card.
- Listen in layers: room, body (cloth, steps), the hit, voice, music. Leave a gap of silence 4 to 8 frames before the biggest hit.
- 24 fps and 120 BPM is easy: one beat is 12 frames. Put cuts and hits on that grid.
- Aim for about -14 LUFS and peaks at or below -1 dB. You cannot hear it: measure, then ask the user to listen.

## 9. Check before you call it done

Make a strip of 16 frames in a row around each hit and open it:

```bash
ffmpeg -nostdin -y -i shot.mp4 -vf "select='between(n,40,55)',scale=320:-2,tile=8x2" -frames:v 1 strip.png
```

- [ ] The first frame already makes you stop. No fade from black.
- [ ] Each pose is clear as a black silhouette.
- [ ] Fast things are held on twos, not sliding evenly.
- [ ] There is a wind-up before and a rest after every big move.
- [ ] The impact frame is there, and it lasts 1 or 2 frames.
- [ ] Same hero in the first and last shot: hair, eyes, clothes, odd detail, 5 colours.
- [ ] Hands have five fingers, held things stay in the hand, feet do not slide.
- [ ] Lines do not crawl on things that stand still.
- [ ] Light comes from one side for the whole scene.
- [ ] The mouth is shut when nobody speaks.
- [ ] Cuts and hits land on the beat, within 1 frame.
- [ ] No broken letters, logos or signatures in the picture.
- [ ] Length, size, fps and sound of the MP4 are what was asked: `ffprobe -hide_banner film.mp4`.

Write down the three weakest things, fix the worst one, look again. Three rounds at least.

## 10. When it goes wrong

| You see | Why | Do this |
|---|---|---|
| It slides like a phone app | every frame is new, even spacing | hold on twos, add wind-up and rest, uneven gaps between poses |
| It is a slideshow | motion too low, prompt describes a picture | say what moves, from where to where, in how many seconds. AniSora motion score up to 4 |
| The face changes | each shot was made from the last one | go back to the model sheet, same 6 lines, same reference picture |
| The hero melts in a turn | too much in one shot | cut before the turn, or do the turn in 3D |
| Smeared ghosts after smoothing | RIFE ran over a cut or an impact frame | split at cuts, leave hits on twos |
| Stutter after smoothing | doubled frames went in | `fps=12` first, then smooth |
| Plastic lines after upscaling | too strong, or a dirty source | clean the source, try a smaller scale, compare at 100% |
| Muddy colours | three light sources, soft shadows | one key light, one hard shadow tone |
| Out of memory | frame size or length | halve the size, then the length, then a smaller model, then ComfyUI |
| Two repos break each other | shared Python | one environment per repo |
| The voice sounds flat | flat reference clip | use a reference with the same mood as the line |
| The hit has no power | nothing stops | freeze 6 frames, cut the music for 4, shake only the camera |

## 11. Licences in one look

| Licence | Repos | What it means for you |
|---|---|---|
| MIT | RIFE, Sakuga VFX, DirectorSKILL, Claude Animation Base, GPT-SoVITS, ACE-Step 1.5, three-vrm | use freely, keep the notice |
| Apache-2.0 | Shuohao Skills, HyperFrames, See-through, Wan2.2, AniSora, ControlNet | use freely, keep the notice, list your changes |
| Apache-2.0, code only | style2paints | the app and its models stay "all rights reserved". Your coloured pictures are yours, also for paid work |
| GPL-3.0 | ComfyUI, MCP for Blender (from 2.4.0) | fine to use. If you ship their code inside your product, your code must be open too |
| AGPL-3.0 | Video2X | same, and it also counts when people use it over a network |
| Mixed | AI Anime Series | scripts MIT, everything else CC BY-NC 4.0: not for paid work without asking the author |

These are the licences of the code. Model files, base models and .vrm characters can have their own: check the model page. This is not legal advice.

## 12. Hand over

Give the user: the file, length, size and fps, the shot table, which repos made what, licences that matter for their use, which checks passed, and the honest weak spots.
If you did not run something, say so.
