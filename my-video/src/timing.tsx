import { createContext, useContext } from "react";
import data from "./timings.json";

export const FPS = 30;
type Scene = { seconds: number; cues: Record<string, number>; captions: { text: string; start: number; end: number }[] };
export const timings = data as unknown as Record<string, Scene>;
export type SceneId = keyof typeof data;

export const sceneFrames = (id: string) => Math.round(timings[id].seconds * FPS);

const SceneIdContext = createContext<string>("intro");
export const SceneProvider = SceneIdContext.Provider;

/** Frame at which a narration cue is spoken. Text lands a few frames early so it never lags the voice. */
export const useAt = () => {
  const id = useContext(SceneIdContext);
  return (cue: string) => {
    if (cue === "start") return 0;
    if (cue === "end!") return sceneFrames(id);
    const t = timings[id].cues[cue];
    if (t === undefined) throw new Error(`No cue "${cue}" in scene "${id}"`);
    return Math.max(0, Math.round(t * FPS) - 4);
  };
};
