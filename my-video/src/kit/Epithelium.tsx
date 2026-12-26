import React from "react";
import { interpolateColors, random } from "remotion";
import { C } from "../theme";

/** Every value runs 0 to 1. All zero is healthy keratinized mucosa. */
export type Mucosa = {
  keratin?: number;
  acanthosis?: number;
  edema?: number;
  microbes?: number;
  fibrosis?: number;
  atrophy?: number;
  erosion?: number;
  vessels?: number;
  dysplasia?: number;
  infiltrate?: number;
  basalDamage?: number;
};

const W = 900;
const H = 640;
const STEP = 50;
const ROW = 31;

const ridge = (x: number) => 452 + Math.sin((x / W) * Math.PI * 4 + 0.6) * 22;
const bump = (x: number) => Math.exp(-(((x - W / 2) / 165) ** 4));

export const Epithelium: React.FC<Mucosa & { highlight?: 0 | 1 | 2 | 3 | 4; style?: React.CSSProperties }> = ({
  keratin = 0,
  acanthosis = 0,
  edema = 0,
  microbes = 0,
  fibrosis = 0,
  atrophy = 0,
  erosion = 0,
  vessels = 0,
  dysplasia = 0,
  infiltrate = 0,
  basalDamage = 0,
  highlight = 0,
  style,
}) => {
  const rows = 5 + acanthosis * 3.4 - atrophy * 3.4;
  const granular = 34 * (1 - atrophy * 0.7) * (1 - dysplasia * 0.8);
  const corneum = (24 + keratin * 62) * (1 - atrophy * 0.75) * (1 - dysplasia * 0.85);
  const depth = (x: number) => 1 - erosion * bump(x) * 0.97;
  const topSpinous = (x: number) => ridge(x) - 44 - rows * ROW * depth(x);
  const topGranular = (x: number) => topSpinous(x) - granular * depth(x);
  const surface = (x: number) => topGranular(x) - corneum * depth(x);
  const xs = Array.from({ length: 46 }, (_, i) => (i / 45) * W);
  const line = (fn: (x: number) => number) => xs.map((x) => `${x.toFixed(1)},${fn(x).toFixed(1)}`);
  const band = (top: (x: number) => number, bottom: (x: number) => number) => `M${line(top).join(" L")} L${line(bottom).reverse().join(" L")} Z`;
  const dim = (layer: number) => (highlight === 0 || highlight === layer ? 1 : 0.28);
  const cellFill = interpolateColors(edema, [0, 1], ["#F3C4C0", "#EEF4F8"]);

  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = -1; c < W / STEP + 1; c++) {
      const x = c * STEP + (r % 2) * (STEP / 2) + (random(`x${r}-${c}`) - 0.5) * 8;
      const y = ridge(x) - 44 - (r + 0.5) * ROW;
      const visible = Math.min(1, Math.max(0, (y - topSpinous(x) + 6) / 14));
      if (visible <= 0) continue;
      const odd = random(`n${r}-${c}`);
      const nucleus = 6.5 + dysplasia * odd * 9;
      cells.push(
        <g key={`${r}-${c}`} opacity={visible}>
          <ellipse cx={x} cy={y} rx={25 + edema * 1.5} ry={15.5 + edema} fill={cellFill} stroke="#C98B8B" strokeWidth={2} />
          {edema > 0 ? <circle cx={x + 9} cy={y - 3} r={7 * edema} fill="#FFFFFF" stroke="#A9C6D6" strokeWidth={1.5} /> : null}
          <ellipse cx={x - edema * 6} cy={y} rx={nucleus * 1.15} ry={nucleus * (1 - dysplasia * odd * 0.3)} fill={dysplasia > 0.3 && odd > 0.45 ? "#4A0F2A" : "#A23A55"} />
        </g>,
      );
    }
  }

  const basal: React.ReactNode[] = [];
  for (let i = 0; i < 36; i++) {
    const x = i * 25.7 + 6;
    const y = ridge(x) - 22;
    const hurt = basalDamage * (random(`b${i}`) > 0.42 ? 1 : 0.15);
    basal.push(
      <g key={i} opacity={1 - hurt * 0.55}>
        <rect x={x - 11.5} y={y - 21 + hurt * random(`d${i}`) * 9} width={23} height={42 - hurt * 10} rx={9} fill={hurt > 0.4 ? "#F1DCE0" : "#E59FA2"} stroke="#A94A5C" strokeWidth={2} strokeDasharray={hurt > 0.4 ? "5 6" : undefined} />
        <ellipse cx={x} cy={y} rx={6.5} ry={11 - hurt * 5} fill="#7E1838" />
      </g>,
    );
  }

  const vesselColor = interpolateColors(fibrosis, [0, 1], ["#C4213A", "#D9A9A6"]);
  const loops = [90, 235, 380, 525, 670, 815];

  return (
    <svg viewBox={`0 40 ${W} ${H - 40}`} style={{ borderRadius: 18, background: "#FFFFFF", ...style }}>
      <path d={`M${line(ridge).join(" L")} L${W},${H} L0,${H} Z`} fill={interpolateColors(fibrosis, [0, 1], ["#F7D9CE", "#EFE9E1"])} opacity={highlight ? 0.45 : 1} />
      <g opacity={highlight ? 0.3 : 1}>
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={`M${-20 + random(`f${i}`) * 80},${485 + i * 9.5} q${W / 4},${(random(`g${i}`) - 0.5) * 50} ${W / 2},0 t${W / 2},0`}
            fill="none"
            stroke="#B9A48C"
            strokeWidth={2 + fibrosis * 5}
            opacity={0.18 + fibrosis * 0.72}
          />
        ))}
        {loops.map((x, i) => {
          const w = 7 + vessels * 12 - fibrosis * 4;
          const up = ridge(x) + 26;
          return <path key={x} d={`M${x - 24},${H} C${x - 26},${up + 60} ${x - 20},${up} ${x},${up} C${x + 20},${up} ${x + 26},${up + 60} ${x + 24},${H}`} fill="none" stroke={vesselColor} strokeWidth={w} opacity={1 - fibrosis * (i % 2 ? 0.85 : 0.35)} />;
        })}
        {[162, 307, 452, 597, 742].map((x) => (
          <path key={x} d={`M${x - 18},${H} C${x - 20},${ridge(x) + 84} ${x - 14},${ridge(x) + 30} ${x},${ridge(x) + 30} C${x + 14},${ridge(x) + 30} ${x + 20},${ridge(x) + 84} ${x + 18},${H}`} fill="none" stroke={vesselColor} strokeWidth={14 * vessels} opacity={vessels} />
        ))}
      </g>
      {infiltrate > 0
        ? Array.from({ length: 190 }, (_, i) => {
            const x = random(`ix${i}`) * W;
            const y = ridge(x) + 14 + random(`iy${i}`) * 62;
            return <circle key={i} cx={x} cy={y} r={7} fill="#4B3B8F" stroke="#FFFFFF" strokeWidth={1.5} opacity={Math.min(1, Math.max(0, infiltrate * 1.6 - random(`io${i}`) * 0.6))} />;
          })
        : null}
      <path d={`M${line(ridge).join(" L")}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={highlight ? 0.3 : 0.8} />
      <g opacity={dim(1)}>{basal}</g>
      <g opacity={dim(2)}>{cells}</g>
      <g opacity={dim(3)}>
        <path d={band(topGranular, topSpinous)} fill={edema > 0.5 ? "#E6E4EA" : "#DE9AA2"} />
        {xs.filter((_, i) => i % 1 === 0).map((x, i) => (
          <circle key={i} cx={x} cy={topGranular(x) + granular * depth(x) * (0.3 + 0.45 * (i % 2))} r={3.2 * Math.min(1, depth(x) * 1.4) * Math.min(1, granular / 20)} fill="#6A1B3A" />
        ))}
      </g>
      <g opacity={dim(4)}>
        <path d={band(surface, topGranular)} fill={interpolateColors(keratin, [0, 1], ["#F3E3D8", "#FBF6EE"])} stroke="#B99E90" strokeWidth={2.5} />
        {[0.25, 0.5, 0.75].map((k) => (
          <path key={k} d={`M${line((x) => surface(x) + corneum * depth(x) * k).join(" L")}`} fill="none" stroke="#D8C2B4" strokeWidth={2} />
        ))}
      </g>
      {microbes > 0 ? (
        <g opacity={Math.min(1, microbes * 1.4)}>
          {Array.from({ length: 34 }, (_, i) => {
            const x = 110 + (i / 33) * 680;
            const r = (18 + random(`m${i}`) * 16) * microbes;
            return <circle key={i} cx={x} cy={surface(x) - 6 - random(`my${i}`) * 26} r={r} fill="#FBF8F1" stroke="#CFC3B0" strokeWidth={2} />;
          })}
          {Array.from({ length: 13 }, (_, i) => {
            const x = 140 + i * 50;
            return <path key={i} d={`M${x},${surface(x) - 48} q18,34 4,62 t16,58`} fill="none" stroke="#3C7F6B" strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={`${microbes * 100} 100`} />;
          })}
        </g>
      ) : null}
    </svg>
  );
};

/** What the clinician sees from above: more red = blood shows, more white = blood is hidden. */
export const FromAbove: React.FC<{ white?: number; red?: number }> = ({ white = 0, red = 0 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
    <div
      style={{
        width: 132,
        height: 132,
        borderRadius: "50%",
        border: `6px solid ${C.mucosa}`,
        background: red > 0 ? interpolateColors(red, [0, 1], [C.mucosa, C.blood]) : interpolateColors(white, [0, 1], [C.mucosa, "#FFFDFB"]),
      }}
    />
    <div style={{ fontSize: 38, lineHeight: 1.15 }}>
      <div style={{ fontSize: 30, color: C.soft }}>Seen from above</div>
      <div style={{ fontWeight: 700 }}>{red > 0.4 ? "Red" : white > 0.4 ? "White" : "Healthy pink"}</div>
    </div>
  </div>
);
