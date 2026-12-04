# Prompt for Gemini, round 3: lessons learned, retries and up to 250 candidates

Paste everything below the line into Gemini. It replaces the round 2 prompt (`GEMINI_STYLE_SOURCES_PROMPT_2.md`). Regenerate it after each batch so the lists of successes and failures stay current.

---

You are helping me build a searchable library of brand and design-system style records (colours, typefaces, spacing, corner radius, type sizes, usage rules). You have sent me three lists so far. I checked every link by downloading and reading it. The results are below, so you can avoid repeating the mistakes that wasted the most time.

## What went wrong in your last answers (please fix these habits)

1. **You guessed file paths, and most were wrong.** Of about 20 GitHub file paths you gave me last time, only 4 existed. The other 16 returned "404 Not Found" (for example the Queensland, DSFR, Supabase, Deutsche Bahn, SBB, eBay, Wikimedia, Guardian, Wise, Decathlon, Skyscanner, Klarna, Mozilla Acorn and Kiwi.com token files). **Only give me a file path you have opened yourself and seen the values in.** If you cannot open it, do not include it.
2. **You gave me a branch name (`main` or `master`) that did not exist or had moved the file.** A path pinned to a **release tag or commit** is much safer (for example `.../v5.3.3/scss/_variables.scss`). When you can see a tag or release, use it. Otherwise say which branch you opened it on.
3. **You gave me PDFs although I asked for none.** I can read a text-based PDF if I download it, so PDFs are now allowed (see the rules below). But several were unusable: scanned or compressed with no text, over 10 MB, behind a 403, mislabelled (a "Cleveland Browns" link was actually an LA Rams guide) or unofficial (a student-style UNIQLO guide, a 2013 copy of a North Face guide on a personal blog).
4. **You quoted hex codes that were not on the page.** For example the DSFR codes were wrong, and for Samsung, YouTube and Deutsche Bahn the colour pages printed no hex codes at all. The two values you quote for each link must be ones you actually saw there, copied exactly.
5. **Some "design systems" were just a colour list.** One code sample with a single colour group, or an archived repo with no values, is not enough.

## What has worked well (do more of this)

- **Public GitHub files with real values**, opened by exact path: `default-colors.ts` (Mantine), `colours.js` (BBC), Bootstrap's `_variables.scss`, Tailwind's v3 `colors.js`.
- **Documentation pages that print every value as text**: government design systems (GOV.UK style), university brand guides and open-source design-system sites.
- **Official brand-guideline PDFs on the company's own site that contain real text** (T-Mobile, Booking Holdings). Check that you can select and read the hex codes in them.

## What I can and cannot read

- I make a plain web request and read the text. I do **not** run JavaScript, log in, click tabs or look at images.
- I **can** download `raw.githubusercontent.com/<org>/<repo>/<tag-or-branch>/<path>` files, and text-based PDFs up to roughly 30 MB.
- I **cannot** read: pages that show only a heading without JavaScript, login or SSO walls, sites that return 403 to bots (Queensland, France DSFR, Michigan and UCL did), image-only or compressed-text PDFs, colours shown as pictures.

## What I want

Public design systems, brand-guideline pages or official brand-guideline PDFs, and open-source token files, from well-known companies, institutions and public services. The more of these fields a source prints as text, the better: **colour hex codes with names, typefaces, spacing scale, corner radius, type scale, usage rules**.

Please give me **up to 250 candidates**. Quality still matters more than count: a short list of verified sources is better than a long list of guesses. Aim for a wide spread:

- Consumer brands I do not have yet: food and drink, supermarkets, fashion and sport, entertainment and gaming, social and messaging apps, travel, airlines and hotels, consumer banking and insurance, telecoms and energy, consumer electronics and cars, home and DIY, education apps and kids' brands
- Government and public services in other countries
- Universities and non-profits
- Open-source design systems and frameworks
- Enterprise and developer tools that publish **readable** token files

