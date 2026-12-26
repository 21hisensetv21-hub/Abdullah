import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Epithelium } from "../kit/Epithelium";
import { Cue, Phase, useProgress } from "../kit/motion";
import { Fact, Ident, K, Lesion, Page, Photo, Swatch, Tip, Title } from "../kit/parts";
import { Quiz } from "../kit/Quiz";
import { C, DISPLAY } from "../theme";
import { useAt } from "../timing";

const Histology: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const ramp = (cue: string, len: number) => interpolate(f, [at(cue), at(cue) + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Epithelium keratin={0.35} infiltrate={0.3 * ramp("b", 30) + 0.7 * ramp("c", 45)} basalDamage={ramp("d", 40)} style={{ width: 860, height: 573 }} />;
};

export const OlpCause: React.FC = () => (
  <Page family={3} done={0.12}>
    <Lesion title="Oral lichen planus" titleSize={104} photo={<Histology />} textWidth={810}>
      <Fact at="a" size={42}>
        Cause <K>unknown</K>, but <K>cell-mediated</K>
      </Fact>
      <Fact at="b" size={42}>
        <K>CD8 T cells</K> attack the <K>basal cell layer</K>
      </Fact>
      <Fact at="c" size={42}>
        <K>Band-like infiltrate</K> under the epithelium
      </Fact>
      <Fact at="d" size={42}>
        <K>Liquefaction degeneration</K> of basal cells
      </Fact>
    </Lesion>
    <Cue at="e" style={{ position: "absolute", left: 96, top: 850, width: 1728, whiteSpace: "nowrap", borderTop: `3px solid ${C.ink}`, paddingTop: 22, display: "flex", gap: 80 }}>
      {[
        ["Sex", "Women more than men"],
        ["Mean onset", "53 years"],
        ["Prevalence", "0.5 to 2.2%"],
      ].map(([a, b]) => (
        <div key={a}>
          <div style={{ fontSize: 30, color: C.soft }}>{a}</div>
          <div style={{ fontSize: 42, fontWeight: 700 }}>{b}</div>
        </div>
      ))}
      <Cue at="f">
        <div style={{ fontSize: 30, color: C.soft }}>Associated with</div>
        <div style={{ fontSize: 42, fontWeight: 700, color: C.blood }}>Hepatitis C, thyroid disease</div>
      </Cue>
    </Cue>
  </Page>
);

const Form: React.FC<{ at: string; name: string; label: string; note?: string; noteAt?: string; position?: string }> = ({ at, name, label, note, noteAt, position }) => (
  <Cue at={at} style={{ width: 560 }}>
    {name ? (
      <Photo name={name} width={560} height={270} position={position} />
    ) : (
      <svg viewBox="0 0 560 270" style={{ display: "block", width: 560, height: 270, borderRadius: 18, background: "#E7A19B" }}>
        <ellipse cx={210} cy={140} rx={96} ry={66} fill="#F6CFC9" stroke={C.deep} strokeWidth={5} />
        <ellipse cx={182} cy={116} rx={30} ry={14} fill="#FFFFFF" opacity={0.85} />
        <ellipse cx={385} cy={165} rx={62} ry={45} fill="#F6CFC9" stroke={C.deep} strokeWidth={5} />
        <ellipse cx={368} cy={150} rx={19} ry={9} fill="#FFFFFF" opacity={0.85} />
      </svg>
    )}
    <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 10, whiteSpace: "nowrap" }}>
      <span style={{ fontSize: 42, fontWeight: 750 }}>{label}</span>
      {note ? (
        <Cue at={noteAt ?? at} how="note" style={{ fontSize: 34, color: C.blood, fontWeight: 650 }}>
          {note}
        </Cue>
      ) : null}
    </div>
  </Cue>
);

export const OlpForms: React.FC = () => (
  <Page family={3} done={0.24}>
    <Phase from="start" to="k">
      <Photo
        name="olp-b011"
        width={1100}
        height={740}
        position="50% 30%"
        style={{ position: "absolute", right: 96, top: 172 }}
        rings={[{ at: "h", x: 38, y: 60, rx: 25, ry: 34, label: "Wickham’s striae", labelX: 62, labelY: 84 }]}
      />
      <div style={{ position: "absolute", left: 96, top: 240, width: 540 }}>
        <Title at="h" size={100}>
          Bilateral and symmetric
        </Title>
        <Fact at="h" size={50} style={{ marginTop: 40 }}>
          White lines in a network: <K>Wickham’s striae</K>
        </Fact>
      </div>
    </Phase>
    <Phase from="e" to="a">
      <div style={{ position: "absolute", left: 96, top: 172 }}>
        <Title size={96}>Why so many forms?</Title>
      </div>
      <TwoStrengths />
    </Phase>
    <Phase from="k" to="e">
      <SixForms />
    </Phase>
    <Phase from="a" to="end!">
      <SixForms />
    </Phase>
  </Page>
);

