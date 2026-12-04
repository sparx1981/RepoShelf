// Measures a public website's header, footer, fonts, buttons, cards and colour usage with a
// headless browser and prints JSON. It reads computed styles only; nothing is copied from the page
// except numbers, colours and font names. Review the output by eye before adding it to
// dist/studio/styles-measured.mjs.
//
//   node scripts/measure-style.mjs <id>=<url> [<id>=<url> ...] > measured.json
//
// Needs Playwright (npm i -D playwright, or a global install with NODE_PATH set).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const VIEW = { width: 1440, height: 900 };

// Runs inside the page. Returns plain data only.
function measure() {
  const parse = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 } };
  const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 };
  // Background colour as the eye sees it: walk up until something opaque is found, blending along the way.
  function bgOf(el) {
    let layers = [];
    for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break } }
    let base = { r: 255, g: 255, b: 255 };
    for (const c of layers.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) };
    return hex(base);
  }
  const fg = el => { const c = parse(getComputedStyle(el).color); return c ? hex(c) : null };
  const px = v => { const n = parseFloat(v); return Number.isFinite(n) ? Math.round(n * 10) / 10 : null };
  const family = s => (s.fontFamily.split(',')[0] || '').replace(/["']/g, '').trim();
  const text = el => { const s = getComputedStyle(el); return { family: family(s), stack: s.fontFamily.slice(0, 160), size: px(s.fontSize), weight: s.fontWeight, lineHeight: s.lineHeight === 'normal' ? 'normal' : px(s.lineHeight), letterSpacing: s.letterSpacing === 'normal' ? 'normal' : px(s.letterSpacing) } };

  // Header: the smallest full-width box near the top that holds real navigation (3+ links). Promo and
  // cookie bars carry at most a link or two, so they are skipped.
  const wide = el => { const r = el.getBoundingClientRect(); return r.width > innerWidth * .8 && r.height >= 36 && r.height <= 170 && r.top < 220 };
  const linksIn = el => [...el.querySelectorAll('a, button')].filter(visible).length;
  const navs = [...document.querySelectorAll('header, [role=banner], nav, div, section')].filter(e => visible(e) && wide(e) && linksIn(e) >= 3 && linksIn(e) <= 40 && e.getBoundingClientRect().top >= -2)
    .sort((x, y) => x.getBoundingClientRect().height - y.getBoundingClientRect().height);
  let hel = navs[0] || null, header = null;
  if (hel) { let top = hel; while (top.parentElement && top.parentElement !== document.body && Math.abs(top.parentElement.getBoundingClientRect().height - top.getBoundingClientRect().height) <= 2 && wide(top.parentElement)) top = top.parentElement;
    const r = top.getBoundingClientRect(); let sticky = false; for (let e = top; e; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'sticky' || p === 'fixed') sticky = true }
    const s = getComputedStyle(top), pt = document.elementFromPoint(6, Math.max(2, Math.min(r.top + r.height / 2, innerHeight - 2))) || top;
    header = { pt: [6, Math.round(Math.max(2, Math.min(r.top + r.height / 2, innerHeight - 2)))], top: Math.round(r.top), height: Math.round(r.height), background: bgOf(pt), text: fg(hel.querySelector('a') || hel), sticky, border: s.borderBottomWidth !== '0px' && s.borderBottomStyle !== 'none' ? s.borderBottomColor : null } }

  // Footer: the last footer-like box that holds a link directory (6+ links), sampled at its left edge.
  const fcands = [...document.querySelectorAll('footer, [role=contentinfo]')].filter(e => visible(e) && linksIn(e) >= 6);
  let footer = null;
  if (fcands.length) { const el = fcands[fcands.length - 1], r = el.getBoundingClientRect(), y = Math.max(2, Math.min(innerHeight - 6, r.bottom - 6)), pt = document.elementFromPoint(6, y) || el;
    const ls = [...el.querySelectorAll('a')].filter(visible); footer = { pt: [6, Math.round(y)], height: Math.round(r.height), background: bgOf(pt), text: ls.length ? fg(ls[0]) : fg(el), linkCount: ls.length } }

  // Typography.
  const first = sel => [...document.querySelectorAll(sel)].find(visible);
  const paras = [...document.querySelectorAll('p')].filter(e => visible(e) && e.textContent.trim().length > 60), pmode = (() => { const m = new Map(); for (const e of paras) { const k = getComputedStyle(e).fontSize; m.set(k, (m.get(k) || 0) + 1) } return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] })(), p = paras.find(e => getComputedStyle(e).fontSize === pmode) || null, h1 = first('h1'), h2 = first('h2'), btnText = first('button, a[class*=btn], a[class*=button]');
  const fonts = { heading: h1 ? text(h1) : null, subheading: h2 ? text(h2) : null, body: p ? text(p) : text(document.body), button: btnText ? text(btnText) : null };
  const pageBg = bgOf(document.body) === '#FFFFFF' && !parse(getComputedStyle(document.body).backgroundColor)?.a ? bgOf(document.documentElement) : bgOf(document.body);

  // Buttons: group visible buttons and button-like links by background and keep the most common coloured one.
  const btns = [...document.querySelectorAll('button, a, [role=button]')].filter(visible).map(el => ({ el, r: el.getBoundingClientRect(), s: getComputedStyle(el) }))
    .filter(x => x.r.height >= 28 && x.r.height <= 80 && x.r.width >= 60 && x.r.width <= 360 && parse(x.s.backgroundColor)?.a > .9);
  const groups = new Map();
  for (const b of btns) { const k = hex(parse(b.s.backgroundColor)); const g = groups.get(k) || { n: 0, b }; g.n++; groups.set(k, g) }
  const sat = h => { const n = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return Math.max(...n) - Math.min(...n) };
  const ranked = [...groups.entries()].map(([k, g]) => ({ k, ...g })).sort((a, b) => (sat(b.k) > 40) - (sat(a.k) > 40) || b.n - a.n);
  const describe = g => g && ({ background: g.k, text: fg(g.b.el), radius: px(g.b.s.borderTopLeftRadius) ?? 0, padding: `${px(g.b.s.paddingTop)} ${px(g.b.s.paddingRight)}`, height: Math.round(g.b.r.height), fontSize: px(g.b.s.fontSize), fontWeight: g.b.s.fontWeight, count: g.n });
  const primary = describe(ranked[0]), secondary = describe(ranked.find(g => g.k !== ranked[0]?.k));

  // Cards: boxes of a card-like size with a visible radius, border or shadow.
  const cards = [...document.querySelectorAll('div, article, li, section, a')].filter(visible).map(el => ({ el, r: el.getBoundingClientRect(), s: getComputedStyle(el) }))
    .filter(x => x.r.width >= 220 && x.r.width <= 620 && x.r.height >= 120 && x.r.height <= 600 && (parseFloat(x.s.borderTopLeftRadius) >= 4)
      && (x.s.boxShadow !== 'none' || (x.s.borderTopWidth !== '0px' && x.s.borderTopStyle !== 'none') || (parse(x.s.backgroundColor)?.a > .5)));
  const mode = a => { const m = new Map(); for (const v of a) m.set(v, (m.get(v) || 0) + 1); return [...m.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null };
  const card = cards.length >= 2 ? { count: cards.length, radius: px(mode(cards.map(x => x.s.borderTopLeftRadius))), background: mode(cards.map(x => hex(parse(x.s.backgroundColor) || { r: 255, g: 255, b: 255 }))), shadow: mode(cards.map(x => x.s.boxShadow)) === 'none' ? null : (mode(cards.map(x => x.s.boxShadow)) || '').slice(0, 120), padding: px(mode(cards.map(x => x.s.paddingTop))) } : null;

  // Links.
  const a = first('main a, p a, a');
  const linkColour = a ? fg(a) : null;


  // Text and link colours.
  const heading1 = first('h1'), linkEls = [...document.querySelectorAll('main a, p a, article a')].filter(e => visible(e) && e.textContent.trim().length > 3 && !e.closest('nav, header, footer'));
  const lk = linkEls[0] || null; if (lk) lk.setAttribute('data-ms-link', '1');
  const textColours = { body: p ? fg(p) : null, heading: heading1 ? fg(heading1) : null, link: lk ? fg(lk) : null, linkUnderline: lk ? getComputedStyle(lk).textDecorationLine.includes('underline') : null };
  const mutedEl = [...document.querySelectorAll('small, [class*=muted], [class*=secondary], [class*=caption], [class*=subtitle], figcaption')].filter(e => visible(e) && e.textContent.trim().length > 8)[0];
  textColours.muted = mutedEl ? fg(mutedEl) : null;

  // Layout: content width, section spacing, grid.
  const widths = []; for (const e of document.querySelectorAll('main, main > *, main > * > *, [class*=container], [class*=wrapper], [class*=content], section > div')) { const mw = parseFloat(getComputedStyle(e).maxWidth); if (Number.isFinite(mw) && mw >= 560 && mw <= 1500) widths.push(mw) }
  const secPads = [...document.querySelectorAll('section, main > div')].filter(visible).map(e => parseFloat(getComputedStyle(e).paddingTop)).filter(v => v >= 24 && v <= 240);
  const grids = [...document.querySelectorAll('div, ul, section')].filter(visible).map(e => ({ s: getComputedStyle(e) })).filter(x => x.s.display === 'grid' && x.s.gridTemplateColumns.split(' ').length >= 2 && x.s.gridTemplateColumns.split(' ').length <= 6);
  const layout = { contentWidth: widths.length ? Math.round(mode(widths.map(String)) ? parseFloat(mode(widths.map(String))) : widths[0]) : null, sectionPadding: secPads.length ? Math.round(parseFloat(mode(secPads.map(String)))) : null,
    grid: grids.length ? { columns: grids[0].s.gridTemplateColumns.split(' ').length, gap: px(grids[0].s.columnGap) } : null };

  // Shadows, borders, motion.
  const trans = [...document.querySelectorAll('a, button')].filter(visible).slice(0, 60).map(e => getComputedStyle(e)).filter(s => parseFloat(s.transitionDuration) > 0);
  const motion = trans.length ? { duration: Math.round(parseFloat(mode(trans.map(s => s.transitionDuration.split(',')[0]))) * 1000), easing: (mode(trans.map(s => s.transitionTimingFunction.split(/,(?![^(]*\))/)[0].trim())) || '').slice(0, 40) } : null;
  const cardBorder = cards.length >= 2 ? (() => { const w = mode(cards.map(x => x.s.borderTopWidth)); return w && w !== '0px' ? { width: px(w), colour: mode(cards.map(x => hex(parse(x.s.borderTopColor) || { r: 0, g: 0, b: 0 }))) } : null })() : null;
  const btnShadow = ranked[0] ? (ranked[0].b.s.boxShadow === 'none' ? null : ranked[0].b.s.boxShadow.slice(0, 100)) : null;

  // Form fields: the first visible text-like input (or textarea/select) of a usable size.
  const fieldEl = [...document.querySelectorAll('input, textarea, select')].filter(e => visible(e) && !['hidden', 'checkbox', 'radio', 'submit', 'button', 'file', 'range', 'color', 'image', 'reset'].includes((e.type || '').toLowerCase()) && e.getBoundingClientRect().width >= 110 && e.getBoundingClientRect().height >= 26 && e.getBoundingClientRect().height <= 90)[0] || null;
  let field = null;
  if (fieldEl) { fieldEl.setAttribute('data-ms-field', '1'); const fs = getComputedStyle(fieldEl), ph = getComputedStyle(fieldEl, '::placeholder'), fr = fieldEl.getBoundingClientRect();
    field = { height: Math.round(fr.height), radius: px(fs.borderTopLeftRadius) ?? 0, borderWidth: px(fs.borderTopWidth) ?? 0, borderColour: fs.borderTopStyle !== 'none' && fs.borderTopWidth !== '0px' ? hex(parse(fs.borderTopColor) || { r: 0, g: 0, b: 0 }) : null, background: bgOf(fieldEl), text: fg(fieldEl), placeholder: fieldEl.placeholder ? (parse(ph.color) ? hex(parse(ph.color)) : null) : null, fontSize: px(fs.fontSize), kind: (fieldEl.tagName + ':' + (fieldEl.type || '')).toLowerCase() } }

  // Type ladder: the first visible element of each kind.
  const ladder = {};
  for (const [key, sel] of [['h1', 'h1'], ['h2', 'h2'], ['h3', 'h3'], ['h4', 'h4'], ['h5', 'h5'], ['h6', 'h6'], ['small', 'small, [class*=caption], figcaption'], ['label', 'label'], ['nav', 'nav a, header a']]) {
    const el = [...document.querySelectorAll(sel)].find(e => visible(e) && e.textContent.trim().length > 1); if (!el) continue;
    const s = getComputedStyle(el); ladder[key] = { size: px(s.fontSize), weight: s.fontWeight, lineHeight: s.lineHeight === 'normal' ? null : px(s.lineHeight), letterSpacing: s.letterSpacing === 'normal' ? null : px(s.letterSpacing), transform: s.textTransform !== 'none' ? s.textTransform : null, family: family(s) } }
  if (p) { const s = getComputedStyle(p); ladder.body = { size: px(s.fontSize), weight: s.fontWeight, lineHeight: s.lineHeight === 'normal' ? null : px(s.lineHeight), letterSpacing: null, transform: null, family: family(s) } }

  // Spacing and radius scales actually used: histograms over the visible elements of the page.
  const sp = new Map(), rd = new Map(); let seen = 0;
  for (const e of document.querySelectorAll('body *')) { if (seen > 2500) break; if (!visible(e)) continue; seen++; const s = getComputedStyle(e);
    for (const k of ['paddingTop', 'paddingLeft', 'marginTop', 'rowGap', 'columnGap']) { const v = Math.round(parseFloat(s[k])); if (v >= 2 && v <= 160) sp.set(v, (sp.get(v) || 0) + 1) }
    const r = parseFloat(s.borderTopLeftRadius); if (r >= 1 && e.getBoundingClientRect().width >= 16) { const v = r >= 200 ? 9999 : Math.round(r); rd.set(v, (rd.get(v) || 0) + 1) } }
  const spVals = [...sp.entries()].filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([v]) => v).sort((a, b) => a - b);
  const on8 = spVals.filter(v => v % 8 === 0).length, on4 = spVals.filter(v => v % 4 === 0).length;
  const spacingScale = spVals.length >= 3 ? { values: spVals, base: on8 >= spVals.length * .6 ? 8 : on4 >= spVals.length * .7 ? 4 : null } : null;
  const radiiScale = [...rd.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([v]) => v).sort((a, b) => a - b);

  // Button variants: outline (transparent with a border) and disabled.
  const outlineEls = [...document.querySelectorAll('button, a, [role=button]')].filter(visible).map(el => ({ el, r: el.getBoundingClientRect(), s: getComputedStyle(el) }))
    .filter(x => x.r.height >= 28 && x.r.height <= 80 && x.r.width >= 60 && x.r.width <= 360 && (parse(x.s.backgroundColor)?.a ?? 0) < .1 && parseFloat(x.s.borderTopWidth) >= 1 && x.s.borderTopStyle !== 'none');
  const ob = outlineEls[0] ? { borderColour: hex(parse(outlineEls[0].s.borderTopColor) || { r: 0, g: 0, b: 0 }), text: fg(outlineEls[0].el), radius: px(outlineEls[0].s.borderTopLeftRadius) ?? 0, borderWidth: px(outlineEls[0].s.borderTopWidth) } : null;
  const disEl = [...document.querySelectorAll('button[disabled], [aria-disabled=true], input[type=submit][disabled]')].filter(visible)[0];
  const disabled = disEl ? { background: bgOf(disEl), text: fg(disEl), opacity: +getComputedStyle(disEl).opacity } : null;
  if (ranked[0]) ranked[0].b.el.setAttribute('data-ms-btn', '1');

  // Colour usage by meaning, from custom properties and status-looking elements.
  const usage = [];
  const MEANING = [['confirm', /success|positive|confirm|valid|ok\b|green/i], ['danger', /danger|error|negative|destructive|cancel|critical|invalid|red\b/i], ['warning', /warn|caution|attention|amber|yellow/i], ['info', /\binfo\b|informational|notice/i]];
  for (const el of document.querySelectorAll('[role=alert], [role=status], [class*=alert], [class*=banner], [class*=badge], [class*=toast], [class*=error], [class*=success], [class*=warning], [class*=danger]')) {
    if (!visible(el)) continue; const cls = `${el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className} ${el.getAttribute('role') || ''}`;
    for (const [role, re] of MEANING) if (re.test(cls)) { const bg = bgOf(el); usage.push({ role, background: bg, text: fg(el), via: 'element', hint: String(cls).slice(0, 50) }) }
  }
  return { viewport: { w: innerWidth, h: innerHeight }, pageBackground: pageBg, textColours, layout, motion, field, ladder, spacingScale, radiiScale, outlineButton: ob, disabledButton: disabled, cardBorder, buttonShadow: btnShadow, linkIndex: lk ? linkEls.indexOf(lk) : -1, header, footer, fonts, primaryButton: primary, secondaryButton: secondary, card, linkColour, usage: usage.slice(0, 6) };
}

