import React from "react";
import { Audio } from "@remotion/media";
import { Composition, Folder, Series, staticFile } from "remotion";
import * as Basics from "./scenes/Basics";
import * as Immune from "./scenes/Immune";
import * as Infections from "./scenes/Infections";
import * as Malignant from "./scenes/Malignant";
import * as Others from "./scenes/Others";
import { FPS, SceneProvider, sceneFrames } from "./timing";
import "./theme";

/** Every scene in order. The id matches a "## id" heading in narration/script.txt. */
export const SCENES: [string, React.FC][] = [
  ["intro", Basics.Intro],
  ["layers", Basics.Layers],
  ["whyred", Basics.WhyRed],
  ["map", Basics.FamilyMap],
  ["candida", Infections.Candida],
  ["thrush", Infections.Thrush],
  ["erythematous", Infections.Erythematous],
  ["plaque", Infections.PlaqueType],
  ["denture", Infections.Denture],
  ["cheilitis", Infections.Cheilitis],
  ["mrg", Infections.Mrg],
  ["hivcmc", Infections.HivCmc],
  ["candidadx", Infections.CandidaDx],
  ["candidatx", Infections.CandidaTx],
  ["ohl", Infections.Ohl],
  ["quiz1", Infections.Quiz1],
  ["leukoplakia", Malignant.Leukoplakia],
  ["erythroplakia", Malignant.Erythroplakia],
  ["pvl", Malignant.Pvl],
  ["pmdtx", Malignant.PmdTx],
  ["osf", Malignant.Osf],
  ["quiz2", Malignant.Quiz2],
  ["recap1", Basics.Recap1],
  ["intro2", Basics.Intro2],
  ["olpcause", Immune.OlpCause],
  ["olpforms", Immune.OlpForms],
  ["olpskin", Immune.OlpSkin],
  ["olpdx", Immune.OlpDx],
  ["olptx", Immune.OlpTx],
  ["lichenoid", Immune.Lichenoid],
  ["lupus", Immune.Lupus],
  ["quiz3", Immune.Quiz3],
  ["allergic", Others.Allergic],
  ["smokeless", Others.Smokeless],
  ["smoker", Others.Smoker],
  ["trauma", Others.Trauma],
  ["geographic", Others.Geographic],
  ["leukoedema", Others.Leukoedema],
  ["wsn", Others.Wsn],
  ["hairy", Others.Hairy],
  ["tonguemap", Others.TongueMap],
  ["quiz4", Others.Quiz4],
  ["numbers", Basics.Numbers],
  ["clues", Basics.Clues],
  ["risk", Basics.Risk],
  ["outro", Basics.Outro],
];

const Scene: React.FC<{ id: string; Visual: React.FC }> = ({ id, Visual }) => (
  <SceneProvider value={id}>
    <Visual />
    <Audio src={staticFile(`voice/${id}.mp3`)} name={`Voice: ${id}`} />
  </SceneProvider>
);

const PART_2 = SCENES.findIndex(([id]) => id === "intro2");
const PARTS = [SCENES.slice(0, PART_2), SCENES.slice(PART_2)].map((scenes, i) => ({
  id: `RedAndWhiteLesions-Part${i + 1}`,
  frames: scenes.reduce((sum, [id]) => sum + sceneFrames(id), 0),
  Video: () => (
    <>
      <Series>
        {scenes.map(([id, Visual]) => (
          <Series.Sequence key={id} name={id} durationInFrames={sceneFrames(id)}>
            <Scene id={id} Visual={Visual} />
          </Series.Sequence>
        ))}
      </Series>
      <Audio src={staticFile(`music/part-${i + 1}.mp3`)} name="Music" />
    </>
  ),
}));

const PREVIEWS = SCENES.map(([id, Visual]) => ({ id, Preview: () => <Scene id={id} Visual={Visual} /> }));

export const RemotionRoot: React.FC = () => (
  <>
    {PARTS.map(({ id, frames, Video }) => (
      <Composition key={id} id={id} component={Video} durationInFrames={frames} fps={FPS} width={1920} height={1080} />
    ))}
    <Folder name="Scenes">
      {PREVIEWS.map(({ id, Preview }) => (
        <Composition key={id} id={`scene-${id}`} component={Preview} durationInFrames={sceneFrames(id)} fps={FPS} width={1920} height={1080} />
      ))}
    </Folder>
  </>
);
