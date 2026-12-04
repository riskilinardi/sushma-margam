import type { StaticImageData } from "next/image";
import balaGopala from "@/assets/pieces/bala-gopala.jpg";
import bhoShambho from "@/assets/pieces/bho-shambho.jpg";
import ganeshaShlokam from "@/assets/pieces/ganesha-shlokam.jpg";
import jathiswaram from "@/assets/pieces/jathiswaram.jpg";
import kannanaiPaaduManame from "@/assets/pieces/kannanai-paadu-maname.jpg";
import mangalam from "@/assets/pieces/mangalam.jpg";
import nagendraHaraya from "@/assets/pieces/nagendra-haraya.jpg";
import pushpanjali from "@/assets/pieces/pushpanjali.jpg";
import thillana from "@/assets/pieces/thillana.jpg";
import unnaiNinaindhu from "@/assets/pieces/unnai-ninaindhu.jpg";

// One of her photos from the studio shoot, on its black backdrop. A piece's
// page places her on its stage rather than cropping the photo to fill it
// (see piece.css), so each photo says where she is in it, in fractions of
// its width and height, measured from the file.
export type PiecePhoto = {
  image: StaticImageData;
  alt: string;
  // The box her whole figure fills: left, top, right, bottom. A wide screen
  // shows all of it, unless the photo cuts her off at the foot.
  figure: [number, number, number, number];
  // On a phone the words cover the lower half of the page, so the photo is
  // placed by her face, or the middle of what should show above the words:
  // that point sits on the centre line at the same height on every page,
  // with the photo `zoom` page widths wide. "whole" shows her whole figure
  // instead, with the words beneath it.
  phone: { at: [number, number]; zoom: number } | "whole";
};

// Exported 1600px wide with a sliver trimmed off every edge. Ganesha's is
// cut off just above some studio tape by her skirt, with black floor added
// back beneath her; Jathiswaram's loses a clip at its top and a stand at
// its foot.
export const piecePhotos = {
  pushpanjali: {
    image: pushpanjali,
    alt: "Sushma holding a pink lotus in her cupped hands, smiling to one side",
    figure: [0.06, 0.087, 0.93, 1],
    phone: { at: [0.49, 0.248], zoom: 0.99 },
  },
  ganeshaShlokam: {
    image: ganeshaShlokam,
    alt: "Sushma seated with her skirt fanned out, resting her head on one hand, her eyes closed",
    figure: [0.003, 0.16, 0.968, 0.892],
    phone: { at: [0.399, 0.225], zoom: 1.04 },
  },
  jathiswaram: {
    image: jathiswaram,
    alt: "Sushma mid-step with one arm stretched out to the side, her ankle bells on",
    figure: [0.033, 0.073, 0.878, 0.833],
    phone: { at: [0.5, 0.117], zoom: 0.99 },
  },
  kannanaiPaaduManame: {
    image: kannanaiPaaduManame,
    alt: "Sushma with one hand raised high above her head, glancing sideways with a smile",
    figure: [0.18, 0.028, 0.685, 0.927],
    phone: { at: [0.48, 0.213], zoom: 0.99 },
  },
  unnaiNinaindhu: {
    image: unnaiNinaindhu,
    alt: "Sushma seated beside a statue of Krishna and his cow, holding a lotus and gazing up at him",
    figure: [0.033, 0.227, 1, 0.86],
    phone: { at: [0.47, 0.359], zoom: 0.99 },
  },
  nagendraHaraya: {
    image: nagendraHaraya,
    alt: "Sushma standing with one hand held in a mudra at her chest, smiling to one side",
    figure: [0.09, 0.04, 0.878, 0.935],
    phone: { at: [0.47, 0.137], zoom: 1.09 },
  },
  balaGopala: {
    image: balaGopala,
    alt: "Sushma seated with one hand raised high above her head",
    figure: [0.05, 0.118, 0.94, 0.901],
    phone: { at: [0.329, 0.334], zoom: 0.91 },
  },
  bhoShambho: {
    image: bhoShambho,
    alt: "Sushma balanced on one leg with the other lifted behind her, one arm raised and the other swept across",
    figure: [0.083, 0.04, 0.913, 0.892],
    phone: { at: [0.47, 0.167], zoom: 1.04 },
  },
  thillana: {
    image: thillana,
    alt: "Sushma in a deep lunge, smiling, her hands in a mudra",
    figure: [0.16, 0.027, 0.773, 0.927],
    phone: { at: [0.5, 0.107], zoom: 1.09 },
  },
  // Sushma wants her ankle bells seen here, so a phone shows all of her.
  mangalam: {
    image: mangalam,
    alt: "Sushma seated cross-legged, her eyes lowered to her hands at her ankle bells",
    figure: [0.033, 0.165, 0.975, 0.863],
    phone: "whole",
  },
} satisfies Record<string, PiecePhoto>;
