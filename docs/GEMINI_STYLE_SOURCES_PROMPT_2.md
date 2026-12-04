# Prompt for Gemini, round 2: fixing failed sources and finding consumer brands

Paste everything below the line into Gemini. This replaces the first prompt (`GEMINI_STYLE_SOURCES_PROMPT.md`) for the next round; keep both. Update the "Already covered" list after each batch.

---

You are helping me build a searchable library of brand and design-system style records (colours, typefaces, spacing, corner radius, type sizes, usage rules). You gave me a first list earlier and I have now checked every link with an automated page reader. About half worked. This message tells you **which ones failed and why**, asks you to **find working replacements for those specific kits**, and asks for **new consumer-friendly brands**.

## What the page reader can and cannot do

- It makes a plain web request and reads the text of the page. It does **not** run JavaScript, log in, click tabs, or look at images.
- It cannot read: pages that load their content in the browser (a page that shows only a heading), login or SSO walls, 403 "bot blocked" pages, PDFs (their text could not be extracted), colour swatches shown as pictures, or values hidden behind toggles.
- Some company sites block it with a 403, even when they open fine in a normal browser. Pages on `github.io`, `github.com` (public repos) and the `raw.githubusercontent.com` file view work much better than company marketing sites.
- It reads GitHub **blob pages** of text files well. It cannot list a folder it has not been given the path of, so give the **exact file path**.

## Part 1: kits that failed. Please find a working source for each

For each kit, either give me a **different URL that prints the values as text**, or say "no readable source found". Do not give me the same URL again.

