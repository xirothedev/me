import { Fragment } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export function SiteFooter() {
  return (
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
          © 2026 {siteConfig.name}.
          {siteConfig.trustPages.map((page, index) => (
            <Fragment key={page.path}>
              {' '}
              {index > 0 ? '· ' : null}
              <Link
                href={page.path}
                className="decoration-ink-soft/30 hover:text-ink-muted underline decoration-1 underline-offset-[0.18em] transition-colors"
              >
                {page.label}
              </Link>
            </Fragment>
          ))}
        </p>
      </div>
    </footer>
  );
}
