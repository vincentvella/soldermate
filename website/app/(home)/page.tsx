import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { checkGuide, DEVICES, Device, GuideStep, ITEMS, Item, MODULES, Part, PARTS, type Guide } from 'soldermate';

import { Bench } from '@/components/mdx';
import { blink } from '@/lib/blink';
import { repoUrl, storybookUrl } from '@/lib/shared';

const kinds = [PARTS, MODULES, DEVICES, ITEMS].reduce((total, list) => total + Object.keys(list).length, 0);

// A second resistor pushed into a hole that is taken, to show what a check says. The sentence on the page is the real one.
const broken: Guide = { ...blink, steps: [...blink.steps, { text: '', add: [{ part: { kind: 'resistor', value: '1k' }, holes: ['c9', 'c13'] }] }] };

const DRAW = `import { Part } from 'soldermate';

<Part kind="resistor" value="4k7" tolerance={5} />
<Part kind="led" color="red" />
<Part kind="module" name="XIAO ESP32C6" />`;

const GUIDE = `const guide = {
  title: 'Blink an LED',
  steps: [{
    text: 'Push in the LED, long leg on the left.',
    add: [{
      part: { kind: 'led', color: 'red' },
      holes: ['e9', 'e10'],
    }],
  }],
};

<GuideStep guide={guide} step={0} />`;

const CHECK = `checkGuide(guide);

// ${checkGuide(broken)[0]!.replace(/ \([^)]*\)/g, '').replace(', already', ',\n// already')}`;

function Section({ title, lede, children }: { title: string; lede: ReactNode; children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-14">
      <h2 className="mb-3 text-3xl font-semibold tracking-tight">{title}</h2>
      <p className="mb-8 max-w-2xl text-fd-muted-foreground">{lede}</p>
      {children}
    </section>
  );
}

const Button = ({ href, primary, children }: { href: string; primary?: boolean; children: ReactNode }) => (
  <a href={href} className={`rounded-md border px-5 py-2.5 font-medium transition-colors ${primary ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/90' : 'border-fd-border bg-fd-card hover:border-fd-primary'}`}>{children}</a>
);

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-5xl px-4 pt-16 pb-6">
        <h1 className="mb-5 max-w-3xl text-5xl font-semibold tracking-tight text-balance md:text-6xl">Draw the parts. Show how they go together.</h1>
        <p className="mb-8 max-w-2xl text-lg text-fd-muted-foreground">
          soldermate is a set of React components that draw electronic parts, boards and wiring, and turn a circuit into a build guide you can follow step by step, like the leaflet in a model kit.
        </p>
        <div className="mb-8 max-w-sm"><DynamicCodeBlock lang="bash" code="npm install soldermate" /></div>
        <div className="flex flex-wrap gap-3">
          <Button href="/docs/" primary>Get started</Button>
          <Button href={storybookUrl}>Browse every drawing</Button>
        </div>
        <Bench>
          <Part kind="module" name="XIAO ESP32C6" scale={6} />
          <Part kind="resistor" value="4k7" tolerance={5} scale={8} />
          <Part kind="led" color="red" scale={8} />
          <Part kind="electrolytic" value="1000µF" scale={7} />
          <Part kind="chip" name="NE555" pins={8} scale={8} />
          <Part kind="module" name="EC11 encoder" scale={6} />
          <Part kind="buzzer" type="active" scale={6} />
          <Part kind="trimmer" value="10k" scale={8} />
          <Device device={{ id: 'Ring', kind: 'led-ring' }} scale={2.6} />
          <Device device={{ id: 'Servo', kind: 'servo' }} scale={3.4} />
          <Item kind="jst-housing" pins={4} scale={7} />
          <Item kind="screw" diameter={3} length={10} scale={8} />
        </Bench>
      </header>

      <Section title="Ask for a part by what it is" lede={<>Give a resistor its value and the colour bands are right. A 100nF capacitor is marked 104. There are {kinds} kinds of thing to draw, and parts are in millimetres, so any drawn at the same scale fit each other.</>}>
        <DynamicCodeBlock lang="tsx" code={DRAW} />
      </Section>

      <Section title="A guide is plain data" lede="Say what each step adds and which holes it goes in. New parts are solid with their holes ringed, and earlier ones fade back.">
        <div className="grid gap-4 md:grid-cols-3">
          {blink.steps.map((step, i) => (
            <figure key={step.text} className="row-span-2 grid grid-rows-subgrid gap-0">
              <div className="bench !my-0 !items-center !p-4"><GuideStep guide={blink} step={i} scale={6} /></div>
              <figcaption className="pt-3 text-sm"><strong>{i + 1}.</strong> {step.text}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8"><DynamicCodeBlock lang="tsx" code={GUIDE} /></div>
      </Section>

      <Section title="It tells you when a build won’t work out" lede={<>Holes used twice, legs that don’t reach, bodies that collide, wires that join the wrong things: each comes back as a sentence. That also makes it a good partner for a language model, which can write a guide, read what is wrong and try again. <Link className="text-fd-primary underline" href="/docs/models/">How that works</Link>.</>}>
        <DynamicCodeBlock lang="ts" code={CHECK} />
      </Section>

      <Section title="Wherever your React runs" lede="One package, and it follows light and dark by itself.">
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-3">
          <div><dt className="mb-1 font-semibold">Web</dt><dd className="text-fd-muted-foreground">React 18 and 19. No state and no hooks, so it works in server components.</dd></div>
          <div><dt className="mb-1 font-semibold">React Native</dt><dd className="text-fd-muted-foreground">The same components, drawn with react-native-svg. <Link className="text-fd-primary underline" href="/docs/react-native/">Setup</Link>.</dd></div>
          <div><dt className="mb-1 font-semibold">Files and servers</dt><dd className="text-fd-muted-foreground">The same drawings as SVG strings. <Link className="text-fd-primary underline" href="/docs/themes/#svg-files">SVG files</Link>.</dd></div>
        </dl>
        <div className="mt-12 flex flex-wrap gap-3"><Button href="/docs/" primary>Get started</Button><Button href={repoUrl}>GitHub</Button></div>
        <p className="mt-10 max-w-2xl text-sm text-fd-muted-foreground">Drawings show how things go together, not whether a circuit is safe. Below 1.0, so the API can still change.</p>
      </Section>
    </main>
  );
}
