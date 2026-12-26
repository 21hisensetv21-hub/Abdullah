import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Cue, Phase, useProgress } from "../kit/motion";
import { Epithelium, FromAbove } from "../kit/Epithelium";
import { FAMILIES, K, Page, Swatch, Tip, Title } from "../kit/parts";
import { C, DISPLAY } from "../theme";
import { useAt } from "../timing";

const Opening: React.FC<{ part: number; lines: [string, string, string] }> = ({ part, lines }) => {
  const split = useProgress("start", 34);
  return (
    <Page>
      <AbsoluteFill style={{ background: C.blood, clipPath: `polygon(0 0, ${split * 54}% 0, ${split * 46}% 100%, 0 100%)` }} />
      <div style={{ position: "absolute", left: 120, top: 190, fontFamily: DISPLAY, fontWeight: 780, fontSize: 236, lineHeight: 0.86, letterSpacing: "-0.04em", color: C.white }}>
        <Cue at="t">Red and</Cue>
      </div>
      <div style={{ position: "absolute", right: 110, top: 190, fontFamily: DISPLAY, fontWeight: 780, fontSize: 236, lineHeight: 0.86, letterSpacing: "-0.04em", color: C.blood }}>
        <Cue at="t">white</Cue>
      </div>
      <div style={{ position: "absolute", left: 120, top: 470, fontSize: 64, fontWeight: 600, color: C.white, width: 700, lineHeight: 1.1 }}>
        <Cue at="t">lesions of the oral mucosa</Cue>
      </div>
      <div style={{ position: "absolute", left: 120, bottom: 110, fontFamily: DISPLAY, fontWeight: 780, fontSize: 120, letterSpacing: "-0.03em", color: C.white }}>
        <Cue at="a">Part {part}</Cue>
      </div>
      <div style={{ position: "absolute", right: 110, top: 560, width: 760, fontSize: 46, lineHeight: 1.5, textAlign: "right" }}>
        <Cue at="a">{lines[0]}</Cue>
        <Cue at="b">{lines[1]}</Cue>
        <Cue at="c">{lines[2]}</Cue>
      </div>
    </Page>
  );
};

export const Intro: React.FC = () => <Opening part={1} lines={["Infections and potentially malignant disorders", "The reason behind each fact", "Five practice questions"]} />;
export const Intro2: React.FC = () => <Opening part={2} lines={["Five more families, starting with immune diseases", "The reason behind each fact", "Five practice questions and a recap"]} />;

const Mechanism: React.FC<{ at: string; name: string; how: string; active: boolean }> = ({ at, name, how, active }) => (
  <Cue at={at} style={{ borderBottom: `2px solid ${C.line}`, padding: "13px 0" }}>
    <div style={{ fontSize: 46, fontWeight: 750, color: active ? C.blood : C.ink, lineHeight: 1.1 }}>{name}</div>
    <div style={{ fontSize: 34, color: C.soft }}>{how}</div>
  </Cue>
);

