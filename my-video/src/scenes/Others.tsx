import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Cue, Phase } from "../kit/motion";
import { Fact, Ident, K, Lesion, Page, Photo, Swatch, Tip, Title } from "../kit/parts";
import { Quiz } from "../kit/Quiz";
import { Tongue3D } from "../kit/Tongue3D";
import { C, DISPLAY } from "../theme";
import { useAt } from "../timing";

export const Allergic: React.FC = () => (
  <Page family={4} done={1}>
    <Lesion title="Toothpaste and mouthwash allergy" titleSize={86} photo={<Photo name="dentifrice" width={860} height={620} caption="Reaction to toothpaste" />}>
      <Ident
        items={[
          [
            "Colour",
            <>
              <Swatch kind="red" />
              Fiery red
            </>,
          ],
          ["How common", "Rare"],
        ]}
      />
      <Fact at="a" size={50}>
        Usual suspects: <K>cinnamon</K> and <K>carvone</K>
      </Fact>
      <Fact at="b" size={50}>
        Gingiva is <K>fiery red and edematous</K>
      </Fact>
      <Fact at="b" how="note" size={36} style={{ color: C.soft }}>
        May include ulcers and white lesions. Heals when the product is stopped
      </Fact>
    </Lesion>
  </Page>
);

export const Smokeless: React.FC = () => (
  <Page family={5} done={0.45}>
    <Lesion title="Smokeless tobacco" titleSize={100} photo={<Photo name="snuff" width={860} height={645} />}>
      <Fact at="h" size={50}>
        A <K>wrinkled</K> area exactly where the tobacco is held
      </Fact>
      <Fact at="a" size={50}>
        Mucosa: <K>recovers</K> within a couple of months
      </Fact>
      <Fact at="b" size={50}>
        Gingival recession: <K>irreversible</K>
      </Fact>
    </Lesion>
  </Page>
);

export const Smoker: React.FC = () => (
  <Page family={5} done={1}>
    <Phase from="start" to="c">
      <Lesion
        title="Smoker’s palate"
        titleSize={108}
        photo={<Photo name="smoker-palate" width={860} height={740} position="50% 55%" rings={[{ at: "a", x: 66, y: 52, rx: 15, ry: 13, label: "Salivary gland openings", labelX: 40, labelY: 82 }]} />}
      >
        <Ident
          items={[
            [
              "Colour",
              <>
                <Swatch kind="both" />
                White, red dots
              </>,
            ],
            ["Sex", "More in men"],
          ]}
        />
        <Fact at="a" size={50}>
          Red dots: openings of <K>accessory salivary glands</K>
        </Fact>
        <Fact at="b" size={50}>
          Probably <K>heat</K> more than chemicals
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="c" to="end!">
      <div style={{ position: "absolute", left: 96, right: 96, top: 172 }}>
        <Title size={120}>Smoker’s keratosis</Title>
        <Fact at="c" size={60} style={{ marginTop: 60, borderTop: `3px solid ${C.ink}`, padding: "36px 0" }}>
          <Swatch kind="white" size={50} />
          May <K>regress</K> after quitting
        </Fact>
        <Fact at="d" size={60} style={{ borderTop: `3px solid ${C.ink}`, padding: "36px 0" }}>
          Sublingual patch that stays: it is <K>leukoplakia</K>, so it <K>must be biopsied</K>
        </Fact>
      </div>
    </Phase>
  </Page>
);

export const Trauma: React.FC = () => (
  <Page family={6} done={1}>
    <Phase from="start" to="b">
      <Lesion title="Morsicatio" titleSize={120} photo={<Photo name="morsicatio" width={860} height={645} caption="Habitual cheek chewing" />}>
        <Fact at="a" size={50}>
          Chewing cheeks or lips: <K>shredded</K> surface, <K>no ulcers</K>
        </Fact>
        <Fact at="a2" size={50}>
          <K>Three times</K> more common in women
        </Fact>
        <Fact at="a2" size={50}>
          Treatment: <K>reassurance</K>
        </Fact>
        <Fact at="a2" how="note" size={36} style={{ color: C.soft }}>
          Only where the teeth can reach
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="b" to="end!">
      <Lesion title="Frictional hyperkeratosis" titleSize={92} photo={<Photo name="frictional" width={860} height={645} rings={[{ at: "b2", x: 64, y: 50, rx: 9, ry: 40, rotate: 6 }]} />}>
        <Fact at="b" size={50}>
          White with <K>no red</K> at all
        </Fact>
        <Fact at="b2" size={50}>
          Often on an <K>edentulous ridge</K>
        </Fact>
        <Tip at="b3" style={{ fontSize: 46 }}>
          <b>Remove the friction.</b> If it clears, it was not leukoplakia
        </Tip>
      </Lesion>
    </Phase>
  </Page>
);

