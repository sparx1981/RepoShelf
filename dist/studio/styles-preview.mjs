// Studio → Styles previews. Builds a mock-up and an "in practice" panel from the values a
// record actually holds (typeface, corner radius, spacing steps, type sizes) and says
// plainly which of those are missing so a default is never passed off as the kit's own.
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
  const f = (r.fonts || [])[0]; if (!f) return { css: 'system-ui, sans-serif', label: 'No typeface recorded', real: false, missing: true, family: null };
  const parts = f.name.split(/ and | \/ /).map(s => s.trim());
  for (const p of parts) if (GOOGLE_FONTS[p]) return { css: `'${GOOGLE_FONTS[p]}', system-ui, sans-serif`, label: `${p} (real typeface)`, real: true, family: GOOGLE_FONTS[p] };
  if (SYSTEM.test(f.name)) return { css: 'system-ui, -apple-system, "Segoe UI", sans-serif', label: `${f.name} (system font)`, real: true, family: null };
  const kind = MONO.test(f.name) ? 'mono' : SERIF.test(f.name) ? 'serif' : 'sans', st = STAND_INS[kind];
  return { css: `'${st}', ${kind === 'mono' ? 'monospace' : kind}`, label: `${f.name} is not freely available, so ${st} stands in`, real: false, family: st };
}
export function googleFontsHref(styles) {
  const fam = [...new Set(styles.map(r => fontPlan(r).family).filter(Boolean))].sort();
  return fam.length ? 'https://fonts.googleapis.com/css2?' + fam.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&') + '&display=swap' : '';
}

const toPx = v => { const m = /^(-?[\d.]+)\s*(px|rem|em)?$/i.exec(String(v).trim()); if (!m) return null; const n = parseFloat(m[1]); return /rem|em/i.test(m[2] || '') ? n * 16 : n };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const nearest = (a, t) => a.reduce((b, x) => Math.abs(x - t) < Math.abs(b - t) ? x : b, a[0]);

// Numbers a record really holds, or null where it holds none.
export function metrics(r) {
  const t = r.tokens || {};
  const rad = (t.radius || []).map(x => ({ n: x.n, px: toPx(x.v) })).filter(x => x.px != null && x.px >= 0 && x.px < 100);
  const spacing = [...new Set((t.spacing || []).map(x => toPx(x.v)).filter(x => x != null && x > 0 && x <= 400))].sort((a, b) => a - b);
  const sizes = (t.type || []).map(x => ({ n: x.n, px: toPx(x.v) })).filter(x => x.px != null && x.px >= 8 && x.px <= 96).sort((a, b) => a.px - b.px);
  let radius = null;
  if (rad.length) { const pick = rad.find(x => /^(md|medium|base|default|regular|m|normal)$/i.test(x.n)) || rad.filter(x => x.px > 0)[Math.floor((rad.filter(x => x.px > 0).length - 1) / 2)] || rad[0]; radius = pick.px }
  return { radius, radii: rad, spacing, sizes, gap: spacing.length ? nearest(spacing.filter(x => x >= 4), 8) ?? spacing[0] : null,
    head: sizes.length ? nearest(sizes.map(x => x.px), 22) : null, body: sizes.length ? nearest(sizes.map(x => x.px).filter(x => x >= 11), 13) ?? sizes[0].px : null };
}
export const coverage = r => { const m = metrics(r); return [['Font', !!(r.fonts || []).length], ['Radius', m.radius != null], ['Spacing', m.spacing.length > 0], ['Sizes', m.sizes.length > 0]] };

