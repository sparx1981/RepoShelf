// Studio → Styles previews. Builds a mock-up and an "in practice" panel from the values a
// record actually holds (typeface, corner radius, spacing steps, type sizes) and says
// plainly which of those are missing so a default is never passed off as the kit's own.
import { measuredOf } from './styles-measured.mjs';
const HEX = /^#[0-9A-F]{6}$/i;
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const safeHex = h => HEX.test(h) ? h : '#808080';
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b };
export const readableOn = h => lum(safeHex(h)) > .4 ? '#111111' : '#FFFFFF';

// Brand typefaces that are free on Google Fonts, so the preview can show the real thing.
export const GOOGLE_FONTS = {
  'Poppins': 'Poppins', 'Open Sans': 'Open Sans', 'Roboto': 'Roboto', 'Roboto Mono': 'Roboto Mono', 'Inter': 'Inter', 'Lato': 'Lato', 'Noto Sans': 'Noto Sans',
  'Source Sans Pro': 'Source Sans 3', 'Source Sans 3': 'Source Sans 3', 'Source Serif 4': 'Source Serif 4', 'Merriweather': 'Merriweather', 'IBM Plex': 'IBM Plex Sans',
  'Red Hat Display': 'Red Hat Display', 'Red Hat Text': 'Red Hat Text', 'Red Hat Mono': 'Red Hat Mono', 'PT Mono': 'PT Mono', 'Public Sans': 'Public Sans',
  'Raleway (modified)': 'Raleway', 'Work Sans': 'Work Sans', 'Oswald': 'Oswald', 'Montserrat': 'Montserrat', 'Ubuntu': 'Ubuntu', 'DM Sans': 'DM Sans',
  'Nunito Sans': 'Nunito Sans', 'Atkinson Hyperlegible': 'Atkinson Hyperlegible', 'Fira Code': 'Fira Code', 'Geist': 'Geist', 'Geist Sans': 'Geist', 'Geist Mono': 'Geist Mono',
  'Reddit Sans': 'Reddit Sans', 'Mozilla Headline': 'Mozilla Headline', 'Mozilla Text': 'Mozilla Text', 'E.B. Garamond': 'EB Garamond'
};
export const STAND_INS = { sans: 'Inter', serif: 'Source Serif 4', mono: 'Roboto Mono' };
const SERIF = /serif|garamond|libertine|mercury|merriweather|georgia|times|slab|hopkins|eaves|dalliance|recoleta/i, MONO = /mono|code|courier|consolas/i;
const SYSTEM = /^(system|helvetica$|arial$|verdana$)/i;

// Which typeface to show for a record, and whether it is the real one or a stand-in.
export function fontPlan(r) {
  const mm = measuredOf(r), mf = mm?.match?.body;
  if (mf?.system) { const live = mm.fonts?.body?.family; return { css: mf.system === 'serif' ? 'Georgia, "Times New Roman", serif' : mf.system === 'mono' ? 'ui-monospace, Menlo, monospace' : 'system-ui, -apple-system, "Segoe UI", sans-serif', family: null, real: true, measured: true, label: `${live} (system font, measured on the live site)` } }
  if (mf?.family) { const live = mm.fonts?.body?.family;
    return { css: `'${mf.family}', system-ui, sans-serif`, family: mf.family, real: mf.real, measured: true,
      label: mf.real ? `${mf.family} (real typeface, measured on the live site)` : `${live} is not freely available, so ${mf.family} is the closest free match (curated)` } }
  const f = (r.fonts || [])[0]; if (!f) return { css: 'system-ui, sans-serif', label: 'No typeface recorded', real: false, missing: true, family: null };
  const parts = f.name.split(/ and | \/ /).map(s => s.trim());
  for (const p of parts) if (GOOGLE_FONTS[p]) return { css: `'${GOOGLE_FONTS[p]}', system-ui, sans-serif`, label: `${p} (real typeface)`, real: true, family: GOOGLE_FONTS[p] };
  if (SYSTEM.test(f.name)) return { css: 'system-ui, -apple-system, "Segoe UI", sans-serif', label: `${f.name} (system font)`, real: true, family: null };
  const kind = MONO.test(f.name) ? 'mono' : SERIF.test(f.name) ? 'serif' : 'sans', st = STAND_INS[kind];
  return { css: `'${st}', ${kind === 'mono' ? 'monospace' : kind}`, label: `${f.name} is not freely available, so ${st} stands in`, real: false, family: st };
}
export function headingPlan(r) { const mh = measuredOf(r)?.match?.heading; return mh?.family ? { css: `'${mh.family}', system-ui, sans-serif`, family: mh.family, real: mh.real } : null }
export function googleFontsHref(styles) {
  const fam = [...new Set(styles.flatMap(r => [fontPlan(r).family, headingPlan(r)?.family]).filter(Boolean))].sort();
  return fam.length ? 'https://fonts.googleapis.com/css2?' + fam.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&') + '&display=swap' : '';
}