## Preferred sources, in order

1. **Token files in public GitHub repos, opened by exact path** (`tokens.json`, `variables.css`, `_variables.scss`, `colors.ts`, `theme.ts`, Style Dictionary output). Give the raw URL and the tag or branch you used.
2. **Documentation pages that print hex values in the HTML**, with separate colour, typography, spacing and radius pages.
3. **Official brand-guideline pages** on the company's own site.
4. **Official brand-guideline PDFs on the company's own site**, only if the text is selectable, the file is under about 30 MB, and the file is clearly the company's own current guide. Say "PDF" in the table and give the page number where the colours are.
5. Reddit threads, design blogs or "awesome" lists only to **discover** the sources above. Never give me the list page.

## Do not give me

- Roundup articles, agency case studies, Dribbble or Behance concept work, student or fan-made guides, or copies of a brand guide on someone else's site.
- Logo-only or media-kit pages with no colour or type values.
- Palette-aggregator sites (Mobbin, Brand Palettes, Color Hunt and similar).
- Anything behind a login, anything you have not opened yourself, or any path you are not sure exists.
- Anything in the "Already covered" or "Tried and unreadable" lists, unless you are giving a **different readable URL** (see the retry list).

## Retry list: kits that failed. Find a working source or say "none found"

Give me a **different URL that you opened and saw the values on**. Do not repeat the URL that failed. For each row, add one line: what you did differently.

| Kit | What went wrong last time |
|---|---|
| Queensland Government Design System | Pages returned 403. Your GitHub path `qld-gov-au/qgds-qol-mvp/.../variables.scss` returned 404 |
| France DSFR | Colour page returned 403. Your `GouvernementFR/dsfr/.../_variables.scss` path returned 404 |
| University of Michigan, UCL | Colour and typography pages returned 403 |
| Supabase | Your `supabase/supabase/.../colors.ts` path returned 404 |
| Deutsche Bahn (DB UX) | Colour page names colours but prints no hex. Your `core-web/.../default.css` path returned 404 |
| Kiwi.com Orbit | `orbit-design-tokens/src/defaultTokens.ts` returned 404 |
| SBB | Colours worked (red `#EB0000`, blue `#2D327D`). Typography and spacing pages returned 404, and the `lyne-design-tokens/dist/css/sbb-variables.css` path returned 404 |
| eBay Playbook / Skin | The colour page was cut off, spacing showed token names only, and `eBay/skin/.../evo-core.less` returned 404 |
| Wikimedia design tokens, Mozilla Acorn, Wise Neptune, Decathlon Vitamin, Skyscanner Backpack, Klarna UI, Guardian Source | The GitHub paths you gave all returned 404 |
| Nord (Nordhealth) | The tokens page is probably script-rendered: tell me if you opened it as plain text |
| Bulma | Your file uses `hsl()` colours. I would like a hex source if there is one |
| YouTube, Samsung | The official colour pages print no hex codes |
| TfL Elizabeth line, Ebbett, Adyen, Air Canada, UNICEF, de Beaumont Foundation | PDFs whose text could not be read |
| Las Vegas Sands, Formula 1, PlayStation, Cleveland Browns | PDFs: 403, 503, or a different team's guide |
| Deutsche Bahn, Toyota | Toyota is done for colours and type; I only want Toyota's spacing or radius if a readable source exists |

## Check every link before you give it to me

Open each link and confirm the values are **text on the page** (or selectable text in the PDF). Quote **two real values copied from it** (hex codes or token values). If you cannot confirm that, leave it out. State **the tag, branch or page number** you opened.

## How to answer

Give me a table, then the same list as JSON. Use these columns:

| Name | Sector | Part (retry or new) | Colour URL | Typography URL | Spacing / radius / tokens URL | Raw token file URL | Tag or branch opened | PDF page (if a PDF) | Licence (if stated) | Fields present | Two values I saw on the page |

