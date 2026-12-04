# Studio

`/studio.html` extends RepoShelf with three original tools and 120 procedural backgrounds. It uses vanilla JavaScript, local SVG/canvas rendering and the existing shared profile menu. No new paid service, generation API or serverless function is required.

## Access

Browsing, previews and editing are public. All supported downloads, code-copy actions and saves require sign-in. `/api/prompts?area=studio-access` authorises tool exports; `studio-background` returns an accepted background's export package. Both reuse the existing session and current legal acceptance check. The account/legal return paths preserve Studio settings for up to one hour.

Recipes and preview code are intentionally public. The gate controls supported export actions, not the secrecy of mathematical recipes or pixels already shown to visitors. AI image originals and download variants use a private storage bucket and a server-issued 60-second link.

## Tools

- Gradients: linear, radial, conic, mesh, aurora and waves; two to six colours; three to nine mesh points; seeded grain and optional slow drift. Mesh points can be dragged or changed with labelled keyboard sliders. Exports include PNG, SVG, CSS, React and Tailwind. Radial CSS and complex backgrounds reuse the SVG renderer to match previews. Reduced-motion settings disable drift.
- Colour ramps: eleven 50–950 steps, with the supplied brand colour retained at 500. OKLCH lightness, gamut mapping and measured black/white text contrast produce CSS variables, a Tailwind theme or JSON.
- ASCII: local text or PNG/JPEG/WebP input, luminance mapping, character ramps and Floyd–Steinberg dithering. Uploaded files are bounded to 12 MB and 20 megapixels before decoding. Fit and actual-size previews retain full-resolution text/SVG/PNG exports.

Shared links include tool settings and text, never uploaded image data. Preview contrast is sampled from the headline area; it does not certify arbitrary content placed on the background.

## UI components

The UI components tab contains the existing searchable component library, live previews, member-only prompts/code/ZIP downloads and saves. It shares Studio’s account menu. Old UI links redirect with the component id preserved; saved components open directly in Studio.

## Background catalogue

Run `npm run studio:build`. The deterministic builder produces 1,800 candidates, selects 120 distinct recipes and writes six contact sheets to `artifacts/studio/`. Review the sheets before accepting changes. The first release was visually reviewed; near-identical grain pairs were corrected by varying their focal position. Static thumbnails are under 20 KB each and total approximately 0.5 MB.

Public files are `dist/studio/index.json` and `dist/studio/thumbs/`. Saved resources use `ss:bg/<id>` and appear as Saved resources in My collection. Analytics reuse the existing resource action store.

## Release order and setup

Studio tools and procedural backgrounds launch first. The Images tab stays hidden while `dist/studio/images/index.json` is empty; image production follows the offline workflow in [IMAGE_LIBRARY.md](IMAGE_LIBRARY.md).

Apply the new `studio_library` migration before deploying the matching application. It widens saved-resource keys, creates the private `studio-images` bucket with a restrictive server-only policy, and allows legal version `2026-10-13-v4` while retaining older accepted versions for the deployment transition. No catalogue database tables or new functions are added. Use the existing RepoShelf Supabase project, `jccogltqhkffuderukrj`.

Validate with `npm run studio:test`, the existing prompts/UI/account/legal tests, and `npm run build`. Browser checks are in `scripts/verify-studio-ui.mjs`; run against `scripts/serve.mjs` with Playwright available. They cover guest return, member PNG/JSON/text exports, keyboard tabs, local editing offline, filtering, reduced motion and mobile layout. External account/storage services are fixtures in these tests; deployment checks still need the configured project.

Studio's root entry script is fingerprinted into `/assets/` during deployment. Its imports must use `/studio/` URLs so that relocating the entry does not break module loading. `tests/studio-assets.mjs` checks that the minified entry and its complete import graph resolve from their production locations; pass `--built` after `node scripts/build-public-assets.mjs --assets` to check the emitted files. Set `REPOSHELF_STUDIO_BUILT=1` when running the browser checks to serve those actual built files through Playwright, with no separate development server. This still uses account/API fixtures, not a real member session.

Animation speed ranges from ¼× to 4×. At 1×, a drift takes four seconds each way; recipes and shared links retain the speed, and CSS/React/Tailwind exports use it. Reduced-motion settings disable the animation. PNG and SVG exports are still images. ASCII text fitting uses measured glyph bounds for accents and descenders; preview and SVG rows include extra vertical spacing, and editing resets the preview to its first row.

Selected AI images include optional 8-second animations derived locally from their reviewed still artwork. The editor starts with a still and offers Play/Pause for a small preview, plus a signed-in MP4 download. No visitor generation API or paid video service is used.

