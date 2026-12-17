import { PNG } from "pngjs";
import type { Report } from "../shared/engine.ts";
export async function socialCard(report: Report) {
  const value = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.abs(report.annual));
  const png = new PNG({ width: 1200, height: 630 });
  const rect = (x: number, y: number, w: number, h: number, color: number) => {
    const row = Buffer.alloc(w * 4);
    for (let i = 0; i < w; i++) row.writeUInt32BE(color, i * 4);
    for (let j = y; j < y + h; j++) row.copy(png.data, (j * png.width + x) * 4);
  };
  const label = (
    s: string,
    x: number,
    y: number,
    scale: number,
    ink: number,
  ) => {
    for (const char of s) {
      const columns = glyphs[char];
      if (columns)
        columns.forEach((bits, i) => {
          for (let j = 0; j < 7; j++)
            if (bits & (1 << j))
              rect(x + i * scale, y + j * scale, scale, scale, ink);
        });
      x += 6 * scale;
    }
  };
  rect(0, 0, 1200, 630, 0x163e30ff);
  for (let x = 900; x < 1170; x += 16)
    for (let y = 32; y < 184; y += 16) rect(x, y, 2, 2, 0x43684dff);
  const mint = 0xc5e8a5ff,
    white = 0xf5f8efff;
  label("TOKENFOLD", 64, 62, 6, white);
  label(
    report.annual >= 0
      ? "ESTIMATED ANNUAL SAVINGS"
      : "ESTIMATED ANNUAL INCREASE",
    64,
    206,
    4,
    mint,
  );
  label(
    value,
    60,
    277,
    Math.min(19, Math.floor(1080 / (value.length * 6))),
    white,
  );
  rect(64, 474, 1072, 2, 0x688569ff);
  label("LLM COST REPORT", 64, 525, 4, mint);
  label("BY METERLINE", 846, 532, 3, white);
  return PNG.sync.write(png, { deflateLevel: 3 });
}
// Five-column bitmap glyphs keep image rendering portable across Node and Workers.
const glyphs: Record<string, number[]> = {
  "0": [62, 81, 73, 69, 62],
  "1": [0, 66, 127, 64, 0],
  "2": [66, 97, 81, 73, 70],
  "3": [33, 65, 69, 75, 49],
  "4": [24, 20, 18, 127, 16],
  "5": [39, 69, 69, 69, 57],
  "6": [60, 74, 73, 73, 48],
  "7": [1, 113, 9, 5, 3],
  "8": [54, 73, 73, 73, 54],
  "9": [6, 73, 73, 41, 30],
  $: [36, 42, 127, 42, 18],
  ",": [0, 96, 32, 0, 0],
  A: [126, 17, 17, 17, 126],
  B: [127, 73, 73, 73, 54],
  C: [62, 65, 65, 65, 34],
  D: [127, 65, 65, 34, 28],
  E: [127, 73, 73, 73, 65],
  F: [127, 9, 9, 9, 1],
  G: [62, 65, 73, 73, 122],
  I: [0, 65, 127, 65, 0],
  K: [127, 8, 20, 34, 65],
  L: [127, 64, 64, 64, 64],
  M: [127, 2, 12, 2, 127],
  N: [127, 4, 8, 16, 127],
  O: [62, 65, 65, 65, 62],
  P: [127, 9, 9, 9, 6],
  R: [127, 9, 25, 41, 70],
  S: [70, 73, 73, 73, 49],
  T: [1, 1, 127, 1, 1],
  U: [63, 64, 64, 64, 63],
  V: [31, 32, 64, 32, 31],
  Y: [3, 4, 120, 4, 3],
};
