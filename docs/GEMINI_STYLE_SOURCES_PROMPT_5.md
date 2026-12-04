# Prompt for Gemini, round 5: results from rounds 4 to 6 and what to do next

Paste everything below the line into Gemini. It replaces the round 4 prompt (`GEMINI_STYLE_SOURCES_PROMPT_4.md`). Regenerate it after each batch so the lists of successes and failures stay current.

---

You are helping me build a searchable library of brand and design-system style records (colours with names, typefaces, spacing, corner radius, type sizes, usage rules). You have now sent me several lists. I check every link by downloading and reading it. This message gives you the results of your last lists, tells you what to do differently, and asks for up to **250** new candidates plus the retries below.

## Results of your last lists (rounds 4 to 6)

**The library now holds 100 verified records.** Your last three lists mostly downloaded and matched: 24 of 25, 19 of 22, and 11 of 14. Keep doing this. What worked:

- Official brand-guideline PDFs with selectable text, with a page number, where every colour had its name printed beside the hex (Orillia & Lake Country, Boise Cascade, 4TheWall, C3 AI, Idiap, Parks Victoria, Sound Transit, Georgia Aquarium).
- Exact page numbers and the right file the first time.

What still went wrong:

1. **Too many small or obscure organisations.** Most of the last 60 candidates were local councils, small clubs, regional banks and tiny charities that nobody would recognise. **I want recognisable consumer brands and well-known institutions first.** Give me an organisation only if a typical person would know the name. If the guide is for a small organisation, leave it out.
2. **You only listed one or two colours per file.** The real palettes were usually 6 to 12 colours. **List every named colour in the guide's main palette**, not a sample, so I can see the full picture before I download.
3. **Bot-blocked files.** Ramsar returned 403. TUFC and Circle Square Cultural Center returned a "please wait" HTML page instead of the PDF. LNER, Mortgage Direct and Somerset Council returned 403 last round. If you cannot be sure a plain request returns the file, leave it out. Prefer files hosted on a CDN or a `wp-content/uploads` path that you have seen load.
4. **Hex codes quoted but not in the file.** Delamar's first colour was labelled "Plum" with a hex that sits next to a different RGB triple in the PDF. Copy the hex and name **exactly as printed**. Tell me if a name is your own wording.
5. **Partial palettes.** Delamar, Tangaroa Blue, Brighter Hope, Mount Holyoke and Factory Expo each gave me only two or three colours. Skip guides that print fewer than **five named colours**.
6. **Very large files.** Some PDFs were 14 to 30 MB. Prefer files under 10 MB.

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

These still have no readable source. Give me a **different URL that you opened and saw named values on**. Do not repeat a URL that failed. Add one line saying what you did differently.

| Kit | What went wrong |
|---|---|
| Queensland Government Design System | Site returned 403. Your GitHub paths returned 404 |
| University of Michigan, UCL | Brand sites returned 403 or 503 |
| Deutsche Bahn (DB UX), Kiwi.com Orbit | No hex on the colour page, or the token path returned 404 |
| SBB | Typography and spacing pages returned 404 |
| eBay Skin / Playbook | Spacing showed token names only |
| Wise (Neptune), Decathlon Vitamin, Skyscanner Backpack, Klarna UI, Guardian Source | Paths returned 404 |
| Mozilla Acorn, Nord (Nordhealth), Bulma (hex values) | 404, script-rendered, or hsl only |
| YouTube, Samsung, Akamai, Las Vegas Sands, Formula 1, PlayStation | No hex, or 403 / 503 |
| LNER, Mortgage Direct, Somerset Council, Ramsar, TUFC, Circle Square Cultural Center | Returned 403 or an HTML wait page instead of the file |
| Toyota | Spacing or radius, if a readable source exists |
| Wikimedia Codex | Typography file, if one exists |

## New focus: recognisable brands

Give me the **well-known** ones I do not have yet. Examples of the kind I mean (only if you can find a readable official source): major supermarkets and food brands, airlines and hotel chains, car makers, consumer banks and insurers, telecoms and energy firms, sport leagues and clubs, game and entertainment companies, social and messaging apps, fashion and sportswear, DIY and home retailers, national railways, big public broadcasters and national governments. Open-source design systems and developer tools with token files in public repos are also welcome.

## Check every link before you give it to me

Open each link and confirm the values are **text on the page** (or selectable text in the PDF) **with the colour name beside each hex**. Quote **every named colour in the main palette, copied exactly**, with at least five. If you cannot confirm that, leave it out. State **the tag, branch or page number** you opened.

## How to answer

Give me a table, then the same list as JSON. Use these columns:

| Name | Sector | Part (retry or new) | Colour URL | Typography URL | Spacing / radius / tokens URL | Raw token file URL | Tag or branch opened | PDF page (if a PDF) | Licence (if stated) | Fields present | Two name-and-hex pairs I saw |

