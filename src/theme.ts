export type Theme = { lead: string; outline: string; board: string; hole: string; text: string; accent: string; plus: string; minus: string; perf: string; pad: string; print: string };

const light: Theme = { lead: '#85888d', outline: '#5d5853', board: '#f6f2ea', hole: '#4b4641', text: '#6b645c', accent: '#c2410c', plus: '#c8322b', minus: '#2856a8', perf: '#2f7d55', pad: '#d8c590', print: '#e6f2ea' };
const dark: Theme = { lead: '#b4b8bd', outline: '#8f8880', board: '#2c2724', hole: '#0f0d0c', text: '#a89f95', accent: '#ff9a5c', plus: '#ef6b64', minus: '#7ba4ee', perf: '#1f563b', pad: '#b39d68', print: '#c3d8cb' };

/** `auto` follows the page's CSS `color-scheme`. It needs a browser: use `light` or `dark` in React Native. */
export const themes = {
  light,
  dark,
  auto: Object.fromEntries(Object.entries(light).map(([k, v]) => [k, `light-dark(${v}, ${dark[k as keyof Theme]})`])) as Theme,
};

/** The thin line around a part's body. */
export const edge = (theme: Theme) => ({ stroke: theme.outline, strokeWidth: 0.15 });
