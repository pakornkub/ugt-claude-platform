---
paths:
  - "app/**/*.tsx"
  - "components/**/*.tsx"
---

<!-- Owned by ugt-nextjs-design-setup — may be overwritten wholesale on /plugin update. -->

# Design rules (loads when touching any UI file)

## Stop — mock first when the screen gets something new

A request that adds a **new layout, a new control, or a new state** (a page
or section arrangement, a dialog/menu/filter that does not exist yet, an
empty · loading · error state nobody has seen) gets a **mock as the reply,
not the edit**: no Edit/Write to a `.tsx` until the user has picked. A
control placed in the wrong spot costs a second round; a mock costs one
message. The mock shows the real position on the page, every state (empty ·
loading · error · disabled · long text), the phone width, and the click
order; two or three options side by side when there is a real choice. End
the reply asking which one. After building, compare the running screen with
the approved mock yourself before saying done. A choice the user settles
that DESIGN.md does not cover → a dated มติ in its §10 in the same change.

No mock needed: a text, colour or spacing tweak; a change inside an existing
pattern (one more column in a DataTable, one more field in a FormDialog);
work where a mock the user already approved covers the screen; a subagent
task (no user to answer it — the caller owns the mock). Skip it as well when
the user says so for this task.

## The rules

**Before writing or changing UI, read `docs/DESIGN.md`** — it is the
project's design source of truth and wins over code, habit, and any
beautification skill.

The short version that catches 90% of violations:

- **The kit is Base UI (base-mira), not Radix**: triggers take
  `render={<X />}`, menu items take `onClick`, checkbox tri-state is
  `checked` (boolean) + `indeterminate`, open-state styling is
  `data-[popup-open]`/`data-open`. Radix idioms — `asChild`, `onSelect` on a
  menu item, `checked="indeterminate"`, `data-[state=open]` — are **ignored
  silently**: the component renders and the button just does nothing.
  When in doubt about a prop, the answer is the base-mira registry —
  `curl -s https://ui.shadcn.com/r/styles/base-mira/<component>.json` — then
  the installed types in `node_modules/@base-ui/react`. **Not the shadcn
  MCP**: it answers with the default (Radix) style, which is how the
  dead-button bug got in.
- shadcn component exists → use it. Never hand-build, never raw CSS /
  CSS-in-JS / inline styles (only truly dynamic values).
- Sizes come from the `size` prop, never from `className`. `default`
  everywhere; `size="icon"` for an icon-only button **anywhere** as long as
  it carries an `aria-label` (in a table row it must go through
  `IconAction`). **One toolbar row = one size** (`default`; `sm` only inside
  dense panels, never mixed into a row). `size="cta"` only for the page's
  header actions (`PageActions`) and the form action bar (`PageFormActions`);
  dialog/sheet footers get it from the primitive — pass no `size` there.
  `xs`/`icon-xs` are for kit internals only. Overriding `h-*`/`p-*`/`size-*` on a Button is a lint failure — if
  no size fits, fix `components/ui/button.tsx` instead.
- Approve = solid green `success` + `Check` · ordinary save/submit/create =
  primary · reject = `outline` red + `X` (never `destructive`) ·
  confirm-destructive = solid red `destructive` · secondary button next to the
  page's primary = `soft` (not `outline`, not `soft-primary`).
  Colors come from tokens only: `--status-*` = state (with an icon),
  `--cat-*` = identity/grouping (avatar via `lib/avatar.ts`), primary =
  clickable. Gradient only on a hero/banner.
- lucide only, per the fixed icon mapping in DESIGN.md §4 — never emoji,
  never a different icon for the same action.
