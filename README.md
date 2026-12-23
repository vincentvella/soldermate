# small-parts

Draw small electronic parts as SVG, from their value, in light and dark. Then put them on a breadboard, one step at a time.

```ts
import { partSvg, stepSvg, checkGuide } from 'small-parts';

partSvg({ kind: 'resistor', value: '4k7', tolerance: 5 }); // yellow, violet, red, gold
partSvg({ kind: 'ceramic', value: '100nF' }); // marked 104
```

Parts: `resistor`, `ceramic`, `electrolytic`, `diode`, `led`, `transistor` (TO-92), `button` and `wire`. Everything returns an SVG string and there are no dependencies.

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

## Themes

The default, `themes.auto`, follows the page's CSS `color-scheme`. Parts keep their real colours; leads, outlines and the board change.

In React Native there is no CSS, so choose a theme and use `react-native-svg`:

```tsx
<SvgXml xml={partSvg(part, { theme: scheme === 'dark' ? themes.dark : themes.light })} />
```

## Develop

`bun run dev` opens the demo, `bun test` runs the tests, `bun run build` writes `dist`.

The resistor's body outline comes from [wokwi-elements](https://github.com/wokwi/wokwi-elements) (MIT).
