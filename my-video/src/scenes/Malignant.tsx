import React from "react";
import { useCurrentFrame } from "remotion";
import { Cue, Phase, useProgress } from "../kit/motion";
import { Fact, Ident, K, Lesion, Page, Photo, Swatch, Tip, Title } from "../kit/parts";
import { Quiz } from "../kit/Quiz";
import { Tongue3D } from "../kit/Tongue3D";
import { C, DISPLAY } from "../theme";

export const Leukoplakia: React.FC = () => (
  <Page family={2} done={0.18}>
    <Phase from="start" to="c">
      <Lesion title="Leukoplakia" titleSize={120} photo={<Photo name="leuko-homo" width={860} height={645} caption="Homogeneous leukoplakia" />}>
        <Ident items={[["Colour", <><Swatch kind="white" />White</>], ["Age", "Over 50"], ["Sex", "More in men"]]} />
        <Fact at="a" size={48}>
          A <K>diagnosis of exclusion</K>: every other known white lesion is ruled out first
        </Fact>
        <Fact at="b" size={48}>
          Prevalence <K>1.5 to 2.6%</K>
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="c" to="end!">
      <Cue at="c" style={{ position: "absolute", left: 96, top: 172 }}>
        <Photo name="leuko-homo" width={840} height={560} />
        <div style={{ fontSize: 56, fontWeight: 750, marginTop: 22 }}>Homogeneous</div>
        <div style={{ fontSize: 44 }}>Uniformly white</div>
      </Cue>
      <Cue at="d" style={{ position: "absolute", right: 96, top: 172, width: 840 }}>
        <Photo name="leuko-nonhomo" width={840} height={560} position="50% 60%" />
        <div style={{ fontSize: 56, fontWeight: 750, marginTop: 22 }}>
          Non-homogeneous: <span style={{ color: C.blood }}>higher risk</span>
        </div>
        <div style={{ fontSize: 44 }}>Red and white. Also called speckled leukoplakia or erythroleukoplakia</div>
      </Cue>
    </Phase>
  </Page>
);

export const Erythroplakia: React.FC = () => (
  <Page family={2} done={0.34}>
    <Phase from="start" to="b">
      <Lesion
        title="Erythroplakia"
        titleSize={118}
        photo={<Photo name="erythroplakia" width={860} height={640} position="50% 40%" rings={[{ at: "h", x: 49, y: 38, rx: 16, ry: 30, rotate: 12, label: "Sharp border", labelX: 6, labelY: 6 }]} />}
      >
        <Ident items={[["Colour", <><Swatch kind="red" />Fiery red</>], ["Sex", "Equal"], ["Prevalence", "0.02 to 0.1%"]]} />
        <Fact at="h" size={48}>
          A red patch that <K>cannot be explained</K> by any other disease
        </Fact>
        <Fact at="a" size={48}>
          Rare, and usually <K>asymptomatic</K>
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="b" to="end!" background={C.deep}>
      <div style={{ position: "absolute", left: 96, top: 120, right: 96, color: C.white }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 440, lineHeight: 0.85, letterSpacing: "-0.05em" }}>91%</div>
        <div style={{ fontSize: 58, marginTop: 56, lineHeight: 1.2, width: 1560 }}>showed invasive carcinoma or carcinoma in situ. The other 9% showed moderate or severe dysplasia</div>
        <Cue at="c" style={{ marginTop: 56, background: C.white, color: C.deep, borderRadius: 16, padding: "30px 40px", fontSize: 52, fontWeight: 700, lineHeight: 1.2 }}>
          A red lesion with no clear cause, still there after two weeks, is cancer until a biopsy proves otherwise
        </Cue>
      </div>
    </Phase>
  </Page>
);

