import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { describe, Device, DEVICES, GuideStep, MODULES, Part, partsList, PROTOBOARDS, resistorBands, type Board, type DeviceKind, type Guide, type ModuleName, type PartData, type ProtoboardName } from '../src/index';
import { afterglow } from './afterglow';
import { lamp } from './lamp';

const GUIDES = [lamp, afterglow];

const tray = (value: string): PartData[] => [
  { kind: 'resistor', value, tolerance: 5 },
  { kind: 'resistor', value, tolerance: 1 },
  { kind: 'diode', name: '1N4001' },
  { kind: 'diode', name: '1N4148' },
  { kind: 'wire', color: 'black' },
  { kind: 'ceramic', value: '100nF' },
  { kind: 'electrolytic', value: '100µF 16V' },
  { kind: 'led', color: 'red' },
  { kind: 'led', color: 'white' },
  { kind: 'transistor', name: '2N3904' },
  { kind: 'power-transistor', name: 'IRF520N' },
  { kind: 'sot23-adapter', name: '2N7002' },
  { kind: 'button' },
  { kind: 'chip', name: 'NE555', pins: 8 },
  { kind: 'chip', name: '74AHCT125', pins: 14 },
  { kind: 'chip', name: 'NE555', pins: 8, socket: true },
  { kind: 'rgb-led', common: 'cathode' },
  { kind: 'photoresistor' },
  { kind: 'thermistor', value: '10k' },
  { kind: 'polyfuse', value: '500mA' },
  { kind: 'buzzer', type: 'active' },
  { kind: 'slide-switch' },
  { kind: 'trimmer', value: '10k' },
  { kind: 'breakout', name: 'BME280', pins: ['VCC', 'GND', 'SCL', 'SDA'] },
  { kind: 'breakout', name: 'SSD1306 OLED', pins: ['GND', 'VCC', 'SCL', 'SDA'], size: [27, 27] },
  { kind: 'connector', style: 'screw-terminal', pins: 4 },
  { kind: 'connector', style: 'pin-header', pins: 6 },
  { kind: 'connector', style: 'jst-xh', pins: 3 },
  ...(Object.keys(MODULES) as ModuleName[]).map((name) => ({ kind: 'module' as const, name })),
];

function Parts() {
  const [value, setValue] = useState('4k7');
  return (
    <section>
      <h2>Parts</h2>
      <p>
        <label>Resistor value <input value={value} size={8} onChange={(e) => setValue(e.target.value)} /></label>{' '}
        <output>{resistorBands(value, { tolerance: 5 })?.join(', ') ?? 'No colour code for that value'}</output>
      </p>
      <div className="schemes">
        {['light', 'dark'].map((colorScheme) => (
          <div key={colorScheme} className="tray" style={{ colorScheme }}>
            {tray(value).map((part, i) => <Part key={i} {...part} />)}
          </div>
        ))}
      </div>
    </section>
  );
}

function Devices() {
  return (
    <section>
      <h2>Wired from off the board</h2>
      <div className="tray">
        {(Object.keys(DEVICES) as DeviceKind[]).map((kind) => <Device key={kind} device={{ id: kind, kind }} />)}
      </div>
    </section>
  );
}

const BOARDS: [string, Board][] = [
  ['Full-size breadboard', { kind: 'breadboard', size: 'full' }],
  ['Half-size breadboard', { kind: 'breadboard' }],
  ['Mini breadboard', { kind: 'breadboard', size: 'mini' }],
  ['1 inch perfboard', { kind: 'perfboard', columns: 9, rows: 9 }],
  ...(Object.keys(PROTOBOARDS) as ProtoboardName[]).map((name): [string, Board] => [`Protoboard: ${name}`, { kind: 'protoboard', name }]),
];

function Boards() {
  return (
    <section>
      <h2>Boards</h2>
      <div className="tray">
        {BOARDS.map(([title, board]) => <figure key={title}><GuideStep guide={{ title, board, steps: [{ text: 'Empty' }] }} step={0} scale={5} /><figcaption>{title}</figcaption></figure>)}
      </div>
    </section>
  );
}

function GuideView({ guide }: { guide: Guide }) {
  const [step, setStep] = useState(0);
  return (
    <>
      <ul className="need">
        {partsList(guide).map(({ part, quantity }) => (
          <li key={describe(part)}><Part {...part} scale={4} />{quantity} × {describe(part)}</li>
        ))}
      </ul>
      <div className="step"><GuideStep guide={guide} step={step} /></div>
      <div className="bar">
        <button disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <strong>Step {step + 1} of {guide.steps.length}</strong>
        <button disabled={step === guide.steps.length - 1} onClick={() => setStep(step + 1)}>Next</button>
      </div>
      <p className="text" aria-live="polite">{guide.steps[step]!.text}</p>
    </>
  );
}

function App() {
  const [scheme, setScheme] = useState('light dark');
  const [chosen, setChosen] = useState(0);
  const guide = GUIDES[chosen]!;
  useEffect(() => void (document.documentElement.style.colorScheme = scheme), [scheme]);
  return (
    <>
      <header>
        <h1>sprue</h1>
        <label>Theme{' '}
          <select value={scheme} onChange={(e) => setScheme(e.target.value)}>
            <option value="light dark">System</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
        </label>
      </header>
      <Parts />
      <Devices />
      <Boards />
      <h2>{guide.title}</h2>
      <p>
        <label>Guide{' '}
          <select value={chosen} onChange={(e) => setChosen(Number(e.target.value))}>
            {GUIDES.map((g, i) => <option key={g.title} value={i}>{g.title}</option>)}
          </select>
        </label>
      </p>
      <GuideView key={chosen} guide={guide} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
