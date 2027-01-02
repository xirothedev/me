import type { Metadata, Viewport } from 'next';
import { meta } from '@content/raptor-3/meta';
import { RaptorPage } from '@/components/raptor/raptor-page';

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: '/raptor-3' },
  openGraph: {
    type: 'article',
    title: meta.title,
    description: meta.description,
    url: '/raptor-3',
    publishedTime: `${meta.date}-01T00:00:00.000Z`,
  },
  other: { 'darkreader-lock': 'true' },
};

export const viewport: Viewport = {
  themeColor: '#f1f8fb',
  colorScheme: 'only light',
};

export default function Page() {
  return <RaptorPage />;
}
