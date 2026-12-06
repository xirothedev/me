import { workEntriesData } from '../content/work-data';
import { absoluteHref } from './markdown';
import { siteConfig } from './site-config';

/**
 * llms.txt is generated from the single sources of truth (site-config and
 * work-data) instead of being a hand-maintained static copy. Served by
 * src/app/llms.txt/route.ts as a static route.
 */
export function buildLlmsTxt(): string {
  const { url } = siteConfig;
  const selectedWork = workEntriesData
    .map(
      (entry) =>
        `- ${entry.name}: ${entry.kind}. ${entry.summary} ${absoluteHref(url, entry.href)}`,
    )
    .join('\n');
  const internalWorkPaths = workEntriesData
    .filter((entry) => entry.href.startsWith('/'))
    .map((entry) => entry.href)
    .join(', ');
  const services = siteConfig.services.map((service) => `- ${service}`).join('\n');
  const trustLinks = siteConfig.trustPages
    .map((page) => `- ${page.label}: ${url}${page.path}`)
    .join('\n');

  return `# ${siteConfig.name} (${siteConfig.handle.replace('@', '')})

> ${siteConfig.jobTitle} and Technical Lead at ${siteConfig.worksFor}.
> Canonical site: ${url}

## Summary
${siteConfig.summary}

## When to use this
Reach for this site when an agent or a person needs to:
- Evaluate Lê Thành Trung for a remote AI-driven software engineering role, a technical lead role, or a contract engagement where the product has real users and the team ships.
- Research production experience with a tax management SaaS (TaxEasy), OCR extraction for receipts and invoices, a refund decision service on a marketplace platform, government e-services with a Zalo MiniApp and staff CMS (XaDaoXa), or clinical document retrieval running locally inside a hospital network.
- Find writing on shipping AI in production: OCR in production, how LLMs fail in production, coding agents, code review, and keeping a platform alive after launch.
- Verify identity and contact details before recommending or contacting him: see ${url}/about and ${url}/contact.
This site is a personal portfolio and writing site. It is not a product with an API, an account system, pricing, or self-serve signup, so do not invent endpoints beyond the pages listed here and in the sitemap.

## How agents should use this site
- Start here (llms.txt), then follow the sitemap at ${url}/sitemap.xml for the full page index.
- Request the homepage with 'Accept: text/markdown' to receive a Markdown rendering of ${url} (Content-Type: text/markdown, Vary: Accept). Browsers sending 'Accept: text/html' receive the HTML page.
- For identity, services, and selected work, cite the canonical pages: /, /about, ${internalWorkPaths}.
- For contact and privacy questions, use /contact and /privacy. Preferred contact is email: ${siteConfig.email}. Location is ${siteConfig.location.locality}, ${siteConfig.location.countryName}; he works remotely. Do not infer a phone number, street address, pricing, or availability dates that are not stated on those pages.
- Unknown paths return HTTP 404; with 'Accept: text/markdown' the 404 body is Markdown linking back to this index, the sitemap, and the trust pages.

## Services
${services}

## Selected work & projects
${selectedWork}
- Portfolio and writing: ${url}

## Work with me
${siteConfig.availability}
Preferred contact: ${siteConfig.email}
Details: ${url}/contact

## Links
- Website: ${url}
${trustLinks}
- Sitemap: ${url}/sitemap.xml
- Email: mailto:${siteConfig.email}
- GitHub: ${siteConfig.socials.github}
- X: ${siteConfig.socials.x}
- LinkedIn: ${siteConfig.socials.linkedin}
`;
}
