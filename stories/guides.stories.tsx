import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { describe, GuideStep, Part, partsList, underside, type Guide } from '../src/index.js';
import { afterglow as afterglowGuide } from './afterglow.js';
import { lamp as lampGuide } from './lamp.js';

/** A whole guide to page through: the parts to find, then each step with what to solder beneath the board. */
function Guided({ guide }: { guide: Guide }) {
  const [step, setStep] = useState(0);
  const joins = underside(guide, step);
  return (
    <div style={{ width: 'min(900px, 90vw)' }}>
      <h2>{guide.title}</h2>
      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '12px 24px' }}>
        {partsList(guide).map(({ part, quantity }) => (
          <li key={describe(part)} style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Part {...part} scale={4} />{quantity} × {describe(part)}</li>
        ))}
      </ul>
      <p style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button disabled={step === guide.steps.length - 1} onClick={() => setStep(step + 1)}>Next</button>
        <strong>Step {step + 1} of {guide.steps.length}</strong>
      </p>
      <p aria-live="polite">{guide.steps[step]!.text}</p>
      {joins.length > 0 && <ol>{joins.map((join) => <li key={join.number}>{join.text}</li>)}</ol>}
      <div style={{ overflowX: 'auto' }}><GuideStep guide={guide} step={step} scale={7} /></div>
    </div>
  );
}

const meta: Meta<typeof Guided> = { title: 'Guides', component: Guided };
export default meta;

export const Lamp: StoryObj<typeof Guided> = { args: { guide: lampGuide } };
export const Afterglow: StoryObj<typeof Guided> = { args: { guide: afterglowGuide } };
