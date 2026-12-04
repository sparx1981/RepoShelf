# Prompt for Gemini: finding sources for the Studio Styles library

Paste everything below the line into Gemini. Update the "Already covered" list when new batches are added.

---

You are helping me build a searchable library of brand and design-system style records (colours, typefaces, spacing, corner radius, type sizes, usage rules). I need you to find **links to public pages that hold the actual values as readable text**. I will read each link with an automated page reader, so a link is only useful if that reader can get the data out of it.

## What the reader can and cannot do

- It makes a plain web request and reads the text of the page. It does **not** run JavaScript, log in, click tabs, or look at images.
- It cannot read: pages that load their content in the browser (Storybook shells, single-page apps that show only a title), login or SSO walls, 403 or "bot blocked" pages, PDFs that are only scanned images, colour swatches shown as pictures, or values hidden behind "show hex" toggles.
- Some hosts are blocked for me. Prefer pages on the company's own domain, `*.github.io`, or `github.com` repositories.

## What I want

Public design systems, brand-guideline sites and open-source design-token files for well-known companies, institutions and public services. The more of these fields a page prints as plain text, the better:

1. **Colour hex codes with names** (primary, secondary, neutrals, status: success, warning, error, info).
2. **Typefaces** (names, and whether open source).
3. **Spacing scale** (numbers).
4. **Corner radius values.**
5. **Type scale** (sizes and line heights).
6. **Usage rules or principles** (accessibility, contrast, voice and tone, dos and don'ts).

## Best sources, in order of preference

1. **Token files in public GitHub repositories**: `tokens.json`, `*.tokens.json`, `variables.css`, `_variables.scss`, `theme.ts`, Style Dictionary output, Tailwind or CSS custom property files. Give the exact file path (a blob link such as `github.com/org/repo/blob/main/path/file.json`). These are the most reliable.
2. **Documentation pages that print hex values in the HTML**: for example separate "Colour", "Typography", "Spacing" and "Border radius" pages, each with a table of values.
3. **Brand-guideline pages** (company press or brand sites) that list hex codes and fonts in text.
4. **Reddit threads, design blogs or GitHub "awesome" lists** only as a way of discovering the sources above. Do not give me a list page as the answer; give me the underlying source it points to.

## Do not give me

- Roundup or "top 10 brand guidelines" articles, agency case studies, Dribbble or Behance concept work, or fan-made guidelines.
- Pages that are only logos or media kits with no colour or type values.
- Palette-aggregator sites (Mobbin, Brand Palettes, Color Hunt and similar). I already use two of them as a fallback and need first-party sources.
- Anything behind a login, anything needing an app, and anything you have not opened yourself.
- Systems I already have or have already tried (list below).

## Check every link before you give it to me

For each link, open it and confirm the values appear as **text on the page**, not as an image. In your answer, quote **two real hex codes (or token values) you saw on that page**. If you cannot confirm that, leave the link out.

## How to answer

Give me up to **25 candidates** per answer, spread across sectors (technology, finance, government and public sector, health, retail, travel, media, automotive, education, non-profit and open source). Use this table:

| Name | Sector | Colour page URL | Typography page URL | Spacing / radius / tokens URL | Raw token file URL (if any) | Licence (if stated) | Last updated (if shown) | Fields present (colour / type / spacing / radius / type scale / rules) | Two values I saw on the page |

Then add one line per candidate: `Loads without JavaScript: yes/no`, and `Needs login: yes/no`.

After the table, give the same list as JSON so I can load it:

```json
[{"name":"","sector":"","colour_url":"","typography_url":"","tokens_url":"","raw_token_file":"","licence":"","fields":["colour","type","spacing","radius","type-scale","rules"],"verified_values":["#RRGGBB","..."],"loads_without_js":true,"needs_login":false}]
```

If you find fewer than 25 that pass the checks, give me fewer. Quality matters more than count. Do not guess URLs.

## Already covered (do not repeat)

**In the library:** Asana, Airbnb, Canva, Discord, Dropbox, Duolingo, Figma, GitHub Primer, IBM Carbon, Intercom, LinkedIn, Mailchimp, Netflix, Notion, Pinterest, Reddit, Shopify, Slack, Spotify, Stripe, Trello, Twitch, Uber, Vercel Geist, Zoom, GitLab Pajamas, Ant Design, Elastic EUI, GOV.UK, USWDS, NHS, Esri Calcite, Wikimedia Codex, Segment Evergreen, Thumbtack Thumbprint, Zendesk Garden, Red Hat PatternFly, Yelp, WordPress, HashiCorp Helios, British Gas Nucleus, Just Eat Takeaway PIE, Leroy Merlin Mozaic, Skoda Flow, NASA WDS, Canada.ca, Mozilla Protocol.

**Tried and unreadable** (empty pages, login walls or blocked; only suggest these if you can give a different, readable URL such as a GitHub token file): Apple HIG, Google Material 3, Microsoft Fluent 2, IBM Design Language, Adobe Spectrum, AWS Cloudscape, Oracle Redwood, SAP Fiori, Salesforce Lightning, Atlassian, Shopify Polaris, Workday Canvas, ServiceNow Horizon, HubSpot Canvas, Intuit, Cisco Momentum, Pega Cosmos, Dell, HPE Grommet, ServiceTitan Anvil, Infor, Liferay Lexicon, Gusto Workbench, Twilio Paste, MongoDB LeafyGreen, Palantir Blueprint, JetBrains Ring UI, Semrush Intergalactic, Mozilla Acorn, Dynatrace Strato, VMware Clarity, Pinterest Gestalt, Uber Base, BBC GEL, Washington Post, Guardian Source, LINE, Visa, Mastercard, Goldman Sachs, Morningstar, SumUp Circuit, Westpac GEL, Klarna, Monzo, MYOB Feelix, Santander Flame, Porsche, Audi, Volvo, Scania Tegel, Siemens iX, Bosch, Telefonica Mistica, IKEA Skapa, Sainsbury's Luna, Decathlon Vitamin, Starbucks, Singapore Government Design System, Wise, Kiwi.com Orbit, Skyscanner Backpack, Helsinki HDS, ByteDance Arco, Netflix brand site, Twitch brand site, Slack brand centre.

## Examples of the standard I want

- **Good:** GOV.UK Design System (separate colour, typeface, type-scale and spacing pages, all values as text), U.S. Web Design System (token tables), GitLab Pajamas (colour, spacing, radius, type tokens), Elastic EUI (token pages), Mozilla Protocol (colour, typography and design-token pages).
- **Not good:** a Storybook page that shows only a title, a brand portal that needs sign-in, a logo download page, a design system whose colours are screenshots.
