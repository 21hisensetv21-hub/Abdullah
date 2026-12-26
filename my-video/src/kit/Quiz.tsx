import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY } from "../theme";
import { FPS, useAt } from "../timing";
import { Page, Photo } from "./parts";

export type Question = {
  n: number;
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
  photo?: string;
  position?: string;
  /** cue names: question starts, countdown starts, answer is given, question leaves */
  cues: [string, string, string, string];
};

const One: React.FC<{ q: Question }> = ({ q }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const [start, wait, answer, end] = q.cues.map(at);
  if (f < start || f >= end) return null;
  const enter = interpolate(f, [start, start + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = f >= answer;
  const left = interpolate(f, [wait, answer - 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const seconds = Math.floor((answer - wait - 6) / FPS);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: enter }}>
      <div style={{ position: "absolute", left: 96, top: 84, right: 96, display: "flex", alignItems: "center", gap: 36 }}>
        <div style={{ fontSize: 38, color: C.drapeLight, whiteSpace: "nowrap" }}>Question {q.n} of 10</div>
        <div style={{ flex: 1, height: 12, borderRadius: 6, background: "#2F736E" }}>
          <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 6, background: C.white, opacity: shown ? 0 : 1 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 96, top: 170, width: q.photo ? 1090 : 1728, fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, lineHeight: 1.08, letterSpacing: "-0.015em", textWrap: "balance" }}>
        {q.stem}
      </div>
      <div style={{ position: "absolute", left: 96, top: 440, width: q.photo ? 1090 : 1300, display: "flex", flexDirection: "column", gap: 18 }}>
        {q.options.map((o, i) => {
          const right = i === q.answer;
          return (
            <div
              key={o}
              style={{
                display: "flex",
                gap: 28,
                alignItems: "center",
                fontSize: 44,
                lineHeight: 1.15,
                padding: "18px 30px",
                borderRadius: 14,
                background: shown && right ? C.white : C.drapeDark,
                color: shown && right ? C.drape : C.white,
                fontWeight: shown && right ? 750 : 450,
                opacity: shown && !right ? 0.45 : 1,
              }}
            >
              <span style={{ fontFamily: DISPLAY, fontWeight: 750, width: 40 }}>{"ABCD"[i]}</span>
              <span>{o}</span>
            </div>
          );
        })}
      </div>
      {shown ? (
        <div style={{ position: "absolute", left: 96, right: 96, top: 910, fontSize: 44, color: C.white, opacity: interpolate(f, [answer, answer + 12], [0, 1], { extrapolateRight: "clamp" }) }}>{q.why}</div>
      ) : null}
      {q.photo ? <Photo name={q.photo} position={q.position} width={560} height={620} style={{ position: "absolute", right: 96, top: 200 }} /> : null}
      {Array.from({ length: seconds }, (_, i) => (
        <Sequence key={i} from={wait + i * FPS} durationInFrames={20} layout="none" name={`Tick ${i + 1}`}>
          <Audio src={staticFile("sfx/tick.mp3")} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={answer} durationInFrames={20} layout="none" name="Answer sound">
        <Audio src={staticFile("sfx/answer.mp3")} volume={0.7} />
      </Sequence>
    </div>
  );
};

export const Quiz: React.FC<{ questions: Question[] }> = ({ questions }) => (
  <Page dark>
    {questions.map((q) => (
      <One key={q.n} q={q} />
    ))}
  </Page>
);
