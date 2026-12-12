# Architecture reference

This document describes the routes, data structures, MDX pipeline, styling tokens, and configuration files in this repository.

## Routes and rendering

All routes live under `src/app/` and share the root layout in `src/app/layout.tsx`.

| Route | Source file | Rendering | Purpose |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` | Server component | Hero, about, work, education, skills, featured projects, hackathons, contact |
| `/projects` | `src/app/projects/page.tsx` | Server component | Full project archive sorted by `year` descending with total and featured counts |
| `/blog` | `src/app/blog/page.tsx` | Async server component | Paginated blog index reading `searchParams.page` (`PAGE_SIZE = 5`) |
| `/blog/[slug]` | `src/app/blog/[slug]/page.tsx` | Async server component | Static blog post page with `generateStaticParams`, metadata, JSON-LD, and previous or next links |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | Edge route (`runtime = "edge"`) | 1200x630 PNG card for the site |
| `/blog/opengraph-image` | `src/app/blog/opengraph-image.tsx` | Edge route (`runtime = "edge"`) | 1200x630 PNG card for `/blog` |
| `/blog/[slug]/opengraph-image` | `src/app/blog/[slug]/opengraph-image.tsx` | Edge route (`runtime = "edge"`) | 1200x630 PNG card per post, or "Post Not Found" when missing |
| Not found | `src/app/not-found.tsx` | Server component | 404 screen with a link back to `/` |

### Client boundaries

Components with `"use client"` at the top of the file run on the client. All other routes and section components render on the server.

- `src/components/theme-provider.tsx` wraps `NextThemesProvider` from `next-themes`.
- `src/components/mode-toggle.tsx` reads `theme` and calls `setTheme`.
- `src/components/project-card.tsx` tracks image load errors with `useState`.
- `src/components/section/work-section.tsx` renders the interactive `Accordion` and tracks logo load errors.
- `src/components/mdx/code-block.tsx` runs client-side Shiki highlighting inside `useEffect` and copies text to the clipboard.
- `src/components/magicui/` files (`blur-fade.tsx`, `blur-fade-text.tsx`, `dock.tsx`, `flickering-grid.tsx`) run `motion` animations and canvas drawing.

### Pagination and blog metadata

`src/app/blog/page.tsx` awaits `searchParams`, sorts `allPosts` by `publishedAt` descending, clamps the requested page with `normalizePage` from `src/lib/pagination.ts`, and slices the array with `paginate` (`PAGE_SIZE = 5`). `src/lib/pagination.ts` also exports `getPaginationMeta`, which is unused in routes.

`src/app/blog/[slug]/page.tsx` exports `generateStaticParams` over `allPosts` and `generateMetadata` for OpenGraph and Twitter cards. It embeds a `<script type="application/ld+json">` `BlogPosting` payload (escaping `<` as `\u003c`), using `post.publishedAt` for both `datePublished` and `dateModified`. `src/lib/utils.ts` provides `cn` and UTC-based `formatDate`.

## Data layer

`src/data/resume.tsx` exports `DATA` and the `Project` type.

| `DATA` key | Shape | Consumed by |
| --- | --- | --- |
| `name`, `initials`, `url` | Strings (`url` is `"https://cornfuze.github.io/portofolio"`) | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/blog/[slug]/page.tsx`, OG image routes |
| `location`, `locationLink` | Strings (`locationLink` is not rendered in JSX) | `src/app/page.tsx` (`DATA.location`) |
| `description`, `summary`, `avatarUrl` | Strings (`summary` renders through `react-markdown`) | `src/app/layout.tsx`, `src/app/page.tsx`, OG image routes |
| `skills` | Array of `{ name, icon }` | `src/app/page.tsx` |
| `navbar` | Array of `{ href, icon, label }` | `src/components/navbar.tsx` |
| `contact` | `{ email, tel, social }` (`social` entries hold `name`, `url`, `icon`, `navbar`) | `src/components/navbar.tsx` (`navbar: true`), `src/components/section/contact-section.tsx` |
| `work` | Array of `{ company, href, badges, location, title, logoUrl, start, end, description }` | `src/components/section/work-section.tsx` (`company`, `title`, `logoUrl`, `start`, `end`, `description`) |
| `education` | Array of `{ school, href, degree, logoUrl, start, end }` | `src/app/page.tsx` |
| `projects` | Array satisfying `Project` | `src/app/page.tsx` (`featured === true`), `src/app/projects/page.tsx`, `src/components/section/projects-section.tsx` |
| `hackathons` | Array of `{ title, dates, location, description, image }` | `src/components/section/hackathons-section.tsx` |

