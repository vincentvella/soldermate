import { describe, partsList, partSvg, resistorBands, stepSvg, type Part } from '../src/index';
import { afterglow } from './afterglow';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const input = $<HTMLInputElement>('value');
function drawParts() {
  const parts: Part[] = [
    { kind: 'resistor', value: input.value, tolerance: 5 },
    { kind: 'resistor', value: input.value, tolerance: 1 },
    { kind: 'diode', name: '1N4001' },
    { kind: 'diode', name: '1N4148' },
    { kind: 'wire', color: 'black' },
    { kind: 'ceramic', value: '100nF' },
    { kind: 'electrolytic', value: '100µF 16V' },
    { kind: 'led', color: 'red' },
    { kind: 'led', color: 'white' },
    { kind: 'transistor', name: '2N3904' },
  ];
  $('bands').textContent = resistorBands(input.value, { tolerance: 5 })?.join(', ') ?? 'No colour code for that value';
  for (const tray of document.querySelectorAll('.tray')) tray.innerHTML = parts.map((p) => partSvg(p)).join('');
}
input.oninput = drawParts;
drawParts();

$<HTMLSelectElement>('theme').onchange = (e) => (document.documentElement.style.colorScheme = (e.target as HTMLSelectElement).value);

let step = 0;
function drawStep() {
  $('step').innerHTML = stepSvg(afterglow, step);
  $('count').textContent = `Step ${step + 1} of ${afterglow.steps.length}`;
  $('text').textContent = afterglow.steps[step]!.text;
  $<HTMLButtonElement>('back').disabled = step === 0;
  $<HTMLButtonElement>('next').disabled = step === afterglow.steps.length - 1;
}
$('back').onclick = () => (step--, drawStep());
$('next').onclick = () => (step++, drawStep());
drawStep();

$('title').textContent = afterglow.title;
for (const { part, quantity } of partsList(afterglow)) {
  const li = document.createElement('li');
  li.innerHTML = partSvg(part, { scale: 4 });
  li.append(`${quantity} × ${describe(part)}`);
  $('need').append(li);
}
