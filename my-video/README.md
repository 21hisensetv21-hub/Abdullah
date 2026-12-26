# Red and White Lesions: MCQ revision video

A 14:49 study video built with [Remotion](https://www.remotion.dev). It covers seven lesion families, ten practice questions and a fast recap.

## Make the video

```console
npm i --loglevel=error
npm run dev
npx remotion render RedAndWhiteLesions out/red-and-white-lesions.mp4 --gl=swangle
```

`npm run dev` opens the preview, where each scene is also listed on its own under "Scenes". `--gl=swangle` lets the 3D tongue render on a computer without a graphics card.

## Lecture photos

The clinical photos are textbook material, so they are not in this repository. Without them the video still renders, with a labelled box in place of each photo. To restore them, put the image files in `public/lecture/`.

## Change the narration

1. Edit `narration/script.txt`. `## name` starts a scene, and `{name}` marks the moment something appears on screen.
2. Fix any mispronounced word in `narration/pronounce.json`.
3. Run `python narration/build_voice.py` to rebuild the voice and `src/timings.json`. It needs the free Kokoro voice model; the top of that file says where to put it.
4. Run `node narration/captions.mjs out/red-and-white-lesions` to rebuild the subtitles and chapter list.

The scenes follow `src/timings.json`, so they move with the narration.

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
