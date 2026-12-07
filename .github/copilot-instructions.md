# Portfolio workspace instructions

- This is a bilingual Italian/English static portfolio built with Astro 5 and pnpm, deployed to GitHub Pages.
- Treat `src/data/site.it.json`, `src/data/site.en.json`, and the Markdown collections under `src/content/` as the content sources. Keep Italian and English content complete and aligned.
- Preserve the static-site architecture. Do not add a CMS, server, secrets, or client-side credentials unless the user explicitly requests and approves that architectural change.
- Follow `GUIDA-CONTENUTI.md`, the schemas in `src/content.config.ts`, and existing Astro/CSS patterns. SEO metadata and structured data are primarily composed in `src/components/SiteLayout.astro`.
- Never invent personal, employment, education, certification, project, or CV details. Use only facts supplied by the user or already present in the repository; request missing facts before publishing them.
- Preserve accessibility, responsive behavior, route conventions, and localized equivalents. Avoid unrelated refactors.
- For code changes, run `corepack pnpm build` when feasible and report validation failures explicitly.
