import { siteConfig } from './site-config';

export const MARKDOWN_CONTENT_TYPE = 'text/markdown; charset=utf-8';

/**
 * Every public page path served by the app, excluding static assets and
 * metadata files (sitemap.xml, robots.txt, llms.txt, images), which the
 * proxy matcher excludes before this list is consulted.
 *
 * Keep in sync with src/content/registry.ts (notes, blogs, pages),
 * src/content/work-catalog.ts (work pages), and the static routes in
 * src/app/. src/lib/markdown.test.ts fails when this list drifts.
 */
export const KNOWN_PATHS = [
  '/',
  '/lab',
  '/bookmarks',
  '/about',
  '/contact',
  '/privacy',
  '/hospital',
  '/how-i-work',
  '/how-llms-fail-in-production',
  '/the-repository-is-the-product',
  '/shipping-is-not-the-announcement',
  '/building-in-public',
  '/developer-tools',
  '/docs-that-answer',
  '/moderating-a-community',
  '/software-for-one-user',
  '/the-product-engineer',
  '/coding-agents',
  '/the-css-i-keep',
  '/tax-platform',
  '/refund-service',
  '/ocr-in-production',
  '/code-review',
  '/prisma-7',
  '/the-resonance-team',
  '/work/taxeasy',
  '/work/ecopick',
  '/work/xadaoxa',
  '/work/opencode-office-plugin',
] as const;

const KNOWN_PATH_SET: ReadonlySet<string> = new Set(KNOWN_PATHS);

export function normalizePathname(pathname: string): string {
  if (pathname.length > 1) {
    return pathname.replace(/\/+$/, '') || '/';
  }
  return pathname || '/';
}

export function isKnownPath(pathname: string): boolean {
  return KNOWN_PATH_SET.has(normalizePathname(pathname));
}

function parseAcceptHeader(accept: string): Map<string, number> {
  const qualities = new Map<string, number>();
  for (const part of accept.split(',')) {
    const [mediaType, ...parameters] = part.split(';');
    const type = mediaType.trim().toLowerCase();
    if (!type) continue;
    let quality = 1;
    for (const parameter of parameters) {
      const [name, value] = parameter.split('=');
      if (name?.trim().toLowerCase() === 'q') {
        const parsed = Number.parseFloat(value?.trim() ?? '');
        quality = Number.isNaN(parsed) ? 1 : parsed;
      }
    }
    const existing = qualities.get(type);
    qualities.set(type, existing === undefined ? quality : Math.max(existing, quality));
  }
  return qualities;
}

/**
 * True only when the client explicitly asks for Markdown at least as
 * strongly as HTML. Browsers (Accept: text/html, ...) and generic clients
 * (Accept: any type) keep receiving HTML.
 */
export function acceptsMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false;
  const qualities = parseAcceptHeader(accept);
  const markdownQuality = qualities.get('text/markdown');
  if (markdownQuality === undefined || markdownQuality <= 0) return false;
  const htmlQuality = qualities.get('text/html') ?? 0;
  return markdownQuality >= htmlQuality;
}

export type MarkdownNegotiation = 'markdown-home' | 'markdown-not-found' | 'pass-through';

/**
 * Paths with a file extension are static assets or metadata files; the
 * proxy matcher already excludes them, and negotiation must never turn a
 * missing asset into a page-level answer.
 */
export function resolveMarkdownNegotiation(
  pathname: string,
  accept: string | null | undefined,
): MarkdownNegotiation {
  if (/\.[^/]+$/.test(pathname)) return 'pass-through';
  if (!acceptsMarkdown(accept)) return 'pass-through';
  if (normalizePathname(pathname) === '/') return 'markdown-home';
  return isKnownPath(pathname) ? 'pass-through' : 'markdown-not-found';
}

export function homeMarkdown(): string {
  const { url } = siteConfig;
  return `# ${siteConfig.name} (${siteConfig.handle})

> ${siteConfig.jobTitle}. Technical lead at The Resonance Team.
> Canonical site: ${url}

I'm Trung, an AI Driven Software Engineer and technical lead at [The Resonance
Team](https://github.com/The-Resonance-Team). I build tax, marketplace, and
government platforms, and I ship the AI inside them: OCR for receipts and
invoices, a refund decision service, and document retrieval for a provincial
hospital.

I study computer science at International University in Ho Chi Minh City. I
write about the parts of production that demos skip. I'm open to remote roles
where I can own a service through its first year in production.

## When to use this

- Evaluating Lê Thành Trung for a remote AI-driven software engineering role,
  a technical lead role, or a contract engagement with real users.
- Researching production experience with Tax management SaaS, OCR extraction,
  document retrieval, Government e-services, a marketplace platform, and a
  refund decision service.
- Finding writing on shipping AI features in production, coding agents, and
  the quiet work of keeping a platform alive after launch.

Start with [llms.txt](${url}/llms.txt), the [sitemap](${url}/sitemap.xml),
[About](${url}/about), and [Contact](${url}/contact). For this homepage in
Markdown, send an 'Accept: text/markdown' header.

## Selected work

- [TaxEasy](${url}/work/taxeasy): Tax management SaaS. Receipt and invoice
  ingestion, OCR extraction, anomaly detection, and observability for tax
  agents.
- [Ecopick](${url}/work/ecopick): Marketplace and tournaments platform with
  lifecycle-driven rentals, listings, inspections, and refunds.
- [XaDaoXa](${url}/work/xadaoxa): Government e-services. A Zalo MiniApp for
  citizens and a staff CMS for commune officials.
- [Hospital AI Assistant](${url}/hospital): Clinical document retrieval.
  Local models and self-hosted RAGFlow inside a provincial hospital network.
- [OpenCode Office Plugin](https://github.com/xirothedev/opencode-office-plugin):
  Draft-first Office document automation for OpenCode (DOCX, XLSX, PPTX, PDF,
  images) through one safe tool.

## Contact

- Email: [${siteConfig.email}](mailto:${siteConfig.email})
- GitHub: ${siteConfig.socials.github}
- X: ${siteConfig.socials.x}
- LinkedIn: ${siteConfig.socials.linkedin}
- Based in ${siteConfig.location.locality}, ${siteConfig.location.countryName}; works remotely.

## Index

- [llms.txt](${url}/llms.txt)
- [Sitemap](${url}/sitemap.xml)
- [About](${url}/about) · [Contact](${url}/contact) · [Privacy](${url}/privacy)
`;
}

function sanitizePathForMarkdown(pathname: string): string {
  return pathname
    .split('')
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code > 31 && code !== 127 && !'<>"`[]'.includes(character);
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

export function notFoundMarkdown(pathname: string): string {
  const { url } = siteConfig;
  const requested = sanitizePathForMarkdown(pathname) || '/';
  return `# 404 — Page not found

The requested page \`${requested}\` could not be found on
xirothedev.resonance.io.vn. It may have moved, or the address may be
incorrect. No page exists at this path.

## Where to go next

- [Home](${url}/)
- [llms.txt — site index for agents](${url}/llms.txt)
- [Sitemap](${url}/sitemap.xml)
- [About](${url}/about) · [Contact](${url}/contact) · [Privacy](${url}/privacy)
`;
}
