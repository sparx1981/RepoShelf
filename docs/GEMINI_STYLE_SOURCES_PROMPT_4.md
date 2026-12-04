# Prompt for Gemini, round 4: results from round 3 and what to do next

Paste everything below the line into Gemini. It replaces the round 3 prompt (`GEMINI_STYLE_SOURCES_PROMPT_3.md`). Regenerate it after each batch so the lists of successes and failures stay current.

---

You are helping me build a searchable library of brand and design-system style records (colours with names, typefaces, spacing, corner radius, type sizes, usage rules). You have now sent me four lists. I check every link by downloading and reading it. This message gives you the results of your last list, tells you what to do differently, and asks for up to **250** new candidates plus the retries I still need.

## Results of your last list (round 3)

**This was your best list so far. 24 of 28 links downloaded, and nearly every hex code you quoted was really in the file.** Keep doing exactly this. What worked:

- You opened **exact files** this time. `supabase/design-tokens/tokens.json` (the right repo, after the wrong repo in round 2), `FirefoxUX/photon-colors/photon-colors.scss`, `wikimedia/design-codex/.../wikimedia-ui.json` and the `dsfr-mail` readme all existed and held real values.
- Official brand-guide PDFs with selectable text (Estuary, Edenred, Income, incident.io, GEP, LiveScore and others) downloaded and read fine.
- You gave a page number for each PDF. That is useful. Keep doing it.

What still went wrong:

1. **Colour names were missing or unclear in the PDFs.** For incident.io, Edenred, Income Insurance and GEP I could find your hex codes, but the PDF text did not show **which colour name belongs to which hex**, so I could not safely use them. For each colour you quote, the guide must show the **name next to the hex**, and I want you to tell me the name.
2. **Sites that block bots.** Akamai and the University of Michigan returned 403 again, UCL was a development server that returned 503, and the IOC link did not respond. If you cannot open a link yourself in plain text, leave it out. Please do not offer a different page on the same blocked site.
3. **One file was far too large.** Kong's `TOKENS.md` was a 10,000-line dump. Prefer a **curated file** (brand colours, a palette page, a theme file) over a generated dump of every token.
4. **Some lists were too thin.** LiveScore gave two colours and the NYC Ferry, UNESCO and Field Foundation files did not contain the hex you quoted. For each link, **copy two hex codes exactly as they appear**, and give me at least **five named colours** wherever the source has that many.
5. **You silently skipped most of the retry list.** I asked about 25 kits. You answered 6 and said nothing about the rest. **Every kit in the retry list below needs its own row, even if the row says "none found".**

## What I can and cannot read

- I make a plain web request and read the text. I do **not** run JavaScript, log in, click tabs or look at images.
- I **can** download `raw.githubusercontent.com/<org>/<repo>/<tag-or-branch>/<path>` files, GitLab raw files and text-based PDFs up to roughly 40 MB.
- I **cannot** read: pages that show only a heading without JavaScript, login or SSO walls, sites that return 403 or 503 to bots, image-only or compressed-text PDFs, colours shown as pictures, or paths that do not exist.

## What I want

Public design systems, brand-guideline pages or official brand-guideline PDFs, and open-source token files, from well-known companies, institutions and public services. The more of these fields a source prints as text, the better: **named colours with hex codes, typefaces, spacing scale, corner radius, type scale, usage rules**.

Give me **up to 250 candidates** in total. A shorter verified list is better than a long list of guesses. Aim for a wide spread:

- Consumer brands I do not have yet: food and drink, supermarkets, fashion and sport, entertainment and gaming, social and messaging apps, travel, airlines and hotels, consumer banking and insurance, telecoms and energy, consumer electronics and cars, home and DIY, education apps and kids' brands
- Government and public services in other countries
- Universities and non-profits
- Open-source design systems and frameworks
- Enterprise and developer tools that publish **readable** token files

## Preferred sources, in order

