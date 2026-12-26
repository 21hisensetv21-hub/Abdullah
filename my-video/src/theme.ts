import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

loadFont({ family: "Bricolage", url: staticFile("fonts/bricolage.woff2"), weight: "200 800" });
loadFont({ family: "Atkinson", url: staticFile("fonts/atkinson.woff2"), weight: "200 800" });

export const DISPLAY = "Bricolage, sans-serif";
export const TEXT = "Atkinson, sans-serif";

// Red = red lesions and danger. White = white lesions. Drape green = answers and exam tips.
export const C = {
  enamel: "#F5F7F6",
  white: "#FFFFFF",
  ink: "#2A1017",
  soft: "#6B4B53",
  line: "#DCD3D4",
  blood: "#BF1F38",
  deep: "#7E1023",
  blush: "#F6DCDB",
  mucosa: "#E39A95",
  drape: "#0D5752",
  drapeDark: "#083E3A",
  drapeLight: "#D3E7E4",
};