/** The two high-risk sites, lit up on a 3D lower jaw. */
const HighRiskSites: React.FC = () => {
  const f = useCurrentFrame();
  const lit = useProgress("s", 34);
  return <Tongue3D width={960} height={790} sites={{ risk: lit }} tilt={0.92} turn={-0.55 + f * 0.0032} style={{ position: "absolute", right: 96, top: 172 }} />;
};

export const Pvl: React.FC = () => (
  <Page family={2} done={0.48}>
    <Phase from="start" to="h">
      <div style={{ position: "absolute", left: 96, top: 220, width: 760 }}>
        <Title size={104}>High-risk sites</Title>
        <Cue at="s" style={{ fontSize: 60, lineHeight: 1.25, marginTop: 50 }}>
          <K>Floor of the mouth</K>
          <br />
          <K>Lateral borders of the tongue</K>
        </Cue>
      </div>
      <HighRiskSites />
    </Phase>
    <Phase from="h" to="end!">
      <Lesion title="Proliferative verrucous leukoplakia" titleSize={86} photo={<Photo name="pvl" width={860} height={645} />}>
        <Ident items={[["Colour", <><Swatch kind="white" />White</>], ["Site", "Lower gingiva"], ["Malignant risk", "Very high"]]} />
        <Fact at="a">
          <K>Older women</K>. It spreads, and it <K>recurs</K> after treatment
        </Fact>
        <Fact at="b">
          Histology may look <K>benign</K>, but the malignant potential is very high
        </Fact>
        <Fact at="b" how="note" size={36} style={{ color: C.soft }}>
          A viral cause is suspected
        </Fact>
      </Lesion>
    </Phase>
  </Page>
);

const Step: React.FC<{ at: string; n: number; children: React.ReactNode; sub?: string }> = ({ at, n, children, sub }) => (
  <Cue at={at} style={{ width: 550, borderTop: `8px solid ${C.blood}`, paddingTop: 24 }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 110, lineHeight: 0.9, color: C.blood }}>{n}</div>
    <div style={{ fontSize: 56, fontWeight: 720, lineHeight: 1.1, marginTop: 20 }}>{children}</div>
    {sub ? <div style={{ fontSize: 38, color: C.soft, marginTop: 14 }}>{sub}</div> : null}
  </Cue>
);

const Timeline: React.FC = () => {
  const a = useProgress("e", 30);
  const b = useProgress("f", 30);
  const c = useProgress("g", 20);
  const x = (years: number) => (years / 6) * 1728;
  return (
    <svg viewBox="0 0 1728 180" style={{ width: 1728, height: 180, overflow: "visible" }}>
      <line x1={0} x2={1728} y1={60} y2={60} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} x2={a * x(1) + b * x(4)} y1={60} y2={60} stroke={C.blood} strokeWidth={10} strokeLinecap="round" />
      {[0.25, 0.5, 0.75, 1].map((t, i) => (
        <circle key={t} cx={x(t)} cy={60} r={17} fill={C.blood} opacity={a > (i + 0.5) / 4 ? 1 : 0} />
      ))}
      {[1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((t, i) => (
        <circle key={t} cx={x(t)} cy={60} r={17} fill={C.blood} opacity={b > (i + 0.5) / 8 ? 1 : 0} />
      ))}
      <circle cx={x(5)} cy={60} r={30} fill="none" stroke={C.drape} strokeWidth={9} opacity={c} />
      <g fontFamily="Atkinson" fontSize={36} fill={C.ink}>
        <text x={0} y={140} opacity={a}>
          Year 1: every 3 months
        </text>
        <text x={x(2.05)} y={140} opacity={b}>
          Then every 6 months
        </text>
        <text x={x(4.28)} y={140} opacity={c}>
          After 5 years: self-examination
        </text>
      </g>
    </svg>
  );
};

