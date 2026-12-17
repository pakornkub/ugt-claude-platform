# App icon — drawn by Gemini for this project

One file, `app/icon.png`, does two jobs: Next.js serves it as the favicon, and
`<AppSidebar appIcon>` shows it in the sidebar header (มติ 2026-12-17). Until it
exists the header shows the UBE mark. The login page keeps `ube-logo-long.svg`
either way — that is where the company brand lives.

**Skip it** in preserve mode, or when the project already has its own icon or
favicon: keep theirs. Run it there only when the user asks ("ทำไอคอนแอป").
The create-next-app `favicon.ico` does not count as their own. It is the default
when its md5 is `c30c7d42707a47a3f4591831641e50dc` (Next 13.5–16.3) or
`2be26fb5639bc7a24d9c816567b0de5f` (16.4+); any other file is theirs. Check:
`node -e "console.log(require('crypto').createHash('md5').update(require('fs').readFileSync('app/favicon.ico')).digest('hex'))"`.
No shell → ask whose it is; never delete it unchecked.

**Skipped, or no icon yet** → `components/app-nav.tsx` has neither the
`import appIcon` line nor the `appIcon` prop that `nav-config.md` shows. An import
of a file that is not there fails `next build`, and `tsc` does not warn.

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
   The tool is absent or failed to connect → stop here, keep the UBE mark (no
   import, no prop — see above), and tell the user: enable `ugt-gemini-media`, then ask for "ทำไอคอนแอป". Never
   draw a stand-in by hand.
3. **Shrink** the chosen one with `process_image` (free, local): `resize`
   `{width: 256, height: 256}`, `format: "png"`, `outputDir` = the absolute path of
   the project's `app/` (`src/app/` in a src layout), `filename: "icon"`.
   - Replacing an icon → delete the old `app/icon.png` first: the tool never
     overwrites, it writes `icon-v2.png`, which Next.js ignores.
   - Delete `app/favicon.ico` only when it is the create-next-app default (md5 above).
4. **Wire** it in the project's `components/app-nav.tsx`:

   ```tsx
   import appIcon from '@/app/icon.png';
   <AppSidebar appIcon={appIcon} … />
   ```

   - Add `images.d.ts` at the project root and commit it, with this one line:
     `/// <reference types="next/image-types/global" />`. Without it `tsc --noEmit`
     fails with TS2307 on the png wherever `next-env.d.ts` is missing (gitignored):
     a fresh clone, and Jenkins when the Jenkinsfile is older than kit 4.107.0 (no
     `next typegen`).
   - Import it, never a `/icon.png` string: the import carries the basePath and a
     content hash, so a replaced icon shows up at once.
   - Topbar shell: where the UBE mark sits, render
     `<Image src={appIcon} alt="" width={32} height={32} className="size-8 rounded-md" />`.
5. **Look at it** in the sidebar, open and collapsed, light and dark, and in the
   browser tab. A subject you cannot name at 32 px → a simpler subject, not
   a bigger picture.

## Existing project

1. `app-sidebar.tsx` without an `appIcon` prop → take the new version through
   `/ugt-nextjs-kit-sync` first, then the steps above.
2. Its `docs/DESIGN.md` §3 still says the shell header is `ube-logo-short.svg`,
   and DESIGN.md wins over code. Propose the three current lines from
   `assets/DESIGN.template.md` §3 (ไอคอนแอป · Avatar · Logo บริษัท); on a yes, replace
   the old logo line and add a dated มติ to §10.
