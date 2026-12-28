// Draws the README's pictures into assets/, and the website's icon. Run `bun scripts/pictures.tsx` after changing a drawing they show.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Device, GuideStep, Item, Part, themes, type Theme } from '../src/index.js';
import { blink } from '../website/lib/blink.js';

const size = (svg: string) => [...svg.match(/ width="([\d.]+)" height="([\d.]+)"/)!].slice(1).map(Number) as [number, number];

/** Rows of drawings standing on a shared line, each row centred. */
function sheet(rows: ReactElement[][], width: number, gap: number) {
  let y = 0;
  const body = rows.map((row) => {
    const svgs = row.map((drawing) => renderToStaticMarkup(drawing));
    const height = Math.max(...svgs.map((svg) => size(svg)[1]));
    let x = (width - svgs.reduce((total, svg) => total + size(svg)[0], 0) - gap * (row.length - 1)) / 2;
    if (x < 0) throw new Error('A row is wider than the sheet');
    const placed = svgs.map((svg) => {
      const [w, h] = size(svg);
      const at = `<svg x="${x.toFixed(1)}" y="${(y + height - h).toFixed(1)}" `;
      x += w + gap;
      return svg.replace(/^<svg /, at).replace(' xmlns="http://www.w3.org/2000/svg"', '');
    });
    y += height + gap;
    return placed.join('');
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${Math.ceil(y - gap)}" width="${width}" height="${Math.ceil(y - gap)}">${body.join('')}</svg>\n`;
}

const bench = (theme: Theme) => sheet([
  [
    <Part kind="resistor" value="4k7" tolerance={5} theme={theme} scale={8} />,
    <Part kind="led" color="red" theme={theme} scale={8} />,
    <Part kind="electrolytic" value="1000µF" theme={theme} scale={8} />,
    <Part kind="chip" name="NE555" pins={8} theme={theme} scale={8} />,
    <Part kind="ceramic" value="100nF" theme={theme} scale={8} />,
    <Part kind="trimmer" value="10k" theme={theme} scale={8} />,
    <Part kind="buzzer" type="active" theme={theme} scale={6} />,
  ],
  [
    <Part kind="module" name="XIAO ESP32C6" theme={theme} scale={6} />,
    <Device device={{ id: 'Ring', kind: 'led-ring' }} theme={theme} scale={2.4} />,
    <Device device={{ id: 'Servo', kind: 'servo' }} theme={theme} scale={3.4} />,
    <Part kind="module" name="EC11 encoder" theme={theme} scale={6} />,
    <Item kind="screw" diameter={3} length={10} theme={theme} scale={7} />,
  ],
], 900, 34);

for (const name of ['light', 'dark'] as const) {
  const theme = themes[name];
  await Bun.write(`assets/bench-${name}.svg`, bench(theme));
  for (const step of blink.steps.keys()) await Bun.write(`assets/step-${step + 1}-${name}.svg`, `${renderToStaticMarkup(<GuideStep guide={blink} step={step} theme={theme} scale={8} />)}\n`);
}
await Bun.write('website/app/icon.svg', `${renderToStaticMarkup(<Part kind="led" color="red" theme={themes.light} scale={8} />)}\n`);
