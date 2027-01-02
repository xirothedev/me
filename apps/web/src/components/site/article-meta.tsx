import Image from 'next/image';
import Link from 'next/link';
import type { ContentMeta } from '@/content/schema';
import { formatMonth } from '@/lib/format';
import { siteConfig } from '@/lib/site-config';

interface ArticleMetaProps {
  meta: Pick<ContentMeta, 'date' | 'updated'>;
  className?: string;
}

/** Avatar, date and author. It is also the way back to Home. */
export function ArticleMeta({ meta, className = '' }: ArticleMetaProps) {
  return (
    <Link
      href="/"
      className={`article-meta font-ui text-meta text-ink-soft hover:text-ink-muted flex items-center gap-[0.45rem] leading-[1.35] no-underline transition-colors ${className}`}
    >
      <Image
        src={siteConfig.avatar}
        alt=""
        width={20}
        height={20}
        className="border-line size-5 shrink-0 rounded-full border object-cover grayscale"
      />
      <span className="flex items-baseline gap-[0.4rem]">
        {meta.date ? <time dateTime={meta.date}>{formatMonth(meta.date)}</time> : null}
        {meta.date ? <span aria-hidden="true">·</span> : null}
        <span>{siteConfig.name}</span>
        {meta.updated ? <span>(updated {meta.updated})</span> : null}
      </span>
    </Link>
  );
}