### `Project` type and card behavior

| Field | Type | Rendered behavior |
| --- | --- | --- |
| `title`, `dates`, `description` | `string` | Heading, `<time>`, and `react-markdown` body in `ProjectCard` |
| `slug` | `string` | React `key` in `ProjectsSection` (`src/components/section/projects-section.tsx`) |
| `href` | `string` | Passed to `ProjectCard`, which does not render a card-level link |
| `featured`, `year` | `boolean`, `number` | `/` filters `featured === true`, and `/projects` sorts by `year` descending |
| `active`, `category` | `boolean`, `string` | Metadata fields on `Project` not rendered by `ProjectCard` |
| `technologies` | `string[]` | Passed as `tags` and rendered as outline `Badge` items |
| `links` | `{ type, href, icon }[]` | Rendered as clickable `Badge` links inside `ProjectCard` |
| `video`, `image` | `string` | `ProjectCard` renders `<video>` when `video` is non-empty, otherwise `<img>` |

### Skill icon mapping

`src/data/resume.tsx` maps `DATA.skills` to nine components under `src/components/ui/svgs/`.

| Skill name | Component symbol | Source file |
| --- | --- | --- |
| Angular | `Angular` | `src/components/ui/svgs/angular.tsx` |
| Laravel | `Laravel` | `src/components/ui/svgs/laravel.tsx` |
| TensorFlow | `Tensorflow` | `src/components/ui/svgs/tensorflow.tsx` |
| TypeScript | `Typescript` | `src/components/ui/svgs/typescript.tsx` |
| Python | `Python` | `src/components/ui/svgs/python.tsx` |
| MySQL | `Mysql` | `src/components/ui/svgs/mysql.tsx` |
| Tailwind CSS | `Tailwind` | `src/components/ui/svgs/tailwind.tsx` |
| Figma | `Figma` | `src/components/ui/svgs/figma.tsx` |
| PHP | `Php` | `src/components/ui/svgs/php.tsx` |

Additional SVG components exist in `src/components/ui/svgs/` (`csharp.tsx`, `docker.tsx`, `golang.tsx`, `golangDark.tsx`, `java.tsx`, `kubernetes.tsx`, `livewire.tsx`, `nextjsIconDark.tsx`, `nextjsLogoDark.tsx`, `nextjsLogoLight.tsx`, `nodejs.tsx`, `postgresql.tsx`, `postgresqlWordmarkDark.tsx`, `postgresqlWordmarkLight.tsx`, `reactDark.tsx`, `reactLight.tsx`, `reactWordmarkDark.tsx`, `reactWordmarkLight.tsx`) and are available for new skill entries.

## MDX and blog pipeline

`content-collections.ts` defines the `posts` collection reading `**/*.mdx` from `content/`.

| Schema field | Type | Requirement |
| --- | --- | --- |
| `title` | `z.string()` | Required |
| `publishedAt` | `z.string()` | Required |
| `summary` | `z.string()` | Required |
| `content` | `z.string()` | Required (MDX body) |
| `updatedAt` | `z.string().optional()` | Optional |
| `author` | `z.string().optional()` | Optional |
| `image` | `z.string().optional()` | Optional |

