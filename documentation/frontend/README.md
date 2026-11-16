# Frontend

React 19 app served through Inertia.js (no separate API-fetch layer for pages — controllers return Inertia responses that render directly into React pages). Bundled with Vite, styled with Tailwind CSS.

## Layout

| Path | Purpose |
|---|---|
| `resources/js/Pages` | Inertia page components — one per route/controller response |
| `resources/js/Components` | Shared/reusable UI components |
| `resources/js/Layouts` | Page layout wrappers (shell, sidebar, auth layouts, etc.) |
| `resources/js/hooks` | Custom React hooks |
| `resources/js/context` | React context providers |
| `resources/js/lib` | Client-side utilities/helpers |
| `resources/js/i18n.js`, `resources/js/locales` | i18next setup and translation files |
| `resources/js/echo.js` | Laravel Echo (Pusher) real-time setup |
| `resources/js/__tests__` | Vitest + React Testing Library tests |
| `resources/css` | Tailwind entry styles |
| `resources/views` | Blade root templates (Inertia's HTML shell, email templates, etc.) |

## Key libraries

- `@inertiajs/react` — routing/data bridge to the Laravel backend
- `@dnd-kit/*` — drag-and-drop (Kanban pipeline board)
- `recharts` — charts/reports
- `handsontable` — spreadsheet-style grids
- `sonner` — toasts

## Scripts

```bash
npm run dev            # Vite dev server
npm run build           # production build
npm run lint / lint:fix
npm run format
npm run test / test:watch / test:coverage
```