```json
[{"name":"","sector":"","part":"retry|new","colour_url":"","typography_url":"","tokens_url":"","raw_token_file":"","opened_ref":"","pdf_page":null,"licence":"","fields":["colour","type","spacing","radius","type-scale","rules"],"verified_values":["#RRGGBB","..."],"loads_without_js":true,"needs_login":false}]
```

If you can only verify part of the list, give me the part you verified. Do not pad the list with guesses.

## Already covered (do not repeat)

**In the library (80):** Asana, Airbnb, Canva, Discord, Dropbox, Duolingo, Figma, GitHub Primer, IBM Carbon, Intercom, LinkedIn, Mailchimp, Netflix, Notion, Pinterest, Reddit, Shopify, Slack, Spotify, Stripe, Trello, Twitch, Uber, Vercel Geist, Zoom, GitLab Pajamas, Ant Design, Elastic EUI, GOV.UK, USWDS, NHS, Esri Calcite, Wikimedia Codex, Segment Evergreen, Thumbtack Thumbprint, Zendesk Garden, Red Hat PatternFly, Yelp, WordPress, HashiCorp Helios, British Gas Nucleus, Just Eat Takeaway PIE, Leroy Merlin Mozaic, Skoda Flow, NASA WDS, Canada.ca, Mozilla Protocol, CFPB, Scottish Government, NSW Government, Ontario, Europa Component Library, Cyprus gov.cy, CMS Design System, Co-op UK, Ubuntu, Beamery, Bootstrap 5.3, Stanford, MIT, UC Berkeley, Cambridge, Cornell, SBB (colours only), Toyota, eBay Playbook (colours only), Docker, Brand Estonia, GNOME, Material UI, Johns Hopkins, Duke, Georgia Tech, WU Vienna, O3DE, T-Mobile, Booking Holdings, Mantine, Tailwind (v3 palette), BBC.

**Tried and unreadable or rejected** (only suggest with a different, readable URL): Apple HIG, Google Material 3, Microsoft Fluent 2, IBM Design Language, Adobe Spectrum, AWS Cloudscape, Oracle Redwood, SAP Fiori, Salesforce Lightning, Atlassian, Shopify Polaris, Workday Canvas, ServiceNow Horizon, HubSpot Canvas, Intuit, Cisco Momentum, Pega Cosmos, Dell, HPE Grommet, ServiceTitan Anvil, Infor, Liferay Lexicon, Gusto Workbench, Twilio Paste, MongoDB LeafyGreen, Palantir Blueprint, JetBrains Ring UI, Semrush Intergalactic, Dynatrace Strato, VMware Clarity, Pinterest Gestalt, Uber Base, Washington Post, LINE, Visa, Mastercard, Goldman Sachs, Morningstar, SumUp Circuit, Westpac GEL, Monzo, MYOB Feelix, Santander Flame, Porsche, Audi, Volvo, Scania Tegel, Siemens iX, Bosch, Telefonica Mistica, IKEA Skapa, Sainsbury's Luna, Starbucks, Singapore Government Design System, Helsinki HDS, ByteDance Arco, Netflix brand site, Twitch brand site, Slack brand centre, Mercedes-Benz Product Kit (archived, no values), UNIQLO (unofficial guide), The North Face (2013 copy on a blog), Nasty Pig, KRAFTON, TripAdvisor, EventConnect, Nutteria, FoodFiti, Monster Self Storage, Rubio Monocoat, Open Props (a token library, not a brand).

## The standard I want

- **Good:** GOV.UK Design System (separate colour, typeface, type-scale and spacing pages), Mantine's `default-colors.ts` opened by exact path, Bootstrap's `_variables.scss` pinned to a tag, T-Mobile's official PDF with selectable hex codes.
- **Not good:** a guessed file path, a page that shows only a title, a brand portal that needs sign-in, an image-only PDF, a guide copied onto a third-party site, a hex code you did not actually see.
