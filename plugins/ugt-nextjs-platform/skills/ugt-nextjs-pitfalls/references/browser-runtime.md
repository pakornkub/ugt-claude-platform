# Browser runtime — what only a real browser shows

Caching, hydration, scrolling and pointer events: each of these passed every
jsdom test and broke only in Chrome / on a phone. Check them in a real browser
before calling the change done.

## 1. A replaced file in `public/` keeps showing the old version

**Symptom** — an image (logo, login background, PDF template) was replaced in
`public/` under the **same file name** and deployed; the file on the server is
new, but users — or you — still see the old one. A hard reload sometimes fixes
it for one browser only.

**Cause** — every cache between the file and the user keys on the URL, and the
URL didn't change. Next.js itself serves `public/` with `max-age=0`
(revalidate), but anything that adds a lifetime keeps the old bytes until it
expires: a reverse-proxy/CDN rule for image extensions, a `headers()` entry in
`next.config`, the browser cache those set, and `next/image`'s optimizer cache
(`.next/cache/images`, keyed by the source URL). Next.js can't fingerprint
files in `public/` — only imported assets get a content hash.

**Fix** (pick one)

- Import the asset instead of referencing `public/` (any folder outside
  `public/`): `import hero from '@/assets/login-hero.webp'` →
  `<Image src={hero} … />`.
  Next emits `/_next/static/media/login-hero.<hash>.webp` — a new hash on
  every content change, cached safely forever.
- Must stay in `public/` (a URL other systems link to, a file served raw) →
  **new file name** per content change (`login-hero-v2.webp`), update every
  reference, delete the old file. A `?v=2` query works for the browser but
  some proxies ignore query strings.

**How to check** — DevTools → Network → the image row: `(disk cache)` /
`304` with the old size means a cache served it. `curl -I <url>` from outside
and compare `Content-Length` / `Last-Modified` / `ETag` with the new file. Before
deploy: `git diff --stat -- public/` showing a **modified** binary (not
added/deleted) is the warning sign.

## 2. React #418 on every page load on phones — a hook read the window during render

**Symptom** — console `Minified React error #418` (dev: "Hydration failed
because the server rendered HTML didn't match the client") on every navigation
when the viewport is narrow; wide screens are clean. React throws the server
HTML away and re-renders the whole root — a flash and lost scroll on each page.

**Cause** — a hook (typically `useIsMobile`) answers from the browser during
the first render:

```ts
// ❌ server: guard → false (desktop tree) · phone hydration: true (Sheet tree)
//    (without the guard the server throws ReferenceError instead)
const [isMobile] = React.useState(
  () => typeof window !== 'undefined' && window.innerWidth < 768,
);
```

The server renders one tree, the phone's hydration pass renders another. Same
class of bug: `matchMedia`, `localStorage`/`sessionStorage`, `navigator.*`, or
`typeof window !== 'undefined' ? … : …` deciding what to render.

**Fix** — the first client render must equal the server render, then update:

```ts
// hooks/use-mobile.ts
const QUERY = '(max-width: 767px)';
const subscribe = (cb: () => void) => {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
};
export function useIsMobile() {
  // 3rd arg = server snapshot, also used while hydrating → no mismatch
  return React.useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
```

The shadcn registry `use-mobile` (state starts `undefined`, read in an effect,
returns `!!isMobile`) is equally safe — keep it. When only the **look**
differs (spacing, columns, hidden text), use CSS breakpoints (`md:hidden`,
`max-md:*`) instead of a hook — no JS, no flash. Use the hook only when the
component tree differs (Popover vs Sheet — kit `ResponsivePopover`).

**How to check** — `verify.mjs` flags `useState(() => …window/matchMedia/
localStorage…)` initializers (WINDOW-IN-RENDER). Reproduce with a production
build at two widths (< 768 and ≥ 768): the error only at one width means a
viewport-dependent render; on **every** page it lives in the app shell
(sidebar/header), not in the page.

## 3. A link to `/page#section` lands at the top — the route has `loading.tsx`

**Symptom.** A link from another page (a search result, notification or menu) to
`/docs/leave#s-7-4` changes the URL to include the hash, but the page stays at
the top while the section is far below ("กดลิงก์แล้วไม่เลื่อนไปหัวข้อ"). A link to the
same hash *within* the page scrolls fine.

**Root cause.** On a client-side navigation Next scrolls to the hash once,
while the route's `loading.tsx` skeleton is still on screen. The element with
that id does not exist yet, and Next does not retry when the real content
streams in. Same-page anchors work because the element is already there. When
the scroll container is a layout `div` rather than `window`, the browser's own
hash jump does not help either.

**Fix.** On mount, scroll once from a client component of the destination page,
by which time the content has rendered:

```tsx
'use client';
// a link from another page to `/…#id`: Next scrolled while loading.tsx was up
React.useEffect(() => {
  let id: string;
  try {
    id = decodeURIComponent(globalThis.location.hash.slice(1));
  } catch {
    return; // malformed %-escape in a hand-edited URL — no scroll, no crash
  }
  if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' });
}, []);
```

`decodeURIComponent` is needed for non-ASCII ids, and throws `URIError` on a
malformed hash such as `#%E0` — hence the `try`. Dropping `loading.tsx` also
fixes the problem, but then every slow load shows no skeleton.

**How to check.** Navigate from another page and measure the target
(`document.getElementById(id).getBoundingClientRect().top` ≈ 0). A correct URL
does not prove that the page scrolled.

**Origin.** ugt-hrms (RT-067) · 2026-11-02

## 4. A button whose content remounts on press never fires `click` in Chrome — tests still pass

**Symptom.** Clicking a floating button (an animated mascot that "flinches" on
press) does nothing in the browser — `aria-expanded` stays `false`, no error.
An event log on prod showed `pointerdown` on an inner SVG `<rect>` →
`pointerup` on the `<button>` → **no `click`**. The jsdom test that clicks the
button passes.

**Root cause.** `onPointerDown` set state that changed a `key` on the inner
SVG group, so React **remounted** it. The element that received `pointerdown`
was gone from the document before the pointer came up, and Chrome does not
dispatch `click` when the press target was removed mid-press (the up lands on
an ancestor, but the down target no longer exists). jsdom dispatches `click`
regardless, so a unit test cannot see this. Same trap for any button that
swaps its icon/label on press (a spinner replacing the icon in
`onPointerDown`, a `key` tied to pressed state).

**Fix.** Make the changing children transparent to the pointer, so every press
lands on the `<button>` itself — the element that does not remount:

```tsx
<button type="button" onPointerDown={() => setMood('startled')} onClick={toggle}>
  {/* key={mood} remounts the art on press — keep it out of hit-testing */}
  <Mascot key={mood} className="pointer-events-none size-16" />
</button>
```

Or change state on `click`/`pointerup` instead of `pointerdown` when the
content must react to the press.

**How to check.** A button with its own pointer handlers and content that
changes on press must be clicked in a real browser before it is called done —
a passing jsdom click test proves nothing here.

**Origin.** ugt-hrms (RT-110) · 2026-12-03
