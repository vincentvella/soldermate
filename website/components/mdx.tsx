import { Callout } from 'fumadocs-ui/components/callout';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
import { Device, GuideStep, Item, Part } from 'soldermate';

import { blink } from '@/lib/blink';

/** Drawings on the bench: live components, so they are always what the library draws. */
export const Bench = ({ children }: { children: ReactNode }) => <div className="bench not-prose">{children}</div>;
export const BlinkStep = ({ step }: { step: number }) => <Bench><GuideStep guide={blink} step={step} scale={8} /></Bench>;

export const getMDXComponents = (components?: MDXComponents) => ({ ...defaultMdxComponents, Callout, Bench, BlinkStep, Device, GuideStep, Item, Part, ...components }) satisfies MDXComponents;
