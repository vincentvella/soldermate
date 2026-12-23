# sprue

Draw electronic parts and build guides as SVG, like a model kit: loose parts, then numbered steps. In light and dark.

```ts
import { partSvg, stepSvg, checkGuide } from 'sprue';

partSvg({ kind: 'resistor', value: '4k7', tolerance: 5 }); // yellow, violet, red, gold
partSvg({ kind: 'ceramic', value: '100nF' }); // marked 104
```

Parts: `resistor`, `ceramic`, `electrolytic`, `diode`, `led`, `transistor` (TO-92), `button`, `wire`, and `module` for ready-made boards (`XIAO ESP32C6` and `EC11 encoder` so far; see `src/modules.ts`). Everything returns an SVG string and there are no dependencies.

## Guides

A guide is plain data: each step says what to add and which holes it goes in.

```ts
const guide = {
  title: 'Light an LED',
  steps: [
    { text: 'Add the LED, flat side on the right.', add: [{ part: { kind: 'led', color: 'red' }, holes: ['e10', 'e11'] }] },
    { text: 'Add the resistor, then connect 5V to a10 and ground to the bottom blue rail.', add: [{ part: { kind: 'resistor', value: '470Ω' }, holes: ['a11', 'bottom-14'] }] },
  ],
};

checkGuide(guide); // [] or sentences: missing holes, holes used twice, parts shorted by the board
stepSvg(guide, 0);
```

A wire can leave the board for something that isn't on it: `holes: ['a5', '@Uno D9']`.

`checkGuide` finds things that can't be put together. To check the connections too, give parts an `id` and list what should be joined:

```ts
checkWiring(guide, [['@Uno D9', 'R1.1'], ['R1.2', 'D1.A'], ['D1.K', '@Uno GND']]); // [] or sentences
```

Neither checks that the circuit itself works or is safe.

### Perfboard

Give the guide a `board`. Every hole is separate, so joints are made underneath, in steps of their own. Those are drawn with the board turned over.

```ts
const guide = {
  title: 'Two resistors in a row',
  board: { kind: 'perfboard', columns: 20, rows: 14 }, // 4 × 6 cm
  steps: [
    { text: 'Fit both resistors.', add: [
      { id: 'R1', part: { kind: 'resistor', value: '1k' }, holes: ['c2', 'c6'] },
      { id: 'R2', part: { kind: 'resistor', value: '1k' }, holes: ['e6', 'e10'] },
    ] },
    { text: 'Turn the board over and join them.', add: [{ part: { kind: 'trace' }, holes: ['c6', 'e6'] }] },
  ],
};
```

A `trace` is bare, so it joins every hole it passes. A `wire` with `under: true` is insulated and joins only its ends. On perfboard, parts are drawn from above at their real size, and `checkGuide` also reports bodies that collide.

### Wiring

List what the board is wired to, and wires run to its pads: `@`, the device's `id`, then the pad.

```ts
devices: [{ id: 'Ring', kind: 'led-ring' }, { id: 'Pump', kind: 'other', name: 'Water pump', pads: ['+', '-'] }],
// in a step
{ part: { kind: 'wire', color: 'yellow' }, holes: ['a8', '@Ring DI'] },
```

Kinds: `led-ring`, `servo`, `toggle-switch`, `panel-button`, `battery-holder` and `other`; `padNames(device)` lists the pads. A wire can also join two devices. Devices are not to scale, and pads may sit elsewhere on yours, so go by the printed names. A label that matches no device is written at the board's edge.

## Having a model write the guide

Send `guidePrompt(board)` as the system prompt and `GUIDE_SCHEMA` as the reply's JSON schema, with the project and parts as your message. Then:

```ts
const { guide, problems } = readGuide(reply, board);
```

`problems` covers both checks, using the circuit the model said it meant. If there are any, send them back and ask again; `experiments/layout.ts` does this with Claude Code.

## Themes

The default, `themes.auto`, follows the page's CSS `color-scheme`. Parts keep their real colours; leads, outlines and the board change.

In React Native there is no CSS, so choose a theme and use `react-native-svg`:

```tsx
<SvgXml xml={partSvg(part, { theme: scheme === 'dark' ? themes.dark : themes.light })} />
```

## Develop

`bun run dev` opens the demo, `bun test` runs the tests, `bun run build` writes `dist`.

The resistor's body outline comes from [wokwi-elements](https://github.com/wokwi/wokwi-elements) (MIT).
