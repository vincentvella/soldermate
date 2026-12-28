// The same drawings as SVG strings, for servers, files and tests. Needs react-dom.
import { renderToStaticMarkup } from 'react-dom/server';

import type { DrawingOptions } from './components/drawing.js';
import { GuideStep } from './components/guide-step.js';
import { Item } from './components/item.js';
import { Part } from './components/part.js';
import type { Guide } from './guide/model.js';
import type { Item as ItemData } from './items/index.js';
import type { Part as PartData } from './parts/index.js';

export const partSvg = (part: PartData, options: DrawingOptions = {}) => renderToStaticMarkup(<Part {...part} {...options} />);
export const itemSvg = (item: ItemData, options: DrawingOptions = {}) => renderToStaticMarkup(<Item {...item} {...options} />);
export const stepSvg = (guide: Guide, step: number, options: DrawingOptions = {}) => renderToStaticMarkup(<GuideStep guide={guide} step={step} {...options} />);
