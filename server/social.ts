import sharp from 'sharp';
import type {Report} from '../shared/engine.ts';
export async function socialCard(report:Report) {
  const value = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Math.abs(report.annual));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#123c2f"/><g fill="#e2f2ce" font-family="sans-serif"><text x="75" y="102" font-size="45" font-weight="bold">▱ TokenFold</text><text x="75" y="235" font-size="30">Estimated annual ${report.annual>=0?'savings':'cost increase'}</text><text x="65" y="400" font-size="${value.length>12?90:134}" font-weight="bold">${value}</text><rect x="75" y="470" width="1050" height="2"/><text x="75" y="550" font-size="30">${report.lines.length} workload${report.lines.length===1?'':'s'} · LLM cost report</text><text x="950" y="550" font-size="30">Meterline</text></g></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