## Patterns, motion and typography

Three further local editors use the same member/legal gate and compact shared links. Reference research is recorded in [STUDIO_TOOL_REFERENCES.md](research/STUDIO_TOOL_REFERENCES.md); catalogue states and unavailable reference sources are explicit. Original implementation, no new runtime dependency.

- **SVG patterns:** dots, rings, lines, grid, waves and diamonds; spacing, mark size, opacity, palette, transparency and repeating-safe orientation. Export a repeating SVG tile, full-preview PNG or CSS background.
- **Motion:** waves, aurora ribbons and deterministic orbiting particles, plus interface cubic Bézier easing with presets and four editable coordinates. Speed, palette, detail, movement, play/pause and timeline scrubbing. Starts paused; background geometry deforms in place. Playback suspends in hidden tabs/documents and respects reduced motion. Export dependency-free animated HTML, current-frame PNG or (in interface mode) timing CSS. The HTML begins paused and retains its reduced-motion guard. These are mathematical animations, not generated video.
- **Typography:** heading/body font pairs, modular scale, fluid sizes, base size, leading, tracking, reading measure, preview width and editable specimen text. Export scoped responsive CSS or type tokens JSON. Preview width simulates available viewport width; exported sizes interpolate over 360–1440px at a 16px root and retain rem bounds. Existing Manrope/DM Sans are self-hosted; local Georgia/system families require no new font download. Font loading remains the recipient project’s responsibility.

The three tools have no network dependency after loading except the existing export authorisation. Sharing includes settings/text for the selected experiment. Motion links restore a still phase, never autoplay. PNG exports are still images; no video encoding or paid service is introduced.

### Typography text effects

Typography now has separate Type system and Text effects workspaces. Effects combine straight/arc/circle/wave layouts with glow, neon, spotlight, embossed or enamel-style SVG relief and grapheme/word animation. Duration, stagger, weight, light position and timeline are editable; exports include SVG/PNG snapshots and a paused, self-contained animated HTML page. Fonts use documented fallbacks. These are native SVG material treatments, not a full 3D physical renderer. Existing type-system exports and links remain supported. Pointer spotlight input has matching X/Y sliders. All supported exports use the existing member/legal gate.

### Seeded organic patterns and mosaics

Patterns additionally include organic blobs, Truchet arcs, flowing contours, periodic Voronoi cells and triangular mosaics. Seed/shuffle, variation, density and secondary colour controls share the existing recipe and export gate. The optional 2×2 view repeats the actual SVG tile. Voronoi uses bounded half-plane clipping over a periodic neighbourhood; triangular mosaics use a jittered periodic grid. Tile/full raster comparison and area coverage tests verify the repeat construction. No geometry package or new runtime dependency is added.

### Motion lab
The Motion tab has two modes: Experiments (the existing editors) and Motion lab. The lab holds four original tools in an accessible tab list (arrow keys move between tabs): **Ease lab** (cubic Bézier handles plus elastic, bounce and wiggle generators with a preview; exports a CSS `cubic-bezier()` or `linear()` list and JavaScript), **Stagger designer** (an item grid with start/centre/edges/random ordering, amount and ease, with a timeline), **Path rider** (drag anchors on a curve and fly an object along it; exports the SVG path and a Web Animations snippet) and **Draw reveal** (stroke-dash drawing of an SVG path with reveal and trim controls). Everything runs in the browser; copy buttons use the clipboard and report through Studio's status line. Source: `dist/studio/motion-lab.mjs`; the easing maths is covered by `tests/motion-lab.mjs`.

### Motion effects and interactive ink
Motion now includes seeded harmonic flow fields, deforming plasma fields, an adjustable damped spring and ellipse/figure-eight path previews. Flow, plasma, paths and other procedural backgrounds repeat over the timeline; springs use two opposing damped responses. Playback starts paused, supports speed changes and stops when hidden or reduced motion is requested.

Fluid ink is an original bounded CPU simulation (32 × 32 velocity/dye grid), with pointer painting plus keyboard-accessible Add/Clear ink buttons, brush radius, drag force, curl and dye dissipation controls. This intentionally avoids GPU setup and paid APIs. It is a simulation, not a promised seamless loop. Shared links save seed/settings; exported offline HTML preserves the current field and supports further painting. Current-frame PNG uses the actual preview canvas. Research references are documented in `docs/research/STUDIO_EFFECTS_ROADMAP.md`; no third-party source is bundled in these new renderers.