export const Geographic: React.FC = () => (
  <Page family={7} done={0.3}>
    <Lesion
      title="Geographic tongue"
      titleSize={100}
      photo={<Photo name="geo-side" width={860} height={680} rings={[{ at: "a", x: 46, y: 47, rx: 13, ry: 15, label: "White border", labelX: 58, labelY: 24 }]} />}
    >
      <Ident
        items={[
          [
            "Colour",
            <>
              <Swatch kind="both" />
              Red, white edge
            </>,
          ],
          ["Sex", "Equal"],
          ["Treatment", "None"],
        ]}
      />
      <Fact at="a" size={46}>
        It <K>migrates</K> from place to place
      </Fact>
      <Fact at="b" size={46}>
        Red areas: <K>filiform papillae lost</K>
      </Fact>
      <Fact at="c" size={46}>
        Worse with <K>stress</K>, linked to <K>pustular psoriasis</K>
      </Fact>
      <Fact at="d" how="note" size={36} style={{ color: C.soft }}>
        1 to 2.5% of people. Often with fissured tongue, less often in smokers
      </Fact>
    </Lesion>
  </Page>
);

export const Leukoedema: React.FC = () => (
  <Page family={7} done={0.5}>
    <Lesion title="Leukoedema" titleSize={120} photo={<Photo name="leukoedema" width={860} height={645} position="30% 40%" />}>
      <Ident
        items={[
          [
            "Colour",
            <>
              <Swatch kind="white" />
              White veil
            </>,
          ],
          ["Site", "Buccal, bilateral"],
        ]}
      />
      <Tip at="a" style={{ fontSize: 52 }}>
        <b>Stretch it, and it fades</b>
      </Tip>
      <Fact at="b" size={50}>
        A <K>normal variant</K>: no treatment
      </Fact>
      <Fact at="b" how="note" size={36} style={{ color: C.soft }}>
        Seen in about 50% of white people, and more often in Black people
      </Fact>
    </Lesion>
  </Page>
);

export const Wsn: React.FC = () => (
  <Page family={7} done={0.72}>
    <Lesion title="White sponge nevus" titleSize={100} photo={<Photo name="wsn" width={860} height={620} caption="Thick, folded white mucosa" />}>
      <Ident
        items={[
          [
            "Colour",
            <>
              <Swatch kind="white" />
              White
            </>,
          ],
          ["Cancer risk", "None"],
          ["Rare", "Under 1 in 200,000"],
        ]}
      />
      <Fact at="h" size={50}>
        <K>Autosomal dominant</K>
      </Fact>
      <Fact at="a" size={50}>
        Mutation in <K>keratin 4</K> and <K>keratin&nbsp;13</K>
      </Fact>
      <Fact at="b" size={50}>
        Usually starts in <K>adolescence</K>
      </Fact>
      <Fact at="c" size={50}>
        Totally <K>benign</K>
      </Fact>
    </Lesion>
  </Page>
);

