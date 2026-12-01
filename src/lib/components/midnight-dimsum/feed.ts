// The posts of the demo feed: every sample image, mixed with text-only posts.

export type Post = {
  author: string;
  handle: string;
  time: string;
  hue: number;
  text: string;
  /** A sample id from `SAMPLES`, or none for a text-only post. */
  sample?: string;
};

export const POSTS: readonly Post[] = [
  {
    author: 'Night owl',
    handle: 'nightowl',
    time: '2h',
    hue: 210,
    text: 'Weekly screen time, by hour. Guess when I stopped scrolling.',
    sample: 'chart',
  },
  {
    author: 'Ana',
    handle: 'ana_codes',
    time: '2h',
    hue: 330,
    text: 'It is 1 am and the brightest thing in my room is someone’s screenshot of a white web page.',
  },
  {
    author: 'Long reads',
    handle: 'longreads',
    time: '3h',
    hue: 30,
    text: 'The best thing I read this week. Thread below.',
    sample: 'article',
  },
  {
    author: 'Rustacean',
    handle: 'ferris_fan',
    time: '3h',
    hue: 15,
    text: 'Found the bug. It was a lifetime, it is always a lifetime.',
    sample: 'code',
  },
  {
    author: 'Marta',
    handle: 'marta_runs',
    time: '4h',
    hue: 140,
    text: 'New route for Sunday, 12 km along the river.',
    sample: 'map',
  },
  {
    author: 'Dev memes',
    handle: 'devmemes',
    time: '4h',
    hue: 280,
    text: 'Dark mode on, brightness at 1 %, still blinded by every screenshot.',
  },
  {
    author: 'Group chat',
    handle: 'leaked_chats',
    time: '5h',
    hue: 190,
    text: 'My mum discovered emoji.',
    sample: 'chat',
  },
  {
    author: 'Data Is Pretty',
    handle: 'datapretty',
    time: '5h',
    hue: 260,
    text: 'Where my day actually goes.',
    sample: 'diagram',
  },
  {
    author: 'Outdoors',
    handle: 'outdoors',
    time: '6h',
    hue: 100,
    text: 'First snow of the year at the cabin.',
    sample: 'snow',
  },
  { author: 'Pat', handle: 'pat_types', time: '6h', hue: 0, text: 'Anyone else read in bed with the red filter on?' },
  { author: 'Rage comics', handle: 'ragecomics', time: '7h', hue: 50, text: 'Every time.', sample: 'rage' },
  {
    author: 'Lake views',
    handle: 'lakeviews',
    time: '8h',
    hue: 175,
    text: 'Moraine Lake, 6 am. Worth the alarm.',
    sample: 'landscape',
  },
];
