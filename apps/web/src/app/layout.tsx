import type { Metadata, Viewport } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google';
import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';
import { buildOrganizationSchema, buildPersonSchema, siteTitle } from '@/lib/structured-data';
import './globals.css';

const person = buildPersonSchema();
const organization = buildOrganizationSchema();

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteTitle,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.knowsAbout],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    title: siteTitle,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteConfig.description,
    creator: siteConfig.handle,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#f1f8fb',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body className="font-reading text-body antialiased">
        <a
          href="#main"
          className="focus:bg-ink focus:text-canvas sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-sm focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <div className="site-shell px-page sm:py-page [container-type:inline-size] relative min-h-screen w-full pt-10 pb-5">
          <main id="main">{children}</main>
          <footer className="site-footer max-w-content border-line mt-16 w-full border-t pt-4">
            <div className="font-ui text-meta text-ink-soft flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p>
                {siteConfig.credit.text}{' '}
                <a
                  href={siteConfig.credit.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
                >
                  {siteConfig.credit.handle}
                </a>{' '}
                {siteConfig.credit.suffix}.
              </p>
              <p>
                © 2026 {siteConfig.name}.{' '}
                <Link
                  href="/about"
                  className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
                >
                  About
                </Link>{' '}
                ·{' '}
                <Link
                  href="/contact"
                  className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
                >
                  Contact
                </Link>{' '}
                ·{' '}
                <Link
                  href="/privacy"
                  className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
                >
                  Privacy
                </Link>
              </p>
            </div>
          </footer>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
        />
        {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GA_ID ? (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        ) : null}
      </body>
    </html>
  );
}