export function mock(r) {
  const p = r.preview, on = readableOn(p.primary), m = metrics(r), fp = fontPlan(r);
  const rad = clamp(m.radius ?? 6, 0, 24), gap = clamp(m.gap ?? 7, 4, 14), head = clamp(m.head ?? 17, 12, 24), body = clamp(m.body ?? 11, 9, 13), pill = rad >= 20 ? 99 : rad;
  const c = safeHex;
  return `<div class="styles-mock" style="background:${c(p.bg)};color:${c(p.text)};font-family:${esc(fp.css)};gap:${gap}px;padding:${gap + 5}px" aria-hidden="true">
<div class="sm-bar"><span style="background:${c(p.primary)};border-radius:${Math.min(rad, 7)}px"></span><b class="sm-brand">${esc(r.name.split(/[ (]/)[0])}</b><i style="background:${c(p.text)}"></i><i style="background:${c(p.text)}"></i></div>
<div class="sm-h" style="font-size:${head}px">Plan your next step</div>
<div class="sm-p" style="font-size:${body}px">Clear, readable text in this kit's own type.</div>
<div class="sm-row"><b class="sm-btn" style="background:${c(p.primary)};color:${on};border-radius:${pill}px;font-size:${Math.max(9, body - 1)}px">Get started</b><b class="sm-btn ghost" style="border-color:${c(p.primary)};color:${c(p.text)};border-radius:${pill}px;font-size:${Math.max(9, body - 1)}px">Learn more</b></div>
<div class="sm-card" style="background:${c(p.surface)};border-radius:${rad}px;padding:${gap}px;gap:${gap}px"><span style="background:${c(p.accent)};border-radius:${Math.round(rad * .7)}px"></span><div><i style="background:${c(p.text)}"></i><i style="background:${c(p.text)}" class="short"></i></div></div></div>`;
}

const badge = (r, key) => { const p = (r.prov || {})[key]; if (!p) return r.tier === 'official' ? '<span class="styles-badge official">Official source</span>' : '<span class="styles-badge">Compiled source</span>';
  return `<span class="styles-badge third" title="Not from the brand's own guide">Third-party${p.n > 1 ? `, ${p.n} sources agree` : ', 1 source'}</span>` };
export { badge as provenanceBadge };

// "In practice": the kit's real values drawn, not described.
export function practice(r) {
  const m = metrics(r), fp = fontPlan(r), out = [];
  out.push(`<h3>In practice</h3><p class="styles-note">Drawn from the values in this record. A dashed box means the record holds nothing for that item.</p>`);
  out.push(`<div class="sp-block"><h4>Typeface ${badge(r, 'fonts')}</h4>${r.fonts?.length ? `<p class="sp-type" style="font-family:${esc(fp.css)}"><span class="sp-aa">Aa</span><span>The quick brown fox jumps over the lazy dog<br><b>Bold sample 0123456789</b></span></p><p class="styles-note">${esc(fp.label)}.</p>` : '<p class="sp-missing">No typeface recorded</p>'}</div>`);
  out.push(`<div class="sp-block"><h4>Spacing scale ${m.spacing.length ? badge(r, 'tokens') : ''}</h4>${m.spacing.length ? `<div class="sp-bars">${m.spacing.slice(0, 14).map(v => `<div><span style="width:${clamp(v, 2, 200)}px;background:${safeHex(r.preview.primary)}"></span><code>${v % 1 ? v.toFixed(1) : v}px</code></div>`).join('')}</div>` : '<p class="sp-missing">No spacing scale recorded</p>'}</div>`);
  out.push(`<div class="sp-block"><h4>Corner radius ${m.radii.length ? badge(r, 'tokens') : ''}</h4>${m.radii.length ? `<div class="sp-radii">${m.radii.slice(0, 8).map(x => `<div><span style="border-radius:${clamp(x.px, 0, 40)}px;border-color:${safeHex(r.preview.primary)}"></span><code>${esc(x.n)} ${x.px}px</code></div>`).join('')}</div>` : '<p class="sp-missing">No corner radius recorded</p>'}</div>`);
  out.push(`<div class="sp-block"><h4>Type sizes ${m.sizes.length ? badge(r, 'tokens') : ''}</h4>${m.sizes.length ? `<div class="sp-sizes" style="font-family:${esc(fp.css)}">${m.sizes.slice(-8).map(x => `<div><span style="font-size:${clamp(x.px, 10, 40)}px">${esc(x.n)}</span><code>${x.px % 1 ? x.px.toFixed(1) : x.px}px</code></div>`).join('')}</div>` : '<p class="sp-missing">No type sizes recorded</p>'}</div>`);
  return out.join('');
}
