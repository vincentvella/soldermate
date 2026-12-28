# soldermate

React components that draw electronic parts and build guides, like a model kit: loose parts, then numbered steps. In light and dark. See them all in the [Storybook](https://soldermate.vercel.app).

```sh
npm install soldermate
```

```tsx
import { GuideStep, Part } from 'soldermate';

<Part kind="resistor" value="4k7" tolerance={5} /> // yellow, violet, red, gold
<Part kind="ceramic" value="100nF" /> // marked 104
<GuideStep guide={guide} step={0} />
```

Parts: `resistor`, `ceramic`, `electrolytic`, `diode`, `polyfuse`, `led`, `rgb-led`, `photoresistor`, `thermistor`, `buzzer`, `transistor` (TO-92), `power-transistor` (TO-220), `sot23-adapter`, `chip` (DIP, with `socket` if it sits in one), `connector` (pin header, screw terminal or JST XH), `button`, `slide-switch`, `trimmer`, `wire`, `trace`, `module` for the ready-made boards in `MODULES`, and `breakout` for any other small board with one row of pins:

```tsx
<Part kind="breakout" name="BME280" pins={['VCC', 'GND', 'SCL', 'SDA']} size={[15, 12]} /> // mm, along the pins and across
```

Sellers put a breakout's pins in different orders, so copy the names printed on yours.

Some things are on the bench but never in a guide: screws, nuts, washers, heat shrink, cables, supplies and so on. They are in `ITEMS`:

```tsx
<Item kind="screw" diameter={2} length={8} />
<Item kind="plug-cable" pins={4} ends={['jst', 'bare']} />
```

On the web the components have no state or hooks, so they work in server components too.

For a file, a server or a test, `soldermate/static` gives the same drawings as SVG strings: `partSvg(part)`, `itemSvg(item)` and `stepSvg(guide, step)`. It needs `react-dom`.

## Guides

A guide is plain data: each step says what to add and which holes it goes in.

```tsx
const guide = {
  title: 'Light an LED',
  steps: [
    { text: 'Add the LED, flat side on the right.', add: [{ part: { kind: 'led', color: 'red' }, holes: ['e10', 'e11'] }] },
    { text: 'Add the resistor, then connect 5V to a10 and ground to the bottom blue rail.', add: [{ part: { kind: 'resistor', value: '470Ω' }, holes: ['a11', 'bottom-14'] }] },
  ],
};

import { checkGuide } from 'soldermate';

checkGuide(guide); // [] or sentences: missing holes, holes used twice, parts shorted by the board
```

A wire can leave the board for something that isn't on it: `holes: ['a5', '@Uno D9']`.

`checkGuide` finds things that can't be put together. To check the connections too, give parts an `id` and list what should be joined:

```ts
checkWiring(guide, [['@Uno D9', 'R1.1'], ['R1.2', 'D1.A'], ['D1.K', '@Uno GND']]); // [] or sentences
```

Neither checks that the circuit itself works or is safe.

### Boards

`board` is a half-size breadboard when left out.

| `board` | What it is |
| --- | --- |
| `{ kind: 'breadboard', size: 'full' }` | 63 columns; `'half'` has 30, and `'mini'` has 17 and no rails |
| `{ kind: 'perfboard', columns, rows }` | Separate holes, any size up to 26 rows; `brown: true` for phenolic board |
| `{ kind: 'protoboard', name: '7x7 strips' }` | A solder board with holes already joined in strips; the names are in `PROTOBOARDS` |

A protoboard is worked on like a perfboard, below, with fewer joints to make. Its real one has no letters or numbers, so mark column 1 and row a.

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

A `trace` is bare, so it joins every hole it passes. A `wire` with `under: true` is insulated and joins only its ends. The drawing numbers each one and rings the holes to solder, and `underside(guide, step)` lists them in words. On perfboard, parts are drawn from above at their real size, and `checkGuide` also reports bodies that collide.

### Wiring

List what the board is wired to, and wires run to its pads: `@`, the device's `id`, then the pad.

```ts
devices: [{ id: 'Ring', kind: 'led-ring' }, { id: 'Pump', kind: 'other', name: 'Water pump', pads: ['+', '-'] }],
// in a step
{ part: { kind: 'wire', color: 'yellow' }, holes: ['a8', '@Ring DI'] },
```

The kinds are in `DEVICES` (rings, strips, lever connectors, servos, switches, batteries, a LiPo charger, an Arduino Uno and more), plus `other` for a plain box. `<Device device={…} />` draws one alone, and `padNames(device)` lists the pads. A wire can also join two devices. To screw or plug a wire onto a `connector`, give it the same hole as the pin. Devices are not to scale, and pads may sit elsewhere on yours, so go by the printed names. A label that matches no device is written at the board's edge.

## Having a model write the guide

Send `guidePrompt(board)` as the system prompt and `GUIDE_SCHEMA` as the reply's JSON schema, with the project and parts as your message. Then:

```ts
const { guide, problems } = readGuide(reply, board);
```

`problems` covers both checks, using the circuit the model said it meant. If there are any, send them back and ask again; `experiments/layout.ts` does this with Claude Code.

## Having a model choose a drawing

For a parts list or an inventory: give the model `choicePrompt`, the catalogue of everything soldermate draws alone, and `CHOICE_SCHEMA` as the shape of its answer. Then:

```ts
const picture = readChoice(reply); // { part } | { item } | { device } | { board }, or null for "none"
```

It throws, saying why, when the answer isn't in the catalogue. The result is plain JSON, so it can be stored. Draw it with `Part`, `Item` or `Device`, or a board as a `GuideStep` with one empty step; `boardSize(board)` is its size in mm.

## Themes

The default, `themes.auto`, follows the page's CSS `color-scheme`. Parts keep their real colours; leads, outlines and the board change.

In React Native the default follows the phone's light/dark setting. In Expo, that needs `"userInterfaceStyle": "automatic"` in `app.json`; otherwise the app is always told "light". To choose one yourself, pass `theme={themes.light}` or `theme={themes.dark}`. Drawing there goes through `react-native-svg`, which your app must have.

## Add a component

Each kind is one file that holds everything about it: pins, size, which holes it fits, how a model should ask for it, and its drawing as JSX.

| To add | Write | Then list it in |
| --- | --- | --- |
| a part that goes in holes | a `PartDefinition` in `src/parts/` | `src/parts/index.ts` |
| a ready-made board with fixed pins | a `ModuleDefinition` in `src/modules/` | `src/modules/index.ts` |
| a solder board with joined strips | a layout in `PROTOBOARDS` | `src/boards/protoboard.tsx` |
| something wired from off the board | a `DeviceDefinition` in `src/devices/` | `src/devices/index.tsx` |
| anything a guide doesn't place | an `ItemDefinition` in `src/items/` | `src/items/index.ts` |

Then say how to recognise it in `src/choose.ts`, so a model can choose it; types fail until you do (solder boards list themselves, but describe a new one there too).

Types, checks, the parts list and the model's instructions all read from those lists. Draw with the elements from `#svg` (`Rect`, `Path`…) rather than `<rect>`, so the same file works in React Native. Write text with `Label` or `Print` from `src/shapes.tsx`, never `Text`: macOS puts tiny type off-centre. All sizes are in millimetres.

## Develop

`bun run dev` starts Storybook, with a story for everything soldermate can draw (a test checks that), `bun test` runs the tests, `bun run build` writes `dist`.

To release, bump `version` in `package.json` and push to `main`: GitHub runs the checks and publishes it to npm. Other pushes only run the checks.

The resistor's body outline comes from [wokwi-elements](https://github.com/wokwi/wokwi-elements) (MIT).
