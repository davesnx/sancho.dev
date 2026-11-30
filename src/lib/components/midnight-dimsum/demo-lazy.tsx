'use client';

import dynamic from 'next/dynamic';

// Every post shares the /blog/[...slug] route, so a component imported by one
// post is loaded by all of them. Loading the demo lazily keeps its code (and
// the engine glue) on the Midnight Dimsum post only.
export const Demo = dynamic(() => import('../../../app/(project)/midnight-dimsum/demo').then((m) => m.Demo));