Typography text-effect controls now follow the selected renderer: radius for arc/circle, relief depth for embossed/enamel, relevant light/glow colour controls, duration/timeline for animation and stagger only for multi-unit reveal/rise. Automatic light sweep owns Light X; its pointer hint is hidden. Inapplicable fields are hidden and disabled while their values remain in settings. Hidden stagger values do not extend non-reveal animation cycles.

### Preview and control repairs
UI component cards retain the complete thumbnail aspect ratio. Gallery selection brings the selected preview heading into view; Back to gallery returns to its filters. Sparse shared looks apply only their included tool settings. Missing ramp settings no longer crash restoration; malformed URLs quietly return to a fresh workspace.

Text size is bounded to the current phrase/layout fit envelope, with its actual maximum shown in the slider tooltip. Wave typography adds height, cycle count, offset and interpolated start/middle/end font scales. Embossed/enamel have explicit relief edges and reflective faces; moving light uses a travelling colour band and weight breathing adds a visible stroke alongside font-weight changes. Pattern stroke limits, grid/contour density steps, motion layer counts and available type-preview width now match their renderers. Gradient angle/point/speed controls already depend on relevant modes. ASCII width, type scale, lighting, brush and timing ranges were checked against their consumers.

### Colour wheel and harmony tools
Colour Ramps includes a clearly labelled button opening its wheel and contrast tools. The SVG hue wheel supports pointer dragging, with equivalent hue/saturation/lightness sliders for keyboard use. Complementary, analogous, split-complementary, triadic, tetradic and monochrome palettes feed the existing OKLCH ramp. Harmony CSS/JSON exports use the existing member/legal gate. A foreground/background checker reports WCAG normal AA, large AA and normal AAA with colour swapping and base-colour reuse. Harmonies use conventional HSL hue angles; they do not promise perceptual uniformity or accessibility without contrast checks. No new dependency or service is used.

Studio's production entry is now a single bundled ES module whose filename hashes the nested controllers as well as the root script. This prevents new HTML from loading a stale cached controller through unversioned `/studio/*.mjs` imports. Source modules remain readable for development. The token-name HTML pattern is compatible with Chromium's Unicode-sets (`v`) pattern validation, and deployment asset tests enforce both properties.

### Contrast-to-typography workflow and ASCII text detail
A fresh contrast checker uses Brand colour for its text and follows brand changes until the text colour is edited or swapped. The compact checker places an accessible SVG swap button between its two colour wells. Copy to Typography applies the text colour to both heading and body, applies the background, seeds Text Effects ink/background and opens Type System; other typography settings remain intact. Type System has independent heading, body and background colour controls, persisted in recipes and included in CSS/JSON exports. Existing saved custom checker colours are preserved.

Text ASCII now samples padded measured glyph bounds instead of a mostly empty 16:9 canvas, reserves at least twelve sampling rows per text line plus outer space, and uses a text-dependent minimum column count (30–120, with a 160 maximum). Fit to preview accounts for both width and height; horizontal overflow at the minimum readable preview size exposes scroll controls. Image sampling keeps its existing aspect-ratio path. A raster regression compares a long phrase against the old full-frame conversion and verifies increased ink-row detail without losing the measured source bounds. Very long text still benefits from explicit line breaks.

### Live backgrounds
One hundred and eighty original WebGL backgrounds are mixed into the Backgrounds gallery, two live for every static one near the top, in a curated order that leads with the strongest and most varied. They are tagged "Live" and grouped as Live shaders, Live nature, Live geometric, Live tech & retro, Live light & particles, Live materials, Live industrial (including automotive), Live ASCII & dither, Live patterns, Live fluid & light and Live simulations. Each is a fragment shader written for RepoShelf from standard techniques (value-noise fbm, domain warping, Bayer dithering, metaball fields, polar coordinates); no third-party shader source is included. The Motion, SVG patterns and ASCII tabs link to the matching live category.

