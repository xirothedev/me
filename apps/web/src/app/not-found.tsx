import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/site/site-shell';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: '404',
};

export default function NotFound() {
  return (
    <SiteShell>
      <div className="max-w-content mx-auto flex min-h-[60vh] w-full flex-col justify-center">
        <p className="font-ui text-meta text-ink-soft">404</p>
        <h1 className="font-reading text-title text-ink-strong mt-2 font-semibold tracking-[-0.02em]">
          This page could not be found.
        </h1>
        <p className="font-reading text-body text-ink max-w-content mt-4">
          The address may have moved or may never have existed. Start from the home page, or use the
          site index for agents:
        </p>
        <ul className="font-ui text-meta text-ink-soft mt-4 flex flex-wrap gap-x-4 gap-y-2">
          <li>
            <Link
              href="/"
              className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
            >
              Home
            </Link>
          </li>
          <li>
            <a
              href={`${siteConfig.url}/llms.txt`}
              className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
            >
              llms.txt
            </a>
          </li>
          <li>
            <a
              href={`${siteConfig.url}/sitemap.xml`}
              className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
            >
              Sitemap
            </a>
          </li>
          <li>
            <Link
              href="/about"
              className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
            >
              About
            </Link>
          </li>
          <li>
            <Link
              href="/contact"
              className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
            >
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </SiteShell>
  );
}
