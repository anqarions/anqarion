# Anqariondevs — Build. Deploy. Grow.

Independent digital studio website and interactive project intake platform built with React 19, TypeScript, and Vite 8.

## Stack

- **UI & Runtime:** React 19, React DOM 19, TypeScript 5.7
- **Build & Dev Server:** Vite 8 (`@vitejs/plugin-react`, `@tailwindcss/vite`), port `8443`
- **Styling & Typography:** Layered CSS (`@layer reset, base, components`) with `@fontsource/open-sans`
- **Icons:** `@phosphor-icons/react` and `simple-icons`

## Routes

- `/` — Home (hero bento frame, studio bar, ticker, Polrware featured case study, target clients, services, capabilities, measured quality, and process)
- `/vision` — Studio beliefs and principles
- `/services` — Core service pillars and engagement models
- `/projects` — Interactive Polrware and Drydown case studies with desktop/mobile previews
- `/legal` — Privacy Policy, Terms & Conditions, and Licensing & Credits (also `/policy`, `/terms`)
- `/start` — Conversational project brief and meeting booking flow (`?mode=meeting`; also `/startplan`)

## Structure

- **Folders:** `src/`, `api/`, `public/` (root files only) and `public/images/{brand,work,people,illustrations,edu,social}`
- **Code files (8):**
  - `index.html` — Document shell and `#root` mount point
  - `vite.config.ts` — Vite configuration and dev/preview server settings
  - `src/main.tsx` — React entrypoint and font/stylesheet imports
  - `src/App.tsx` — Client router and Home page
  - `src/components.tsx` — Shared components (`SiteHeader`, `SiteFooter`, `SiteAssistant`, `ContactCTA`, `PixelDissolve`, `MetricsTiles`, `TechChip`)
  - `src/pages.tsx` — Subpages (`VisionPage`, `ServicesPage`, `ProjectsPage`, `LegalPage`, `StartProjectPage`, `NotFoundPage`)
  - `src/index.css` — Theme tokens, layout styles, responsive rules, and button animations
  - `src/assistant.tsx`: Site assistant UI and knowledge base (lazy loaded after idle)

## Scripts

```bash
npm run dev      # Start local Vite dev server (http://localhost:8443)
npm run build    # Build production bundle to dist/
npm run preview  # Preview production build
npm run format   # Format files with oxfmt
```

## Contact

- Email: `hello@anqariondevs.com`
- License: See [license.md](./license.md) and [LICENSE](./LICENSE)