1. **Token files in public GitHub or GitLab repos, opened by exact path** (`tokens.json`, `variables.css`, `_variables.scss`, `colors.ts`, `theme.ts`, Style Dictionary output). Give the raw URL and the tag or branch you opened.
2. **Documentation pages that print hex values in the HTML**, with separate colour, typography, spacing and radius pages.
3. **Official brand-guideline pages** on the company's own site.
4. **Official brand-guideline PDFs on the company's own site**, only if the text is selectable, the file is under about 40 MB, it is clearly the company's own current guide, and **each colour has its name printed beside the hex**. Say "PDF" and give the page number.
5. Reddit threads, design blogs or "awesome" lists only to **discover** the sources above. Never give me the list page.

## Do not give me

- Roundup articles, agency case studies, Dribbble or Behance concept work, student or fan-made guides, or copies of a brand guide on someone else's site.
- Logo-only or media-kit pages with no colour or type values.
- Palette-aggregator sites (Mobbin, Brand Palettes, Color Hunt and similar).
- Anything behind a login, any site that blocked me before, anything you have not opened yourself, or any path you are not sure exists.
- Anything in the "Already covered" or "Tried and rejected" lists, unless you are giving a **different readable URL** for a retry.
- Giant generated token dumps. Give me the curated brand-colour file or page instead.

## Retry list. Every row needs an answer: a working source, or "none found"

Give me a **different URL that you opened and saw named values on**. Do not repeat a URL that failed. For each row add one line saying what you did differently.

| Kit | What went wrong |
|---|---|
| Queensland Government Design System | Site returned 403 (all pages). Your two GitHub paths returned 404 |
| University of Michigan | Brand site returned 403. The engineering-school page you offered also returned 403 |
| UCL | Brand site returned 403. The dev-server page returned 503 |
| Deutsche Bahn (DB UX) | Colour page names colours but prints no hex. The CSS path you gave returned 404 |
| Kiwi.com Orbit | `orbit-design-tokens/src/defaultTokens.ts` returned 404 |
| SBB | Colours worked. Typography and spacing pages returned 404. The token CSS path returned 404 |
| eBay Skin / Playbook | Colours worked but the colour page was cut off. Spacing showed token names only. The `evo-core.less` path returned 404 |
| Wise (Neptune), Decathlon Vitamin, Skyscanner Backpack, Klarna UI, Guardian Source, BBC GEL (typography and spacing) | Paths returned 404 (BBC colours already done) |
| Mozilla Acorn | Path returned 404 (Photon colours already done) |
| Nord (Nordhealth) | Tokens page is probably script-rendered |
| Bulma | Only `hsl()` colours. I would like hex |
| YouTube, Samsung | Official colour pages print no hex codes |
| Akamai | Brand-guide PDF returned 403 |
| TfL Elizabeth line, Ebbett, Adyen, Air Canada, UNICEF, de Beaumont Foundation | PDFs with unreadable text |
| Las Vegas Sands, Formula 1, PlayStation | PDFs: 403, 403, 503 |
| Toyota | Colours and type done. Only the spacing or radius if a readable source exists |
| Wikimedia Codex | The token file works; I would like the **typography** file if there is one |

## Check every link before you give it to me

Open each link and confirm the values are **text on the page** (or selectable text in the PDF) **with the colour name beside each hex**. Quote **two real name-and-hex pairs copied from it**. If you cannot confirm that, leave it out. State **the tag, branch or page number** you opened.

## How to answer

Give me a table, then the same list as JSON. Use these columns:

| Name | Sector | Part (retry or new) | Colour URL | Typography URL | Spacing / radius / tokens URL | Raw token file URL | Tag or branch opened | PDF page (if a PDF) | Licence (if stated) | Fields present | Two name-and-hex pairs I saw |

```json
[{"name":"","sector":"","part":"retry|new","colour_url":"","typography_url":"","tokens_url":"","raw_token_file":"","opened_ref":"","pdf_page":null,"licence":"","fields":["colour","type","spacing","radius","type-scale","rules"],"verified_values":[{"name":"","hex":"#RRGGBB"}],"loads_without_js":true,"needs_login":false}]
```

If you can only verify part of the list, give me the part you verified. Do not pad the list with guesses.

## Already covered (do not repeat)

