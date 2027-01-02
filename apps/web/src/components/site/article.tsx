import type { ComponentType } from 'react';
import type { ContentMeta } from '@/content/schema';
import { ArticleMeta } from './article-meta';

interface ArticleProps {
  entry: {
    meta: ContentMeta;
    Content: ComponentType;
  };
}

export function Article({ entry }: ArticleProps) {
  const { meta, Content } = entry;
  return (
    <article className="content-frame">
      <h1 className="content-title font-reading text-title-sm text-ink-strong sm:text-title mb-[0.6em] font-semibold tracking-[-0.02em] text-balance">
        {meta.title}
      </h1>
      <ArticleMeta meta={meta} className="mb-[2.4rem]" />
      <Content />
    </article>
  );
}
