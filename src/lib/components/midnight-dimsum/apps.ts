// X's dark theme, the page the demo's feed sits on. `bg` and `text` are what
// the algorithm dims towards; the rest only styles the mock app.

export type App = {
  name: string;
  bg: string;
  text: string;
  secondary: string;
  border: string;
  accent: string;
};

export const X: App = {
  name: 'X',
  bg: '#000000',
  text: '#e7e9ea',
  secondary: '#71767b',
  border: '#2f3336',
  accent: '#1d9bf0',
};
