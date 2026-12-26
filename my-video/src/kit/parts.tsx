import React, { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { AbsoluteFill, getStaticFiles, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, DISPLAY, TEXT } from "../theme";
import { FPS, useAt } from "../timing";
import { Cue, useProgress } from "./motion";

gsap.registerPlugin(SplitText);


export const FAMILIES = [
  "Infections",
  "Potentially malignant disorders",
  "Immunopathologic diseases",
  "Allergic reactions",
  "Toxic reactions",
  "Mechanical trauma",
  "Other red and white lesions",
];

/** Page background with the seven-part progress rail along the top. */
export const Page: React.FC<{ family?: number; done?: number; dark?: boolean; background?: string; children: React.ReactNode }> = ({
  family,
  done = 0,
  dark,
  background,
  children,
}) => {
  const ink = dark ? C.white : C.ink;
  return (
    <AbsoluteFill style={{ background: background ?? (dark ? C.drape : C.enamel), color: ink, fontFamily: TEXT, fontSize: 42, lineHeight: 1.28 }}>
      {family ? (
        <div style={{ position: "absolute", left: 96, right: 96, top: 44 }}>
          <div style={{ display: "flex", gap: 10 }}>
            {FAMILIES.map((name, i) => {
              const fill = i + 1 < family ? 1 : i + 1 === family ? done : 0;
              return (
                <div key={name} style={{ flex: 1, height: 10, borderRadius: 5, background: dark ? "#2F736E" : C.line, overflow: "hidden" }}>
                  <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 5, background: dark ? C.white : C.blood }} />
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 30, marginTop: 14, color: dark ? C.drapeLight : C.soft }}>
            Family {family} of 7: {FAMILIES[family - 1].toLowerCase()}
          </div>
        </div>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

type TitleProps = { children: React.ReactNode; size?: number; style?: React.CSSProperties; at?: string };

const titleStyle = (size: number, style?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: DISPLAY,
  fontWeight: 750,
  fontSize: size,
  lineHeight: 0.98,
  letterSpacing: "-0.022em",
  textWrap: "balance",
  ...style,
});

/** Letters rise in one quick wave. GSAP builds the motion, the video frame drives it. */
const SplitTitle: React.FC<TitleProps & { at: string }> = ({ children, size = 96, style, at }) => {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);
  const start = useAt()(at);
  const f = useCurrentFrame();
  useLayoutEffect(() => {
    const split = new SplitText(ref.current, { type: "words, chars" });
    motion.current = gsap
      .timeline({ paused: true })
      .from(split.chars, { yPercent: 55, opacity: 0, duration: 0.55, ease: "power3.out", stagger: { amount: 0.28, ease: "power1.out" } });
    return () => {
      motion.current?.kill();
      split.revert();
    };
  }, []);
  useLayoutEffect(() => {
    motion.current?.time(Math.max(0, (f - start) / FPS));
  }, [f, start]);
  return (
    <div ref={ref} style={titleStyle(size, style)}>
      {children}
    </div>
  );
};

/** With `at`, the title reveals on that cue. Without it, the title is simply there. */
export const Title: React.FC<TitleProps> = ({ at, ...props }) =>
  at ? <SplitTitle at={at} {...props} /> : <div style={titleStyle(props.size ?? 96, props.style)}>{props.children}</div>;

/** Key term: the words to remember. */
export const K: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.blood }) => (
  <span style={{ fontWeight: 750, color }}>{children}</span>
);

export const Fact: React.FC<{ at: string; children: React.ReactNode; size?: number; style?: React.CSSProperties; how?: "support" | "note" }> = ({ at, children, size = 44, style, how }) => (
  <Cue at={at} how={how} style={{ fontSize: size, lineHeight: 1.24, ...style }}>
    {children}
  </Cue>
);

export const Swatch: React.FC<{ kind: "red" | "white" | "both"; size?: number }> = ({ kind, size = 40 }) => (
  <span
    style={{
      display: "inline-block",
      width: size,
      height: size,
      borderRadius: "50%",
      border: `3px solid ${C.ink}`,
      background: kind === "red" ? C.blood : kind === "white" ? C.white : `linear-gradient(115deg, ${C.blood} 50%, ${C.white} 50%)`,
      verticalAlign: "-0.18em",
      marginRight: 14,
    }}
  />
);

/** The lesion's identity: colour, site, risk. Same order every time so it can be compared. */
export const Ident: React.FC<{ items: [string, React.ReactNode][]; at?: string; style?: React.CSSProperties }> = ({ items, at = "h", style }) => (
  <Cue at={at} style={{ display: "flex", gap: 48, borderTop: `3px solid ${C.ink}`, paddingTop: 18, ...style }}>
    {items.map(([label, value]) => (
      <div key={label}>
        <div style={{ fontSize: 28, color: C.soft }}>{label}</div>
        <div style={{ fontSize: 38, fontWeight: 650, lineHeight: 1.15 }}>{value}</div>
      </div>
    ))}
  </Cue>
);

type Ring = { at: string; x: number; y: number; rx: number; ry: number; rotate?: number; label?: string; labelX?: number; labelY?: number; dashed?: boolean };

/** Clinical photo with a slow push-in. Rings (in % of the photo) are drawn on a cue. */
export const Photo: React.FC<{
  name: string;
  caption?: string;
  width: number;
  height: number;
  position?: string;
  rings?: Ring[];
  style?: React.CSSProperties;
  radius?: number;
}> = ({ name, caption, width, height, position = "center", rings = [], style, radius = 18 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const file = `lecture/${name}.jpg`;
  const exists = getStaticFiles().some((s) => s.name === file);
  return (
    <div style={{ width, ...style }}>
      <div style={{ width, height, borderRadius: radius, overflow: "hidden", position: "relative", background: C.mucosa }}>
        <div style={{ position: "absolute", inset: 0, scale: String(interpolate(f, [0, durationInFrames], [1, 1.05])) }}>
          {exists ? (
            <Img src={staticFile(file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: position }} />
          ) : (
            <div style={{ display: "grid", placeItems: "center", height: "100%", color: C.white, fontSize: 32, textAlign: "center", padding: 40 }}>Lecture photo: {name}</div>
          )}
          <svg viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            {rings.map((r) => (
              <RingShape key={r.at + r.x} {...r} x={(r.x / 100) * width} y={(r.y / 100) * height} rx={(r.rx / 100) * width} ry={(r.ry / 100) * height} />
            ))}
          </svg>
        </div>
        {rings.map((r) => (r.label ? <RingLabel key={r.label} {...r} /> : null))}
      </div>
      {caption ? <div style={{ fontSize: 30, color: C.soft, marginTop: 14 }}>{caption}</div> : null}
    </div>
  );
};

const RingShape: React.FC<Ring> = ({ at, x, y, rx, ry, rotate = 0, dashed }) => {
  const p = useProgress(at, 22);
  if (p === 0) return null;
  const common = { cx: x, cy: y, rx, ry, fill: "none", transform: `rotate(${rotate} ${x} ${y})`, pathLength: 100 };
  return (
    <>
      <ellipse {...common} stroke="rgba(20,6,10,.55)" strokeWidth={11} strokeDasharray={dashed ? "1.1 1.4" : `${p * 100} 200`} strokeLinecap="round" opacity={dashed ? p : 1} />
      <ellipse {...common} stroke={C.white} strokeWidth={6} strokeDasharray={dashed ? "1.1 1.4" : `${p * 100} 200`} strokeLinecap="round" opacity={dashed ? p : 1} />
    </>
  );
};

const RingLabel: React.FC<Ring> = ({ at, label, x, y, ry, labelX, labelY }) => (
  <Cue
    at={at}
    how="note"
    style={{
      position: "absolute",
      left: `${labelX ?? x}%`,
      top: `${labelY ?? y + ry + 3}%`,
      background: C.white,
      color: C.ink,
      fontSize: 32,
      fontWeight: 650,
      padding: "6px 16px",
      borderRadius: 8,
      whiteSpace: "nowrap",
    }}
  >
    {label}
  </Cue>
);

/** Exam trap or tip: always on drape green. */
export const Tip: React.FC<{ at: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => (
  <Cue at={at} style={{ background: C.drape, color: C.white, borderRadius: 16, padding: "22px 30px", fontSize: 40, lineHeight: 1.25, ...style }}>
    {children}
  </Cue>
);

/** Text column plus photo, the standard frame for one lesion. */
export const Lesion: React.FC<{ title: React.ReactNode; titleSize?: number; photo: React.ReactNode; children: React.ReactNode; textWidth?: number; at?: string }> = ({
  title,
  at = "h",
  titleSize = 92,
  photo,
  children,
  textWidth = 800,
}) => (
  <>
    <div style={{ position: "absolute", left: 96, top: 172, width: textWidth, bottom: 60, display: "flex", flexDirection: "column", gap: 30 }}>
      <Title at={at} size={titleSize}>
        {title}
      </Title>
      {children}
    </div>
    <div style={{ position: "absolute", right: 96, top: 172 }}>{photo}</div>
  </>
);