- **Files:** `dist/studio/live-runner.mjs` (the self-contained WebGL runner), `dist/studio/live-prelude.mjs` (shared GLSL helpers: noise, Voronoi, SDF shapes, palette ramp), `dist/studio/live-pack-*.mjs` (one themed pack each: nature, geometric, tech, light, industrial and a second round) plus the first set in `dist/studio/live-shaders.mjs`, which also holds the catalogue order, parameter clamping and exports, and `dist/studio/live.mjs` (the editor). To add one, put its shader and an entry in a pack, run `npm run studio:thumbs`, and look at the contact sheet before keeping it.
- **Performance:** the runner lowers its render resolution automatically when frames run long (down to about 45%) and raises it again when there is headroom; it also caps the pixel ratio, pauses when hidden or off screen, and draws a still frame for reduced motion. PNG exports always render at full size. The server imports the catalogue, so saves and collection snapshots use the same ids. Thumbnails are rendered from the real shaders by `npm run studio:thumbs` (blurred slightly if a dense pattern would exceed about 28 KB) (needs Playwright with Chromium) and a contact sheet is written to `artifacts/studio-live/` for review.
- **Controls:** speed, scale, one shader-specific amount, four colours, shuffle and reset. Shared links keep tuned settings. Preview pauses when hidden or off screen, and draws a still frame when reduced motion is on. Live backgrounds need WebGL; without it the editor says so.
- **Exports:** current-frame PNG, a dependency-free standalone HTML page and a React component. The runner source is embedded in the export, so it needs no libraries. All use the existing member and legal gate; the SVG, CSS and Tailwind exports are hidden because a shader has no static equivalent.
- **Tests:** `tests/studio-live.mjs` checks metadata, bounded parameters, thumbnails, export safety and server validation. Set `REPOSHELF_PLAYWRIGHT_MODULE` to also compile every shader in Chromium.

### More text effects
Typography text effects add Decrypt, Typewriter, Focus pull, Glitch and Pressure wave animations, plus Moving gradient and Outline looks. They live in the same self-contained SVG renderer as the older effects, so SVG, PNG and animated HTML exports carry them. Typewriter and Decrypt use the stagger control; Glitch uses strength.

### November 2026 review

- **Sweep** (20 backgrounds) is a sixth static family built on the conic type, which the library did not use. The Gradients family's twenty linear backgrounds share a narrow angle range and several pairs are near-identical in structure (lagoon/tide, ember/peach, olive/rose); they are kept unchanged because members may have saved them, and Sweep adds the variety instead. Sweeps end on their first colour so the wrap has no seam. The first five families keep their seeds and recipes; the only change to their published records is the explicit default `speed: 1`.
- **Live simulations** (8 live backgrounds, `dist/studio/live-pack-sim.mjs`): Smoke Plume, Sandstorm, Falling Sand, Turing Spots, Gas Giant, Murmuration, Ink Drop and Dust Beams, matching the catalogue's simulation focus. Four lead the curated order after Ocean Swell.
- Every live shader compiles in Chromium (`REPOSHELF_PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/studio-live.mjs`; note the `.mjs` entry, which the test imports as ESM).

### Game Dev
The **Game Dev** tab (`#gamedev`) has two sub-tabs. **Terms** lists 34 game development terms in four groups (3D & rendering, Game feel, Systems, Performance). Each card has a plain-language explanation, a prompt that can be copied into an AI coding assistant and a small canvas demo, all written for Studio in `dist/studio/gamedev.mjs`. Demos only animate while the tab is open and the card is on screen, and hold still under reduced motion. **Sound** is a "Coming soon" placeholder. `tests/studio-gamedev.mjs` covers the tab, term count and demos.

### Styles
The **Styles** tab (`#styles`) is a searchable library of brand colour and type records. Data lives in `dist/studio/styles-data.mjs`; `dist/studio/styles.mjs` renders it. Each record has a colour palette with hex codes and roles, any typefaces the sources stated, optional design tokens (spacing, corner radius and type sizes, kept exactly as printed), rules and notes, source links and a CSS-only mock-up preview. Opening a record shows every colour (click to copy), and offers **Copy CSS variables** and **Copy AI prompt**.

