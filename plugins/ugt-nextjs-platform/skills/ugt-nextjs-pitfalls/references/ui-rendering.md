# UI rendering — what the browser actually draws

Three traps where the code looks right and the screen is wrong — glyphs, sizing
and the error screen. None throws an exception. (Caching, hydration, scrolling
and clicks that only a real browser shows → `browser-runtime.md`.)

## 1. Thai text inside `font-mono` renders garbled

**Symptom** — a label like "รวม 08:30" in a mono cell shows Thai with broken
spacing, misplaced vowels/tone marks, or a different-looking font next to the
digits ("ตัวไทยเพี้ยน"). Latin and digits look fine.

**Cause** — monospace fonts (the `font-mono` stack) have no Thai glyphs. The
browser falls back per character to some system Thai font that was never
metric-matched to the mono font, and the mono advance width does not fit Thai
combining marks.

**Fix** — keep the label in the UI font; wrap **only** the digits/codes:

```tsx
// ❌ <span className="font-mono">รวม {hhmm}</span>
<span>
  รวม <span className="font-mono tabular-nums">{hhmm}</span>
</span>
```

For columns of numbers that only need to line up, `tabular-nums` on the UI
font is usually enough — no `font-mono` at all.

**How to check** — `verify.mjs` warns on `font-mono` with Thai text on the same
line (THAI-MONO). A translated label (`{t('total')}`) inside a mono element is
not greppable: search `font-mono` and read what each one wraps.

## 2. `flex-1` from the caller squeezes a control's height

**Symptom** — the same kit control (search input, combobox/date trigger,
`Button variant="field"`) is visibly shorter on one page than on the others
("ช่องเตี้ยกว่าหน้าอื่น", e.g. 22px instead of the variant's `h-7` = 28px), even
though the rendered class list still contains `h-7`.

**Cause** — the page passed a flex class (`flex-1`, `sm:flex-1`, `basis-*`)
through `className` while the parent is a **column** (`flex-col`, or still
`flex-col` at that breakpoint). `flex-1` = `flex: 1 1 0%`: in a column the
main axis is vertical, so `flex-basis: 0%` replaces `height` and the box shrinks
to its content height. In a row the same class only touches width — which is
why it looks harmless when written.

**Fix** — don't pass size/flex overrides into a kit control: call it exactly
as the other pages do. Full width in a column = `w-full` (cross axis), never
`flex-1`. If it must grow in a row at `sm:`, the parent must become a row at the
same breakpoint (`flex-col sm:flex-row` + `sm:flex-1`) — or add `flex-none` /
`shrink-0` where height must stay fixed.

**How to check** — "same component, different size across pages" → diff the
`className` each caller passes first. Measure, don't eyeball: in DevTools run
`getComputedStyle($0).height` on both pages (or compare the Computed panel
`height` vs `flex-basis`).

## 3. The error screen ("เกิดข้อผิดพลาด") renders in a system font — `global-error.tsx` has no fonts or CSS

**Symptom.** After a crash the app shows the root error screen ("เกิดข้อผิดพลาด /
ลองใหม่") in the browser's fallback font, not Inter / Noto Sans Thai, and
without the app's tokens (colors, `antialiased`) — it looks like a different site.

**Root cause.** `app/global-error.tsx` **replaces the root layout's `<html>`
entirely**, so it gets neither the `next/font` CSS-variable classes from
`app/layout.tsx` nor, unless it imports it, `globals.css`. Which crashes land
there is easy to misjudge: an error thrown by a **client component inside a
route-group layout** (sidebar, `NavUser`, header in `(app)/layout.tsx`) is
outside that group's `error.tsx` — an error boundary catches only what renders
*below* it — so it falls through to `global-error`.

**Fix.** Put the font loaders in one module, import it from both files, and
import `globals.css` in `global-error.tsx`:

```ts
// app/font-variables.ts — the only place the fonts are created
import { Inter, Noto_Sans_Thai, Geist_Mono } from 'next/font/google'; // or next/font/local
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const notoSansThai = Noto_Sans_Thai({ subsets: ['thai'], variable: '--font-noto-sans-thai' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });
export const fontVariables = `${inter.variable} ${notoSansThai.variable} ${geistMono.variable}`;
```

```tsx
// app/layout.tsx:        <html lang="th" className={fontVariables}>
// app/global-error.tsx:
'use client';
import { fontVariables } from './font-variables';
import './globals.css';
// …<html lang="th" className={fontVariables}><body className="antialiased">…</body></html>
```

Keep `global-error` free of providers and next-intl hooks (the provider stack
is not mounted there) — plain markup, hard-coded text. Do not create the fonts
twice: two `next/font` calls produce two hashed class names and two font downloads.

**How to check.** Throw from a client component in the group layout (temporarily
in `NavUser`) and open the error screen — the font must match the app. The most
common real trigger is a tab left open across a deploy; the deploy half of that
is `ugt-nextjs-cicd-setup` `version-skew.md` (`deploymentId`) — this entry only
fixes how the error screen looks.

**Origin.** ugt-hrms (RT-085) · 2026-11-19
