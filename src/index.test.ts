import { expect, test } from 'bun:test';

import { afterglow } from '../demo/afterglow';
import { ceramicCode, checkGuide, checkWiring, describe, partsList, partSvg, resistorBands, stepSvg, themes, type Guide, type Part } from './index';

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

test('the demo guide goes together and every step draws', () => {
  expect(checkGuide(afterglow)).toEqual([]);
  afterglow.steps.forEach((_, i) => expect(stepSvg(afterglow, i)).not.toMatch(/NaN|undefined/));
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
