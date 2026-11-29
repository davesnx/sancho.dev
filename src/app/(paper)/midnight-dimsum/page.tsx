import { H1, Page, Text } from '@/components/ui';
import { buildMetadata } from '@/site';

export const metadata = buildMetadata({
  title: 'Midnight Dimsum',
  description: 'Dimming bright images on dark pages.',
  path: '/midnight-dimsum',
});

export default function MidnightDimsumPage() {
  return (
    <Page title={<H1>Midnight Dimsum: dimming bright images on dark pages</H1>}>
      <Text>
        A wireframe goes here. <em>Italic</em>, <strong>bold</strong> and <code>dim(image, {'{ theme }'})</code>.
      </Text>
    </Page>
  );
}