- **Source tiers:** `official` records take their colours from the company's own guidelines or design-system pages (Discord, GitHub Primer, IBM Carbon, Vercel). `compiled` records take them from palette collections (Mobbin, Brand Palettes), which sometimes disagree; the other value is kept in the record's `alt` note.
- **Nothing is invented:** a field a source did not state is left out, and the record says so. No logos are stored or shown, and prompts tell the AI tool not to use the brand's name or marks.
- **Design systems:** records with `tokens` come from public design-system pages (GitLab Pajamas, Elastic EUI, GOV.UK, USWDS, NHS, Ant Design and others). Tokens flow into **Copy CSS variables** and the AI prompt. Many design-system sites are client-rendered or login-gated and print no values, so those (for example Cloudscape, Salt, Lightning, Spectrum, Pinterest Gestalt, Uber Base) are skipped until a readable source is found. Gemini's second list (16 added: CFPB, Scottish Government, NSW, Ontario, Europa, Cyprus, CMS, Co-op, Ubuntu, Beamery, Bootstrap, Stanford, MIT, Berkeley, Cambridge, Cornell) was checked page by page; Queensland, France DSFR and Michigan returned 403, Supabase needs repo access, the de Beaumont PDF was skipped and Tailwind v2 was outdated. A fourth list added eBay, Docker, Brand Estonia, GNOME, MUI, JHU, Duke, Georgia Tech, WU Vienna and O3DE; YouTube (empty page), Samsung (no hex), Bulma (HSL only), Mantine (few shades printed), UCL (403) and the Adyen, Air Canada and UNICEF PDFs were skipped. A third list added SBB and Toyota; Deutsche Bahn (no hex values printed), Kiwi.com Orbit (one code sample), Mercedes-Benz (archived, no values) and the TfL and Ebbett PDFs (unreadable) were skipped.
- **Adding a batch:** append records to `STYLES`, keep hex values as `#RRGGBB`, give every record at least one https source link, and update the count in `tests/studio-styles.mjs`. Checked 4 December 2026.
- **PDF sources:** the page reader cannot read PDFs, but they can be downloaded and read with `pdftotext -layout` (T-Mobile and Booking Holdings were added this way). Skipped from a list of 16 PDFs: UNIQLO (an unofficial student-style guide), the Cleveland Browns link (it is actually an LA Rams guide), Sands (403), PlayStation (503), Formula 1 (403) and the small or third-party-hosted guides.
- **GitHub token files:** `raw.githubusercontent.com` file paths can be downloaded and read directly (Mantine, BBC, Bootstrap v5.3.3 and Tailwind v3.4.17 were added this way). Gemini's round 2 branch paths for 15 other files returned 404, so they were not used; version-tagged paths such as `/v5.3.3/` are more reliable than `main`.
- **Round 3 results:** of 28 links Gemini returned, 24 downloaded and their candidate hexes matched. Added: Supabase, Firefox Photon, Estuary and a DSFR email-template record. Left out: Akamai (403), Michigan (403), UCL (503, dev site), IOC (no response), Kong (a 10,000-line token dump), Enovaui and the Olympic, Netomnia, NYC Ferry, UNESCO and Field Foundation files (the quoted hex was missing, or the colour names were unclear).
- **Round 4 results:** 25 of 26 files downloaded (SOLUM was an image-only PDF). Gemini now quoted colour names, and most hex codes matched. Added Healthwatch England, Degreed, Libro, Do it Best, US Foods and Move United. Skipped Instacart (the PDF sits on a designer's personal site, not the company's), SOLUM, and small or obscure organisations that were verified but not yet turned into records.
- **Round 5 results:** 22 files checked; 19 downloaded and matched. LNER, Mortgage Direct and Somerset Council returned 403 although Gemini said it had verified them. Added Sound Transit, Television Academy, Georgia Aquarium and Opodo. The remaining verified files are small or obscure organisations.
- **Round 6 results:** 14 PDFs checked; 11 downloaded and matched. Ramsar, TUFC and CSCC returned bot-block pages, not PDFs. Gemini reported only one or two colours per file, so all values were re-read from the PDFs; the full palettes were larger. Added Orillia & Lake Country, Boise Cascade, 4TheWall, C3 AI, Idiap and Parks Victoria (library now 100). Delamar, Tangaroa Blue, Brighter Hope, Mount Holyoke and Factory Expo verified but not added (small or partial palettes).
<<<<<<< HEAD
- **Round 7 results (retries):** University of Michigan PDF downloaded and matched, and was added (library now 101). UCL and Somerset Council returned 403 again. Toyota, eBay and Wikimedia Codex offered nothing new (Codex fonts were already in the record; the Toyota layout page gives no numbers; eBay layout page has no readable values).
=======
>>>>>>> origin/main
- **Round 4 prompt:** `docs/GEMINI_STYLE_SOURCES_PROMPT_4.md` replaces round 3. It records round 3's results (24 of 28 links downloaded and most hex codes matched, but PDFs often lacked colour names, several sites blocked bots, and most of the retry list was silently skipped), requires a row for every retry, asks for colour names beside every hex, and keeps the 250 limit.
- **Round 3 prompt:** `docs/GEMINI_STYLE_SOURCES_PROMPT_3.md` replaces round 2. It reports the guessed-path 404s, mislabelled or unofficial PDFs and made-up hex codes from earlier answers, allows official text-based PDFs, and raises the limit to 250 candidates. Regenerate it after each batch.
- **Round 2 prompt:** `docs/GEMINI_STYLE_SOURCES_PROMPT_2.md` lists every source that failed and why, asks Gemini for replacements, and adds a focus on consumer brands.
- **Finding more sources:** `docs/GEMINI_STYLE_SOURCES_PROMPT.md` is a ready-made prompt for asking Gemini to suggest readable, first-party sources (token files, documentation pages) for the next batch, with the list of systems already covered or found unreadable.
