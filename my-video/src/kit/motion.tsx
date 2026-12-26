import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { useAt } from "../timing";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 to 1 progress that starts on a cue. */
export const useProgress = (cue: string, frames = 16) => {
  const start = useAt()(cue);
  return interpolate(useCurrentFrame(), [start, start + frames], [0, 1], { ...clamp, easing: EASE });
};

/**
 * Shows its children when the narrator reaches the cue.
 * lead: a title or the main thing, moves the most. support: facts. note: side notes, fade only.
 */
export const Cue: React.FC<{
  at: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  how?: "lead" | "support" | "note" | "wipe";
}> = ({ at, children, style, how = "support" }) => {
  const p = useProgress(at, how === "lead" ? 20 : 14);
  const travel = how === "lead" ? 38 : how === "support" ? 16 : 0;
  return (
    <div
      style={{
        ...style,
        opacity: how === "wipe" ? (p > 0 ? 1 : 0) : p,
        translate: travel ? `0px ${(1 - p) * travel}px` : undefined,
        clipPath: how === "wipe" ? `inset(0 ${(1 - p) * 100}% 0 0)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

/** A part of a scene that is on screen between two cues. Its content brings its own entrance; a background wipes in. */
export const Phase: React.FC<{ from: string; to: string; children: React.ReactNode; background?: string }> = ({ from, to, children, background }) => {
  const at = useAt();
  const f = useCurrentFrame();
  const p = useProgress(from, 18);
  if (f < at(from) || f >= at(to)) return null;
  return <AbsoluteFill style={{ background, clipPath: background && p < 1 ? `inset(0 ${(1 - p) * 100}% 0 0)` : undefined }}>{children}</AbsoluteFill>;
};
