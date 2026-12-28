import { expect, test } from 'bun:test';

import { DEVICES, ITEMS, MODULES, PARTS, PROTOBOARDS } from '../src/index';
import * as boards from './boards.stories';
import * as devices from './devices.stories';
import * as items from './items.stories';
import * as modules from './modules.stories';
import * as parts from './parts.stories';

const args = (file: object) => Object.entries(file).flatMap(([name, story]) => (name === 'default' ? [] : [story.args]));

test('everything soldermate can draw has a story', () => {
  const kinds = new Set(args(parts).map((a) => a.kind));
  // A module has its own page, and a trace only exists beneath a board.
  expect(Object.keys(PARTS).filter((kind) => !kinds.has(kind))).toEqual(['module', 'trace']);
  expect(args(modules).map((a) => a.name).sort()).toEqual(Object.keys(MODULES).sort());
  expect([...new Set(args(items).map((a) => a.kind))].sort()).toEqual(Object.keys(ITEMS).sort());
  expect(args(devices).map((a) => a.device.kind).sort()).toEqual([...Object.keys(DEVICES), 'other'].sort());
  expect(args(boards).flatMap((a) => a.guide.board.name ?? []).sort()).toEqual(Object.keys(PROTOBOARDS).sort());
});