const toPx = v => { const m = /^(-?[\d.]+)\s*(px|rem|em)?$/i.exec(String(v).trim()); if (!m) return null; const n = parseFloat(m[1]); return /rem|em/i.test(m[2] || '') ? n * 16 : n };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const nearest = (a, t) => a.reduce((b, x) => Math.abs(x - t) < Math.abs(b - t) ? x : b, a[0]);

// Numbers a record really holds, or null where it holds none.
export function metrics(r) {
  const t = r.tokens || {}, me = measuredOf(r), site = { radius: false, spacing: false, sizes: false };
  let rad = (t.radius || []).map(x => ({ n: x.n, px: toPx(x.v) })).filter(x => x.px != null && x.px >= 0 && x.px < 100);
  let spacing = [...new Set((t.spacing || []).map(x => toPx(x.v)).filter(x => x != null && x > 0 && x <= 400))].sort((a, b) => a - b);
  let sizes = (t.type || []).map(x => ({ n: x.n, px: toPx(x.v) })).filter(x => x.px != null && x.px >= 8 && x.px <= 96).sort((a, b) => a.px - b.px);
  // Where the record holds no tokens, fall back to what was measured on the live site (and say so).
  if (!rad.length && me?.radii?.length) { rad = me.radii.filter(v => v < 100 || v >= 9999).map((v, i) => ({ n: v >= 9999 ? 'pill' : 'used ' + (i + 1), px: v >= 9999 ? 9999 : v })); site.radius = rad.length > 0 }
  if (!spacing.length && me?.spacing?.values?.length) { spacing = [...me.spacing.values]; site.spacing = true }
  if (!sizes.length && me?.ladder) { sizes = Object.entries(me.ladder).filter(([, v]) => v.size >= 8 && v.size <= 96).map(([n, v]) => ({ n, px: v.size })).sort((a, b) => a.px - b.px); site.sizes = sizes.length > 0 }
  let radius = null;
  const finite = rad.filter(x => x.px < 9999);
  if (finite.length) { const pick = finite.find(x => /^(md|medium|base|default|regular|m|normal)$/i.test(x.n)) || finite.filter(x => x.px > 0)[Math.floor((finite.filter(x => x.px > 0).length - 1) / 2)] || finite[0]; radius = pick.px }
  else if (rad.length) radius = 24;
  return { radius, radii: rad, spacing, sizes, site, gap: spacing.length ? nearest(spacing.filter(x => x >= 4), 8) ?? spacing[0] : null,
    head: sizes.length ? nearest(sizes.map(x => x.px), 22) : null, body: sizes.length ? nearest(sizes.map(x => x.px).filter(x => x >= 11), 13) ?? sizes[0].px : null };
}
export const coverage = r => { const m = metrics(r); return [['Font', !!(r.fonts || []).length], ['Radius', m.radius != null], ['Spacing', m.spacing.length > 0], ['Sizes', m.sizes.length > 0], ['Layout', !!(measuredOf(r)?.header || measuredOf(r)?.footer)]] };