export const Hairy: React.FC = () => (
  <Page family={7} done={1}>
    <Phase from="start" to="b">
      <Lesion title="Hairy tongue" titleSize={120} photo={<Photo name="hairy" width={860} height={620} />}>
        <Fact at="h" size={50}>
          <K>Filiform papillae</K> do not shed, and grow <K>over 3 mm</K>
        </Fact>
        <Fact at="a" size={50}>
          <K>Posterior third</K> of the tongue
        </Fact>
        <Fact at="a" how="note" size={36} style={{ color: C.soft }}>
          Smoking, antibiotics, poor oral hygiene
        </Fact>
      </Lesion>
    </Phase>
    <Phase from="b" to="end!">
      <div style={{ position: "absolute", left: 96, top: 172 }}>
        <Photo name="hairy" width={840} height={460} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 760, fontSize: 64, marginTop: 20 }}>Hairy tongue</div>
        <div style={{ fontSize: 44 }}>Long papillae, posterior dorsum</div>
      </div>
      <div style={{ position: "absolute", right: 96, top: 172, width: 840 }}>
        <Photo name="ohl" width={840} height={460} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 760, fontSize: 64, marginTop: 20 }}>Hairy leukoplakia</div>
        <div style={{ fontSize: 44 }}>
          <K>Viral</K>, <K>lateral border</K>
        </div>
      </div>
      <Tip at="c" style={{ position: "absolute", left: 96, right: 96, top: 850, fontSize: 46 }}>
        <b>Hairy tongue:</b> scrape it, and remove the predisposing factors
      </Tip>
    </Phase>
  </Page>
);

const SITES: [string, string, string][] = [
  ["mrg", "Median rhomboid glossitis", "Center of the posterior dorsum: red, oval"],
  ["hair", "Hairy tongue", "Posterior third: long papillae"],
  ["ohl", "Hairy leukoplakia", "Lateral border: white corrugations"],
  ["geo", "Geographic tongue", "Red patches with white edges, always moving"],
];

export const TongueMap: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const between = (from: string, to?: string) =>
    interpolate(f, [at(from), at(from) + 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    (to ? interpolate(f, [at(to) - 2, at(to) + 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1);
  const move = (values: [string, number][]) =>
    values.reduce(
      (now, [cue, target]) => now + (target - now) * interpolate(f, [at(cue) - 6, at(cue) + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }),
      0.35,
    );
  const current = SITES.filter(([cue]) => f >= at(cue)).pop()?.[0];
  return (
    <Page family={7} done={1}>
      <div style={{ position: "absolute", left: 96, top: 172, width: 800 }}>
        <Title at="h" size={92}>
          Which tongue lesion? Use the site
        </Title>
        <div style={{ marginTop: 34 }}>
          {SITES.map(([cue, name, site]) => (
            <Cue key={cue} at={cue} style={{ borderTop: `2px solid ${C.line}`, padding: "18px 0" }}>
              <div style={{ fontSize: 48, fontWeight: 750, lineHeight: 1.1, color: current === cue ? C.blood : C.ink }}>{name}</div>
              <div style={{ fontSize: 38, marginTop: 4 }}>{site}</div>
            </Cue>
          ))}
        </div>
      </div>
      <Tongue3D
        width={860}
        height={800}
        zoom={1.02}
        sites={{ mrg: between("mrg", "hair"), hairy: between("hair", "ohl"), ohl: between("ohl", "geo"), geo: between("geo") }}
        turn={move([
          ["h", -0.2],
          ["mrg", 0.12],
          ["hair", -0.35],
          ["ohl", 0.85],
          ["geo", 0],
        ])}
        tilt={move([
          ["h", 0.8],
          ["mrg", 1.12],
          ["hair", 0.85],
          ["ohl", 0.6],
          ["geo", 1.05],
        ])}
        drift={f / 30}
        style={{ position: "absolute", right: 96, top: 172 }}
      />
    </Page>
  );
};

export const Quiz4: React.FC = () => (
  <Quiz
    questions={[
      {
        n: 9,
        stem: "White veil on both cheeks. It fades when you stretch the mucosa. What is it?",
        options: ["Leukoplakia", "White sponge nevus", "Leukoedema", "Reticular lichen planus"],
        answer: 2,
        why: "Fading on stretching is the clue. It is a normal variant.",
        photo: "leukoedema",
        position: "30% 40%",
        cues: ["start", "w1", "a1", "g1"],
      },
      {
        n: 10,
        stem: "In smoker’s palate, what are the red dots?",
        options: ["Petechiae", "Candida colonies", "Dilated blood vessels", "Openings of accessory salivary glands"],
        answer: 3,
        why: "The inflamed gland openings stand out against the white palate.",
        photo: "smoker-palate",
        position: "50% 55%",
        cues: ["g1", "w2", "a2", "end!"],
      },
    ]}
  />
);
