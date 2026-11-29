import { css } from '@linaria/core';

import { buildMetadata } from '@/site';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { Playground } from './playground';

export const metadata = buildMetadata({
  title: 'Midnight Dimsum playground',
  description: 'Dim a bright image for a dark page, in your browser.',
  path: '/midnight-dimsum/playground',
});

const titleClass = css`
  font-size: ${fonts.fontSize4};
  line-height: 1.2;
  margin: 24px 0 12px;
  color: ${colors.textAccent};
`;

const leadClass = css`
  color: ${colors.textProse};
  margin: 0 0 24px;
  max-width: 62ch;
`;

export default function PlaygroundPage() {
  return (
    <>
      <h1 className={titleClass}>Playground</h1>
      <p className={leadClass}>
        Give it a bright image, such as a screenshot of a white web page, a chart or a meme. The left panel shows it as
        it looks on the dark page you pick, the right one after Midnight Dimsum. Version 0.1.0 runs as WebAssembly in a
        worker in your browser; the image is not uploaded anywhere.
      </p>
      <Playground />
    </>
  );
}
