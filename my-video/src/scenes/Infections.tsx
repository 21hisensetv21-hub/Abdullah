import React from "react";

import { Cue, Phase } from "../kit/motion";
import { Fact, Ident, K, Lesion, Page, Photo, Swatch, Tip, Title } from "../kit/parts";
import { Quiz } from "../kit/Quiz";
import { C, DISPLAY } from "../theme";

export const Candida: React.FC = () => (
  <Page family={1} done={0.08}>
    <Phase from="start" to="l">
      <div style={{ position: "absolute", left: 96, top: 190, width: 840 }}>
        <Cue at="h" how="lead">
          <Title size={120}>Oral candidiasis</Title>
          <div style={{ marginTop: 34, fontSize: 48 }}>
            The <K>most prevalent opportunistic infection</K> of the oral mucosa
          </div>
        </Cue>
        <Fact at="a" size={48} style={{ marginTop: 40 }}>
          <i>Candida albicans</i>: a normal commensal and a <K>weak pathogen</K>
        </Fact>
        <Fact at="c" size={48} style={{ marginTop: 40 }}>
          Invasion: first <K>adhesion</K>, then <K>lipases</K> help it penetrate
        </Fact>
      </div>
      <div style={{ position: "absolute", right: 96, top: 210, width: 760, fontFamily: DISPLAY, fontWeight: 780, fontSize: 132, letterSpacing: "-0.035em", lineHeight: 1.35, color: C.blood }}>
        <Cue at="b1">very young</Cue>
        <Cue at="b2">very old</Cue>
        <Cue at="b3">very sick</Cue>
      </div>
    </Phase>
    <Phase from="l" to="p">
      <div style={{ position: "absolute", left: 96, top: 180 }}>
        <Title size={84}>What lets Candida take over?</Title>
      </div>
      <Cue at="l" style={{ position: "absolute", left: 96, top: 320, width: 820 }}>
        <div style={{ fontSize: 60, fontWeight: 750, color: C.blood, marginBottom: 20 }}>Local</div>
        <div style={{ fontSize: 46, lineHeight: 1.42 }}>
          Dentures
          <br />
          Smoking
          <br />
          Inhaled and topical steroids
          <br />
          Poor quality or quantity of saliva
          <br />
          Hyperkeratosis
          <br />
          Imbalance of the oral microflora
        </div>
      </Cue>
      <Cue at="g" style={{ position: "absolute", left: 1000, top: 320, width: 820 }}>
        <div style={{ fontSize: 60, fontWeight: 750, color: C.blood, marginBottom: 20 }}>General</div>
        <div style={{ fontSize: 46, lineHeight: 1.42 }}>
          Immunosuppressive disease or drugs
          <br />
          Chemotherapy
          <br />
          Endocrine disorders (diabetes)
          <br />
          Hematinic deficiency
          <br />
          Systemic antibiotics
          <br />
          Impaired health
        </div>
      </Cue>
    </Phase>
    <Phase from="p" to="end!">
      <Cue at="p" style={{ position: "absolute", left: 96, top: 300, width: 820 }}>
        <Title size={120}>Primary</Title>
        <div style={{ fontSize: 52, marginTop: 24 }}>
          Only <K>oral and perioral</K> sites
        </div>
      </Cue>
      <Cue at="s" style={{ position: "absolute", left: 1000, top: 300, width: 820 }}>
        <Title size={120}>Secondary</Title>
        <div style={{ fontSize: 52, marginTop: 24 }}>
          With <K>systemic mucocutaneous</K> disease
        </div>
      </Cue>
    </Phase>
  </Page>
);

export const Thrush: React.FC = () => (
  <Page family={1} done={0.16}>
    <Lesion title="Pseudomembranous candidiasis" titleSize={84} photo={<Photo name="thrush" width={860} height={620} caption="Thrush on the soft palate and uvula" />}>
      <Ident items={[["Colour", <><Swatch kind="white" />White</>], ["Form", "Acute: thrush"]]} />
      <Fact at="a">
        White plaques, <K>loosely attached</K>: dead epithelial cells, fungal mycelium and neutrophils
      </Fact>
      <Fact at="b">
        Patients on <K>antibiotics</K> or <K>immunosuppressants</K>
      </Fact>
      <Fact at="b" how="note" size={36} style={{ color: C.soft }}>
        Chronic form: with inhalers
      </Fact>
    </Lesion>
  </Page>
);

