# Portfolio — Maksym Uimanov

Personal portfolio built with React 19, TypeScript, Vite, Tailwind CSS v4, Motion and a small
WebGL scene rendered with [ogl](https://github.com/oframe/ogl).

## Scripts

```bash
npm run dev      # local dev server
npm run build    # type-check + production build
npm run lint     # ESLint
npm run preview  # serve the production build
```

## Where things live

| Path | What |
| --- | --- |
| `src/data/portfolio.ts` | **All content** — profile, links, projects, experience, skills. Edit copy here. |
| `src/index.css` | Design tokens: dark engineering palette (default) and a light variant, grain, utilities. |
| `src/theme/` | Theme provider (persisted in `localStorage`, view-transition reveal). `index.html` applies the theme before first paint. |
| `src/components/hero/` | Hero: the bit-voxel bird (`voxel-scene.ts`, lazy-loaded, flat SVG fallback without WebGL2), its inspector readouts and the cursor-reactive dot grid. |
| `src/components/sections/` | Work, About, Experience, Stack, Contact. |
| `src/components/work/` | Project case studies with animated architecture diagrams (`SystemDiagram.tsx`); sticky stacking on large screens. |
| `src/components/ui/` | Motion primitives: text roll, scramble, magnetic, reveals, scroll-lit words. |
| `src/lib/bird.ts` | The 16×16 mascot sprite (also `public/m.png`) used by both the SVG and 3D versions. |

Animations respect `prefers-reduced-motion`.