/** Ramps a value up on one cue and back down on the next. */
const usePulse = () => {
  const f = useCurrentFrame();
  const at = useAt();
  return (on: string, off?: string) => {
    const up = interpolate(f, [at(on), at(on) + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return off ? up * interpolate(f, [at(off) - 4, at(off) + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : up;
  };
};
const useCurrentCue = (cues: string[]) => {
  const f = useCurrentFrame();
  const at = useAt();
  return cues.filter((c) => f >= at(c)).pop();
};

const LAYERS: [string, string, string][] = [
  ["corneum", "Stratum corneum", "keratin layer"],
  ["granulosum", "Stratum granulosum", "granular layer"],
  ["spinosum", "Stratum spinosum", "prickle layer"],
  ["basale", "Stratum basale", "basal layer"],
];

export const Layers: React.FC = () => {
  const pulse = usePulse();
  const f = useCurrentFrame();
  const at = useAt();
  const layer = useCurrentCue(["basale", "spinosum", "granulosum", "corneum", "w"]);
  const now = useCurrentCue(["w1", "w2", "w3", "w4", "w5"]);
  const highlight = ({ basale: 1, spinosum: 2, granulosum: 3, corneum: 4 } as Record<string, 1 | 2 | 3 | 4>)[layer ?? ""] ?? 0;
  const white = Math.max(pulse("w1", "w2"), pulse("w2", "w3"), pulse("w3", "w4") * 0.75, pulse("w4", "w5"), pulse("w5"));
  return (
    <Page>
      <div style={{ position: "absolute", left: 96, top: 76, width: 1000 }}>
        <Title size={84}>{f < at("basale") ? "Why white, or red?" : f < at("w") ? "The epithelium, deep to superficial" : "Why it looks white"}</Title>
      </div>
      <Epithelium
        highlight={highlight}
        keratin={pulse("w1", "w2")}
        acanthosis={pulse("w2", "w3")}
        edema={pulse("w3", "w4")}
        microbes={pulse("w4", "w5")}
        fibrosis={pulse("w5")}
        style={{ position: "absolute", left: 96, top: 300, width: 960, height: 640 }}
      />
      <div style={{ position: "absolute", left: 1130, right: 96, top: 300 }}>
        {f < at("basale") ? (
          <>
            <Cue at="h2" style={{ position: "absolute", top: 90 }}>
              <div style={{ fontSize: 60, fontWeight: 750 }}>The epithelium</div>
              <div style={{ fontSize: 48, color: C.soft }}>works like a curtain</div>
            </Cue>
            <Cue at="h3" style={{ position: "absolute", top: 440 }}>
              <div style={{ fontSize: 60, fontWeight: 750, color: C.blood }}>Blood vessels</div>
              <div style={{ fontSize: 48, color: C.soft }}>show through from behind</div>
            </Cue>
          </>
        ) : f < at("w") ? (
          LAYERS.map(([id, name, alias]) => (
            <Cue key={id} at={id} style={{ marginBottom: 34 }}>
              <div style={{ fontSize: 52, fontWeight: 750, color: layer === id ? C.blood : C.ink }}>{name}</div>
              <div style={{ fontSize: 38, color: C.soft }}>{alias}</div>
            </Cue>
          ))
        ) : (
          <>
            <Mechanism at="w1" active={now === "w1"} name="Hyperkeratosis" how="more keratin" />
            <Mechanism at="w2" active={now === "w2"} name="Acanthosis" how="thicker stratum spinosum" />
            <Mechanism at="w3" active={now === "w3"} name="Leukoedema" how="fluid in the epithelium" />
            <Mechanism at="w4" active={now === "w4"} name="Pseudomembrane" how="fungi, dead cells and neutrophils" />
            <Mechanism at="w5" active={now === "w5"} name="Subepithelial fibrosis" how="fewer blood vessels" />
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: 1130, top: 96 }}>{f >= at("w") ? <FromAbove white={white} /> : null}</div>
    </Page>
  );
};

export const WhyRed: React.FC = () => {
  const pulse = usePulse();
  const now = useCurrentCue(["r1", "r2", "r3", "r4"]);
  const red = Math.max(pulse("r1", "r2") * 0.8, pulse("r2", "r3"), pulse("r3", "r4"), pulse("r4"));
  return (
    <Page>
      <div style={{ position: "absolute", left: 96, top: 76, width: 1000 }}>
        <Title size={84}>Why it looks red</Title>
      </div>
      <Epithelium
        atrophy={pulse("r1", "r2")}
        erosion={pulse("r2", "r3")}
        vessels={pulse("r3", "r4")}
        dysplasia={pulse("r4")}
        style={{ position: "absolute", left: 96, top: 300, width: 960, height: 640 }}
      />
      <div style={{ position: "absolute", left: 1130, top: 96 }}>
        <FromAbove red={red} />
      </div>
      <div style={{ position: "absolute", left: 1130, right: 96, top: 300 }}>
        <Mechanism at="r1" active={now === "r1"} name="Atrophy" how="fewer epithelial cells" />
        <Mechanism at="r2" active={now === "r2"} name="Erosion" how="superficial cell layers are lost" />
        <Mechanism at="r3" active={now === "r3"} name="Vascularization" how="more vessels, or dilated vessels" />
        <Mechanism at="r4" active={now === "r4"} name="Possible malignancy" how="less keratin, proliferating cells" />
      </div>
      <Tip at="r5" style={{ position: "absolute", left: 96, right: 96, top: 956, padding: "20px 34px", fontSize: 46, textAlign: "center" }}>
        A red patch can be <b>a sign of malignancy</b>. Never ignore red.
      </Tip>
    </Page>
  );
};

const MAP: string[] = [
  "Oral candidiasis, oral hairy leukoplakia",
  "Leukoplakia, proliferative verrucous leukoplakia, erythroplakia, submucous fibrosis",
  "Lichen planus, lichenoid drug eruption, graft-versus-host disease, lupus",
  "Lichenoid contact reaction, toothpaste and chlorhexidine reactions",
  "Smokeless tobacco, smoker’s keratosis, smoker’s palate",
  "Morsicatio, frictional hyperkeratosis",
  "Geographic tongue, leukoedema, white sponge nevus, hairy tongue",
];

export const FamilyMap: React.FC = () => (
  <Page>
    <div style={{ position: "absolute", left: 96, top: 70 }}>
      <Title at="h" size={84}>
        Seven families
      </Title>
    </div>
    <div style={{ position: "absolute", left: 96, right: 96, top: 196 }}>
      {MAP.map((lesions, i) => (
        <Cue key={lesions} at={`f${i + 1}`} style={{ display: "flex", alignItems: "center", gap: 34, height: 112, borderTop: `2px solid ${C.line}` }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 72, width: 64, color: C.blood }}>{i + 1}</div>
          <div style={{ fontSize: 42, fontWeight: 720, width: 640, lineHeight: 1.05 }}>{FAMILIES[i]}</div>
          <div style={{ flex: 1, fontSize: 36, color: C.soft, lineHeight: 1.15 }}>{lesions}</div>
        </Cue>
      ))}
    </div>
  </Page>
);

const NUMBERS: [string, string, string][] = [
  ["n1", "2 weeks", "without healing: take a biopsy"],
  ["n2", "91%", "of erythroplakias showed carcinoma"],
  ["n3", "8%", "of submucous fibrosis turns malignant in 10 years"],
  ["n4", "1.3%", "highest malignant rate in lichen planus"],
  ["n5", "90%", "improve when the filling is replaced"],
  ["n6", "4 or more", "criteria for systemic lupus"],
  ["n7", "Over 3 mm", "papillae in hairy tongue"],
];

export const Numbers: React.FC = () => (
  <Page>
    <div style={{ position: "absolute", left: 96, top: 76 }}>
      <Title size={84}>Numbers to remember</Title>
    </div>
    <div style={{ position: "absolute", left: 96, right: 96, top: 210 }}>
      {NUMBERS.map(([at, n, what]) => (
        <Cue key={at} at={at} style={{ display: "flex", alignItems: "baseline", gap: 48, height: 112, borderTop: `2px solid ${C.line}`, paddingTop: 14 }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 80, lineHeight: 1, color: C.blood, width: 500, letterSpacing: "-0.03em" }}>{n}</div>
          <div style={{ fontSize: 46 }}>{what}</div>
        </Cue>
      ))}
    </div>
  </Page>
);

const RECAP: [string, "red" | "white" | "both" | null, string, string][] = [
  ["c1", "red", "Fuzzy red border", "Erythematous candidiasis"],
  ["c2", "red", "Sharp red border", "Erythroplakia"],
  ["c3", "white", "Wipes off", "Thrush"],
  ["c4", "white", "Vertical lines, side of the tongue", "Hairy leukoplakia"],
  ["c5", "white", "Fibrous bands", "Submucous fibrosis"],
  ["c6", null, "Not healed in two weeks", "Take a biopsy"],
];

/** The end of part 1. */
export const Recap1: React.FC = () => (
  <Page>
    <Phase from="start" to="z">
      <div style={{ position: "absolute", left: 96, top: 76 }}>
        <Title at="h" size={96}>
          Part 1 in six lines
        </Title>
      </div>
      <div style={{ position: "absolute", left: 96, right: 96, top: 236 }}>
        {RECAP.map(([at, color, clue, dx]) => (
          <Cue key={at} at={at} style={{ display: "flex", alignItems: "center", height: 126, borderTop: `2px solid ${C.line}` }}>
            <div style={{ width: 900, fontSize: 48 }}>
              {color ? <Swatch kind={color} /> : null}
              {clue}
            </div>
            <div style={{ fontSize: 54, fontWeight: 750, color: C.blood }}>{dx}</div>
          </Cue>
        ))}
      </div>
    </Phase>
    <Phase from="z" to="end!" background={C.blood}>
      <div style={{ position: "absolute", left: 120, top: 330, color: C.white }}>
        <Title at="z" size={190}>
          Next: part 2
        </Title>
        <Cue at="z" style={{ fontSize: 56, marginTop: 50, width: 1300 }}>
          Lichen planus, lupus, allergic and toxic reactions, trauma, and the benign ones
        </Cue>
      </div>
    </Phase>
  </Page>
);

const CLUES: [string, "red" | "white" | "both", string, string][] = [
  ["c1", "red", "Diffuse red border", "Erythematous candidiasis"],
  ["c2", "red", "Sharp red border", "Erythroplakia"],
  ["c3", "white", "Vertical corrugations, lateral tongue", "Hairy leukoplakia"],
  ["c4", "white", "Fibrous bands", "Submucous fibrosis"],
  ["c5", "both", "Wickham’s striae, bilateral", "Lichen planus"],
  ["c6", "red", "Peels when rubbed", "Pemphigoid"],
  ["c7", "both", "Brush border, asymmetric", "Lupus"],
  ["c8", "white", "Fades when stretched", "Leukoedema"],
];

export const Clues: React.FC = () => (
  <Page>
    <div style={{ position: "absolute", left: 96, top: 70 }}>
      <Title size={84}>If you read this, think that</Title>
    </div>
    <div style={{ position: "absolute", left: 96, right: 96, top: 196 }}>
      {CLUES.map(([at, color, clue, dx]) => (
        <Cue key={at} at={at} style={{ display: "flex", alignItems: "center", height: 100, borderTop: `2px solid ${C.line}` }}>
          <div style={{ width: 900, fontSize: 44 }}>
            <Swatch kind={color} />
            {clue}
          </div>
          <div style={{ fontSize: 50, fontWeight: 750, color: C.blood }}>{dx}</div>
        </Cue>
      ))}
    </div>
  </Page>
);

const Band: React.FC<{ at: string; level: string; items: string; background: string; color: string; height: number }> = ({ at, level, items, background, color, height }) => (
  <Cue at={at} how="wipe" style={{ background, color, height, display: "flex", alignItems: "center", gap: 48, padding: "0 96px" }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 780, fontSize: 76, width: 420, letterSpacing: "-0.03em" }}>{level}</div>
    <div style={{ flex: 1, fontSize: 44, lineHeight: 1.22 }}>{items}</div>
  </Cue>
);

export const Risk: React.FC = () => (
  <Page>
    <div style={{ position: "absolute", left: 96, top: 60 }}>
      <Title size={84}>Which ones can turn malignant?</Title>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 190 }}>
      <Band at="a" height={222} level="Highest" items="Erythroplakia, proliferative verrucous leukoplakia" background={C.deep} color={C.white} />
      <Band at="b" height={222} level="Definite" items="Leukoplakia (up to 20% over 30 years), chronic plaque-type candidiasis, submucous fibrosis" background={C.blood} color={C.white} />
      <Band at="c" height={186} level="Small" items="Oral lichen planus (0.03 to 1.3%)" background={C.blush} color={C.ink} />
      <Band
        at="d"
        height={260}
        level="None"
        items="Hairy leukoplakia, median rhomboid glossitis, leukoedema, white sponge nevus, morsicatio, frictional hyperkeratosis"
        background={C.white}
        color={C.ink}
      />
    </div>
  </Page>
);

export const Outro: React.FC = () => {
  const split = useProgress("start", 30);
  return (
    <Page>
      <AbsoluteFill style={{ background: C.blood, clipPath: `polygon(0 0, ${split * 54}% 0, ${split * 46}% 100%, 0 100%)` }} />
      <div style={{ position: "absolute", left: 120, top: 350, width: 720, color: C.white }}>
        <Title size={150}>Good luck</Title>
      </div>
      <div style={{ position: "absolute", right: 110, top: 372, width: 720 }}>
        <Cue at="a" style={{ fontSize: 56, lineHeight: 1.2 }}>
          Redo the <K>ten questions</K> the day before your exam
        </Cue>
      </div>
      <Cue at="a" style={{ position: "absolute", right: 110, bottom: 70, fontSize: 30, color: C.soft, width: 720 }}>
        For revision, from your three lectures based on Burket’s Oral Medicine
      </Cue>
    </Page>
  );
};
