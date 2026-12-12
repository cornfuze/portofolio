# Yusuf's portfolio

Personal portfolio and MDX blog built with Next.js `16.1.1` (App Router), React `19.2.3`, TypeScript `5.9.3`, Tailwind CSS v4, and Content Collections.

## Tech stack

- Next.js `16.1.1` App Router under `src/` with React `19.2.3` and TypeScript `5.9.3` (`strict: true`)
- Tailwind CSS v4 (`@tailwindcss/postcss`, `@tailwindcss/typography`, `tw-animate-css`)
- `motion` (`12.23.27`) and `next-themes` for motion effects and light or dark themes
- `@content-collections/core`, `@content-collections/mdx`, and `@content-collections/next` for MDX blog compilation
- Shiki (`shiki/bundle/web`) for client-side syntax highlighting and Radix UI primitives in `src/components/ui/`

## Local setup

Install dependencies with `pnpm` (requires Node `>=18.0.0`) and start the development server. Running `dev` or `build` generates `.content-collections/generated`.

```bash
pnpm install
pnpm dev
```

Available scripts in `package.json`:

- `pnpm dev` starts the Next.js development server.
- `pnpm build` compiles MDX collections and builds the production bundle.
- `pnpm start` serves the production build.
- `pnpm lint` runs ESLint (`eslint.config.mjs`).
- `pnpm lint:fix` runs ESLint with `--fix`.

## Routes and content

- `/` renders the home portfolio page (`src/app/page.tsx`) with featured projects (`featured: true`).
- `/projects` renders all projects sorted by `year` descending (`src/app/projects/page.tsx`).
- `/blog` and `/blog/[slug]` render paginated blog posts and individual MDX articles (`src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`).
- `src/data/resume.tsx` stores profile info, skills, navigation, social links, work history, education, projects, and hackathons in `DATA`.
- `content/*.mdx` stores blog posts validated by the Zod schema in `content-collections.ts`. Static images and fonts live in `public/`.

## Documentation

- [AGENTS.md](AGENTS.md) covers modification workflows and codebase guardrails for AI coding agents.
- [docs/architecture.md](docs/architecture.md) provides a detailed reference for routes, data schemas, MDX rendering, styling tokens, and configuration files.