export function mock(r) {
  const p = r.preview, on = readableOn(p.primary), m = metrics(r), fp = fontPlan(r), me = measuredOf(r), mh = me?.header, mfo = me?.footer, hp = headingPlan(r);
  const rad = clamp(m.radius ?? me?.card?.radius ?? me?.button?.radius ?? 6, 0, 24), gap = clamp(m.gap ?? 7, 4, 14), head = clamp(m.head ?? 17, 12, 24), body = clamp(m.body ?? 11, 9, 13), pill = (me?.button?.radius ?? rad) >= 20 ? 99 : Math.min(rad, me?.button?.radius ?? rad);
  const c = safeHex, pbg = me?.pageBg || p.bg, ptext = me?.pageBg ? readableOn(me.pageBg) : p.text;
  return `<div class="styles-mock" style="background:${c(pbg)};color:${c(ptext)};font-family:${esc(fp.css)};gap:${gap}px;padding:${gap + 5}px" aria-hidden="true">
<div class="sm-bar${mh ? ' measured' : ''}" style="${mh ? `${mh.bg ? `background:${c(mh.bg)};color:${readableOn(mh.bg)};` : ''}height:${clamp(Math.round(mh.height * .3), 14, 32)}px;` : ''}"><span style="background:${c(p.primary)};border-radius:${Math.min(rad, 7)}px"></span><b class="sm-brand">${esc(r.name.split(/[ (]/)[0])}</b><i style="background:${mh?.bg ? readableOn(mh.bg) : c(ptext)}"></i><i style="background:${mh?.bg ? readableOn(mh.bg) : c(ptext)}"></i></div>
<div class="sm-h" style="font-size:${head}px${hp ? `;font-family:${esc(hp.css)}` : ''}">Plan your next step</div>
<div class="sm-p" style="font-size:${body}px">Clear, readable text in this kit's own type.</div>
<div class="sm-row"><b class="sm-btn" style="background:${c(p.primary)};color:${on};border-radius:${pill}px;font-size:${Math.max(9, body - 1)}px">Get started</b><b class="sm-btn ghost" style="border-color:${c(p.primary)};color:${c(p.text)};border-radius:${pill}px;font-size:${Math.max(9, body - 1)}px">Learn more</b></div>
<div class="sm-card" style="background:${c(p.surface)};border-radius:${rad}px;padding:${gap}px;gap:${gap}px"><span style="background:${c(p.accent)};border-radius:${Math.round(rad * .7)}px"></span><div><i style="background:${c(p.text)}"></i><i style="background:${c(p.text)}" class="short"></i></div></div>${mfo ? `<div class="sm-foot" style="background:${c(mfo.bg)};height:${clamp(Math.round(mfo.height / 70), 8, 16)}px"></div>` : ''}</div>`;
}

const badge = (r, key) => { const p = (r.prov || {})[key]; if (!p) return r.tier === 'official' ? '<span class="styles-badge official">Official source</span>' : '<span class="styles-badge">Compiled source</span>';
  return `<span class="styles-badge third" title="Not from the brand's own guide">Third-party${p.n > 1 ? `, ${p.n} sources agree` : ', 1 source'}</span>` };
export { badge as provenanceBadge };