// Runs on the Node side: reads :root custom properties from the site's own stylesheets, which is where
// brands name their confirm / danger / warning colours.
async function cssVariables(page) {
  const hrefs = await page.$$eval('link[rel=stylesheet]', a => a.map(x => x.href));
  const found = new Map();
  for (const href of hrefs.slice(0, 14)) {
    let css; try { const r = await page.request.get(href, { timeout: 15000 }); if (!r.ok()) continue; css = (await r.text()).slice(0, 2_000_000) } catch { continue }
    for (const m of css.matchAll(/--([a-z0-9-_]*?(?:success|positive|confirm|danger|error|negative|destructive|warning|caution|info|primary|brand|accent)[a-z0-9-_]*)\s*:\s*(#[0-9a-f]{6}|#[0-9a-f]{3})\b/gi)) {
      const name = m[1].toLowerCase(); let v = m[2].toUpperCase(); if (v.length === 4) v = '#' + [...v.slice(1)].map(c => c + c).join('');
      if (!found.has(name)) found.set(name, v);
    }
  }
  const MEANING = { confirm: /success|positive|confirm/, danger: /danger|error|negative|destructive/, warning: /warning|caution/, info: /(^|[-_])info/ }, SKIP = /hover|active|pressed|state|focus|disabled|subtle|bolder|inverse|surface|on-|border|muted|selected/;
  const status = {};
  for (const [role, re] of Object.entries(MEANING)) {
    const all = [...found.entries()].filter(([n]) => re.test(n));
    const score = n => (/(base|default|main|medium|[-_](4|5|6)00)$|text/.test(n) ? 2 : 0) - (/(^|[-_])(50|100|200|bg|tint|light|lighter)([-_]|$)/.test(n) ? 3 : 0); const best = all.filter(([n]) => !SKIP.test(n)).sort((x, y) => score(y[0]) - score(x[0])); const pick = (best.length ? best : all).slice(0, 3);
    if (pick.length) status[role] = pick.map(([name, hex]) => ({ name, hex }));
  }
  return { status, primary: [...found.entries()].filter(([n]) => /primary|brand|accent/.test(n) && !SKIP.test(n)).slice(0, 4).map(([name, hex]) => ({ name, hex })) };
}

const argv = process.argv.slice(2), shotsDir = (argv.find(a => a.startsWith('--shots=')) || '').slice(8);
const args = argv.filter(a => !a.startsWith('--')).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)] });
if (!args.length) { console.error('usage: node scripts/measure-style.mjs [--shots=dir] id=https://example.com ...'); process.exit(1) }
const { mkdirSync } = await import('node:fs'); if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const browser = await chromium.launch();
const out = {};
for (const [id, url] of args) {
  const page = await browser.newPage({ viewport: VIEW });
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3500);
    // Dismiss obvious cookie banners so they do not stand in for the real header or footer.
    for (const t of ['Accept all', 'Accept All', 'Accept', 'I agree', 'Got it', 'Allow all', 'OK']) { const b = page.getByRole('button', { name: t, exact: true }).first(); if (await b.count().catch(() => 0)) { await b.click({ timeout: 1500 }).catch(() => {}); break } }
    await page.waitForTimeout(500);
    const top = await page.evaluate(measure);
    if (shotsDir) await page.screenshot({ path: `${shotsDir}/${id}-top.png` }).catch(() => {});
    let hover = null;
    if (top.linkIndex >= 0) { const before = top.textColours.link; await page.hover('[data-ms-link]', { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(450); hover = await page.evaluate(() => { const e = document.querySelector('[data-ms-link]'); const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(e).color); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return '#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() }).catch(() => null); if (hover === before) hover = null }
    await page.mouse.move(0, 0);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);
    const bottom = await page.evaluate(measure);
    if (shotsDir) await page.screenshot({ path: `${shotsDir}/${id}-bot.png` }).catch(() => {});
    const vars = await cssVariables(page).catch(() => ({}));
    // Primary button hover state.
    let btnHover = null;
    if (top.primaryButton) {
      await page.evaluate(() => { window.scrollTo(0, 0) }); await page.waitForTimeout(300);
      const snapB = () => page.evaluate(() => { const e = document.querySelector('[data-ms-btn]'); if (!e) return null; const s = getComputedStyle(e); const m = c => { const x = /rgba?\(([^)]+)\)/.exec(c || ''); if (!x) return null; const p = x[1].split(/[ ,/]+/).filter(Boolean).map(Number); return '#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() }; return { bg: m(s.backgroundColor), fg: m(s.color), sh: s.boxShadow, tf: s.transform } });
      const b0 = await snapB(); await page.hover('[data-ms-btn]', { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(450); const b1 = await snapB(); await page.mouse.move(0, 0);
      if (b0 && b1 && (b0.bg !== b1.bg || b0.fg !== b1.fg || b0.sh !== b1.sh || b0.tf !== b1.tf)) btnHover = { background: b1.bg !== b0.bg ? b1.bg : null, text: b1.fg !== b0.fg ? b1.fg : null, shadow: b1.sh !== b0.sh && b1.sh !== 'none', lift: b1.tf !== b0.tf && b1.tf !== 'none' };
    }
    // Focus ring for the first form field found (top of page, else the footer scan).
    const fld = top.field || bottom.field; let focusRing = null;
    if (fld) {
      await page.evaluate(() => document.querySelector('[data-ms-field]')?.scrollIntoView({ block: 'center' })).catch(() => {});
      const snap = () => page.evaluate(() => { const e = document.querySelector('[data-ms-field]'); if (!e) return null; const s = getComputedStyle(e); return { os: s.outlineStyle, ow: s.outlineWidth, oc: s.outlineColor, bs: s.boxShadow, bc: s.borderTopColor } });
      const a = await snap(); await page.focus('[data-ms-field]', { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(350); const b = await snap();
      const col = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return '#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() };
      if (a && b) {
        if (b.os !== 'none' && b.ow !== '0px' && (b.os !== a.os || b.oc !== a.oc || b.ow !== a.ow)) focusRing = { kind: 'outline', width: parseFloat(b.ow), colour: col(b.oc) };
        else if (b.bs !== 'none' && b.bs !== a.bs) focusRing = { kind: 'glow', colour: col(b.bs), width: parseFloat((/\) (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px/.exec(b.bs) || [])[4]) || null };
        else if (b.bc !== a.bc) focusRing = { kind: 'border', colour: col(b.bc), width: null };
      }
      await page.evaluate(() => document.activeElement?.blur()).catch(() => {});
    }
    // Dark mode: emulate prefers-color-scheme: dark and measure again.
    let dark = null;
    try {
      await page.emulateMedia({ colorScheme: 'dark' }); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1600);
      const dt = await page.evaluate(measure); if (shotsDir) await page.screenshot({ path: `${shotsDir}/${id}-dtop.png` }).catch(() => {});
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(1200);
      const db = await page.evaluate(measure); if (shotsDir) await page.screenshot({ path: `${shotsDir}/${id}-dbot.png` }).catch(() => {});
      dark = { pageBackground: dt.pageBackground, header: dt.header, footer: db.footer || undefined, textColours: dt.textColours, primaryButton: dt.primaryButton, field: dt.field || db.field };
    } catch {}
    top.textColours.linkHover = hover;
    out[id] = { url, status: res?.status(), title: await page.title(), measuredAt: new Date().toISOString().slice(0, 10), ...top, footer: bottom.footer || undefined, usage: [...top.usage, ...bottom.usage].slice(0, 8), tokensFromCss: vars, field: fld || undefined, focusRing, btnHover, dark };
  } catch (e) { out[id] = { url, error: e.message.slice(0, 120) } }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
