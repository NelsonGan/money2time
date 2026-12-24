// Turns a drawn piece into a painted paper cut-out, by day or by night.
import sharp from 'sharp';

import { night } from './draw.mjs';

/** Room round a piece for its wobbly edge and, at night, its glow. */
export const MARGIN = 5;
const LAMP = '#FFD88A';

/** `tooth`: how much of the paper's grain shows. The dark card needs less of it. */
const filters = (tooth) => `
<clipPath id="above"><rect x="-500" y="0" width="1500" height="800"/></clipPath>
<filter id="paper" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
  <!-- Cut by hand: the outline wavers a little. -->
  <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="waver"/>
  <feDisplacementMap in="SourceGraphic" in2="waver" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="cut"/>
  <!-- Gouache on rough paper: broad brush marks, then grain. -->
  <feTurbulence type="fractalNoise" baseFrequency="0.035 0.16" numOctaves="3" seed="11" result="brush"/>
  <feColorMatrix in="brush" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.5 0 0 0 -0.62" result="brushTone"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves="2" seed="23" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 2.4 0 0 -1.12" result="grainLight"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.12  0 0 0 0 0.2  0 0 -2.4 0 1.02" result="grainDark"/>
  <feComponentTransfer in="grainLight" result="gl"><feFuncA type="linear" slope="${0.17 * tooth}"/></feComponentTransfer>
  <feComponentTransfer in="grainDark" result="gd"><feFuncA type="linear" slope="${0.17 * tooth}"/></feComponentTransfer>
  <feMerge result="tooth"><feMergeNode in="gl"/><feMergeNode in="gd"/></feMerge>
  <feComposite in="tooth" in2="cut" operator="in" result="toothIn"/>
  <!-- The paper's edge: light from the top left, shade at the bottom right. -->
  <feOffset in="cut" dx="0.7" dy="0.7" result="moved"/>
  <feComposite in="cut" in2="moved" operator="out" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  0 0 0 0.34 0" result="rimLight"/>
  <feOffset in="cut" dx="-0.8" dy="-0.7" result="movedBack"/>
  <feComposite in="cut" in2="movedBack" operator="out" result="rimB"/>
  <feColorMatrix in="rimB" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.12  0 0 0 0 0.24  0 0 0 0.24 0" result="rimShade"/>
  <feMerge><feMergeNode in="cut"/><feMergeNode in="toothIn"/><feMergeNode in="rimLight"/><feMergeNode in="rimShade"/></feMerge>
</filter>`;

function document(content, { w, h, scale, style, filter = true, tooth = 1 }) {
  const width = w + MARGIN * 2;
  const height = h + MARGIN * 2;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(width * scale)}" height="${Math.ceil(height * scale)}" viewBox="0 0 ${width} ${height}">
<style>${style}</style><defs>${filters(tooth)}</defs>
<g ${filter ? 'filter="url(#paper)"' : ''}><g transform="translate(${MARGIN} ${h + MARGIN}) scale(1 -1)">${content}</g></g></svg>`);
}

const DAY = '[data-lit],[data-night]{display:none}';
const NIGHT = '[data-day]{display:none}';
const COLOUR = /#[0-9a-fA-F]{6}\b/g;

/**
 * The piece as RGBA pixels, `scale` pixels to the point. `soft`: light, not paper.
 * `dim`: what the night does to its colours.
 */
export async function renderPiece({ w, h, content, soft = false, dim = night }, mode, scale) {
  if (soft) {
    return sharp(
      document(content, { w, h, scale, style: mode === 'day' ? DAY : NIGHT, filter: false }),
    )
      .blur(4.5 * scale)
      .png()
      .toBuffer();
  }
  if (mode === 'day') {
    return sharp(document(content, { w, h, scale, style: DAY }))
      .png()
      .toBuffer();
  }
  const dark = content.replace(COLOUR, (hex) => dim(hex)).replaceAll('LIT', LAMP);
  const base = await sharp(document(dark, { w, h, scale, style: NIGHT, tooth: 0.55 }))
    .png()
    .toBuffer();
  if (!content.includes('LIT')) return base;
  // What is lit, alone and blurred, over the piece: the light spills a little.
  const glow = content.replace(COLOUR, 'none').replaceAll('LIT', LAMP);
  const halo = await sharp(document(glow, { w, h, scale, style: NIGHT, filter: false }))
    .blur(1.7 * scale)
    .png()
    .toBuffer();
  return sharp(base)
    .composite([
      { input: halo, blend: 'screen' },
      { input: halo, blend: 'over' },
    ])
    .png()
    .toBuffer();
}
