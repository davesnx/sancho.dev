'use client';

import dynamic from 'next/dynamic';

// Every post shares the /blog/[...slug] route, so a component imported by one
// post is loaded by all of them. Loading these lazily keeps the demo, the
// figure and the engine glue on the Midnight Dimsum post only.
export const DemoProvider = dynamic(() => import('./state').then((m) => m.DemoProvider));
export const Demo = dynamic(() => import('./demo').then((m) => m.Demo));
export const SpectrumFigure = dynamic(() => import('./spectrum').then((m) => m.SpectrumFigure));
