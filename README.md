# Portfolio

Personal site of Lê Thành Trung. Built with Next.js 16, React 19, Tailwind CSS v4, and MDX.

Live target: [xirothedev.resonance.io.vn](https://xirothedev.resonance.io.vn)

The reading layout is inspired by [Lee Robinson](https://leerob.com). The footer keeps the credit: “Inspired by @leerob on X.” The code is a clean rebuild. The content and identity are original. The hero illustration is supplied by the author.

## Routes

- **Home** — work, two bio lengths, Notes, Blogs, and the Nha Trang hero illustration.
- **10 Notes** — undated pieces on production, AI, repositories, docs, tools, and community.
- **9 Blogs** — dated pieces on TaxEasy, Ecopick, OCR, Prisma 7, code review, and the team, and the Artifact below.
- **`/raptor-3`** — “Raptor 3, Cut Open,” an Artifact: a 3D model of the engine to turn, cut, and take apart, with sourced notes on 99 components.
- **`/hospital`** — the Hospital AI Assistant case study.
- **`/bookmarks`** — links from GitHub stars and daily tools. It links to the hidden Lab.
- **`/lab`** — the Tuner, a token-cost estimator, and a WCAG contrast checker. `noindex`.
- **404** — the custom not-found page.

The old clone routes redirect: `/tabs` → `/lab`, `/tabs/:slug` → `/lab`, `/bronco` → `/hospital`.

## Stack

- Next.js 16 App Router, React 19, Turbopack
- Tailwind CSS v4 with `@theme` tokens
- MDX for Notes and Blogs, JSON for Bookmarks
- `next/image`, `next/og`
- Three.js for `/raptor-3` only, loaded after the text
- Bun 1.4 tests
- `@repo/ui` for the icon vocabulary

## Commands

```sh
bun install
bun dev                 # http://localhost:3000
bun build
bun start               # production server for apps/web
bun run --cwd apps/web hero:build     # rebuild the hero WebP from the master art
bun run --cwd apps/web og:build       # rebuild the 1200x630 OG card from the landscape art
bun run --cwd apps/web favicon:build  # rebuild the favicon and Apple touch icon

bun test                # unit tests
bun check               # lint, typecheck, and boundaries
bun fmt                 # format
bun fmt --check         # format check
```

## Structure

```txt
apps/web/
  assets/brand/         favicon master art, not served
  assets/hero/          hero master art, not served
  assets/og/            landscape master art for the OG card
  content/              Notes, Blogs, Hospital, Home bios, Bookmarks
  scripts/              asset build scripts
  public/               avatar, favicon, bookmark icons
  src/app/              routes, metadata, sitemap, robots, OG image
  src/components/       site, home, content, figures, lab, raptor
  src/content/          schema and route registry
  src/lib/              site config and formatting
packages/ui/            Icon + ICON entry point
docs/plans/             content brief and copy gate
```

## Content model

Every Note and Blog is an MDX module with validated metadata:

```mdx
export const meta = {
  title: "How I Work",
  description: "A short summary.",
  kind: "note",
  order: 1,
};
```

- `kind`: `note`, `blog`, or `page`.
- Notes carry `order`. Blogs carry `date` (`YYYY-MM`).
- `src/content/registry.ts` is the single route source for Notes, Blogs, and other pages.
- An Artifact has a route of its own under `src/app/(artifact)`. `src/content/registry.ts` lists it with the Blogs, and its content is in `content/raptor-3/`.
- `src/content/work-catalog.ts` is the single source for Work pages and Home Work entries.
- `src/lib/site-config.ts` holds the identity, social links, and the design credit.

## Quality state

- `bun fmt --check`, `bun lint`, `bun check`, `bun test`, and `bun build` pass.
- The build renders 27 static routes.
- Lighthouse scores 100 for accessibility, best practices, and SEO on `/`, `/hospital`, `/bookmarks`, and `/how-i-work`. `/lab` scores 100 for accessibility and best practices; its SEO score is lower because the page is `noindex` by design.
- The home hero is an SVG scene over one local WebP: three masked planes, five palm canopies, foam, and sparkle. The ocean tide advances at rest and surges on hover; the park and city planes drift; palms sway up to 3°; reduced motion shows the untouched image.
- The copy passed two independent review agents against `docs/plans/content-brief.md`; no blockers remain and every piece scores 2 or lower on the slop scale.

## Assets

The avatar is still a temporary placeholder. Replace `apps/web/public/avatar.webp` with the final headshot before public deployment. The site does not ship Lee Robinson’s other photographs, painting, or written content.

The hero master is `apps/web/assets/hero/nha-trang.png` (3 MB, not served). From `apps/web`, `bun run hero:build` writes the served WebP at `public/media/hero/nha-trang.webp`.

The OG card is `apps/web/src/app/opengraph-image.jpg` (1200x630). Its landscape master is `apps/web/assets/og/nha-trang-landscape.png`. From `apps/web`, `bun run og:build` rebuilds the card with ImageMagick and writes the JPEG.

The favicon master is `apps/web/assets/brand/favicon-source.jpg`. The build crops to the eye so the mark stays readable at 16 px. From `apps/web`, `bun run favicon:build` writes `public/favicon.ico`, `public/favicon.png`, and `public/apple-icon.png`.

Bookmark icons live in `apps/web/public/media/bookmarks/`. They are favicons from the linked sites, used at 16 px.

## Deploy

The target is `https://xirothedev.resonance.io.vn`. No deployment is configured in this repository. Set the domain in the hosting provider after the headshot is replaced.
