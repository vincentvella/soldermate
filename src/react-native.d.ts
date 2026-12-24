// The app brings React Native; this is the one thing used from it.
declare module 'react-native' {
  export function useColorScheme(): string | null | undefined;
}
