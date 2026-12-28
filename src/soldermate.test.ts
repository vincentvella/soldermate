import { expect, test } from 'bun:test';

import { afterglow } from '../stories/afterglow';
import { lamp } from '../stories/lamp';
import { blink, blinkNets } from '../website/lib/blink';
import { boardSize, CHOICE_SCHEMA, choicePrompt, guidePrompt, readChoice, readGuide, ceramicCode, checkGuide, checkWiring, describe, describeItem, DEVICES, GUIDE_SCHEMA, ITEMS, MODULES, PARTS, partsList, pinNames, resistorBands, PROTOBOARDS, themes, underside, type Board, type DeviceKind, type Guide, type ModuleName, type PartData as Part, type ProtoboardName } from './index';
import { itemSvg, partSvg, stepSvg } from './static';

const bands = (...args: Parameters<typeof resistorBands>) => resistorBands(...args)?.join(' ') ?? null;

test('resistor bands, however the value is written', () => {
  for (const v of ['10kΩ', '10K ohm', '10k', '10kΩ 5%']) expect(bands(v)).toBe('brown black orange');
  expect(bands('4k7')).toBe('yellow violet red');
  expect(bands('220R')).toBe('red red brown');
  expect(bands('4.7Ω')).toBe('yellow violet gold');
  expect(bands('4.99k')).toBe('yellow white white brown'); // needs a third digit
  expect(bands('0')).toBe('black');
  expect(bands('10k', { tolerance: 5 })).toBe('brown black orange gold');
  expect(bands('10k', { tolerance: 1 })).toBe('brown black black red brown');
  expect(bands('10k', { digits: 3 })).toBe('brown black black red');
  for (const v of ['10mΩ', '', '10kΩ linear']) expect(bands(v)).toBeNull();
});

test('ceramic codes', () => {
  for (const v of ['100nF', '0.1uF', '0.1µF', '100n', '104']) expect(ceramicCode(v)).toBe('104');
  expect(ceramicCode('4n7')).toBe('472');
  expect(ceramicCode('22pF')).toBe('22');
  expect(ceramicCode('100pF')).toBe('101');
  for (const v of ['', 'big', '0pF', '1.234nF']) expect(ceramicCode(v)).toBeNull();
});

test('a part draws itself without leaking markup from its label', () => {
  const svg = partSvg({ kind: 'transistor', name: '"><script>' }, { theme: themes.dark });
  expect(svg).not.toContain('<script');
  expect(svg).not.toContain('light-dark');
  expect(partSvg({ kind: 'led', color: 'red' })).toContain('light-dark(');
});

test('the demo guides go together and every step draws', () => {
  for (const guide of [afterglow, lamp]) {
    expect(checkGuide(guide)).toEqual([]);
    guide.steps.forEach((_, i) => expect(stepSvg(guide, i)).not.toMatch(/NaN|undefined|Infinity/));
  }
  expect(checkWiring(lamp, [
    ['U1.5V', 'C1.+', '@Ring 5V'], ['U1.GND', 'C1.-', 'E1.C', 'E1.SW1', '@Ring GND'], ['U1.D6', 'R1.1'], ['R1.2', '@Ring DI'],
    ['U1.D1', 'E1.B'], ['U1.D2', 'E1.A'], ['U1.D3', 'E1.SW2'],
  ])).toEqual([]);
  expect(() => stepSvg(afterglow, 99)).toThrow(RangeError);
  expect(partsList(afterglow).find((p) => describe(p.part) === 'red jumper wire')?.quantity).toBe(2);
});

test('checkGuide reports what cannot be built', () => {
  const wire: Part = { kind: 'wire', color: 'red' };
  const check = (...holes: string[][]) => checkGuide({ title: 't', steps: [{ text: '', add: holes.map((h) => ({ part: wire, holes: h })) }] } satisfies Guide);
  expect(check(['a1', 'a2'])).toEqual([]);
  expect(check(['e5', 'f5'])).toEqual([]); // the gap separates them
  expect(check(['a1', 'k9'])[0]).toContain('not on the board');
  expect(check(['a1', 'a31'])[0]).toContain('not on the board');
  expect(check(['a1', 'e1'])[0]).toContain('same connected row');
  expect(check(['top+1', 'top+9'])[0]).toContain('same connected row');
  expect(check(['a1', 'a2'], ['a1', 'a3'])[0]).toContain('already taken');
  expect(check(['a1'])[0]).toContain('needs 2 holes');
});

const build = (...add: Guide['steps'][number]['add'] & {}): Guide => ({ title: 't', steps: [{ text: '', add }] });

