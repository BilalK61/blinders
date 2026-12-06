---
name: nextjs-react-tsx
description: Conventions for building pages, components, and API routes in the Blinders Next.js 16 + React 19 + TypeScript + Tailwind v4 project. Use when adding or changing anything under src/, creating a new page/route/component, writing a Route Handler or Server Action, or styling with Tailwind in this repo.
---

# Blinders — Next.js + React (TSX) conventions

## Stack
- **Next.js 16** (App Router, Turbopack) — `src/app/`
- **React 19** with TypeScript (`.tsx`, `strict: true`)
- **Tailwind CSS v4** — configured in `src/app/globals.css` via `@import "tailwindcss"` (no `tailwind.config.js`)
- **ESLint** with `eslint-config-next`
- Import alias: `@/*` → `src/*`

Before using an API you are unsure of, read the matching guide in
`node_modules/next/dist/docs/` — this Next.js version may differ from training data (see `AGENTS.md`).

## Folder layout
```
src/
  app/                  # routes (App Router)
    layout.tsx          # root layout
    page.tsx            # "/"
    <route>/page.tsx    # one folder per route
    api/<name>/route.ts # Route Handlers
  components/           # shared UI (PascalCase.tsx)
    ui/                 # small primitives (Button, Card, ...)
  lib/                  # helpers, data access, types (camelCase.ts)
  hooks/                # client hooks (useSomething.ts)
```

## Rules
1. **Server Components by default.** Add `"use client"` only to files that need state, effects, event handlers, or browser APIs. Keep client components small and push them to the leaves.
2. **Typed props.** Declare a `type Props = { ... }` above each component; no `any`. Export page components as `export default function XPage()`.
3. **Async params.** In pages/layouts, `params` and `searchParams` are Promises:
   ```tsx
   export default async function Page({ params }: { params: Promise<{ id: string }> }) {
     const { id } = await params;
   }
   ```
4. **Data fetching** happens in Server Components or `src/lib/`, not in `useEffect`. Mutations use Server Actions (`"use server"`) or Route Handlers.
   **Cache Components** is enabled in this project: wrap uncached/dynamic data in `<Suspense>` and mark cacheable functions or components with `"use cache"` (see `node_modules/next/dist/docs/` for details).
5. **Metadata** via `export const metadata` / `generateMetadata` — never a manual `<head>`.
6. **Images & links:** use `next/image` and `next/link`.
7. **Styling:** Tailwind utility classes only; design tokens live as CSS variables in `globals.css` under `@theme`. Support dark mode with `dark:` variants.
8. **Each route segment** that loads data gets `loading.tsx` and, where useful, `error.tsx` (`"use client"`).

## Templates

Component:
```tsx
type Props = { title: string; children?: React.ReactNode };

export function Card({ title, children }: Props) {
  return (
    <section className="rounded-xl border border-black/10 p-6 dark:border-white/10">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
```

Route Handler (`src/app/api/hello/route.ts`):
```ts
export async function GET() {
  return Response.json({ message: "hello" });
}
```

## Before finishing a change
Run from the project root and fix anything they report:
```
npm run lint
npm run build
```
Dev server: `npm run dev` → http://localhost:3000
