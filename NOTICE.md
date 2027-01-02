# Notice

## Design credit

The reading layout is inspired by [Lee Robinson](https://leerob.com) ([@leerob on X](https://x.com/leerob)). The site footer keeps the credit: “Inspired by @leerob on X.”

The code is a clean rebuild. The content, identity, and writing are original. The hero illustration is supplied by the author.

## Prior clone history

This repository previously contained a technical clone of leerob.com on the `feat/leerob-clone` branch. That branch was used to study the layout, routes, and interactions. The current site replaces the cloned text, photographs, painting, and identity.

The old clone remains in the git history of pull request #1. Do not deploy an older commit from that branch. Deploy only a commit that contains the current `apps/web/content/`, `apps/web/src/lib/site-config.ts`, and `apps/web/public/` files.

## Assets

The avatar at `apps/web/public/avatar.webp` is still a temporary placeholder and is the only remaining reference asset. Replace it with the final headshot before public deployment.

The hero master is committed at `apps/web/assets/hero/nha-trang.png` (not served). `bun run --cwd apps/web hero:build` writes the served WebP. The scene masks and motion are original code.

The OG card uses the supplied landscape version at `apps/web/assets/og/nha-trang-landscape.png`. `bun run --cwd apps/web og:build` writes `src/app/opengraph-image.jpg`. The text overlay is original.

The favicon uses the supplied illustration at `apps/web/assets/brand/favicon-source.jpg`. The build crops to the eye for legibility. `bun run --cwd apps/web favicon:build` writes the ICO, PNG, and Apple touch icon.

The site does not ship Lee Robinson’s other photographs, painting, or written content. Bookmark icons are favicons from the linked sites, used at 16 px.

## Raptor 3 model

The engine model, its surfaces and its still pictures in `apps/web/public/media/raptor-3/` are original work made for this site. Public photos were used to look at and compare, and none of them is in the repository. The shapes inside the engine are estimates. SpaceX has not published drawings.

The Page is an independent learning project with no connection to SpaceX. “Raptor” and “SpaceX” name the subject only. Sources are listed on the Page and in `apps/web/content/raptor-3/sources.ts`.

## Hospital case study

The Hospital page anonymizes the client as “a provincial general hospital in Phú Thọ.” It contains no hospital name, patient data, internal screenshots, or private repository code. Keep it that way.

## Content ownership

All original text is © Lê Thành Trung. The hero illustration is supplied by the author. The design credit above does not grant rights to the reference site’s content, and the reference site’s content does not grant rights to this site.