export const PmdTx: React.FC = () => (
  <Page family={2} done={0.64}>
    <Phase from="start" to="d">
      <div style={{ position: "absolute", left: 96, top: 172 }}>
        <Title at="h">Managing a suspicious patch</Title>
      </div>
      <div style={{ position: "absolute", left: 96, right: 96, top: 420, display: "flex", justifyContent: "space-between" }}>
        <Step at="a" n={1} sub="Sharp tooth, friction, tobacco">
          Remove any possible cause
        </Step>
        <Step at="b" n={2} sub="Lecture flowchart: 2 to 4 weeks">
          Not healed in <K>two weeks</K>? Biopsy
        </Step>
        <Step at="c" n={3} sub="Then regular follow-up">
          <K>Surgery</K> is the treatment of choice
        </Step>
      </div>
    </Phase>
    <Phase from="d" to="end!">
      <div style={{ position: "absolute", left: 96, right: 96, top: 172 }}>
        <Title>Why follow up after surgery?</Title>
        <Fact at="d" size={52} style={{ marginTop: 40, width: 1600 }}>
          Carcinoma is almost equally common <K>with or without surgery</K>
        </Fact>
        <Tip at="d" style={{ marginTop: 36, fontSize: 50, padding: "30px 40px" }}>
          <b>Field cancerization:</b> genetic damage in the normal-looking mucosa around the lesion
        </Tip>
      </div>
      <div style={{ position: "absolute", left: 96, top: 740 }}>
        <Timeline />
      </div>
    </Phase>
  </Page>
);

export const Osf: React.FC = () => (
  <Page family={2} done={0.82}>
    <Lesion title="Oral submucous fibrosis" photo={<Photo name="osf" width={820} height={610} caption="Pale, marbled buccal mucosa" />} textWidth={860}>
      <Fact at="h" size={46}>
        Cause: <K>areca nut</K>
        <Cue at="a" style={{ display: "inline" }} how="note">
          . Its alkaloid <K>arecoline</K> disturbs collagen
        </Cue>
      </Fact>
      <div>
        {(
          [
            ["b", 1, <>First: <K>erythematous lesions</K>, sometimes petechiae and vesicles</>],
            ["c", 2, <>Then: pale, <K>marbled</K> mucosa</>],
            ["d", 3, <>Most prominent: <K>fibrous bands</K>, thin epithelium</>],
            ["e", 4, <>Mouth opening limited, spicy food burns</>],
          ] as [string, number, React.ReactNode][]
        ).map(([at, n, text]) => (
          <Cue key={n} at={at} style={{ display: "flex", gap: 26, borderTop: `2px solid ${C.line}`, padding: "15px 0", fontSize: 42, lineHeight: 1.2 }}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 780, color: C.blood, width: 34, flexShrink: 0 }}>{n}</span>
            <span>{text}</span>
          </Cue>
        ))}
      </div>
      <Fact at="f">Stop the habit: early lesions may regress</Fact>
      <Fact at="g" style={{ position: "absolute", left: 908, top: 710, width: 820, fontSize: 48, display: "flex", alignItems: "center", gap: 28 }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 130, lineHeight: 0.9, color: C.blood }}>8%</span>
        <span>malignant transformation over 10 years</span>
      </Fact>
    </Lesion>
  </Page>
);

export const Quiz2: React.FC = () => (
  <Quiz
    questions={[
      {
        n: 4,
        stem: "Which lesion is most likely to show carcinoma on biopsy?",
        options: ["Erythroplakia", "Homogeneous leukoplakia", "Oral lichen planus", "Leukoedema"],
        answer: 0,
        why: "91% showed invasive carcinoma or carcinoma in situ in the reported series.",
        cues: ["start", "w1", "a1", "g1"],
      },
      {
        n: 5,
        stem: "What is the first sign of oral submucous fibrosis?",
        options: ["Fibrous bands", "Limited mouth opening", "Erythematous lesions", "Marbled mucosa"],
        answer: 2,
        why: "Red lesions come first. Fibrous bands are the most prominent feature, but they come later.",
        cues: ["g1", "w2", "a2", "end!"],
      },
    ]}
  />
);
