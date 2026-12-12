# Repository guide for AI agents

This repository holds Yusuf's personal portfolio website. It runs on Next.js `16.1.1` (App Router under `src/`), React `19.2.3`, TypeScript `5.9.3` (`strict: true`), Tailwind CSS v4, `motion`, `next-themes`, `@content-collections/mdx`, and Shiki.

## Setup and commands

The repository uses `pnpm-lock.yaml` and requires Node `>=18.0.0`. Both `node_modules` and `.content-collections/generated` are untracked, so run `pnpm install` before local checks.

Next.js `dev` and `build` runs generate `.content-collections/generated`. `tsconfig.json` maps that directory to `"content-collections"`.

| Command | Action |
| --- | --- |
| `pnpm install` | Install dependencies from `pnpm-lock.yaml` |
| `pnpm dev` | Start the Next.js development server and generate collection types |
| `pnpm build` | Compile MDX collections and build the production bundle |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run `eslint` using `eslint.config.mjs` |
| `pnpm lint:fix` | Run `eslint --fix` |

## Directory map

| Path | Role |
| --- | --- |
| `src/app/` | App Router pages, root layout, global CSS, not-found view, and Edge OpenGraph image routes |
| `src/components/ui/` | Radix-based UI primitives (`accordion`, `avatar`, `badge`, `button`, `card`, `separator`, `tooltip`) and `svgs/` icons |
| `src/components/magicui/` | Client animation and layout effects (`blur-fade`, `blur-fade-text`, `dock`, `flickering-grid`) |
| `src/components/mdx/` | MDX client `CodeBlock` and `MediaContainer` |
| `src/components/section/` | Home and archive sections (`contact-section`, `hackathons-section`, `projects-section`, `work-section`) |
| `src/components/` | `navbar.tsx`, `mode-toggle.tsx`, `project-card.tsx`, `theme-provider.tsx`, `timeline.tsx`, `icons.tsx`, plus unused `mdx.tsx` and `hackathon-card.tsx` |
| `src/data/resume.tsx` | Single source of truth (`DATA` and `Project`) for profile, skills, links, work, education, projects, and hackathons |
| `src/lib/` | Pagination (`pagination.ts`), fenced code metadata remark plugin (`remark-code-meta.ts`), and helpers (`utils.ts`) |
| `src/mdx-components.tsx` | Active MDX component map (`mdxComponents`) passed to `MDXContent` |
| `content/` | Blog post `.mdx` files compiled by Content Collections |
| `public/` | Static images and `public/fonts/` TTF files (`CabinetGrotesk-Medium.ttf`, `ClashDisplay-Semibold.ttf`) |
| `content-collections.ts` | Collection schema (`posts`) and `compileMDX` pipeline |
| `docs/architecture.md` | Full technical reference for routes, data mappings, MDX, styling, and config |

## Common modification workflows

### Update portfolio and resume content

Edit `DATA` and the `Project` type in `src/data/resume.tsx`.

- Set `featured: true` on a project to show it on `/` (`src/app/page.tsx`).
- Leave `/projects` (`src/app/projects/page.tsx`) untouched when adding projects. It sorts all `DATA.projects` entries by `year` descending.
- Keep `DATA.contact.social` keys accurate. `ContactSection` (`src/components/section/contact-section.tsx`) picks its link using `social.X ?? social.LinkedIn ?? social.GitHub ?? social.email`.

### Add or edit blog posts

Create or edit `.mdx` files in `content/`.

- Match the Zod schema in `content-collections.ts`. Required frontmatter fields are `title`, `publishedAt`, and `summary`, with optional `updatedAt`, `author`, and `image`.
- Use the filename for the URL slug. Routes strip `.mdx` from `_meta.path` to build `/blog/[slug]`.

### Change MDX rendering

Edit `mdxComponents` in `src/mdx-components.tsx`. Do not edit `src/components/mdx.tsx` because `globalComponents` is unused.

### Change theme tokens, fonts, or prose styles

Edit `src/app/globals.css` and `src/app/layout.tsx`.

- Define color tokens (`:root` and `.dark` OKLCH variables), `@theme inline` font mappings, and `.prose` rules in `src/app/globals.css`.
- Update `localFont` imports in `src/app/layout.tsx` if font filenames change.
- Ignore the `tailwind.config` field in `components.json`. No `tailwind.config.ts` file exists in this repository.

## Guardrails and gotchas

- **Keep `withContentCollections` outermost.** In `next.config.mjs`, `withContentCollections(nextConfig)` must stay the outermost export wrapper. `nextConfig` also sets security response headers for `/:path*`.
- **Code syntax highlighting runs on the client.** `src/components/mdx/code-block.tsx` calls `codeToHtml` from `shiki/bundle/web` with `github-light` and `github-dark`. It relies on `.shiki` CSS rules in `src/app/globals.css` and `data-title` attributes injected by `remarkCodeMeta` (`src/lib/remark-code-meta.ts`). `rehype-pretty-code` is listed in `package.json`, but `content-collections.ts` does not wire it in.
- **`ProjectCard` ignores `href` and `link` props.** `src/components/project-card.tsx` accepts `href` and `link` without rendering a card-level anchor. Only entries in `links[]` render clickable badges.
- **`ModeToggle` keeps `MoonIcon` hidden.** `src/components/mode-toggle.tsx` renders `SunIcon` and applies `hidden` to `MoonIcon` unconditionally instead of toggling icons by theme.
- **Two ESLint configs exist at the root.** Both `eslint.config.mjs` (ESLint 9 flat config) and `.eslintrc.json` sit in the root directory. `pnpm lint` runs `eslint`, which reads `eslint.config.mjs`.
- **Several components use raw `<img>` elements.** `src/app/page.tsx`, `src/components/project-card.tsx`, `src/components/section/work-section.tsx`, `src/components/section/hackathons-section.tsx`, and `src/components/mdx/media-container.tsx` disable `@next/next/no-img-element` and render `<img>` instead of `next/image`.
- **OpenGraph image routes run on the Edge runtime.** `src/app/opengraph-image.tsx`, `src/app/blog/opengraph-image.tsx`, and `src/app/blog/[slug]/opengraph-image.tsx` set `runtime = "edge"`. Each route fetches `public/fonts/*.ttf` via `import.meta.url` and resolves `DATA.avatarUrl` against `DATA.url`.
- **Check `DATA.url` before changing deployment targets.** `DATA.url` in `src/data/resume.tsx` is `"https://cornfuze.github.io/portofolio"`, while `next.config.mjs` defines neither `basePath` nor `output: "export"`.
