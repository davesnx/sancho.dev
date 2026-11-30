// Dark themes of the feeds the demo can show. `bg` and `text` are what the
// algorithm dims towards; the rest only styles the mock app.

export type App = {
  id: 'x' | 'reddit' | 'instagram' | 'bluesky';
  name: string;
  bg: string;
  text: string;
  secondary: string;
  border: string;
  accent: string;
};

export const APPS: readonly App[] = [
  {
    id: 'x',
    name: 'X',
    bg: '#000000',
    text: '#e7e9ea',
    secondary: '#71767b',
    border: '#2f3336',
    accent: '#1d9bf0',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    bg: '#0e1113',
    text: '#d7dadc',
    secondary: '#8a9ba5',
    border: '#2a3236',
    accent: '#ff4500',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    bg: '#000000',
    text: '#f5f5f5',
    secondary: '#a8a8a8',
    border: '#262626',
    accent: '#0095f6',
  },
  {
    id: 'bluesky',
    name: 'Bluesky',
    bg: '#161e27',
    text: '#f1f3f5',
    secondary: '#aebbc9',
    border: '#2e4052',
    accent: '#208bfe',
  },
];