const SixForms: React.FC = () => (
  <div style={{ position: "absolute", left: 96, right: 96, top: 156 }}>
    <Title size={76}>Six forms of oral lichen planus</Title>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", rowGap: 22, marginTop: 36 }}>
      <Form at="k1" name="olp-b011" label="Reticular" note="no symptoms" noteAt="a" position="50% 45%" />
      <Form at="k2" name="olp-b010" label="Papular" note="no symptoms" noteAt="a" position="30% 50%" />
      <Form at="k3" name="olp-plaque" label="Plaque-like" note="no symptoms" noteAt="a" position="50% 60%" />
      <Form at="k4" name="olp-erythematous" label="Erythematous" note="gingiva" position="50% 35%" />
      <Form at="k5" name="olp-ulcerative" label="Ulcerative" note="most disabling" noteAt="b" position="50% 40%" />
      <Form at="k6" name="" label="Bullous" note="very unusual" noteAt="c" />
    </div>
  </div>
);

/** The same disease at two strengths. */
const TwoStrengths: React.FC = () => {
  const mild = useProgress("e1", 50);
  const strong = useProgress("e2", 60);
  return (
    <>
      <Cue at="e1" style={{ position: "absolute", left: 96, top: 330, width: 840 }}>
        <Epithelium keratin={mild} infiltrate={0.25} style={{ width: 840, height: 440 }} />
        <div style={{ fontSize: 54, fontWeight: 750, marginTop: 24 }}>Mild inflammation</div>
        <div style={{ fontSize: 46 }}>
          Extra keratin: <K>white</K>
        </div>
      </Cue>
      <Cue at="e2" style={{ position: "absolute", right: 96, top: 330, width: 840 }}>
        <Epithelium erosion={strong} infiltrate={0.3 + 0.7 * strong} basalDamage={strong} style={{ width: 840, height: 440 }} />
        <div style={{ fontSize: 54, fontWeight: 750, marginTop: 24 }}>Strong inflammation</div>
        <div style={{ fontSize: 46 }}>
          Epithelium destroyed: <K>red, or an ulcer</K>
        </div>
      </Cue>
    </>
  );
};

export const OlpSkin: React.FC = () => (
  <Page family={3} done={0.32}>
    <Lesion title="Lichen planus beyond the mouth" photo={<Photo name="olp-skin" width={840} height={630} caption="Cutaneous lichen planus" />}>
      <Fact at="a" size={48}>
        <K>15%</K> have skin lesions: itchy, flat-topped, on the trunk and <K>flexor surfaces</K>
      </Fact>
      <Fact at="b" size={48}>
        <K>20% of women</K> also have genital lesions
      </Fact>
      <Tip at="c" style={{ fontSize: 46 }}>
        <b>Koebner phenomenon:</b> trauma brings out new lesions
      </Tip>
    </Lesion>
  </Page>
);

export const OlpDx: React.FC = () => (
  <Page family={3} done={0.42}>
    <Phase from="start" to="b">
      <Lesion title="Diagnosing lichen planus" photo={<Photo name="olp-erythematous" width={860} height={645} caption="Erythematous lichen planus of the gingiva" />}>
        <Fact at="h" size={50}>
          A clinical diagnosis needs <K>striae or papules</K>
        </Fact>
        <Fact at="a" size={50}>
          Only red gingiva, no striae?
        </Fact>
        <Fact at="a2" size={50}>
          Take a <K>biopsy</K>
        </Fact>
        <Fact at="a3" size={50}>
          As far as possible from the <K>gingival pocket</K>, which has its own inflammation
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="b" to="end!">
      <div style={{ position: "absolute", left: 96, right: 96, top: 172 }}>
        <Title>Not lichen planus if</Title>
        <Cue at="b1" style={{ display: "flex", gap: 60, alignItems: "center", marginTop: 60, borderTop: `3px solid ${C.ink}`, padding: "44px 0" }}>
          <div style={{ width: 900, fontSize: 52, lineHeight: 1.2 }}>
            Epithelium peels with gentle rubbing: <K>Nikolsky’s phenomenon</K>
          </div>
          <Title size={84}>Pemphigoid</Title>
        </Cue>
        <Cue at="b2" style={{ display: "flex", gap: 60, alignItems: "center", borderTop: `3px solid ${C.ink}`, padding: "44px 0" }}>
          <div style={{ width: 900, fontSize: 52, lineHeight: 1.2 }}>
            White plaque with <K>no striae or papules</K>
          </div>
          <Title size={84}>Leukoplakia</Title>
        </Cue>
        <Cue at="b2" style={{ fontSize: 38, color: C.soft, borderTop: `3px solid ${C.line}`, paddingTop: 28 }}>
          Erythema multiforme and NSAID ulcers also have no striae. Direct immunofluorescence confirms pemphigoid
        </Cue>
      </div>
    </Phase>
  </Page>
);

