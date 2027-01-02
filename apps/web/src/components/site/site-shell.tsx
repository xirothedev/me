import type { ReactNode } from 'react';
import { SiteFooter } from './site-footer';

/** Page padding, main landmark and footer, shared by every Page that scrolls like a document. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell px-page sm:py-page [container-type:inline-size] relative min-h-screen w-full pt-10 pb-5">
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