test('checkGuide reports parts that do not fit their holes', () => {
  const fits = (part: Part, ...holes: string[]) => checkGuide(build({ part, holes })).length === 0;
  expect(fits({ kind: 'button' }, 'f5', 'e5', 'f7', 'e7')).toBe(true);
  expect(fits({ kind: 'button' }, 'f5', 'e5', 'f8', 'e8')).toBe(false);
  expect(fits({ kind: 'resistor', value: '1k' }, 'a1', 'a4')).toBe(true);
  expect(fits({ kind: 'resistor', value: '1k' }, 'a1', 'a2')).toBe(false);
  expect(fits({ kind: 'led', color: 'red' }, 'a1', 'a9')).toBe(false);
  expect(fits({ kind: 'transistor', name: 'x' }, 'a3', 'a2', 'a1')).toBe(true);
  expect(fits({ kind: 'transistor', name: 'x' }, 'a1', 'a2', 'a4')).toBe(false);
  expect(fits({ kind: 'wire', color: 'red' }, 'a1', '@Uno D9')).toBe(true);
  expect(fits({ kind: 'led', color: 'red' }, 'a1', '@Uno D9')).toBe(false);
});

test('checkWiring compares the board with the circuit', () => {
  const guide = build(
    { part: { kind: 'wire', color: 'red' }, holes: ['a1', '@Uno D9'] },
    { id: 'R1', part: { kind: 'resistor', value: '220' }, holes: ['b1', 'b5'] },
    { id: 'D1', part: { kind: 'led', color: 'red' }, holes: ['c5', 'c6'] },
    { part: { kind: 'wire', color: 'black' }, holes: ['a6', 'bottom-6'] },
    { part: { kind: 'wire', color: 'black' }, holes: ['bottom-9', '@Uno GND'] },
  );
  const right = [['@Uno D9', 'R1.1'], ['R1.2', 'D1.A'], ['D1.K', '@Uno GND']];
  expect(checkGuide(guide)).toEqual([]);
  expect(checkWiring(guide, right)).toEqual([]);
  expect(stepSvg(guide, 0)).toContain('>Uno D9<');
  expect(checkWiring(guide, [right[0]!, ['R1.2', 'D1.K'], ['D1.A', '@Uno GND']]).join()).toContain('should connect to');
  expect(checkWiring(guide, [['@Uno D9', 'R1.1'], ['R1.2'], ['D1.A'], right[2]!]).join()).toContain('should be separate');
  expect(checkWiring(guide, right.slice(1)).join()).toContain('is not in the circuit');
  expect(checkWiring(guide, [...right, ['C1.+']])[0]).toContain('not in the guide');
  // A button joins each column's pair, and only pressing joins the two.
  const button = build({ id: 'S1', part: { kind: 'button' }, holes: ['f5', 'e5', 'f7', 'e7'] }, { part: { kind: 'wire', color: 'red' }, holes: ['j5', '@A'] }, { part: { kind: 'wire', color: 'red' }, holes: ['a5', '@B'] });
  expect(checkWiring(button, [['S1.1', '@A', '@B'], ['S1.2']])).toEqual([]);
});

const perf = (...steps: Guide['steps'][number]['add'][]): Guide => ({ title: 't', board: { kind: 'perfboard', columns: 20, rows: 14 }, steps: steps.map((add) => ({ text: '', add })) });
const xiao = (column: number) => [...'nmlkjih'].map((r) => r + column).concat([...'nmlkjih'].map((r) => r + (column + 6)));
const resistor: Part = { kind: 'resistor', value: '330Ω' };

test('perfboard: joints are made by traces and wires beneath', () => {
  const parts = [{ id: 'R1', part: resistor, holes: ['c2', 'c6'] }, { id: 'R2', part: resistor, holes: ['e6', 'e10'] }];
  const joined = perf(parts, [{ part: { kind: 'trace' }, holes: ['c6', 'e6'] }]);
  expect(checkGuide(joined)).toEqual([]);
  expect(checkWiring(joined, [['R1.2', 'R2.1']])).toEqual([]);
  expect(checkWiring(perf(parts), [['R1.2', 'R2.1']])[0]).toContain('should connect to');
  // A trace joins every hole it passes; an insulated wire only its ends.
  const over = (part: Part) => checkWiring(perf([...parts, { id: 'R3', part: resistor, holes: ['d6', 'd9'] }], [{ part, holes: ['c6', 'e6'] }]), [['R1.2', 'R2.1'], ['R3.1']]);
  expect(over({ kind: 'trace' })[0]).toContain('should be separate');
  expect(over({ kind: 'wire', color: 'red', under: true })).toEqual([]);
  expect(stepSvg(joined, 1)).toContain('underside');
  expect(stepSvg(joined, 1)).not.toMatch(/NaN|undefined/);
});

