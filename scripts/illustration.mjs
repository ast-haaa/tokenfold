// Render the token illustration once. The browser only downloads a WebP.
import sharp from "sharp";
const art = [];
const p = (d, attrs = "") => art.push(`<path d="${d}" ${attrs}/>`);
const ellipse = (cx, cy, rx, ry, attrs) =>
  art.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${attrs}/>`);
const line = (x, y, xx, yy, stroke, width = 1) =>
  p(
    `M${x} ${y}L${xx} ${yy}`,
    `fill="none" stroke="${stroke}" stroke-width="${width}"`,
  );
function stack(x, y, r, n, gold = false) {
  const ry = r * 0.389,
    h = r * 0.118;
  const stroke = gold ? "#776a2b" : "#315d43";
  for (let i = 0; i < n; i++) {
    const cy = y - h * i;
    p(
      `M${x - r} ${cy - h}a${r} ${ry} 0 0 0 ${2 * r} 0v${h}a${r} ${ry} 0 0 1 -${2 * r} 0Z`,
      `fill="${gold ? "url(#gold)" : "url(#metal)"}" stroke="${stroke}" stroke-width="1.15"`,
    );
    for (let a = 0.035; a < Math.PI; a += 0.048) {
      const xx = x + r * Math.cos(a),
        yy = cy + ry * Math.sin(a);
      line(xx, yy - h + 0.9, xx - 0.5, yy - 1, stroke, 0.85);
    }
    ellipse(
      x,
      cy - h,
      r,
      ry,
      `fill="${gold ? "#e8d99c" : "#cee2b8"}" stroke="${stroke}" stroke-width="1.4"`,
    );
  }
  const top = y - h * n;
  [0.93, 0.85, 0.81].forEach((f, j) =>
    ellipse(
      x,
      top,
      r * f,
      ry * f,
      `fill="none" stroke="${stroke}" stroke-width="${j === 1 ? 1.4 : 0.7}"`,
    ),
  );
  for (let k = 0; k < 78; k++) {
    const a = (k * 2 * Math.PI) / 78;
    line(
      x + Math.cos(a) * r * 0.863,
      top + Math.sin(a) * ry * 0.863,
      x + Math.cos(a) * r * 0.917,
      top + Math.sin(a) * ry * 0.917,
      stroke,
      0.8,
    );
  }
  art.push(
    `<g transform="matrix(1 .16 -.77 .38 ${x} ${top})" fill="none" stroke="${stroke}" stroke-width="3.3" stroke-linejoin="round"><path d="M-27 -12 0 -30 29 -12 0 7z M-26 1 0 19 28 1 M-26 14 0 32 28 14"/></g>`,
  );
}
art.push(
  '<defs><linearGradient id="metal"><stop stop-color="#87a777"/><stop offset=".28" stop-color="#b3cc9c"/><stop offset=".68" stop-color="#d4e6bc"/><stop offset="1" stop-color="#90b384"/></linearGradient><linearGradient id="gold"><stop stop-color="#b5a35c"/><stop offset=".55" stop-color="#f4e7b4"/><stop offset="1" stop-color="#c5b87d"/></linearGradient><filter id="blur"><feGaussianBlur stdDeviation="4"/></filter></defs>',
);
for (let i = -8; i < 13; i++) {
  line(200 + i * 38, 117, 400 + i * 38, 228, "#afc8a5", 0.6);
  line(520 + i * 38, 110, 316 + i * 38, 225, "#afc8a5", 0.6);
}
p(
  "M64 162l72-35 63 28 108-48 72 34 102-50",
  'fill="none" stroke="#6f9671" stroke-dasharray="4 5"',
);
[
  [64, 162],
  [136, 127],
  [199, 155],
  [481, 91],
].forEach(([x, y]) =>
  ellipse(x, y, 3.8, 2.4, 'fill="#9cb78e" stroke="#658a68"'),
);
ellipse(321, 178, 137, 19, 'fill="#8ba67c" opacity=".21" filter="url(#blur)"');
stack(327, 130, 64, 11);
stack(225, 160, 64, 6);
stack(389, 174, 56, 4, true);
stack(300, 196, 45, 1);
p(
  "M165 103l-25-12H89m275-53 28-12h64",
  'fill="none" stroke="#6f8f70" stroke-width="1" stroke-dasharray="3 4"',
);
ellipse(165, 103, 2.5, 2.5, 'fill="#719073"');
ellipse(364, 38, 2.5, 2.5, 'fill="#719073"');
art.push(
  '<g font-family="monospace" font-size="8.5" fill="#55715a" letter-spacing="1"><text x="78" y="85">INPUT</text><text x="420" y="21">OUTPUT</text></g>',
);
await sharp(
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 0 482 235" width="1090" height="532">' +
      art.join("") +
      "</svg>",
  ),
)
  .webp({ quality: 94, alphaQuality: 100 })
  .toFile("public/tokens.webp");