- Tables → `DataTable`. Server-paginated data must sort/filter server-side
  (URL state) — client-sorting a partial page silently lies, so `sortable`
  (client sort, opt-in) is ignored with `serverPagination`. DataTable wraps
  itself in the §3 card on every screen size (phones = list rows in that one
  card) — never wrap it in another Card (`card={false}` for tables inside a
  dialog/sheet); a table legend goes in its `footer` prop, not below the card.
  Mobile toolbar: search → filters → tools + column settings right; the page's
  primary action stays in `PageActions`, never in the toolbar/filter row.
  Period filter = `PeriodNavigator` (first in `toolbarFilters`); ≥ 3–4 filters → secondary ones in
  `FilterPopover` (last). Value-picking overlays go through `ResponsivePopover` (bottom sheet on phones).
  Time fields = `TimeInput`, never `type="time"`. Reject/cancel reason = `ReasonDialog`. KPI tile = `StatCard`.
  Tabbed page: `PageActions` shows the ACTIVE tab's one primary action (read `?tab=`),
  nothing when that tab creates nothing — never another tab's button, never disabled.
- Shell menu = ONE nav config (`lib/nav.ts` types) feeding both
  `<AppSidebar>` and `<SiteHeader>` — never a second hardcoded list for the
  breadcrumb; group colours are `--cat-*`, never `status-*`. The list carries
  lucide icons, so a client component builds it — a Server Component layout
  cannot pass it as a prop.
- Can't-do-because-of-**permission** → hide the button. Can't-do-because-of-
  **business rule** (system row, record in use) → `IconAction disabled` with
  the reason as its label/tooltip (มติ 2026-08-21).
- Dates/numbers → `lib/format.ts` only. Screen `DD/MM/YYYY`; exported files
  ISO `yyyy-MM-dd` — different on purpose.
- Excel/CSV export → `lib/export.ts` + `ui/export-menu` from a **Route
  Handler**, one `ExportColumn[]` for both formats. Hand-rolling CSV loses
  the BOM (ไทยเพี้ยนใน Excel) and the `=`-formula guard. The export skips
  pagination, so it re-checks permission and scope server-side.
- Status UI → `StatusBadge` (tone + icon, both required). Plain
  labels/counts → `Badge`, colorless.
- Icon-only buttons → `IconAction` (label mandatory). Destructive actions →
  `ConfirmActionDialog`, text button — **every** irreversible one: delete,
  withdraw/cancel a request, and *approving* a cancellation request (a
  `ReasonDialog` with a required reason already counts). Locked by
  `components/destructive-actions-confirm.test.ts`.
- Forms → `ui/field` (zod + react-hook-form); the container follows the
  job (DESIGN.md §4 ladder): multi-step core work / needs a calendar → page
  (single column, one card per section) · one master/settings record with
  ≥ 4 fields → `SettingsSheetContent` (`ui/settings-sheet`, `xl` or `5xl` only) · ≤ 3 fields in one go →
  `FormDialog` · confirm only → `ConfirmActionDialog`. A list/checklist that
  **grows with data** is never a fixed-height Dialog. **Every form in a Sheet
  is a `SettingsSheetContent`**, whatever its field count — a bare
  `SheetContent` is only for a panel that is not a form (preview, big filter
  set), still `xl`/`5xl` wide. One primary button per
  dialog; dirty forms confirm before closing. The overlay is the card:
  no `Card` (or tinted section boxes) inside a Dialog/Sheet — group with
  headings + spacing, keep the primitive's `bg-popover` surface (kit pieces built
  for dialogs are the exception: `DetailSection`/`ApprovalTimeline`, `ReasonDialog`
  items; DataTable / `QueryLoading` inside take `card={false}`). Dialogs are 3 zones (header
  line · body · muted footer, from the primitive); a read-only dialog has
  **no footer** (✕ closes it); `AlertDialogHeader` holds title + a short
  description only — content goes after it.
- Pages → `ui/page-shell` (content capped at 96rem by `PageShell` itself —
  no per-page `max-w-*`). Sub-pages start with `PageBackLink` "‹ <parent
  name>" to a fixed href; titled cards use `CardHeading`; never add
  `shadow-*` to a Card (the elevation lives in `ui/card.tsx`).
- New colors or token edits → run the design skill's `check-contrast.mjs`
  before committing.
- Deviating from DESIGN.md on purpose? Add a dated มติ to its §10 — a silent
  deviation is a defect, and grandfathered code (§9) never spreads to new
  code.
