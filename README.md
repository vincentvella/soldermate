# soldermate

**Draw electronic parts in React, and show how they go together.**

[Docs](https://soldermate.vercel.app/docs/) · [Every drawing](https://soldermate.vercel.app/storybook/) · [npm](https://www.npmjs.com/package/soldermate)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/bench-dark.svg">
  <img src="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/bench-light.svg" alt="A resistor, an LED, capacitors, a chip, a trimmer, a buzzer, a XIAO board, an LED ring, a servo, a rotary encoder and a screw, all drawn by soldermate">
</picture>

```sh
npm install soldermate
```

```tsx
import { Part } from 'soldermate';

<Part kind="resistor" value="4k7" tolerance={5} /> // works out its own colour bands
<Part kind="led" color="red" />
<Part kind="module" name="XIAO ESP32C6" />
```

## From a circuit to a build guide

Say what each step adds and which holes it goes in. soldermate draws the board as it should look by then, like the leaflet in a model kit.

<table>
  <tr>
    <td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/step-1-dark.svg"><img src="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/step-1-light.svg" alt="A small breadboard with a red LED, its two holes ringed"></picture></td>
    <td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/step-2-dark.svg"><img src="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/step-2-light.svg" alt="The same board with a resistor added and the LED faded"></picture></td>
    <td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/step-3-dark.svg"><img src="https://raw.githubusercontent.com/vincentvella/soldermate/main/assets/step-3-light.svg" alt="The same board with a red and a black wire running to an Arduino Uno"></picture></td>
  </tr>
  <tr>
    <td valign="top"><b>1.</b> Push in the LED, long leg on the left.</td>
    <td valign="top"><b>2.</b> Add the 470Ω resistor, either way round.</td>
    <td valign="top"><b>3.</b> Run two wires to the Arduino: red to pin 9, black to ground.</td>
  </tr>
</table>

```tsx
const guide = {
  title: 'Blink an LED',
  board: { kind: 'breadboard', size: 'mini' },
  steps: [
    { text: 'Push in the LED, long leg on the left.', add: [{ part: { kind: 'led', color: 'red' }, holes: ['e9', 'e10'] }] },
    { text: 'Add the 470Ω resistor, either way round.', add: [{ part: { kind: 'resistor', value: '470Ω' }, holes: ['c5', 'c9'] }] },
  ],
};

<GuideStep guide={guide} step={0} />
```

## What you get

- **[Over 80 kinds of drawing](https://soldermate.vercel.app/docs/drawings/)**, from resistors and chips to a Raspberry Pi. Parts are in millimetres, so they fit the boards and each other.
- **[Breadboards, perfboard and strip boards](https://soldermate.vercel.app/docs/boards/)**, including the side you solder on, turned over and numbered.
- **[Checks](https://soldermate.vercel.app/docs/checking/)** that say in plain sentences when a hole is used twice, a leg won't reach or a wire joins the wrong things.
- **[Prompts and schemas for a language model](https://soldermate.vercel.app/docs/models/)**, so it can write a guide, read what is wrong with it and try again.
- **[React Native](https://soldermate.vercel.app/docs/react-native/)** as well as the web, and **[plain SVG files](https://soldermate.vercel.app/docs/themes/#svg-files)**.
- **Light and dark**, following the page or the phone.

Drawings show how things go together. They don't tell you whether a circuit works or is safe.

## Contributing

Each part is one file, so a new one is a good first change: [how to add a drawing](https://soldermate.vercel.app/docs/contributing/). `bun install`, then `bun run dev` for the Storybook and `bun test` for the tests.

soldermate is below 1.0, so its API can still change.

## License

[MIT](LICENSE). The resistor's outline comes from [wokwi-elements](https://github.com/wokwi/wokwi-elements); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
