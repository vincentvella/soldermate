import { useColorScheme } from 'react-native';

import { themes, type Theme } from './theme.js';

export { Circle, G, Path, Rect, Svg, Text } from 'react-native-svg';
/** `auto` needs CSS, so take the phone's own setting instead. */
export function useTheme(theme: Theme = themes.auto): Theme {
  const scheme = useColorScheme();
  return theme === themes.auto ? themes[scheme === 'dark' ? 'dark' : 'light'] : theme;
}