test('perfboard: checkGuide knows what fits', () => {
  const problems = (...steps: Parameters<typeof perf>) => checkGuide(perf(...steps)).join();
  const board = (column: number) => ({ part: { kind: 'module', name: 'XIAO ESP32C6' } as Part, holes: xiao(column) });
  expect(problems([board(2)])).toBe('');
  expect(stepSvg(perf([board(2)]), 0)).not.toMatch(/NaN|undefined/);
  expect(problems([{ ...board(2), holes: xiao(8).slice(0, 7).concat(xiao(2).slice(0, 7)) }])).toContain('mirrored');
  expect(problems([{ ...board(2), holes: xiao(2).slice(0, 7).concat(xiao(3).slice(7)) }])).toContain('spaced as on the real part');
  expect(problems([board(2), board(6)])).toContain('bumps into');
  expect(problems([board(2), { part: resistor, holes: ['j7', 'j18'] }])).toContain('sits on top of a hole');
  expect(problems([{ part: { kind: 'electrolytic', value: '1000µF', diameter: 10 }, holes: ['e5', 'e7'] }, { part: resistor, holes: ['f7', 'f16'] }])).toContain('sits on top of a hole');
  expect(problems([{ part: { kind: 'electrolytic', value: '1000µF', diameter: 10 }, holes: ['e5', 'e7'] }, { part: resistor, holes: ['g8', 'g12'] }])).toBe(''); // the can is round
  expect(problems([{ part: { kind: 'trace' }, holes: ['a1', 'c3'] }])).toContain('must run straight');
  expect(problems([{ part: resistor, holes: ['a1', 'a5'] }, { part: { kind: 'trace' }, holes: ['a5', 'b5'] }])).toContain('both sides');
  expect(checkGuide(build({ part: { kind: 'trace' }, holes: ['a1', 'a2'] }))[0]).toContain('only a perfboard');
});

test('a module with uneven pin rows is centred between them', () => {
  const at = [[0, 0], [0, 1], [0, 2], [6, 2], [6, 0]].map(([x, y]) => ({ x: x! * 2.54, y: y! * 2.54 }));
  const { x, w } = PARTS.module.footprint({ kind: 'module', name: 'EC11 encoder' }, at).boxes[0]!;
  expect(x + w / 2).toBeCloseTo(3 * 2.54);
});

test('wires run to pads on devices', () => {
  const wire = (...holes: string[]) => ({ part: { kind: 'wire', color: 'red' } as Part, holes });
  const guide = (devices: Guide['devices'], ...add: ReturnType<typeof wire>[]): Guide => ({ ...perf(add), devices });
  const ring = { id: 'Ring', kind: 'led-ring' } as const;
  const good = guide([ring, { id: 'Ring B', kind: 'led-ring' }], wire('a3', '@Ring DI'), wire('@Ring DO', '@Ring B DI'));
  expect(checkGuide(good)).toEqual([]);
  expect(checkWiring(good, [['@Ring DO', '@Ring B DI'], ['@Ring DI']])).toEqual([]);
  expect(stepSvg(good, 0)).not.toMatch(/NaN|undefined|Infinity/);
  expect(checkGuide(guide([ring], wire('a3', '@Ring DIN'))).join()).toContain('it has 5V, GND, DI, DO');
  expect(checkGuide(guide([ring], wire('a3', '@Uno D9')))).toEqual(['Ring is listed as a device but nothing is wired to it']);
  expect(checkGuide(guide([ring], wire('@Ring DO', '@Uno D9'))).join()).toContain('unless both are pads');
  // Labels for things that aren't listed still work.
  expect(stepSvg(guide([ring], wire('a3', '@Ring DI'), wire('a9', '@Uno D9')), 0)).toContain('>Uno D9<');
});

