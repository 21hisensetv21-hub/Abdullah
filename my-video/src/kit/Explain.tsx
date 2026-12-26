import React from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { C } from "../theme";
import { useAt } from "../timing";
import { Cue, useProgress } from "./motion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A budding yeast cell. */
const Yeast: React.FC<{ x: number; y: number; r: number; turn: number; grow: number }> = ({ x, y, r, turn, grow }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${grow})`}>
    <ellipse rx={r * 1.2} ry={r} fill={C.white} stroke={C.deep} strokeWidth={4} />
    <circle cx={r * 1.55} cy={-r * 0.35} r={r * 0.52} fill={C.white} stroke={C.deep} strokeWidth={4} />
    <circle cx={-r * 0.25} cy={0} r={r * 0.26} fill={C.blush} />
  </g>
);

const Rod: React.FC<{ x: number; y: number; turn: number; show: number }> = ({ x, y, turn, show }) => (
  <rect x={-26} y={-11} width={52} height={22} rx={11} fill={C.drape} opacity={show} transform={`translate(${x} ${y}) rotate(${turn}) scale(${0.4 + 0.6 * show})`} />
);

const spots = (n: number, seed: string, w: number, h: number) =>
  Array.from({ length: n }, (_, i) => {
    const cols = Math.ceil(Math.sqrt((n * w) / h));
    const rows = Math.ceil(n / cols);
    return {
      x: ((i % cols) + 0.5 + (random(`${seed}x${i}`) - 0.5) * 0.7) * (w / cols),
      y: (Math.floor(i / cols) + 0.5 + (random(`${seed}y${i}`) - 0.5) * 0.7) * (h / rows),
      turn: random(`${seed}t${i}`) * 360,
      order: random(`${seed}o${i}`),
    };
  });

/**
 * Why Candida takes over. Bacteria crowd it out until `lose`; from `grow` on it covers the mucosa.
 * Cues: show (field appears), lose (bacteria go), grow (Candida multiplies).
 */
export const CandidaField: React.FC<{ show: string; lose: string; grow: string; width?: number; height?: number }> = ({ show, lose, grow, width = 860, height = 640 }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const g = interpolate(f, [at(grow), at(grow) + 75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const yeasts = spots(42, "yeast", width, height);
  const rods = spots(48, "rod", width, height);
  const few = [9, 23, 34];
  return (
    <Cue at={show} how="note">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ borderRadius: 18, background: C.mucosa, display: "block" }}>
        {rods.map((s, i) => {
          const gone = interpolate(f, [at(lose) + s.order * 26, at(lose) + s.order * 26 + 14], [1, 0], clamp);
          return <Rod key={i} x={s.x + Math.sin(f / 34 + i) * 5} y={s.y + Math.cos(f / 41 + i) * 5} turn={s.turn} show={gone} />;
        })}
        {yeasts.map((s, i) => {
          const first = few.includes(i);
          const p = first ? 1 : interpolate(g, [s.order * 0.75, s.order * 0.75 + 0.25], [0, 1], clamp);
          return p > 0 ? <Yeast key={i} x={s.x + Math.sin(f / 47 + i) * 4} y={s.y} r={first ? 24 : 26} turn={s.turn} grow={p * (first ? 1 : 1.12)} /> : null;
        })}
      </svg>
    </Cue>
  );
};

/** Something that protects, crossed out on a cue. */
export const Guard: React.FC<{ at: string; lost: string; children: React.ReactNode; by: string }> = ({ at, lost, children, by }) => {
  const p = useProgress(lost, 12);
  return (
    <Cue at={at} style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ position: "relative", fontSize: 46, fontWeight: 750, whiteSpace: "nowrap", color: C.drape, opacity: 1 - 0.45 * p }}>
        {children}
        <div style={{ position: "absolute", left: -6, top: "52%", height: 6, borderRadius: 3, background: C.blood, width: `${p * 100}%` }} />
      </div>
      <div style={{ fontSize: 32, whiteSpace: "nowrap", opacity: p, translate: `${(1 - p) * -14}px 0` }}>{by}</div>
    </Cue>
  );
};

const ramp = (f: number, start: number, frames: number) => interpolate(f, [start, start + frames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

/** A denture covers the palate like a lid: saliva runs off it, yeast stays underneath. Everything appears on `at`. */
export const DentureLid: React.FC<{ at: string; width?: number }> = ({ at: cue, width = 900 }) => {
  const f = useCurrentFrame();
  const start = useAt()(cue);
  const lid = ramp(f, start, 24);
  const arch = (y: number) => `M70,${y} C220,${y + 130} 680,${y + 130} 830,${y}`;
  return (
    <svg viewBox="0 0 900 560" width={width} height={(width * 560) / 900} style={{ overflow: "visible" }}>
      <path d="M70,40 L830,40 L830,150 C680,280 220,280 70,150 Z" fill={C.mucosa} />
      <path d={arch(150)} fill="none" stroke={C.blood} strokeWidth={16} strokeLinecap="round" opacity={0.25 + 0.75 * ramp(f, start + 60, 60)} />
      {[180, 255, 330, 405, 480, 555, 630, 705].map((x, i) => (
        <Yeast key={x} x={x} y={202 + 74 * (1 - ((x - 450) / 380) ** 2)} r={15} turn={i * 47} grow={ramp(f, start + 34 + i * 7, 16)} />
      ))}
      <g transform={`translate(0 ${(1 - lid) * 120})`} opacity={lid}>
        <path d={`${arch(212)} L830,262 C680,398 220,398 70,262 Z`} fill="#F0B9B4" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((f - start - 40 - i * 14) % 70) / 70;
        if (f < start + 40 + i * 14) return null;
        const x = 230 + i * 110;
        const hit = 366 + 24 * (1 - ((x - 450) / 380) ** 2);
        const y = p < 0.5 ? interpolate(p, [0, 0.5], [530, hit]) : interpolate(p, [0.5, 1], [hit, 530]);
        return (
          <path
            key={i}
            d="M0,-18 C10,-4 13,4 13,10 A13,13 0 0 1 -13,10 C-13,4 -10,-4 0,-18 Z"
            fill={C.drapeLight}
            stroke={C.drape}
            strokeWidth={3}
            transform={`translate(${x + (p - 0.5) * (i - 2) * 40} ${y})`}
          />
        );
      })}
      <g fontFamily="Atkinson" fontSize={34} fontWeight={700} fill={C.ink}>
        <text x={88} y={92} opacity={lid}>
          Palate
        </text>
        <text x={450} y={343} textAnchor="middle" opacity={lid}>
          Denture
        </text>
        <text x={730} y={500} fill={C.drape} opacity={ramp(f, start + 40, 14)}>
          Saliva
        </text>
      </g>
    </svg>
  );
};

/** The lower face from the front. When the bite collapses, the chin rises and the corners of the mouth fold. */
export const BiteCollapse: React.FC<{ at: string; width?: number }> = ({ at: cue, width = 860 }) => {
  const f = useCurrentFrame();
  const start = useAt()(cue);
  const show = ramp(f, start, 14);
  const p = ramp(f, start + 26, 50);
  const chin = 560 - 96 * p;
  const mouth = 290;
  const droop = 34 * p;
  return (
    <svg viewBox="0 0 960 640" width={width} height={(width * 640) / 960} opacity={show}>
      <rect width={960} height={640} rx={18} fill="#F6DCCF" />
      <path d={`M100,0 C92,${230 - 20 * p} 150,${chin} 430,${chin} C710,${chin} 768,${230 - 20 * p} 760,0`} fill="#EDC3B1" stroke={C.ink} strokeWidth={5} />
      <path d={`M392,96 C380,132 408,146 430,146 C452,146 480,132 468,96`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <path
        d={`M270,${mouth + droop} C340,${mouth - 44 + 26 * p} 400,${mouth - 40 + 24 * p} 430,${mouth - 24 + 14 * p} C460,${mouth - 40 + 24 * p} 520,${mouth - 44 + 26 * p} 590,${mouth + droop} C520,${mouth + 54 - 30 * p} 340,${mouth + 54 - 30 * p} 270,${mouth + droop} Z`}
        fill={C.blush}
        stroke={C.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d={`M270,${mouth + droop} C350,${mouth + 8} 510,${mouth + 8} 590,${mouth + droop}`} fill="none" stroke={C.ink} strokeWidth={5} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(430 0) scale(${s} 1)`}>
          <path
            d={`M158,${mouth + droop} C176,${mouth + 40 + droop} 178,${mouth + 74} 168,${mouth + 104}`}
            fill="none"
            stroke={C.blood}
            strokeWidth={13}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${p} 2`}
            opacity={p > 0 ? 1 : 0}
          />
          <circle cx={166} cy={mouth + 48} r={76} fill="none" stroke={C.blood} strokeWidth={6} opacity={ramp(f, start + 70, 14)} />
        </g>
      ))}
      <g stroke={C.drape} strokeWidth={7} strokeLinecap="round" fill="none">
        <line x1={866} x2={866} y1={150} y2={chin} />
        <path d={`M848,170 L866,150 L884,170 M848,${chin - 20} L866,${chin} L884,${chin - 20}`} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

/** Field cancerization: the lesion is cut out on `cut`, damaged cells stay, and on `back` one of them starts a new growth. */
export const Field: React.FC<{ show: string; cut: string; reveal: string; back: string; width?: number; height?: number }> = ({ show, cut, reveal, back, width = 860, height = 560 }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const out = ramp(f, at(cut), 30);
  const seen = ramp(f, at(reveal), 50);
  const grow = ramp(f, at(back), 60);
  const cols = 17;
  const rows = 11;
  const w = width / cols;
  const h = height / rows;
  const cx = width * 0.42;
  const cy = height * 0.5;
  const bx = width * 0.8;
  const by = height * 0.42;
  return (
    <Cue at={show} how="note">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ borderRadius: 18, background: "#F4D3CD", display: "block" }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const x = ((i % cols) + 0.5 + (random(`fx${i}`) - 0.5) * 0.3) * w;
          const y = (Math.floor(i / cols) + 0.5 + (random(`fy${i}`) - 0.5) * 0.3) * h;
          const lesion = Math.hypot(x - cx, (y - cy) * 1.2) < 128;
          const fresh = Math.hypot(x - bx, y - by) < 96 * grow;
          const damaged = random(`fd${i}`) < 0.55;
          const bad = lesion || fresh;
          return (
            <g key={i} opacity={lesion ? 1 - out : 1} transform={`translate(${x} ${y}) scale(${bad ? 1.12 : 1})`}>
              <rect x={-w * 0.44} y={-h * 0.42} width={w * 0.88} height={h * 0.84} rx={12} fill={bad ? C.blood : "#FBECE8"} stroke={bad ? C.deep : "#DBA39A"} strokeWidth={2.5} />
              <circle r={bad ? 11 : 7} fill={bad ? C.white : "#C98A80"} />
              {damaged && !bad ? <path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke={C.blood} strokeWidth={5} strokeLinecap="round" opacity={seen} /> : null}
            </g>
          );
        })}
        <ellipse cx={cx} cy={cy} rx={146} ry={122} fill="#F4D3CD" stroke={C.drape} strokeWidth={6} strokeDasharray="16 12" opacity={out} />
        <text x={cx} y={cy + 12} textAnchor="middle" fontFamily="Atkinson" fontWeight={700} fontSize={36} fill={C.drape} opacity={out}>
          Removed
        </text>
      </svg>
    </Cue>
  );
};

/** One suspect ruled out: the name appears on `at` and is crossed out just after. */
export const RuledOut: React.FC<{ at: string; children: React.ReactNode }> = ({ at: cue, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, useAt()(cue) + 24, 12);
  return (
    <Cue at={cue} style={{ display: "flex", alignItems: "center", gap: 30, fontSize: 60, fontWeight: 700 }}>
      <svg width={64} height={64} viewBox="0 0 64 64">
        <rect x={4} y={4} width={56} height={56} rx={12} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <path d="M17,17 L47,47 M47,17 L17,47" stroke={C.blood} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} opacity={p > 0 ? 1 : 0} />
      </svg>
      <span style={{ opacity: 1 - 0.5 * p }}>{children}</span>
    </Cue>
  );
};