```json
[{"name":"","sector":"","part":"retry|new","colour_url":"","typography_url":"","tokens_url":"","raw_token_file":"","opened_ref":"","pdf_page":null,"licence":"","fields":["colour","type","spacing","radius","type-scale","rules"],"verified_values":[{"name":"","hex":"#RRGGBB"}],"loads_without_js":true,"needs_login":false}]
```

If you can only verify part of the list, give me the part you verified. Do not pad the list with guesses.

## Already covered (do not repeat)

**In the library (100):** Asana, Airbnb, Canva, Discord, Dropbox, Duolingo, Figma, GitHub (Primer), IBM (Carbon), Intercom, LinkedIn, Mailchimp, Netflix, Notion, Pinterest, Reddit, Shopify, Slack, Spotify, Stripe, Trello, Twitch, Uber, Vercel (Geist), Zoom, GitLab (Pajamas), Ant Design, Elastic (EUI), GOV.UK Design System, U.S. Web Design System, NHS Service Manual, Esri (Calcite), Wikimedia (Codex), Segment (Evergreen), Thumbtack (Thumbprint), Zendesk (Garden), Red Hat (PatternFly), Yelp (Cookbook), WordPress, HashiCorp (Helios), British Gas (Nucleus), Just Eat Takeaway (PIE), Leroy Merlin (Adeo Mozaic), Skoda (Flow), NASA Web Design System, Canada.ca Design System, Mozilla (Protocol), CFPB Design System, Scottish Government Design System, NSW Government Design System, Ontario Design System, Europa Component Library (EU), Cyprus gov.cy Design System, CMS Design System, Co-op Experience Library, Ubuntu (Canonical), Beamery Design System, Bootstrap 5.3, Stanford University, MIT, UC Berkeley, University of Cambridge, Cornell University, SBB (Swiss Federal Railways), Toyota, eBay Playbook, Docker, Brand Estonia, GNOME, Material UI (MUI), Johns Hopkins University, Duke University, Georgia Tech, WU Vienna, Open 3D Engine (O3DE), T-Mobile, Booking Holdings, Mantine, Tailwind CSS (v3 palette), BBC (GEL / Psammead), Supabase, Firefox Photon colours, Estuary, France DSFR (email template colours), Healthwatch England, Degreed, Libro Credit Union, Do it Best, US Foods, Move United, Sound Transit, Television Academy (Emmys), Georgia Aquarium, Opodo, Orillia & Lake Country Tourism, Boise Cascade, 4TheWall, C3 AI, Idiap Research Institute, Parks Victoria.

**Found but not yet used** (verified, deliberately left out as small or partial, so do not offer these again): Kong, Enovaui, git.nrw, Income Insurance, incident.io, Edenred, GEP, LiveScore, Netomnia, Purdue, Translation Centre for the Bodies of the EU, Nihi Sumba, University of Washington Engineering, University of Louisiana System, Vincennes University, Virtus Sport, Algonquin College, AUB, Saudi Health Council, TraceLink, Hexure, Canterbury Christ Church University, Ghost River, LEDMESEE, CGN, Ibiza 1, Lu, BAS, Sentra, HARDWARIO, Data4SDGs, TSB Festival of Lights, Corpus Christi, Raven DS, Rituals, Challenger Breadware, HRT, CoCo, Tampa Electric, Eclipse SDV, IQGeo, Centreville Bank, nib, Nexpay, Dundee United, Australian Athletics, Tanner Health, HRB Ireland, Portsmouth City Council, Delamar Hotels, Tangaroa Blue, Brighter Hope Foundation, Mount Holyoke College, Alta Cima (Factory Expo Homes).

**Tried and rejected** (only suggest with a different, readable URL): Apple HIG, Google Material 3, Microsoft Fluent 2, IBM Design Language, Adobe Spectrum, AWS Cloudscape, Oracle Redwood, SAP Fiori, Salesforce Lightning, Atlassian, Shopify Polaris, Workday Canvas, ServiceNow Horizon, HubSpot Canvas, Intuit, Cisco Momentum, Pega Cosmos, Dell, HPE Grommet, ServiceTitan Anvil, Infor, Liferay Lexicon, UNIQLO, Instacart, The North Face (unofficial or third-party copies)

## The standard I want

- **Good:** GOV.UK Design System (separate colour, typeface, type-scale and spacing pages), Supabase's `tokens.json` opened by exact path, Mantine's `default-colors.ts`, Bootstrap's `_variables.scss` pinned to a tag, Estuary's official PDF where each colour has its name beside the hex.
- **Not good:** a guessed file path, a page that shows only a title, a brand portal that needs sign-in, a site that blocks bots, a PDF where I cannot tell which name goes with which hex, a guide copied onto a third-party site, a hex code you did not actually see.
