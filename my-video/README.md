# Red and White Lesions: MCQ revision videos

Two study videos built with [Remotion](https://www.remotion.dev). Together they cover seven lesion families, the reason behind each fact, ten practice questions and a recap.

- **Part 1**: why lesions look white or red, infections, potentially malignant disorders, five questions
- **Part 2**: lichen planus and other immune diseases, allergic, toxic and mechanical lesions, benign lesions, five questions, full recap

## Make the videos

```console
npm i --loglevel=error
npm run dev
npx remotion render RedAndWhiteLesions-Part1 out/part-1.mp4 --gl=swangle
npx remotion render RedAndWhiteLesions-Part2 out/part-2.mp4 --gl=swangle
```

`npm run dev` opens the preview, where each scene is also listed on its own under "Scenes". `--gl=swangle` lets the 3D tongue render on a computer without a graphics card.

## Lecture photos

The clinical photos are textbook material, so they are not in this repository. Without them the video still renders, with a labelled box in place of each photo. To restore them, put the image files in `public/lecture/`.

## Change the narration

1. Edit `narration/script.txt`. `## name` starts a scene, and `{name}` marks the moment something appears on screen.
2. Fix any mispronounced word in `narration/pronounce.json`.
3. Run `python narration/build_voice.py` to rebuild the voice and `src/timings.json`. The voice is Kokoro (Apache 2.0, voice "am_fenrir"), read at about 145 words a minute.
4. Run `python narration/build_music.py 1` and `python narration/build_music.py 2`. The music is composed in code to fit the new timings.
5. Run `node narration/captions.mjs out/red-and-white-lesions` to rebuild the subtitles and chapter lists.

The top of each script lists what it needs. The scenes follow `src/timings.json`, so they move with the narration.

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