test('readGuide turns a model reply into a guide, or says what is wrong', () => {
  const board = { kind: 'breadboard' } as const;
  const r1 = { id: 'R1', kind: 'resistor', value: '1k metal film', size: null, color: null, holes: ['a1', 'a5'] };
  const reply = (add: object[], nets: string[][] = []) => ({ title: 't', devices: [], nets, steps: [{ text: 's', add }] });
  const good = readGuide(reply([r1]), board);
  expect(good.problems).toEqual([]);
  expect(describe(good.guide.steps[0]!.add![0]!.part)).toContain('brown, black, black, brown');
  expect(readGuide(reply([r1], [['R1.1', 'R1.2']]), board).problems[0]).toContain('should connect');
  expect(readGuide(reply([{ ...r1, kind: 'led', color: 'pink' }]), board).problems[0]).toContain('color must be one of');
  expect(() => readGuide({ nope: 1 }, board)).toThrow('not a guide');
  for (const b of [board, { kind: 'breadboard', size: 'mini' }, { kind: 'perfboard', columns: 20, rows: 14 }, { kind: 'protoboard', name: '7x7 strips' }] satisfies Board[]) expect(guidePrompt(b)).not.toMatch(/undefined|\[object/);
});

test('every device, module and connector draws in a guide', () => {
  for (const kind of Object.keys(DEVICES) as DeviceKind[]) {
    const pads = DEVICES[kind].pads.map((p) => p.name);
    expect(new Set(pads).size).toBe(pads.length);
    const guide: Guide = { ...perf(pads.slice(0, 20).map((pad, i) => ({ part: { kind: 'wire', color: 'red' } as Part, holes: [`a${i + 1}`, `@X ${pad}`] }))), devices: [{ id: 'X', kind }] };
    expect(checkGuide(guide)).toEqual([]);
    expect(stepSvg(guide, 0)).not.toMatch(/NaN|undefined|Infinity/);
  }
  for (const name of Object.keys(MODULES) as ModuleName[]) expect(partSvg({ kind: 'module', name })).not.toMatch(/NaN|undefined/);
});

test('chips, connectors, TO-220 and adapters', () => {
  const fits = (part: Part, ...holes: string[]) => checkGuide(build({ part, holes })).join();
  const timer: Part = { kind: 'chip', name: 'NE555', pins: 8 };
  expect(fits(timer, 'e5', 'e6', 'e7', 'e8', 'f8', 'f7', 'f6', 'f5')).toBe('');
  expect(fits(timer, 'f5', 'f6', 'f7', 'f8', 'e8', 'e7', 'e6', 'e5')).toContain('mirrored');
  expect(fits(timer, 'e5', 'e6', 'e7', 'e8', 'g8', 'g7', 'g6', 'g5')).toContain('two straight rows');
  expect(pinNames(timer)).toHaveLength(8);

  const fet: Part = { kind: 'power-transistor', name: 'IRF520N' };
  const problems = (...add: Parameters<typeof build>) => checkGuide(perf(add)).join();
  expect(problems({ part: fet, holes: ['e5', 'e6', 'e7'] })).toBe('');
  expect(problems({ part: fet, holes: ['e5', 'd5', 'c5'] })).toBe(''); // turned
  expect(problems({ part: fet, holes: ['e5', 'e6', 'e8'] })).toContain('straight line');
  // The tab side reaches one row back (up, here); the front does not.
  const beside = (row: string) => problems({ part: fet, holes: ['e5', 'e6', 'e7'] }, { part: resistor, holes: [`${row}6`, `${row}10`] });
  expect(beside('f')).toContain('IRF520N');
  expect(beside('c')).toBe('');

  // A wire goes onto a connector's pin, once, and joins what the pin joins.
  const terminal = { id: 'J1', part: { kind: 'connector', style: 'screw-terminal', pins: 2 } as Part, holes: ['c5', 'c6'] };
  const lead = (hole: string, pad: string) => ({ part: { kind: 'wire', color: 'red' } as Part, holes: [hole, pad] });
  const good = perf([terminal, lead('c5', '@Strip +'), lead('c6', '@Strip -')]);
  expect(checkGuide(good)).toEqual([]);
  expect(checkWiring(good, [['J1.1', '@Strip +'], ['J1.2', '@Strip -']])).toEqual([]);
  expect(problems(terminal, lead('c5', '@A'), lead('c5', '@B'))).toContain('already taken');
  expect(problems({ id: 'R1', part: resistor, holes: ['c1', 'c5'] }, lead('c5', '@A'))).toContain('already taken');
  expect(problems(terminal, { part: resistor, holes: ['d5', 'd9'] })).toContain('screw terminal');
  expect(fits({ kind: 'connector', style: 'jst-xh', pins: 7 }, 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7')).toContain('more than 6');
});

test('the Pro Micro body reaches further out at its USB end', () => {
  const at = MODULES['Pro Micro'].pins.map((p) => ({ x: p.x * 2.54, y: p.y * 2.54 }));
  const box = (pins: typeof at) => PARTS.module.footprint({ kind: 'module', name: 'Pro Micro' }, pins).boxes[0]!;
  expect(-box(at).y).toBeCloseTo(3.8, 1);
  const turned = at.map(({ x, y }) => ({ x: -y, y: x })); // a quarter turn clockwise: USB on the right
  expect(box(turned).x + box(turned).w).toBeCloseTo(3.8, 1);
});

test('breadboards come in three sizes', () => {
  const check = (size: 'full' | 'mini', ...holes: string[]) => checkGuide({ ...build({ part: { kind: 'wire', color: 'red' }, holes }), board: { kind: 'breadboard', size } }).join();
  expect(check('full', 'a63', 'top+63')).toBe('');
  expect(check('full', 'a63', 'a64')).toContain('a64, which is not on the board');
  expect(check('mini', 'a1', 'j17')).toBe('');
  expect(check('mini', 'a1', 'top+1')).toContain('not on the board'); // no rails
});

test('protoboards are joined in strips, and soldered', () => {
  const on = (name: ProtoboardName, ...steps: Guide['steps'][number]['add'][]): Guide => ({ ...perf(...steps), board: { kind: 'protoboard', name } });
  const wire = (...holes: string[]) => ({ part: { kind: 'wire', color: 'red' } as Part, holes });
  const problems = (...args: Parameters<typeof on>) => checkGuide(on(...args)).join();
  for (const name of Object.keys(PROTOBOARDS) as ProtoboardName[]) {
    expect(problems(name, [wire('a1', 'b1')])).toBe('');
    expect(stepSvg(on(name, [wire('a1', 'b1')], [{ part: { kind: 'trace' }, holes: ['a1', 'b1'] }]), 1)).not.toMatch(/NaN|undefined|Infinity/);
  }
  expect(problems('4x4 strips', [wire('a1', 'a4')])).toContain('same connected row');
  // The 7x7 one's strips stop at the middle, where there is a screw hole.
  expect(problems('7x7 strips', [wire('a3', 'a5')])).toBe('');
  expect(problems('7x7 strips', [wire('a5', 'a7')])).toContain('same connected row');
  expect(problems('7x7 strips', [wire('d3', 'a1')])).toContain('d3, which is not on the board');
  const big = 'solderable breadboard';
  expect(problems(big, [wire('f1', 'f37')])).toContain('same connected row');
  expect(problems(big, [wire('b2', 'e2')])).toContain('same connected row');
  expect(problems(big, [wire('e2', 'g2')])).toBe('');
  expect(problems(big, [{ part: { kind: 'chip', name: 'NE555', pins: 8 }, holes: ['e5', 'e6', 'e7', 'e8', 'g8', 'g7', 'g6', 'g5'] }])).toBe('');
  expect(problems(big, [{ part: { kind: 'button' }, holes: ['g5', 'e5', 'g7', 'e7'] }])).toBe('');
  // The strip joins two legs, and a trace joins two strips.
  const led = on(big, [{ id: 'R1', part: resistor, holes: ['b1', 'b5'] }, { id: 'R2', part: resistor, holes: ['c5', 'c9'] }, { id: 'R3', part: resistor, holes: ['h9', 'h13'] }], [{ part: { kind: 'trace' }, holes: ['e9', 'g9'] }]);
  expect(checkGuide(led)).toEqual([]);
  expect(checkWiring(led, [['R1.2', 'R2.1'], ['R2.2', 'R3.1']])).toEqual([]);
});

test('a device above the board is turned round, not mirrored', () => {
  const wire = (hole: string, pad: string) => ({ part: { kind: 'wire', color: 'red' } as Part, holes: [hole, `@Pi ${pad}`] });
  const ends = (row: string) => {
    const guide: Guide = { ...perf([wire(`${row}5`, '3V3'), wire(`${row}9`, 'GPIO26')]), devices: [{ id: 'Pi', kind: 'raspberry-pi' }] };
    return [...stepSvg(guide, 0).matchAll(/d="M[^"]*V[^"]*C[^"]* ([-\d.]+) [-\d.]+"/g)].map((m) => Number(m[1]));
  };
  const [below, above] = [ends('a'), ends('n')];
  expect(below.at(-1)!).toBeGreaterThan(below[0]!); // pin 1 is on the left with the header at the top
  expect(above.at(-1)!).toBeLessThan(above[0]!);
});

test('a breakout takes its pins from its own printed names', () => {
  const board = { kind: 'perfboard', columns: 20, rows: 14 } as const;
  const read = (over: object, b: Board = board) => readGuide({ title: 't', devices: [], nets: [], steps: [{ text: 's', add: [{ id: 'U1', kind: 'breakout', value: 'BME280', size: '15x12', color: null, pins: ['VCC', 'GND', 'SCL', 'SDA'], holes: ['c5', 'c6', 'c7', 'c8'], ...over }] }] }, b);
  const { guide, problems } = read({});
  expect(problems).toEqual([]);
  const { part } = guide.steps[0]!.add![0]!;
  expect(pinNames(part)).toEqual(['VCC', 'GND', 'SCL', 'SDA']);
  expect(describe(part)).toContain('go by the printed names');
  expect(stepSvg(guide, 0)).not.toMatch(/NaN|undefined/);
  for (const over of [{ pins: null }, { pins: ['VCC'] }, { size: 'big' }, { size: '3x12' }, { size: '15x900' }]) expect(read(over).problems[0]).toContain('U1');
  // It reaches up from pins that run left to right, and down from pins that run right to left.
  const beside = (row: string, holes: string[]) => checkGuide(perf([{ part, holes }, { part: resistor, holes: [`${row}4`, `${row}9`] }])).join();
  expect(beside('i', ['g5', 'g6', 'g7', 'g8'])).toContain('BME280');
  expect(beside('e', ['g5', 'g6', 'g7', 'g8'])).toBe('');
  expect(beside('e', ['g8', 'g7', 'g6', 'g5'])).toContain('BME280');
});

test('controllers plug in across the gap where the prompt says', () => {
  const lines = [...guidePrompt({ kind: 'breadboard' }).matchAll(/^  "([^"]+)".*?: ([a-j])1 to [a-j](\d+) are .*?; then ([a-j])1 to/gm)];
  expect(lines.map((l) => l[1])).toEqual(['XIAO ESP32C6', 'Raspberry Pi Pico', 'Arduino Nano', 'ESP32 DevKitC', 'Pro Micro', 'Elite-C', 'nice!nano']);
  for (const [, name, low, count, high] of lines) {
    const holes = [low!, high!].flatMap((row) => Array.from({ length: Number(count) }, (_, i) => `${row}${i + 1}`));
    expect(checkGuide(build({ part: { kind: 'module', name: name as ModuleName }, holes }))).toEqual([]);
  }
});

test('small basics fit and draw, standing or seen from above', () => {
  const row = ['a5', 'a6', 'a7', 'a8'];
  const cases: [Part, string[], string[]][] = [
    [{ kind: 'photoresistor' }, ['a5', 'a7'], ['a5', 'a9']],
    [{ kind: 'thermistor', value: '10k' }, ['a5', 'a7'], ['a5', 'a9']],
    [{ kind: 'polyfuse', value: '500mA' }, ['a5', 'a7'], ['a5', 'a9']],
    [{ kind: 'rgb-led', common: 'cathode' }, row, ['a5', 'a6', 'a7', 'a9']],
    [{ kind: 'buzzer', type: 'active' }, ['c5', 'c8'], ['c5', 'c7']],
    [{ kind: 'slide-switch' }, row.slice(0, 3), ['a5', 'a7', 'a9']],
    [{ kind: 'trimmer', value: '10k' }, row.slice(0, 3), ['a5', 'a7', 'a9']],
  ];
  for (const [part, good, bad] of cases) {
    for (const make of [build, (...add: Parameters<typeof build>) => perf(add)]) {
      expect(checkGuide(make({ part, holes: good }))).toEqual([]);
      expect(checkGuide(make({ part, holes: bad })).join()).toContain('needs');
      expect(stepSvg(make({ part, holes: good }), 0)).not.toMatch(/NaN|undefined/);
    }
  }
  // A socket is wider than the chip in it.
  const chip = (socket: boolean) => checkGuide(perf([{ part: { kind: 'chip', name: 'NE555', pins: 8, ...(socket && { socket }) }, holes: ['e5', 'e6', 'e7', 'e8', 'h8', 'h7', 'h6', 'h5'] }, { part: { kind: 'trimmer', value: '10k' }, holes: ['i5', 'i6', 'i7'] }])).join();
  expect(chip(false)).toBe('');
  expect(chip(true)).toContain('in a socket');
});

test('a converter joins its own IN- and OUT-', () => {
  const wire = (...holes: string[]) => ({ part: { kind: 'wire', color: 'black' } as Part, holes });
  const guide: Guide = { ...perf([wire('a3', '@Boost IN-'), wire('a9', '@Boost OUT-'), wire('a12', '@Boost IN+')]), devices: [{ id: 'Boost', kind: 'voltage-converter' }] };
  expect(checkGuide(guide)).toEqual([]);
  expect(checkWiring(guide, [['@Boost IN-', '@Boost OUT-'], ['@Boost IN+']])).toEqual([]);
  expect(checkWiring(guide, [['@Boost IN-'], ['@Boost OUT-'], ['@Boost IN+']])[0]).toContain('should be separate');
});

test('a lever connector joins its wires, and a strip its two ends', () => {
  const wire = (...holes: string[]) => ({ part: { kind: 'wire', color: 'red' } as Part, holes });
  const guide: Guide = {
    ...build(wire('bottom+5', '@Plus 1'), wire('@USB 5V', '@Plus 2'), wire('@Strip V+', '@Plus 3'), wire('@Strip END V+', '@Plus 4'), wire('bottom-7', '@USB GND'), wire('bottom-9', '@Strip END GND')),
    devices: [{ id: 'Plus', kind: 'lever-connector' }, { id: 'USB', kind: 'usb-cable' }, { id: 'Strip', kind: 'addressable-strip' }],
  };
  expect(checkGuide(guide)).toEqual([]);
  const plus = ['@USB 5V', '@Strip V+', '@Strip END V+', '@Plus 1', '@Plus 2', '@Plus 3', '@Plus 4'];
  expect(checkWiring(guide, [plus, ['@USB GND', '@Strip END GND']])).toEqual([]);
  expect(checkWiring(guide, [plus.slice(1), ['@USB 5V'], ['@USB GND', '@Strip END GND']]).join()).toContain('should be separate');
});

test('a tall part in the top rail is drawn whole, clear of the devices above', () => {
  const can = { part: { kind: 'electrolytic', value: '1000µF 16V', diameter: 10, height: 16 } as Part, holes: ['top+18', 'top-16'] };
  const lead = { part: { kind: 'wire', color: 'red' } as Part, holes: ['top+4', '@USB 5V'] };
  const top = (guide: Guide) => Number(stepSvg(guide, 0).match(/viewBox="[-\d.]+ ([-\d.]+)/)![1]);
  const canTop = (guide: Guide) => Math.min(...[...stepSvg(guide, 0).matchAll(/<rect x="[-\d.]+" y="([-\d.]+)" width="10" height="16"/g)].map((m) => Number(m[1])));
  expect(canTop(build(can))).toBeGreaterThan(top(build(can)));
  const withUsb = (...add: Parameters<typeof build>): Guide => ({ ...build(...add), devices: [{ id: 'USB', kind: 'usb-cable' }] });
  expect(top(withUsb(lead, can))).toBeLessThan(top(withUsb(lead)) - 10);
  expect(top(build({ part: resistor, holes: ['a4', 'a10'] }))).toBe(top(build({ part: resistor, holes: ['c4', 'c10'] })));
});

test('an underside step lists each run and where to solder it', () => {
  const guide = perf(
    [{ id: 'R1', part: resistor, holes: ['c2', 'c6'] }, { id: 'R2', part: resistor, holes: ['e6', 'e10'] }],
    [{ part: { kind: 'trace' }, holes: ['c6', 'f6', 'f9'] }, { part: { kind: 'wire', color: 'red', under: true }, holes: ['c2', 'e10'] }],
  );
  expect(checkGuide(guide)).toEqual([]);
  const [track, wire] = underside(guide, 1);
  expect(track!.path).toEqual(['c6', 'd6', 'e6', 'f6', 'f7', 'f8', 'f9']); // in order, round the corner
  expect(track!.text).toBe('bare wire from c6 to f6 to f9. Solder at c6, e6, f6 and f9.'); // not d6, f7 or f8: nothing is there
  expect(wire!.text).toBe('red insulated wire from c2 to e10. Solder only its two ends.');
  expect(underside(guide, 0)).toEqual([]);
  // Two runs that only cross are joined there, in the same step or a later one.
  const trace = (...holes: string[]) => ({ part: { kind: 'trace' } as Part, holes });
  expect(underside(perf([trace('d2', 'd6'), trace('b4', 'f4')]), 0).map((j) => j.solder)).toEqual([['d2', 'd4', 'd6'], ['b4', 'd4', 'f4']]);
  expect(underside(perf([trace('d2', 'd6')], [trace('b4', 'f4')]), 1)[0]!.solder).toEqual(['b4', 'd4', 'f4']);
  const svg = stepSvg(guide, 1);
  expect(svg).toContain('>1</text>');
  expect(svg).toContain('>2</text>');
  expect(svg).not.toMatch(/NaN|undefined|Infinity/);
});

test('labels are set large and shrunk, since macOS misplaces tiny type', () => {
  const sizes = [partSvg({ kind: 'transistor', name: 'TMP36' }), stepSvg(lamp, 0), stepSvg(afterglow, 0)].flatMap((svg) => [...svg.matchAll(/<text[^>]*font-size="([\d.]+)"/g)].map((m) => Number(m[1])));
  expect(sizes.length).toBeGreaterThan(50);
  expect(Math.min(...sizes)).toBeGreaterThan(20);
});

test('items draw at their own size and are never offered to a guide', () => {
  expect(ITEMS.screw.size({ kind: 'screw', diameter: 2, length: 8 })).toEqual([10, 3.8]);
  expect(describeItem({ kind: 'jumper-wires', ends: 'male-female' })).toBe('male-to-female jumper wires');
  const label = itemSvg({ kind: 'wall-adapter', label: '"><script>' });
  expect(label).not.toContain('<script');
  for (const length of [1, 4, 30]) for (const diameter of [1.6, 2, 5]) expect(itemSvg({ kind: 'screw', diameter, length })).not.toMatch(/NaN|undefined|Infinity/);
  const offered = JSON.stringify(GUIDE_SCHEMA) + guidePrompt({ kind: 'breadboard' });
  for (const kind of ['heat-shrink', 'wall-adapter', 'jst-housing']) expect(offered).not.toContain(kind);
});

const choose = (kind: string, rest: object = {}) => readChoice({ kind, value: null, size: null, color: null, pins: null, ...rest });

test('a model can choose anything drawn alone, and gets it as asked for', () => {
  expect(choose('resistor', { value: '10kΩ metal film' })).toEqual({ part: { kind: 'resistor', value: '10kΩ metal film', digits: 3 } });
  expect(choose('chip', { value: 'NE555', pins: 8 })).toEqual({ part: { kind: 'chip', name: 'NE555', pins: 8 } });
  expect(choose('connector', { value: 'jst-xh', pins: 3 })).toEqual({ part: { kind: 'connector', style: 'jst-xh', pins: 3 } });
  expect(choose('led', { color: 'Red' })).toEqual({ part: { kind: 'led', color: 'red' } });
  expect(choose('screw', { size: 'M3×10mm' })).toEqual({ item: { kind: 'screw', diameter: 3, length: 10 } });
  expect(choose('plug-cable', { value: 'jst to bare', pins: 2 })).toEqual({ item: { kind: 'plug-cable', pins: 2, ends: ['jst', 'bare'] } });
  expect(choose('servo')).toEqual({ device: 'servo' });
  expect(choose('perfboard', { size: '24x18', color: 'brown' })).toEqual({ board: { kind: 'perfboard', columns: 24, rows: 18, brown: true } });
  expect(choose('none')).toBeNull();
});

test('a choice outside the catalogue is refused', () => {
  const bad: [string, object?][] = [['toString'], ['breakout'], [''], ['chip', { value: 'X', pins: 7 }], ['chip'], ['connector', { value: 'pin-header', pins: 40 }], ['screw', { size: '3' }], ['nut', { size: '-' }], ['module', { value: 'Teensy' }], ['jst-housing', { pins: 2.5 }], ['perfboard', { size: '24.5x18' }], ['perfboard', { size: '24x30' }], ['led', { color: 'pink' }]];
  for (const [kind, rest] of bad) expect(() => choose(kind, rest)).toThrow();
  expect(() => readChoice(null)).toThrow();
});

test('the catalogue covers every kind once', () => {
  const kinds: string[] = CHOICE_SCHEMA.properties.kind.enum;
  expect(new Set(kinds).size).toBe(kinds.length); // a part, item, device and board never share a name
  expect(kinds.toSorted()).toEqual(['none', 'breadboard', 'perfboard', 'protoboard', ...[PARTS, ITEMS, DEVICES].flatMap((t) => Object.keys(t))].filter((k) => k !== 'breakout' && k !== 'trace').toSorted());
  for (const kind of kinds.slice(1)) expect(choicePrompt).toContain(`\n- ${kind}: `);
});

test('a board is as large as boardSize says', () => {
  for (const board of [{ kind: 'breadboard', size: 'mini' }, { kind: 'perfboard', columns: 24, rows: 18 }, { kind: 'protoboard', name: 'solderable breadboard' }] satisfies Board[]) {
    const [, w, h] = stepSvg({ title: '', board, steps: [{ text: '' }] }, 0, { scale: 1 }).match(/width="([\d.]+)" height="([\d.]+)"/)!.map(Number);
    expect([w, h]).toEqual(boardSize(board).map((mm) => Number(mm.toFixed(2))));
  }
});

test('the example in the docs and the README goes together', () => {
  expect(checkGuide(blink)).toEqual([]);
  expect(checkWiring(blink, blinkNets)).toEqual([]);
});