export const OlpTx: React.FC = () => (
  <Page family={3} done={0.52}>
    <div style={{ position: "absolute", left: 96, right: 96, top: 172 }}>
      <Title at="h">Treating lichen planus</Title>
      <div style={{ display: "flex", gap: 0, marginTop: 50, alignItems: "flex-end", height: 420 }}>
        {(
          [
            ["a", 1, 230, "Topical steroids", "Clobetasol rinse or gel", C.blush, C.ink],
            ["b", 2, 325, "Systemic steroids", "Prednisolone", C.blood, C.white],
            ["c", 3, 420, "Immunosuppressants", "Azathioprine, mycophenolate, cyclosporine", C.deep, C.white],
          ] as [string, number, number, string, string, string, string][]
        ).map(([at, n, h, name, ex, bg, fg]) => (
          <Cue key={n} at={at} style={{ width: 576, height: h, background: bg, color: fg, padding: "22px 34px" }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 64, lineHeight: 1 }}>{n === 1 ? "1st line" : n === 2 ? "2nd line" : "3rd line"}</div>
            <div style={{ fontSize: 48, fontWeight: 720, marginTop: 10, lineHeight: 1.1 }}>{name}</div>
            <div style={{ fontSize: 36, marginTop: 8, lineHeight: 1.2 }}>{ex}</div>
          </Cue>
        ))}
      </div>
      <div style={{ display: "flex", gap: 60, marginTop: 44 }}>
        <Fact at="d" size={46} style={{ width: 834 }}>
          Half carry <K>Candida</K>: an antifungal may come first
        </Fact>
        <Fact at="e" size={46} style={{ width: 834 }}>
          Malignant transformation: <K>0.03 to 1.3%</K>
        </Fact>
      </div>
      <Cue at="a" style={{ fontSize: 34, color: C.soft, marginTop: 24 }}>
        Topical alternatives: tacrolimus, pimecrolimus, cyclosporine
      </Cue>
    </div>
  </Page>
);

export const Lichenoid: React.FC = () => (
  <Page family={3} done={0.68}>
    <Phase from="start" to="a">
      <div style={{ position: "absolute", left: 96, right: 96, top: 172 }}>
        <Title at="h">Three that copy lichen planus</Title>
        <Fact at="h" size={52} style={{ marginTop: 36 }}>
          They look the same, even under the microscope
        </Fact>
        <Tip at="h2" style={{ marginTop: 44, fontSize: 52 }}>
          <b>Ask the patient.</b> The history gives the answer
        </Tip>
        <div style={{ display: "flex", gap: 40, marginTop: 56 }}>
          {[
            ["Contact reaction", "What does it touch?"],
            ["Drug eruption", "Which drugs?"],
            ["Graft versus host", "A transplant?"],
          ].map(([name, ask]) => (
            <Cue key={name} at="h2" style={{ flex: 1, borderTop: `3px solid ${C.ink}`, paddingTop: 24 }}>
              <div style={{ fontSize: 52, fontWeight: 750 }}>{name}</div>
              <div style={{ fontSize: 46, color: C.blood, marginTop: 8 }}>{ask}</div>
            </Cue>
          ))}
        </div>
      </div>
    </Phase>
    <Phase from="a" to="b">
      <Lesion
        title="Lichenoid contact reaction"
        at="a"
        photo={<Photo name="lcr" width={660} height={800} position="50% 50%" rings={[{ at: "a2", x: 24, y: 40, rx: 20, ry: 27, label: "Where the filling touches", labelX: 6, labelY: 4 }]} />}
        textWidth={960}
      >
        <Fact at="a" size={48}>
          <K>Delayed hypersensitivity</K>, mostly to <K>amalgam</K>
        </Fact>
        <Fact at="a2" size={48}>
          Lesion sits only where the filling touches, so it is not symmetric
        </Fact>
        <Tip at="a3" style={{ fontSize: 48 }}>
          <b>Replace the filling:</b> at least 90% are cured or clearly improve
        </Tip>
        <Fact at="a3" how="note" size={36} style={{ color: C.soft }}>
          Within 1 to 2 months. Patch testing is of minor value
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="b" to="end!">
      <Cue at="b" style={{ position: "absolute", left: 96, top: 172, width: 820 }}>
        <Title size={88}>Lichenoid drug eruption</Title>
        <div style={{ fontSize: 48, marginTop: 36 }}>
          Can start <K>months after</K> the drug
        </div>
        <Cue at="b2" style={{ fontSize: 48, marginTop: 28 }}>
          <K>Stopping the drug</K> is the most reliable test
        </Cue>
        <div style={{ fontSize: 36, color: C.soft, marginTop: 28 }}>ACE inhibitors, antimalarials, NSAIDs, metformin, phenytoin</div>
      </Cue>
      <Cue at="c" style={{ position: "absolute", left: 1004, top: 172, width: 820 }}>
        <Title size={88}>Graft versus host disease</Title>
        <div style={{ fontSize: 48, marginTop: 36 }}>
          After <K>allogeneic hematopoietic cell transplant</K>
        </div>
        <Cue at="c2" style={{ fontSize: 48, marginTop: 28 }}>
          More <K>widespread</K>, dry mouth, <K>skin and liver</K> involved
        </Cue>
      </Cue>
    </Phase>
  </Page>
);