**In the library (84):** Asana, Airbnb, Canva, Discord, Dropbox, Duolingo, Figma, GitHub Primer, IBM Carbon, Intercom, LinkedIn, Mailchimp, Netflix, Notion, Pinterest, Reddit, Shopify, Slack, Spotify, Stripe, Trello, Twitch, Uber, Vercel Geist, Zoom, GitLab Pajamas, Ant Design, Elastic EUI, GOV.UK, USWDS, NHS, Esri Calcite, Wikimedia Codex, Segment Evergreen, Thumbtack Thumbprint, Zendesk Garden, Red Hat PatternFly, Yelp, WordPress, HashiCorp Helios, British Gas Nucleus, Just Eat Takeaway PIE, Leroy Merlin Mozaic, Skoda Flow, NASA WDS, Canada.ca, Mozilla Protocol, CFPB, Scottish Government, NSW Government, Ontario, Europa Component Library, Cyprus gov.cy, CMS Design System, Co-op UK, Ubuntu, Beamery, Bootstrap 5.3, Stanford, MIT, UC Berkeley, Cambridge, Cornell, SBB (colours only), Toyota, eBay Playbook (colours only), Docker, Brand Estonia, GNOME, Material UI, Johns Hopkins, Duke, Georgia Tech, WU Vienna, O3DE, T-Mobile, Booking Holdings, Mantine, Tailwind (v3 palette), BBC (colours only), Supabase, Firefox Photon (colours only), Estuary, France DSFR (email-template colours only).

**Found but not yet used** (hex codes confirmed in the files, still being processed, so do not offer these again): Kong, Enovaui, git.nrw, Income Insurance, incident.io, Edenred, GEP, LiveScore, Netomnia, Purdue, Translation Centre for the Bodies of the EU, Nihi Sumba, University of Washington Engineering, University of Louisiana System, Vincennes University, Virtus Sport.

**Tried and rejected** (only suggest with a different, readable URL): Apple HIG, Google Material 3, Microsoft Fluent 2, IBM Design Language, Adobe Spectrum, AWS Cloudscape, Oracle Redwood, SAP Fiori, Salesforce Lightning, Atlassian, Shopify Polaris, Workday Canvas, ServiceNow Horizon, HubSpot Canvas, Intuit, Cisco Momentum, Pega Cosmos, Dell, HPE Grommet, ServiceTitan Anvil, Infor, Liferay Lexicon, Gusto Workbench, Twilio Paste, MongoDB LeafyGreen, Palantir Blueprint, JetBrains Ring UI, Semrush Intergalactic, Dynatrace Strato, VMware Clarity, Pinterest Gestalt, Uber Base, Washington Post, LINE, Visa, Mastercard, Goldman Sachs, Morningstar, SumUp Circuit, Westpac GEL, Monzo, MYOB Feelix, Santander Flame, Porsche, Audi, Volvo, Scania Tegel, Siemens iX, Bosch, Telefonica Mistica, IKEA Skapa, Sainsbury's Luna, Starbucks, Singapore Government Design System, Helsinki HDS, ByteDance Arco, Netflix brand site, Twitch brand site, Slack brand centre, Mercedes-Benz Product Kit (archived, no values), UNIQLO (unofficial guide), The North Face (2013 copy on a blog), Nasty Pig, KRAFTON, TripAdvisor, EventConnect, Nutteria, FoodFiti, Monster Self Storage, Rubio Monocoat, Open Props (token library, not a brand), IOC (no response), NYC Ferry, UNESCO UIS, Field Foundation (the quoted hex was not in the file).

## The standard I want

- **Good:** GOV.UK Design System (separate colour, typeface, type-scale and spacing pages), Supabase's `tokens.json` opened by exact path, Mantine's `default-colors.ts`, Bootstrap's `_variables.scss` pinned to a tag, Estuary's official PDF where each colour has its name beside the hex.
- **Not good:** a guessed file path, a page that shows only a title, a brand portal that needs sign-in, a site that blocks bots, a PDF where I cannot tell which name goes with which hex, a guide copied onto a third-party site, a hex code you did not actually see.
