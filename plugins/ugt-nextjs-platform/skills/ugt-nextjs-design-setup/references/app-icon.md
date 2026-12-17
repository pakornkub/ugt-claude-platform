# App icon — drawn by Gemini for this project

One file, `app/icon.png`, does two jobs: Next.js serves it as the favicon, and
`<AppSidebar appIcon>` shows it in the sidebar header (มติ 2026-12-17). Until it
exists the header shows the UBE mark. The login page keeps `ube-logo-long.svg`
either way — that is where the company brand lives.

Works the same on an existing project ("ทำไอคอนแอป"): `app-sidebar.tsx` without an
`appIcon` prop → take the new version through `/ugt-nextjs-kit-sync` first.

## Steps

1. **Pick the subject** from `docs/requirements-brief/00-overview.md` (or the
   README / app name): ONE object that says what the app does — a knowledge hub
   → an open book with a spark; leave requests → a calendar with a check.
2. **Generate** with the `gemini-image` MCP (`generate_image`, `aspectRatio`
   `1:1`). Each call is billed to the user's own key: say so, make one, show it,
   and make another only when the user asks. Prompt:

   > App icon, `<subject>`, one bold simple glyph in white, centred, filling
   > about 60% of the frame, on a solid `<primary colour as hex>` background
   > that runs to all four edges. Flat vector style, thick strokes, high
   > contrast, readable at 32 pixels. No text, no letters, no logo, no rounded
   > corners, no border, no shadow, no mockup.

   Rounded corners come from CSS; corners drawn into the picture leave white tips.
   The tool is absent or failed to connect → stop here, keep the UBE mark, and
   tell the user: enable `ugt-gemini-media`, then ask for "ทำไอคอนแอป". Never
   draw a stand-in by hand.
3. **Shrink** the chosen one with `process_image` (free, local): resize to
   256 × 256, PNG → save as `app/icon.png` (`src/app/` in a src layout). Delete the
   scaffold's `app/favicon.ico`, or browsers may keep showing it.
4. **Wire** it in the project's `components/app-nav.tsx`:

   ```tsx
   import appIcon from '@/app/icon.png';
   <AppSidebar appIcon={appIcon} … />
   ```

   Import it, never a `/icon.png` string: the import carries the basePath and a
   content hash, so a replaced icon shows up at once.
5. **Look at it** in the sidebar, open and collapsed, light and dark, and in the
   browser tab. A subject you cannot name at 32 px → a simpler subject, not
   a bigger picture.