1. **Compile-time MDX compilation.** `content-collections.ts` runs `compileMDX` from `@content-collections/mdx` with `remarkGfm` and `remarkCodeMeta` (`src/lib/remark-code-meta.ts`). `remarkCodeMeta` copies fenced code block metadata into `data-meta` and extracts `title="..."` into `data-title`.
2. **Generated artifacts.** `@content-collections/next` generates `.content-collections/generated` during Next.js `dev` and `build`. `tsconfig.json` maps `"content-collections"` to `./.content-collections/generated`.
3. **Runtime component mapping.** `src/app/blog/[slug]/page.tsx` renders `<MDXContent code={post.mdx} components={mdxComponents} />`. `src/mdx-components.tsx` maps `MediaContainer` (`src/components/mdx/media-container.tsx`), `pre` (`CodeBlock`), masked gradient `hr`, horizontally scrollable `table` wrappers, and inline `code` elements.
4. **Client-side Shiki highlighting.** `CodeBlock` (`src/components/mdx/code-block.tsx`) reads the `<code>` text, `language-*` class, and `data-title` inside `useEffect`, then calls `codeToHtml` from `shiki/bundle/web` with themes `github-light` and `github-dark` and `defaultColor: false`. `src/app/globals.css` switches token colors using `--shiki-light` and `--shiki-dark`.
5. **Unused MDX code.** `src/components/mdx.tsx` (`globalComponents`) and `src/components/hackathon-card.tsx` (`HackathonCard`) have no callers. `rehype-pretty-code` is listed in `package.json` but is not wired into `content-collections.ts`.

## Styling, fonts, and layout shell

- **Local fonts.** `src/app/layout.tsx` loads `public/fonts/CabinetGrotesk-Medium.ttf` (`--font-cabinet-grotesk`) and `public/fonts/ClashDisplay-Semibold.ttf` (`--font-clash-display`, `preload: false`) via `next/font/local` and attaches both CSS variables to `<body>`. The three Edge OpenGraph routes fetch the same `.ttf` files relative to `import.meta.url`.
- **Tailwind CSS v4 tokens.** `src/app/globals.css` imports `"tailwindcss"`, `"tw-animate-css"`, and `@plugin "@tailwindcss/typography"`. Inside `@theme inline`, it binds `--font-sans` to `--font-cabinet-grotesk` and `--font-mono` to `--font-clash-display`. It defines OKLCH color variables on `:root` and `.dark`, registers `@custom-variant dark (&:where(.dark, .dark *))`, and styles `.prose` headings, links, blockquotes, GFM task lists, and tables.
- **Layout shell.** `RootLayout` wraps children in `ThemeProvider` (`attribute="class"`, `defaultTheme="light"`) and `TooltipProvider` (`delayDuration={0}`). It renders a top `FlickeringGrid` backdrop (`h-25`) with a vertical mask, constrains content to `max-w-2xl mx-auto py-12 pb-24 sm:py-24 px-6`, and mounts the fixed bottom `Navbar` (`src/components/navbar.tsx`) containing `DATA.navbar`, `DATA.contact.social` items with `navbar: true`, and `ModeToggle`.

## Security headers and configuration files

`next.config.mjs` enables `reactStrictMode: true`, exports `withContentCollections(nextConfig)` as the outermost wrapper, and applies four response headers to `/:path*`.

| Header | Value |
| --- | --- |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |

| Config file | Key settings |
| --- | --- |
| `tsconfig.json` | `strict: true`, `moduleResolution: "bundler"`, `target: "ES2017"`, `@/*` to `./src/*`, `"content-collections"` to `./.content-collections/generated` |
| `postcss.config.mjs` | Registers `@tailwindcss/postcss` |
| `eslint.config.mjs` | ESLint 9 flat config extending `eslint-config-next/core-web-vitals`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts` |
| `.eslintrc.json` | Extends `next/core-web-vitals` (unused when `eslint` runs `eslint.config.mjs`) |
| `components.json` | shadcn/ui config (`new-york`, `rsc: true`, `tsx: true`, `lucide`, `@svgl` registry). `tailwind.config` points to a non-existent `tailwind.config.ts` |
