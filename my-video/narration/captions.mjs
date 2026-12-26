// Writes subtitles (.srt) and a chapter list for each part from src/timings.json.
//   node narration/captions.mjs out/red-and-white-lesions
import fs from "node:fs";

const FPS = 30;
const out = process.argv[2] ?? "out/captions";
const scenes = JSON.parse(fs.readFileSync(new URL("../src/timings.json", import.meta.url)));
const CHAPTERS = {
  intro: "Start",
  layers: "Why lesions look white or red",
  map: "The seven families",
  candida: "1. Infections: candidiasis",
  ohl: "Oral hairy leukoplakia",
  quiz1: "Questions 1 to 3",
  leukoplakia: "2. Potentially malignant disorders",
  osf: "Oral submucous fibrosis",
  quiz2: "Questions 4 and 5",
  recap1: "Recap of part 1",
  intro2: "Start",
  olpcause: "3. Oral lichen planus",
  lichenoid: "Lichenoid reactions and lupus",
  quiz3: "Questions 6 to 8",
  allergic: "4, 5 and 6. Allergic, toxic, mechanical",
  geographic: "7. Other lesions",
  tonguemap: "Which tongue lesion? Use the site",
  quiz4: "Questions 9 and 10",
  numbers: "Fast recap: numbers, clues, cancer risk",
};

const stamp = (s, mark = ",") => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${mark}${p(ms % 1000, 3)}`;
};

/** Splits a long sentence at a comma or space so each caption stays short. */
const pieces = (text, max = 80) => {
  if (text.length <= max) return [text];
  const mid = text.length / 2;
  const spots = [...text.matchAll(/[,:;] | /g)].map((m) => ({ i: m.index + m[0].length, cost: Math.abs(m.index - mid) + (m[0].length === 1 ? 14 : 0) }));
  const cut = spots.sort((a, b) => a.cost - b.cost)[0].i;
  return [...pieces(text.slice(0, cut).trim(), max), ...pieces(text.slice(cut).trim(), max)];
};

const all = Object.entries(scenes);
const cut = all.findIndex(([id]) => id === "intro2");
for (const [i, part] of [all.slice(0, cut), all.slice(cut)].entries()) {
  let offset = 0;
  let n = 0;
  let srt = "";
  const chapters = [];
  for (const [id, scene] of part) {
    if (CHAPTERS[id]) chapters.push(`${stamp(offset).slice(3, 8)} ${CHAPTERS[id]}`);
    for (const c of scene.captions) {
      const parts = pieces(c.text);
      const total = parts.join("").length;
      let t = c.start;
      for (const part of parts) {
        const end = t + ((c.end - c.start) * part.length) / total;
        srt += `${++n}\n${stamp(offset + t)} --> ${stamp(offset + end)}\n${part}\n\n`;
        t = end;
      }
    }
    offset += Math.round(scene.seconds * FPS) / FPS;
  }
  fs.mkdirSync(out.split("/").slice(0, -1).join("/") || ".", { recursive: true });
  fs.writeFileSync(`${out}-part-${i + 1}.srt`, srt);
  fs.writeFileSync(`${out}-part-${i + 1}-chapters.txt`, chapters.join("\n") + "\n");
  console.log(`part ${i + 1}: ${n} captions, ${chapters.length} chapters, ${stamp(offset)}`);
}
