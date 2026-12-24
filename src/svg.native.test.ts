import { expect, mock, test } from 'bun:test';

import { themes } from './theme';

let scheme: string | null = null;
mock.module('react-native', () => ({ useColorScheme: () => scheme }));
mock.module('react-native-svg', () => ({ Circle: 'circle', G: 'g', Path: 'path', Rect: 'rect', Svg: 'svg', Text: 'text' }));
const { useTheme } = await import('./svg.native');

test('in React Native the default theme is the phone\'s, and a chosen one stays', () => {
  for (const [phone, theme] of [['dark', themes.dark], ['light', themes.light], [null, themes.light]] as const) {
    scheme = phone;
    expect(useTheme()).toBe(theme);
    expect(useTheme(themes.auto)).toBe(theme);
  }
  scheme = 'dark';
  expect(useTheme(themes.light)).toBe(themes.light);
});