const SITE_BADGE = '<span class="styles-badge third" title="Measured on the live website, not from the brand guide">Measured from live site</span>';
// "In practice": the kit's real values drawn, not described.
export function practice(r) {
  const m = metrics(r), fp = fontPlan(r), out = [];
  out.push(`<h3>In practice</h3><p class="styles-note">Drawn from the values in this record. A dashed box means the record holds nothing for that item.</p>`);
  out.push(`<div class="sp-block"><h4>Typeface ${badge(r, 'fonts')}</h4>${r.fonts?.length ? `<p class="sp-type" style="font-family:${esc(fp.css)}"><span class="sp-aa">Aa</span><span>The quick brown fox jumps over the lazy dog<br><b>Bold sample 0123456789</b></span></p><p class="styles-note">${esc(fp.label)}.</p>` : '<p class="sp-missing">No typeface recorded</p>'}</div>`);
  out.push(`<div class="sp-block"><h4>Spacing scale ${m.spacing.length ? (m.site.spacing ? SITE_BADGE : badge(r, 'tokens')) : ''}</h4>${m.spacing.length ? `<div class="sp-bars">${m.spacing.slice(0, 14).map(v => `<div><span style="width:${clamp(v, 2, 200)}px;background:${safeHex(r.preview.primary)}"></span><code>${v % 1 ? v.toFixed(1) : v}px</code></div>`).join('')}</div>` : '<p class="sp-missing">No spacing scale recorded</p>'}</div>`);
  out.push(`<div class="sp-block"><h4>Corner radius ${m.radii.length ? (m.site.radius ? SITE_BADGE : badge(r, 'tokens')) : ''}</h4>${m.radii.length ? `<div class="sp-radii">${m.radii.slice(0, 8).map(x => `<div><span style="border-radius:${clamp(x.px, 0, 40)}px;border-color:${safeHex(r.preview.primary)}"></span><code>${esc(x.n)} ${x.px >= 9999 ? 'pill' : x.px + 'px'}</code></div>`).join('')}</div>` : '<p class="sp-missing">No corner radius recorded</p>'}</div>`);
  out.push(`<div class="sp-block"><h4>Type sizes ${m.sizes.length ? (m.site.sizes ? SITE_BADGE : badge(r, 'tokens')) : ''}</h4>${m.sizes.length ? `<div class="sp-sizes" style="font-family:${esc(fp.css)}">${m.sizes.slice(-8).map(x => `<div><span style="font-size:${clamp(x.px, 10, 40)}px">${esc(x.n)}</span><code>${x.px % 1 ? x.px.toFixed(1) : x.px}px</code></div>`).join('')}</div>` : '<p class="sp-missing">No type sizes recorded</p>'}</div>`);
  return out.join('');
}