export const Erythematous: React.FC = () => (
  <Page family={1} done={0.22}>
    <Phase from="start" to="c">
      <Lesion title="Erythematous candidiasis" photo={<Photo name="erythematous" width={860} height={620} caption="Red area in the midline of the palate" />}>
        <Ident items={[["Colour", <><Swatch kind="red" />Red</>], ["Old name", "Atrophic candidiasis"]]} />
        <Fact at="a">
          <K>Palate</K> and <K>dorsum of the tongue</K>
        </Fact>
        <Fact at="b">
          Users of <K>steroid inhalers</K>. Also smoking and broad-spectrum antibiotics
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="c" to="end!">
      <div style={{ position: "absolute", left: 96, top: 170 }}>
        <Title size={84}>Look at the border</Title>
      </div>
      <Cue at="c" style={{ position: "absolute", left: 96, top: 300 }}>
        <Photo name="erythematous" width={840} height={500} rings={[{ at: "c", x: 47, y: 50, rx: 24, ry: 47, dashed: true }]} />
        <div style={{ fontSize: 60, fontWeight: 750, marginTop: 20 }}>
          <span style={{ color: C.blood }}>Diffuse</span>: candidiasis
        </div>
      </Cue>
      <Cue at="d" style={{ position: "absolute", right: 96, top: 300 }}>
        <Photo name="erythroplakia" width={840} height={500} position="50% 30%" rings={[{ at: "d", x: 49, y: 39, rx: 14, ry: 30, rotate: 12 }]} />
        <div style={{ fontSize: 60, fontWeight: 750, marginTop: 20 }}>
          <span style={{ color: C.blood }}>Sharp</span>: erythroplakia
        </div>
      </Cue>
    </Phase>
  </Page>
);

export const PlaqueType: React.FC = () => (
  <Page family={1} done={0.3}>
    <div style={{ position: "absolute", left: 96, top: 172, width: 1720 }}>
      <Cue at="h" how="lead">
        <Title size={104}>Chronic plaque-type and nodular candidiasis</Title>
        <div style={{ fontSize: 44, color: C.soft, marginTop: 24 }}>Old name: candidal leukoplakia</div>
      </Cue>
    </div>
    <div style={{ position: "absolute", left: 96, right: 96, top: 530 }}>
      <Fact at="a" size={54} style={{ borderTop: `3px solid ${C.ink}`, padding: "24px 0" }}>
        <Swatch kind="white" size={46} />
        White plaque that <K>cannot be removed</K>
      </Fact>
      <Fact at="b" size={54} style={{ borderTop: `2px solid ${C.line}`, padding: "24px 0" }}>
        Can look <K>identical to leukoplakia</K>
      </Fact>
      <Fact at="c" size={54} style={{ borderTop: `2px solid ${C.line}`, padding: "24px 0" }}>
        Linked with moderate to severe <K>dysplasia</K> and <K>malignant transformation</K>
      </Fact>
    </div>
  </Page>
);

const Palate: React.FC<{ type: 1 | 2 | 3 }> = ({ type }) => (
  <svg viewBox="0 0 480 400" style={{ width: 500, height: 417 }}>
    <path d="M30,390 C10,150 110,20 240,20 C370,20 470,150 450,390 Z" fill="#F2C2BD" stroke={C.ink} strokeWidth={5} />
    <path d="M92,390 C82,200 150,92 240,92 C330,92 398,200 388,390 Z" fill={type === 1 ? "#F6D5D1" : C.blood} opacity={type === 1 ? 1 : 0.86} />
    {type === 1
      ? [
          [170, 210, 17],
          [290, 175, 13],
          [320, 290, 20],
          [205, 325, 14],
          [150, 290, 10],
        ].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={C.blood} />)
      : null}
    {type === 3
      ? Array.from({ length: 46 }, (_, i) => {
          const a = i * 2.4;
          const r = 13 * Math.sqrt(i);
          return <circle key={i} cx={240 + Math.cos(a) * r} cy={235 + Math.sin(a) * r * 1.05} r={10} fill="#EE8C93" stroke={C.deep} strokeWidth={3} />;
        })
      : null}
  </svg>
);

