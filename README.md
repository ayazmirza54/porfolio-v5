# Ayaz Mirza · Data engineering portfolio

[Portfolio](https://www.ayazmirza54.in/) · [Terminal card](https://www.ayazmirza54.in/dev)

![Ayaz Mirza and Pengu at a moonlit lake](public/og.jpg)

React, TypeScript and Vite. The production build includes pre-rendered HTML, OpenMono Kinky body text, Jersey 10 headings, an original pixel landscape and a searchable project archive. The hero, featured projects, job history, impact calculations, credentials, writing and contact links work without JavaScript.

## Local development

Use Node.js 22.12+ or 24 with npm.

```sh
npm ci
npm run dev
```

## Production checks

```sh
npm run lint
npm run build
npm test
npm run preview
```

The build generates the landscape, checks TypeScript, bundles the site into `dist/` and renders the initial HTML. Tests inspect that build for broken internal links, missing assets, duplicate IDs and inconsistent portfolio data. They also check the Vercel terminal handler directly. Vite preview serves the static site only.

## Updating the portfolio

- Edit `src/constants.ts` for project records, jobs, credentials and automation assumptions. Add a new project to one category and reuse that object in `featured` to promote it. The total is computed from all categories.
- Every entry in the tech stack has an icon in `src/components/TechStack.tsx`. The badge images come from the issuer records for [Gemini Agent Development](https://www.credly.com/badges/70568b01-d8b0-4b96-a649-4593790a60ad/public_url) and [Associate Cloud Engineer](https://www.credly.com/badges/0feeccc5-597a-4f76-8975-a717592d4ee1/public_url). Update badge images under `public/` and the matching skills in `src/constants.ts`.
- Annual hours are estimates. Each task contributes manual minutes per run × monthly runs × 12 ÷ 60. The impact section exposes these inputs.
- Edit `src/App.tsx` for the introduction and about text. Keep the text in `api/dev.js` and the metadata in `index.html` consistent.
- Replace `public/AyazMirzaResume.pdf` when a new public résumé is ready. The social preview is a 1200 × 630 capture of the hero saved as `public/og.jpg`.
- Edit `scripts/scene.mjs` to change the pixel art. The predev and prebuild scripts regenerate `public/night.png`. No rendering library runs in the browser.
- Vercel uses `npm run build` and the `dist` output directory. The existing rewrite maps `/dev` to the terminal card. The existing Sidealytics script is independent of the portfolio UI.