| Kit | What went wrong | What I need instead |
|---|---|---|
| Queensland Government Design System | All three pages (colour, typography, spacing) returned 403 | A GitHub repo or token file for the same system (the system is open source), or a mirrored docs page |
| France DSFR (Système de Design de l'État) | Colour page returned 403. Also, the hex codes you quoted (#B7A73F, #a19237) are not the core France colours, so please re-check | The DSFR GitHub repo's colour or token file, or a readable docs page, with the core blue and red values quoted |
| University of Michigan | Colour and typography pages both returned 403 | Any readable brand-colour page or a public GitHub file with the maize and blue values |
| University College London (UCL) | Colour and typography pages both returned 403 | Same as above |
| Supabase design tokens | The GitHub repo is not available to me. The file path you gave printed no hex values | A readable public page that prints Supabase's brand and UI colours as text |
| Deutsche Bahn | The colour page names colours ("DB Rot") but prints no hex values. #EC0016 and #FFD800 did not appear | A DB UX design-system file that actually contains the values, for example a CSS, SCSS or JSON file with `--db-` colour variables, as an exact blob path |
| Mercedes-Benz Product Kit | The repo is archived and I could not see a file with values | The exact path of a token file (colour, spacing, radius) that holds real values. If there is none, say so |
| Kiwi.com Orbit | Only one code sample with a single colour group | The path of the `orbit-design-tokens` file or a docs page listing all colours, spacing and radius values |
| Samsung | The colour and typography page printed no hex codes (typeface name only) | A readable source for Samsung's brand colours |
| YouTube | The colour page was empty without JavaScript | A readable source for YouTube's brand colours |
| Bulma | Colours are only given as `hsl(...)` | A page or file giving hex values for the main colours (Bulma's `_variables` Sass file on GitHub is fine) |
| Mantine | Only a few shades were printed | A file or page listing every default colour with all 10 shades as hex |
| Tailwind CSS | The page you gave was the old v2 docs | The current colour palette page or the `colors` source file on GitHub |
| Bootstrap | The page printed base colours but not the theme colours (primary, secondary and so on) or the grays | The `_variables.scss` file on GitHub, or a docs page listing them |
| SBB (Swiss Federal Railways) | Colours worked. The typography and spacing pages returned 404 | The correct typography and spacing page URLs, or the GitHub token file |
| eBay Playbook | The colour page was cut off, and the spacing page showed token names with no values | The "core" spacing and radius token pages, with real values, and the rest of the colour page |
| Toyota | Colours and type worked. No spacing or radius | Only if a readable spacing source exists. Otherwise skip |
| TfL Elizabeth line, Ebbett Automotive, Adyen, Air Canada, UNICEF, de Beaumont Foundation | All are PDFs; their text could not be extracted | A web page version of the same brand guide, or a different readable source for the same brand. If none, say so |

## Part 2: new consumer-friendly brands

Now find **new** sources for brands that ordinary people use or know. I want a good spread, with roughly two to four candidates per group:

- Food, drink and supermarkets (for example fast food, coffee, grocery chains, delivery apps)
- Fashion, beauty and sport (clothing, trainers, cosmetics, gyms and fitness apps)
- Entertainment, music, streaming, gaming and sport leagues
- Social, messaging and dating apps
- Travel, airlines, hotels, ride-hailing and holiday booking
- Consumer banking apps, payments and insurance for individuals
- Telecoms, broadband and energy providers
- Consumer electronics, phones, smart home and car brands
- Home, garden, DIY and furniture retail
- Education apps, language learning, kids' brands and toys

Companies that publish **an open GitHub repo, a public design-system site or an open brand page** are the best fit. Examples of the kind of thing I mean (do not assume any of these work; check them): consumer apps and retailers with public design systems on GitHub, brand portals that print hex codes, and open-source consumer products.

## Where to look, in order of preference

1. **Token files in public GitHub repositories**: `tokens.json`, `*.tokens.json`, `variables.css`, `_variables.scss`, `colors.ts`, `theme.ts`, Style Dictionary output. Give the exact blob path.
2. **Documentation pages that print hex values in the HTML**, with separate Colour, Typography, Spacing and Radius pages.
3. **Brand-guideline pages** on the company's own site, as long as the hex codes are text.
4. Reddit threads, design blogs or "awesome" lists **only to discover** the sources above. Do not give me the list page; give me the underlying source it points to.

## Do not give me

- Roundup or "top 10 brand guidelines" articles, agency case studies, Dribbble or Behance concept work, or fan-made guidelines.
- Logo-only or media-kit pages with no colour or type values.
- Palette-aggregator sites (Mobbin, Brand Palettes, Color Hunt and similar).
- PDFs, anything behind a login, anything that needs an app, and anything you have not opened yourself.
- Anything in the "Already covered" or "Tried and unreadable" lists, unless you are giving a different readable URL as a Part 1 replacement.

## Check every link before you give it to me

Open each link and confirm the values appear as **text on the page**, not as an image. In your answer, quote **two real hex codes (or token values) you saw on that page**. If you cannot confirm that, leave the link out. For Part 1, also say in one line **what you did differently** to find the replacement.

## How to answer

Give me two parts. **Part 1** has one row per failed kit above (a replacement, or "no readable source found"). **Part 2** has up to **25 new candidates**. Use this table for both:

| Name | Sector | Part (1 or 2) | Colour page URL | Typography page URL | Spacing / radius / tokens URL | Raw token file URL (if any) | Licence (if stated) | Fields present (colour / type / spacing / radius / type scale / rules) | Two values I saw on the page |

Then add one line per candidate: `Loads without JavaScript: yes/no`, and `Needs login: yes/no`.

After the table, give the same list as JSON:

```json
[{"name":"","sector":"","part":1,"colour_url":"","typography_url":"","tokens_url":"","raw_token_file":"","licence":"","fields":["colour","type","spacing","radius","type-scale","rules"],"verified_values":["#RRGGBB","..."],"loads_without_js":true,"needs_login":false}]
```

If fewer pass the checks, give fewer. Quality matters more than count. Do not guess URLs.

## Already covered (do not repeat)

**In the library:** Asana, Airbnb, Canva, Discord, Dropbox, Duolingo, Figma, GitHub Primer, IBM Carbon, Intercom, LinkedIn, Mailchimp, Netflix, Notion, Pinterest, Reddit, Shopify, Slack, Spotify, Stripe, Trello, Twitch, Uber, Vercel Geist, Zoom, GitLab Pajamas, Ant Design, Elastic EUI, GOV.UK, USWDS, NHS, Esri Calcite, Wikimedia Codex, Segment Evergreen, Thumbtack Thumbprint, Zendesk Garden, Red Hat PatternFly, Yelp, WordPress, HashiCorp Helios, British Gas Nucleus, Just Eat Takeaway PIE, Leroy Merlin Mozaic, Skoda Flow, NASA WDS, Canada.ca, Mozilla Protocol, CFPB, Scottish Government, NSW Government, Ontario, Europa Component Library, Cyprus gov.cy, CMS Design System, Co-op UK, Ubuntu, Beamery, Bootstrap, Stanford, MIT, UC Berkeley, Cambridge, Cornell, SBB, Toyota, eBay, Docker, Brand Estonia, GNOME, Material UI, Johns Hopkins, Duke, Georgia Tech, WU Vienna, O3DE.

**Tried and unreadable** (only suggest these with a different, readable URL): Apple HIG, Google Material 3, Microsoft Fluent 2, IBM Design Language, Adobe Spectrum, AWS Cloudscape, Oracle Redwood, SAP Fiori, Salesforce Lightning, Atlassian, Shopify Polaris, Workday Canvas, ServiceNow Horizon, HubSpot Canvas, Intuit, Cisco Momentum, Pega Cosmos, Dell, HPE Grommet, ServiceTitan Anvil, Infor, Liferay Lexicon, Gusto Workbench, Twilio Paste, MongoDB LeafyGreen, Palantir Blueprint, JetBrains Ring UI, Semrush Intergalactic, Mozilla Acorn, Dynatrace Strato, VMware Clarity, Pinterest Gestalt, Uber Base, BBC GEL, Washington Post, Guardian Source, LINE, Visa, Mastercard, Goldman Sachs, Morningstar, SumUp Circuit, Westpac GEL, Klarna, Monzo, MYOB Feelix, Santander Flame, Porsche, Audi, Volvo, Scania Tegel, Siemens iX, Bosch, Telefonica Mistica, IKEA Skapa, Sainsbury's Luna, Decathlon Vitamin, Starbucks, Singapore Government Design System, Wise, Skyscanner Backpack, Helsinki HDS, ByteDance Arco, Netflix brand site, Twitch brand site, Slack brand centre, Mercedes-Benz Product Kit, TfL, YouTube, Samsung.

## Examples of the standard I want

- **Good:** GOV.UK Design System (separate colour, typeface, type-scale and spacing pages, all values as text), GitLab Pajamas (colour, spacing, radius, type tokens), Mozilla Protocol, NSW Design System, Toyota Brand Hub (colours and fonts printed as text).
- **Not good:** a page that shows only a title, a brand portal that needs sign-in, a PDF, a logo download page, a design system whose colours are screenshots.