export const Denture: React.FC = () => (
  <Page family={1} done={0.38}>
    <div style={{ position: "absolute", left: 96, top: 172, right: 96, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <Title at="h">Denture stomatitis</Title>
      <Cue at="n" style={{ fontSize: 44 }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 84, color: C.blood, letterSpacing: "-0.03em" }}>70%</span> of complete denture wearers
      </Cue>
    </div>
    <div style={{ position: "absolute", left: 96, right: 96, top: 340, display: "flex", justifyContent: "space-between" }}>
      <Cue at="t1" style={{ width: 540 }}>
        <Palate type={1} />
        <div style={{ fontSize: 56, fontWeight: 750, marginTop: 18 }}>Type I</div>
        <div>
          <K>Minor red spots</K> from denture trauma
        </div>
      </Cue>
      <Cue at="t2" style={{ width: 540 }}>
        <Palate type={2} />
        <div style={{ fontSize: 56, fontWeight: 750, marginTop: 18 }}>Type II</div>
        <div>
          <K>Major part</K> of the denture-covered mucosa
        </div>
      </Cue>
      <Cue at="t3" style={{ width: 540 }}>
        <Palate type={3} />
        <div style={{ fontSize: 56, fontWeight: 750, marginTop: 18 }}>Type III</div>
        <div>
          Type II plus a <K>granular mucosa</K>
        </div>
      </Cue>
    </div>
  </Page>
);

export const Cheilitis: React.FC = () => (
  <Page family={1} done={0.46}>
    <Lesion
      title="Angular cheilitis"
      photo={
        <Photo
          name="cheilitis"
          width={860}
          height={436}
          caption="Bilateral angular cheilitis"
          rings={[
            { at: "h", x: 19.5, y: 65, rx: 9, ry: 18 },
            { at: "h", x: 88, y: 55, rx: 9, ry: 18 },
          ]}
        />
      }
    >
      <Fact at="h">Infected fissures at the corners of the mouth</Fact>
      <Fact at="a">
        Two organisms
        <br />
        <K>
          <i>Candida albicans</i>
        </K>{" "}
        and{" "}
        <K>
          <i>Staphylococcus aureus</i>
        </K>
      </Fact>
      <Fact at="b">
        Three associations
        <br />
        <K>Vitamin B12</K> deficiency, <K>iron</K> deficiency, loss of <K>vertical dimension</K>
      </Fact>
      <Fact at="b" how="note" size={36} style={{ color: C.soft }}>
        30% of denture stomatitis patients also have it
      </Fact>
    </Lesion>
  </Page>
);

export const Mrg: React.FC = () => (
  <Page family={1} done={0.54}>
    <Lesion title="Median rhomboid glossitis" photo={<Photo name="mrg" width={820} height={740} rings={[{ at: "h", x: 45, y: 25, rx: 21, ry: 22 }]} />}>
      <Ident items={[["Colour", <><Swatch kind="red" />Red</>], ["Shape", "Oval"], ["Cancer risk", "Not increased"]]} />
      <Fact at="h">
        Center of the <K>posterior dorsum</K> of the tongue
      </Fact>
      <Fact at="a">
        Atrophy of the <K>filiform papillae</K>
      </Fact>
      <Fact at="b">
        Matching red patch on the palate: <K>kissing lesion</K>
      </Fact>
      <Fact at="c">
        <K>Asymptomatic</K>. Smokers, denture wearers and inhaler users are at risk
      </Fact>
    </Lesion>
  </Page>
);

export const HivCmc: React.FC = () => (
  <Page family={1} done={0.62}>
    <Phase from="start" to="a">
      <div style={{ position: "absolute", left: 96, top: 260 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 380, lineHeight: 0.85, letterSpacing: "-0.05em", color: C.blood }}>90%+</div>
        <Cue at="h" style={{ fontSize: 60, marginTop: 60 }}>
          of AIDS patients have had oral candidiasis
        </Cue>
      </div>
    </Phase>
    <Phase from="a" to="end!">
      <div style={{ position: "absolute", left: 96, top: 172, width: 860, display: "flex", flexDirection: "column", gap: 34 }}>
        <Title size={92}>Chronic mucocutaneous candidiasis</Title>
        <Fact at="a" size={48}>
          Mouth plus <K>skin, nails</K> and genital mucosa
        </Fact>
        <Fact at="b" size={48}>
          Impaired <K>interleukin-17</K> immunity, made by <K>T helper 17</K> cells
        </Fact>
        <Fact at="b" how="note" size={36} style={{ color: C.soft }}>
          About 90% of these patients have oral candidiasis
        </Fact>
      </div>
      <Photo name="cmc-tongue" width={720} height={390} style={{ position: "absolute", right: 96, top: 172 }} />
      <Photo name="cmc-nails" width={720} height={390} style={{ position: "absolute", right: 96, top: 586 }} />
    </Phase>
  </Page>
);

const Row: React.FC<{ at: string; left: React.ReactNode; right: React.ReactNode; leftWidth?: number }> = ({ at, left, right, leftWidth = 640 }) => (
  <Cue at={at} style={{ display: "flex", alignItems: "center", gap: 48, borderTop: `2px solid ${C.line}`, minHeight: 146, padding: "14px 0" }}>
    <div style={{ width: leftWidth, fontSize: 52, fontWeight: 750, lineHeight: 1.1 }}>{left}</div>
    <div style={{ flex: 1, fontSize: 48, lineHeight: 1.2 }}>{right}</div>
  </Cue>
);

export const CandidaDx: React.FC = () => (
  <Page family={1} done={0.7}>
    <div style={{ position: "absolute", left: 96, top: 172, right: 96 }}>
      <Title at="h">Diagnosing candidiasis</Title>
      <div style={{ marginTop: 44 }}>
        <Row at="a" left="Smear" right={<>Shows <K>hyphae</K>: usually a sign of infection</>} />
        <Row at="b" left="Sabouraud agar" right={<><K>Grows</K> the yeast</>} />
        <Row at="c" left="Pagano-Levin agar" right={<>Tells the <K>species</K> apart</>} />
        <Row at="d" left="Biopsy with PAS stain" right={<>For chronic plaque-type: finds the fungus and <K>dysplasia</K></>} />
      </div>
      <Cue at="d" style={{ fontSize: 36, color: C.soft, marginTop: 14 }}>
        Up to 500 CFU/mL can be normal. Infection may exceed 10,000 CFU/mL
      </Cue>
    </div>
  </Page>
);

export const CandidaTx: React.FC = () => (
  <Page family={1} done={0.8}>
    <Phase from="start" to="t">
      <div style={{ position: "absolute", left: 96, top: 172, right: 96 }}>
        <Title at="h">Treating candidiasis</Title>
        <div style={{ marginTop: 44 }}>
          <Row at="h" left="First, always" right={<>Remove the <K>predisposing factor</K></>} />
          <Row at="a" left="Dentures" right={<>Clean them, and leave them <K>out at night</K></>} />
          <Row at="b" left="First-choice drugs" right={<>Polyenes: <K>nystatin</K>, <K>amphotericin B</K></>} />
          <Row at="c" left="Angular cheilitis" right={<>Topical <K>miconazole</K></>} />
          <Row at="d" left="Type III denture stomatitis" right={<>May need <K>surgical excision</K></>} />
        </div>
      </div>
    </Phase>
    <Phase from="t" to="end!" background={C.enamel}>
      <div style={{ position: "absolute", left: 96, top: 172, right: 96, display: "flex", flexDirection: "column", gap: 28 }}>
        <Title style={{ marginBottom: 20 }}>Three drug traps</Title>
        <Tip at="t1" style={{ fontSize: 50, padding: "36px 44px" }}>
          <b>Azoles + warfarin:</b> more bleeding
        </Tip>
        <Tip at="t2" style={{ fontSize: 50, padding: "36px 44px" }}>
          <b>Fluconazole resistance in HIV:</b> use ketoconazole or itraconazole
        </Tip>
        <Tip at="t3" style={{ fontSize: 50, padding: "36px 44px" }}>
          <b>Chlorhexidine + nystatin:</b> chlorhexidine counteracts nystatin
        </Tip>
      </div>
    </Phase>
  </Page>
);

export const Ohl: React.FC = () => (
  <Page family={1} done={0.92}>
    <Lesion
      title="Oral hairy leukoplakia"
      photo={<Photo name="ohl" width={860} height={640} caption="Lateral border of the tongue" rings={[{ at: "a", x: 57, y: 50, rx: 25, ry: 17, rotate: 18, label: "Vertical corrugations", labelX: 6, labelY: 6 }]} />}
    >
      <Ident items={[["Colour", <><Swatch kind="white" />White</>], ["Site", "Lateral tongue"], ["Cancer risk", "Not increased"]]} />
      <Fact at="h">
        <K>Epstein-Barr virus</K> and <K>low CD4</K> count
      </Fact>
      <Fact at="b">
        <K>Second</K> most common oral lesion in HIV
      </Fact>
      <Tip at="c">
        <b>Not pathognomonic</b> for HIV
      </Tip>
      <Fact at="d">Usually asymptomatic, so antivirals are rarely indicated</Fact>
    </Lesion>
  </Page>
);

export const Quiz1: React.FC = () => (
  <Quiz
    questions={[
      {
        n: 1,
        stem: "Steroid inhaler user. Red area on the palate with a diffuse border. What is it?",
        options: ["Erythroplakia", "Erythematous candidiasis", "Smoker’s palate", "Lichen planus"],
        answer: 1,
        why: "Inhaler plus diffuse border. Erythroplakia has a sharp border.",
        photo: "erythematous",
        cues: ["start", "w1", "a1", "g1"],
      },
      {
        n: 2,
        stem: "Which medium tells Candida species apart?",
        options: ["Sabouraud agar", "PAS stain", "Pagano-Levin agar", "Saline rinse"],
        answer: 2,
        why: "Sabouraud agar grows the yeast. Pagano-Levin discriminates between species.",
        cues: ["g1", "w2", "a2", "g2"],
      },
      {
        n: 3,
        stem: "Which statement about hairy leukoplakia is false?",
        options: ["It is associated with Epstein-Barr virus", "It favours the lateral border of the tongue", "It does not increase cancer risk", "It is pathognomonic for HIV"],
        answer: 3,
        why: "Other immune deficiencies cause it too, including immunosuppressive drugs.",
        cues: ["g2", "w3", "a3", "end!"],
      },
    ]}
  />
);