export const Lupus: React.FC = () => (
  <Page family={3} done={0.88}>
    <Phase from="start" to="e">
      <Lesion
        title="Lupus"
        titleSize={130}
        photo={<Photo name="dle" width={800} height={770} rings={[{ at: "b", x: 47, y: 82, rx: 28, ry: 10, rotate: -12, label: "Brush border", labelX: 52, labelY: 90 }]} />}
        textWidth={860}
      >
        <Ident
          items={[
            [
              "Colour",
              <>
                <Swatch kind="both" />
                Red and white
              </>,
            ],
            [
              "Side",
              <Cue at="c" how="note">
                Asymmetric
              </Cue>,
            ],
          ]}
        />
        <Fact at="a" size={48}>
          Women of <K>reproductive age</K>
        </Fact>
        <Fact at="b" size={48}>
          <K>Red center</K>, fine striae radiating like a <K>brush border</K>
        </Fact>
        <Fact at="d" size={48}>
          Hard palate, buccal mucosa, gingiva
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="e" to="end!">
      <div style={{ position: "absolute", left: 96, right: 96, top: 172 }}>
        <Title>Systemic lupus: the lab facts</Title>
        <Fact at="e" size={54} style={{ marginTop: 44, borderTop: `2px solid ${C.line}`, padding: "28px 0" }}>
          <K>Four or more of ten</K> criteria
        </Fact>
        <Fact at="f" size={54} style={{ borderTop: `2px solid ${C.line}`, padding: "28px 0" }}>
          Almost pathognomonic: <K>anti-DNA</K> and <K>anti-Smith</K>
        </Fact>
        <Fact at="g" size={54} style={{ borderTop: `2px solid ${C.line}`, padding: "28px 0" }}>
          Not specific: <K>antinuclear antibodies</K>
        </Fact>
        <Fact at="i" size={54} style={{ borderTop: `2px solid ${C.line}`, padding: "28px 0" }}>
          Responds to topical steroids <K>more slowly</K> than lichen planus
        </Fact>
        <Cue at="i" style={{ fontSize: 36, color: C.soft }}>
          Lupus-like disease can be drug-induced: hydralazine, procainamide
        </Cue>
      </div>
    </Phase>
  </Page>
);

export const Quiz3: React.FC = () => (
  <Quiz
    questions={[
      {
        n: 6,
        stem: "White, lace-like lesion on one cheek, touching an amalgam filling. Best next step?",
        options: ["Systemic steroids", "Replace the filling", "Topical antifungal", "Only reassure the patient"],
        answer: 1,
        why: "One side only, and in contact with amalgam: a lichenoid contact reaction.",
        photo: "lcr",
        cues: ["start", "w1", "a1", "g1"],
      },
      {
        n: 7,
        stem: "Which finding is almost pathognomonic for systemic lupus?",
        options: ["Antinuclear antibodies", "Wickham’s striae", "Koebner phenomenon", "Anti-Smith antibodies"],
        answer: 3,
        why: "Anti-DNA and anti-Smith. Antinuclear antibodies also occur in other rheumatic diseases.",
        cues: ["g1", "w2", "a2", "g2"],
      },
      {
        n: 8,
        stem: "Which form of oral lichen planus is the most disabling?",
        options: ["Ulcerative", "Reticular", "Papular", "Plaque-like"],
        answer: 0,
        why: "Reticular, papular and plaque-like forms are usually asymptomatic.",
        cues: ["g2", "w3", "a3", "end!"],
      },
    ]}
  />
);