// "Measured from site": layout, type and colour-meaning values read from the live website.
export function measuredPanel(r) {
  const me = measuredOf(r); if (!me) return '';
  const rows = [], px = n => `${n}px`, sw = h => `<span class="mp-sw" style="background:${safeHex(h)}"></span>`;
  const est = o => o?.est ? ' <span class="mp-est" title="Read from a screenshot of the page">estimated</span>' : '';
  if (me.header) rows.push(`<div class="mp-row"><h4>Header banner</h4><div class="mp-bar${me.header.bg ? '' : ' overlay'}" style="${me.header.bg ? `background:${safeHex(me.header.bg)};color:${readableOn(me.header.bg)};` : ''}height:${clamp(Math.round(me.header.height * .6), 24, 60)}px"><b>${esc(r.name.split(/[ (]/)[0])}</b></div><p>${px(me.header.height)} high · ${me.header.bg ? `${sw(me.header.bg)}<code>${esc(me.header.bg)}</code>` : 'transparent, drawn over a photo or video'}${est(me.header)} · ${me.header.sticky ? 'stays at the top while scrolling' : 'scrolls away'}</p></div>`);
  if (me.footer) rows.push(`<div class="mp-row"><h4>Footer</h4><div class="mp-bar" style="background:${safeHex(me.footer.bg)};height:${clamp(Math.round(me.footer.height / 20), 24, 60)}px;color:${me.footer.text ? safeHex(me.footer.text) : readableOn(me.footer.bg)}"><b>Footer links</b></div><p>${px(me.footer.height)} high · ${sw(me.footer.bg)}<code>${esc(me.footer.bg)}</code>${est(me.footer)}${me.footer.text ? ` · link text ${sw(me.footer.text)}<code>${esc(me.footer.text)}</code>` : ''}</p></div>`);
  if (me.button) { const b = me.button; rows.push(`<div class="mp-row"><h4>Main button</h4><span class="mp-btn" style="background:${safeHex(b.bg)};color:${safeHex(b.text)};border-radius:${clamp(b.radius, 0, 30)}px;height:${clamp(b.height, 24, 48)}px;font-size:${clamp(b.size || 14, 11, 18)}px">Get started</span><p>${px(b.height)} high · ${b.size ? `${px(b.size)} text · ` : ''}radius ${b.radius >= 999 ? 'fully round' : px(b.radius)} · ${sw(b.bg)}<code>${esc(b.bg)}</code> on ${sw(b.text)}<code>${esc(b.text)}</code></p></div>`) }
  if (me.card) { const k = me.card; rows.push(`<div class="mp-row"><h4>Cards</h4><span class="mp-card" style="border-radius:${clamp(k.radius, 0, 30)}px${k.bg ? `;background:${safeHex(k.bg)}` : ''}${k.border ? `;border:${k.border.width}px solid ${safeHex(k.border.colour)}` : ''}${k.shadow ? `;box-shadow:${esc(k.shadow)}` : ''}"></span><p>radius ${px(k.radius)}${k.padding ? ` · padding ${px(k.padding)}` : ''}${k.bg ? ` · ${sw(k.bg)}<code>${esc(k.bg)}</code>` : ''}${k.border ? ` · border ${px(k.border.width)} ${sw(k.border.colour)}<code>${esc(k.border.colour)}</code>` : ''}${k.shadow ? ' · has a shadow' : ' · no shadow'}</p></div>`) }
  if (me.text) { const T = [['body', 'Body text'], ['heading', 'Headings'], ['muted', 'Muted text'], ['link', 'Links'], ['linkHover', 'Link on hover']].filter(([k]) => me.text[k]); if (T.length) rows.push(`<div class="mp-row"><h4>Text and link colours</h4><div class="mp-status">${T.map(([k, l]) => `<span class="mp-chip">${sw(me.text[k])}<b>${l}</b><code>${esc(me.text[k])}</code></span>`).join('')}${me.pageBg ? `<span class="mp-chip">${sw(me.pageBg)}<b>Page background</b><code>${esc(me.pageBg)}</code></span>` : ''}</div></div>`) }
  if (me.field) { const f = me.field, fc = f.focus, ph = f.placeholder ? safeHex(f.placeholder) : '#888888';
    const base = `height:${clamp(f.height, 28, 56)}px;border-radius:${clamp(f.radius, 0, 28)}px;background:${safeHex(f.bg)};color:${f.text ? safeHex(f.text) : readableOn(f.bg)};border:${f.border ? `${clamp(f.border.width, 1, 4)}px solid ${safeHex(f.border.colour)}` : '1px solid transparent'}`;
    const ring = fc ? (fc.kind === 'outline' ? `outline:${clamp(fc.width || 2, 1, 4)}px solid ${safeHex(fc.colour)};outline-offset:1px` : fc.kind === 'glow' ? `box-shadow:0 0 0 3px ${safeHex(fc.colour)}` : `border-color:${safeHex(fc.colour)}`) : '';
    rows.push(`<div class="mp-row"><h4>Form fields</h4><div class="mp-fields"><span class="mp-input" style="${base}"><i style="color:${ph}">Placeholder text</i></span>${fc ? `<span class="mp-input" style="${base};${ring}"><i style="color:${f.text ? safeHex(f.text) : readableOn(f.bg)}">Focused</i></span>` : ''}</div><p>${px(f.height)} high · radius ${px(f.radius)} · ${f.border ? `border ${px(f.border.width)} ${sw(f.border.colour)}<code>${esc(f.border.colour)}</code>` : 'no border'} · background ${sw(f.bg)}<code>${esc(f.bg)}</code>${f.placeholder ? ` · placeholder ${sw(f.placeholder)}<code>${esc(f.placeholder)}</code>` : ''}${fc ? ` · focus ${fc.kind === 'outline' ? 'outline' : fc.kind === 'glow' ? 'glow' : 'border'} ${sw(fc.colour)}<code>${esc(fc.colour)}</code>` : ''}</p></div>`) }
  if (me.dark) { const d = me.dark, chips = [['pageBg', 'Page'], ['headerBg', 'Header'], ['footerBg', 'Footer'], ['text', 'Text'], ['link', 'Links'], ['buttonBg', 'Button'], ['buttonText', 'Button text']].filter(([k]) => d[k]);
    rows.push(`<div class="mp-row"><h4>Dark mode</h4><div class="mp-darkmock" style="background:${safeHex(d.pageBg)};color:${d.text ? safeHex(d.text) : readableOn(d.pageBg)}">${d.headerBg ? `<div class="mp-dh" style="background:${safeHex(d.headerBg)}"><b>${esc(r.name.split(/[ (]/)[0])}</b></div>` : ''}<div class="mp-db"><span>Headline in dark mode</span>${d.buttonBg ? `<b class="mp-btn" style="background:${safeHex(d.buttonBg)};color:${d.buttonText ? safeHex(d.buttonText) : readableOn(d.buttonBg)};border-radius:${clamp(me.button?.radius ?? 6, 0, 24)}px;height:28px">Get started</b>` : ''}</div>${d.footerBg ? `<div class="mp-df" style="background:${safeHex(d.footerBg)}"></div>` : ''}</div><div class="mp-status">${chips.map(([k, l]) => `<span class="mp-chip">${sw(d[k])}<b>${l}</b><code>${esc(d[k])}</code></span>`).join('')}</div><p class="styles-note">The site switches to these when the visitor's device is set to dark mode.</p></div>`) }
  if (me.layout) { const L = me.layout, bits = [L.contentWidth && `content width ${px(L.contentWidth)}`, L.sectionPadding && `section padding ${px(L.sectionPadding)}`, L.grid && `${L.grid.columns}-column grid${L.grid.gap ? `, ${px(L.grid.gap)} gap` : ''}`].filter(Boolean); if (bits.length) rows.push(`<div class="mp-row"><h4>Layout</h4><p>${bits.join(' · ')}</p></div>`) }
  if (me.motion || me.button?.shadow) rows.push(`<div class="mp-row"><h4>Shadows and motion</h4><p>${[me.button?.shadow ? 'main button has a shadow' : 'main button has no shadow', me.motion && `hover changes take ${me.motion.duration}ms (${esc(me.motion.easing)})`].filter(Boolean).join(' · ')}</p></div>`);
  if (me.button?.hover || me.buttons) { const b = me.button || {}, v = me.buttons || {}, pieces = [], sty = (bg, tx, extra = '') => `background:${safeHex(bg)};color:${safeHex(tx)};border-radius:${clamp(b.radius ?? 6, 0, 30)}px;height:${clamp(b.height || 36, 24, 48)}px;${extra}`;
    if (b.bg) pieces.push(`<div><span class="mp-btn" style="${sty(b.bg, b.text)}">Normal</span></div>`);
    if (b.hover) pieces.push(`<div><span class="mp-btn" style="${sty(b.hover.background || b.bg, b.hover.text || b.text, b.hover.shadow ? 'box-shadow:0 4px 10px rgba(0,0,0,.35);' : '')}${b.hover.lift ? 'transform:translateY(-2px);' : ''}">Hover</span></div>`);
    if (v.outline) pieces.push(`<div><span class="mp-btn" style="background:transparent;color:${safeHex(v.outline.text)};border:${clamp(v.outline.borderWidth || 1, 1, 4)}px solid ${safeHex(v.outline.borderColour)};border-radius:${clamp(v.outline.radius, 0, 30)}px;height:${clamp(b.height || 36, 24, 48)}px">Outline</span></div>`);
    if (v.disabled) pieces.push(`<div><span class="mp-btn" style="background:${safeHex(v.disabled.bg)};color:${safeHex(v.disabled.text)};opacity:${clamp(v.disabled.opacity || 1, .3, 1)};border-radius:${clamp(b.radius ?? 6, 0, 30)}px;height:${clamp(b.height || 36, 24, 48)}px">Disabled</span></div>`);
    const note = [b.hover && `hover ${[b.hover.background && `background ${b.hover.background}`, b.hover.text && `text ${b.hover.text}`, b.hover.shadow && 'adds a shadow', b.hover.lift && 'lifts'].filter(Boolean).join(', ')}`, v.outline && `outline ${v.outline.borderColour}`, v.disabled && `disabled ${v.disabled.bg} at ${Math.round((v.disabled.opacity || 1) * 100)}% opacity`].filter(Boolean).join(' · ');
    if (pieces.length > 1 || note) rows.push(`<div class="mp-row"><h4>Button variants and states</h4><div class="mp-variants">${pieces.join('')}</div><p>${esc(note)}</p></div>`) }
  if (me.ladder) { const L = Object.entries(me.ladder).filter(([, v]) => v.size).sort((a, b) => b[1].size - a[1].size); if (L.length) rows.push(`<div class="mp-row"><h4>Type ladder</h4><div class="mp-ladder" style="font-family:${esc(headingPlan(r)?.css || fontPlan(r).css)}">${L.map(([k, v]) => `<div><span style="font-size:${clamp(v.size, 11, 34)}px;font-weight:${esc(v.weight)};${v.transform ? `text-transform:${esc(v.transform)};` : ''}">${esc({ body: 'Body text', small: 'Small text', nav: 'Navigation', label: 'Form label' }[k] || k.toUpperCase() + ' heading')}</span><code>${v.size}px${v.lineHeight ? ` / ${v.lineHeight}` : ''} · ${esc(v.weight)}${v.transform ? ' · ' + esc(v.transform) : ''}</code></div>`).join('')}</div></div>`) }
  if (me.spacing || me.radii?.length) rows.push(`<div class="mp-row"><h4>Spacing and corners actually used</h4><p>${me.spacing ? `spacing: ${me.spacing.values.map(v => `<code>${v}</code>`).join(' ')}${me.spacing.base ? ` · built on a ${me.spacing.base}px grid` : ''}` : ''}${me.spacing && me.radii?.length ? '<br>' : ''}${me.radii?.length ? `corner radii: ${me.radii.map(v => `<code>${v >= 9999 ? 'pill' : v + 'px'}</code>`).join(' ')}` : ''}</p></div>`);
  if (me.balance?.length) rows.push(`<div class="mp-row"><h4>Colour balance <span class="styles-badge third" title="Read from a screenshot of the first screen">first screen</span></h4><div class="mp-balance">${me.balance.map(x => `<span style="flex:${x.pct};background:${safeHex(x.hex)};color:${readableOn(x.hex)}" title="${esc(x.hex)} ${x.pct}%">${x.pct >= 8 ? x.pct + '%' : ''}</span>`).join('')}</div><p>${me.balance.map(x => `${sw(x.hex)}<code>${esc(x.hex)}</code> ${x.pct}%`).join(' · ')}</p></div>`);
  const fo = me.fonts || {}, fp = fontPlan(r), hp = headingPlan(r);
  const frow = (label, f, plan) => f ? `<li><strong>${label}</strong> ${esc(f.family)}, ${f.size}px, weight ${esc(f.weight)}${plan?.family ? ` <span class="mp-match">closest free: <span style="font-family:${esc(plan.css)}">${esc(plan.family)}</span>${plan.real ? ' (the site uses it)' : ''}</span>` : plan?.system ? ' <span class="mp-match">system font on the visitor\'s device</span>' : ''}</li>` : '';
  if (fo.heading || fo.body) rows.push(`<div class="mp-row"><h4>Fonts as rendered</h4><ul class="mp-fonts">${frow('Headline', fo.heading, hp || (me.match?.heading?.system ? { system: true } : null))}${frow('Body', fo.body, fp.family ? { css: fp.css, family: fp.family, real: fp.real } : (me.match?.body?.system ? { system: true } : null))}</ul></div>`);
  const st = Object.entries(me.status || {});
  if (st.length) rows.push(`<div class="mp-row"><h4>Colour by meaning</h4><div class="mp-status">${st.map(([k, v]) => `<span class="mp-chip" title="${esc(v.name)}">${sw(v.hex)}<b>${{ confirm: 'Confirm / success', danger: 'Cancel / error', warning: 'Warning', info: 'Information' }[k] || esc(k)}</b><code>${esc(v.hex)}</code></span>`).join('')}</div><p class="styles-note">Taken from the site's own style variables.</p></div>`);
  return `<h3>Measured from site <span class="styles-badge third" title="Read from the live website, not the brand guide">Live site, ${esc(me.date)}</span></h3><p class="styles-note">Read from <a href="${esc(me.url)}" target="_blank" rel="noopener noreferrer">${esc(me.url.replace(/^https:\/\//, ''))}</a> with a headless browser at 1440px wide. This is what the live site shows today and can differ from the brand guide. Font matches are curated by style.</p><div class="mp">${rows.join('')}</div>`;
}

// Accessibility contrast (WCAG 2.x) for the colour pairs a kit actually uses.
const ratio = (a, b) => { const x = lum(safeHex(a)), y = lum(safeHex(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
export function contrastChecks(r) {
  const me = measuredOf(r), p = r.preview, page = me?.pageBg || p.bg, out = [];
  const add = (label, fg, bg, need = 4.5) => { if (!fg || !bg || !HEX.test(fg) || !HEX.test(bg)) return; const v = ratio(fg, bg); out.push({ label, fg, bg, ratio: Math.round(v * 100) / 100, need, level: need === 3 ? (v >= 3 ? 'Pass' : 'Fail') : v >= 7 ? 'AAA' : v >= 4.5 ? 'AA' : v >= 3 ? 'Large text only' : 'Fail', ok: v >= need }) };
  add('Body text on page', me?.text?.body || p.text, page);
  if (me?.text?.heading) add('Headings on page', me.text.heading, page);
  if (me?.text?.muted) add('Muted text on page', me.text.muted, page);
  if (me?.text?.link) add('Links on page', me.text.link, page);
  if (me?.button) add('Main button text on button', me.button.text, me.button.bg); else add('Text on the primary colour', readableOn(p.primary), p.primary);
  add('Primary colour against the page (graphics, 3:1)', p.primary, page, 3);
  if (me?.footer?.text && me.footer.bg) add('Footer links on footer', me.footer.text, me.footer.bg);
  if (me?.field?.placeholder) add('Placeholder on input', me.field.placeholder, me.field.bg);
  if (me?.field?.border) add('Input border against page (graphics, 3:1)', me.field.border.colour, page, 3);
  if (me?.dark?.text) add('Text in dark mode', me.dark.text, me.dark.pageBg);
  return out;
}
export function contrastBlock(r) {
  const c = contrastChecks(r); if (!c.length) return '';
  const fails = c.filter(x => !x.ok).length;
  return `<h3>Contrast checks <span class="styles-badge ${fails ? 'compiled' : 'official'}">${fails ? `${fails} below the target` : 'All pass'}</span></h3><p class="styles-note">WCAG 2.x contrast ratios worked out from the colours in this record. Target is 4.5:1 for text and 3:1 for graphics. Pairs from the live site use the measured colours; others use the kit's own palette.</p><table class="ct"><thead><tr><th>Pair</th><th>Sample</th><th>Ratio</th><th>Result</th></tr></thead><tbody>${c.map(x => `<tr class="${x.ok ? 'ok' : 'bad'}"><td>${esc(x.label)}</td><td><span class="ct-s" style="background:${safeHex(x.bg)};color:${safeHex(x.fg)}">Aa</span></td><td>${x.ratio}:1</td><td>${x.ok ? esc(x.level) : esc(x.level === 'Large text only' ? 'Large text only' : 'Fail')}</td></tr>`).join('')}</tbody></table>`;
}
