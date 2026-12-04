// Studio → Styles. A searchable library of brand colour and type records, with a
// mock-up preview, copyable CSS variables and a prompt for AI tools.
// Everything renders locally from styles-data.mjs; no logos are shown or fetched.
import { STYLES, STYLE_SOURCES } from '/studio/styles-data.mjs';

const HEX = /^#[0-9A-F]{6}$/i;
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const safeHex = h => HEX.test(h) ? h : '#808080';
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b };
export const readableOn = h => lum(safeHex(h)) > .4 ? '#111111' : '#FFFFFF';
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function cssVariables(r) {
  const used = new Map();
  const lines = r.colours.map(c => { let n = slug(c.name) || 'colour'; const k = used.get(n) || 0; used.set(n, k + 1); if (k) n += '-' + (k + 1); return `  --${slug(r.name.split('(')[0])}-${n}: ${safeHex(c.hex).toUpperCase()};` });
  const t = r.tokens || {}, base = slug(r.name.split('(')[0]);
  const safeVal = v => /^[0-9a-z.%/ ]+$/i.test(v) ? v : null;
  for (const [key, label] of [['spacing', 'space'], ['radius', 'radius'], ['type', 'type']]) for (const tk of t[key] || []) { const v = key === 'type' ? safeVal(tk.v) : tk.v; if (v && !/ \/ /.test(v)) lines.push(`  --${base}-${label}-${slug(tk.n) || 'x'}: ${v};`) }
  return `:root {\n${lines.join('\n')}\n}`;
}

export function aiPrompt(r) {
  const by = role => r.colours.filter(c => c.role === role).map(c => `${c.name} ${safeHex(c.hex).toUpperCase()}`);
  const parts = [];
  const primary = by('primary'), secondary = by('secondary'), accent = by('accent'), neutral = by('neutral'), status = by('status');
  if (primary.length) parts.push(`Primary colour: ${primary.join(', ')}.`);
  if (secondary.length) parts.push(`Secondary colours: ${secondary.join(', ')}.`);
  if (accent.length) parts.push(`Accent colours: ${accent.join(', ')}.`);
  if (neutral.length) parts.push(`Neutrals: ${neutral.join(', ')}.`);
  if (status.length) parts.push(`Status colours: ${status.join(', ')}.`);
  const t = r.tokens || {}, list = a => (a || []).map(x => `${x.n} ${x.v}`).join(', ');
  if (t.spacing?.length) parts.push(`Spacing scale: ${t.spacing.map(x => x.v).join(', ')}.`);
  if (t.radius?.length) parts.push(`Corner radius: ${list(t.radius)}.`);
  if (t.type?.length) parts.push(`Type sizes: ${list(t.type)}.`);
  const fonts = r.fonts.length ? `Typography: inspired by ${r.fonts.map(f => f.name).join(' and ')}. Use a similar freely available typeface if the original is not licensed for the project.` : 'Typography: choose a clean sans-serif that suits this palette.';
  const rules = r.notes.filter(n => /^Official/.test(n)).map(n => n.replace(/^Official:\s*/, '')).filter(n => !/logo|mark|trademark|merch|imitate|copy the/i.test(n));
  return [
    `Design a user interface with a visual style inspired by the public brand colours of ${r.name}. Take inspiration only: do not use ${r.name}'s name, logo or other trademarks, and do not imitate its product.`,
    ...parts, fonts,
    rules.length ? `Documented style rules to follow: ${rules.join(' ')}` : '',
    'Build one reusable set of CSS variables from these values, keep text contrast at WCAG AA or better, and use the primary colour only for the main actions on each screen.'
  ].filter(Boolean).join('\n');
}

function tokenBlock(r) {
  const t = r.tokens; if (!t) return '';
  const row = (title, a) => a?.length ? `<div class="styles-token"><h4>${title}</h4><p>${a.map(x => `<code title="${esc(x.n)}">${esc(x.v)}</code>`).join('')}</p></div>` : '';
  return `<h3>Design tokens</h3><div class="styles-tokens">${row('Spacing', t.spacing)}${row('Corner radius', t.radius?.map(x => ({ n: x.n, v: `${x.n}: ${x.v}` })))}${row('Type sizes', t.type?.map(x => ({ n: x.n, v: `${x.n}: ${x.v}` })))}</div><p class="styles-note">Values are exactly as printed by the source, so units vary.</p>`;
}

function mock(r) {
  const p = r.preview, on = readableOn(p.primary);
  return `<div class="styles-mock" style="background:${safeHex(p.bg)};color:${safeHex(p.text)}" aria-hidden="true">
<div class="sm-bar"><span style="background:${safeHex(p.primary)}"></span><i style="background:${safeHex(p.text)}"></i><i style="background:${safeHex(p.text)}"></i></div>
<div class="sm-title" style="background:${safeHex(p.text)}"></div><div class="sm-line" style="background:${safeHex(p.text)}"></div><div class="sm-line short" style="background:${safeHex(p.text)}"></div>
<div class="sm-row"><b class="sm-btn" style="background:${safeHex(p.primary)};color:${on}">Get started</b><b class="sm-btn ghost" style="border-color:${safeHex(p.primary)};color:${safeHex(p.text)}">Learn more</b></div>
<div class="sm-card" style="background:${safeHex(p.surface)}"><span style="background:${safeHex(p.accent)}"></span><div><i style="background:${safeHex(p.text)}"></i><i style="background:${safeHex(p.text)}" class="short"></i></div></div></div>`;
}

export function stylesTool({ status = () => {} } = {}) {
  const root = document.getElementById('studio-styles');
  if (!root) return { activate() {} };
  const grid = document.getElementById('styles-grid'), count = document.getElementById('styles-count'), q = document.getElementById('styles-search'),
    tier = document.getElementById('styles-tier'), tag = document.getElementById('styles-tag'), dlg = document.getElementById('styles-dialog'), body = document.getElementById('styles-detail');
  let built = false, current = null;

  const tags = [...new Set(STYLES.flatMap(r => r.tags))].sort();
  const haystack = r => [r.name, ...r.tags, ...r.fonts.map(f => f.name), ...r.colours.flatMap(c => [c.name, c.hex, c.hex.slice(1)]), STYLE_SOURCES[r.tier]].join(' ').toLowerCase();
  const index = new Map(STYLES.map(r => [r.id, haystack(r)]));

  function card(r) {
    const sw = r.colours.slice(0, 8).map(c => `<span style="background:${safeHex(c.hex)}" title="${esc(c.name)} ${esc(c.hex)}"></span>`).join('');
    return `<article class="styles-card"><button type="button" class="styles-open" data-id="${r.id}" aria-label="Open ${esc(r.name)} style record">${mock(r)}</button><div class="styles-meta"><h3>${esc(r.name)}</h3><span class="styles-badge ${r.tier}">${esc(STYLE_SOURCES[r.tier])}</span></div><div class="styles-swatches" aria-hidden="true">${sw}</div><p class="styles-tags">${r.tags.map(esc).join(' · ')}</p></article>`;
  }
  function render() {
    const term = q.value.trim().toLowerCase().replace(/^#/, ''), t = tier.value, g = tag.value;
    const list = STYLES.filter(r => (!t || r.tier === t) && (!g || r.tags.includes(g)) && (!term || term.split(/\s+/).every(w => index.get(r.id).includes(w)))).sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = list.map(card).join('') || '<p class="styles-empty">No styles match. Try a brand name, a category such as “payments”, or a hex code.</p>';
    count.textContent = `${list.length} of ${STYLES.length} styles`;
  }
  async function copy(text, button, done = 'Copied') {
    const old = button.textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = done; status(done) } catch { button.textContent = 'Copy failed' }
    setTimeout(() => { button.textContent = old }, 1500);
  }
  function open(id) {
    const r = STYLES.find(x => x.id === id); if (!r) return; current = r;
    body.innerHTML = `<h2 id="styles-dialog-title">${esc(r.name)}</h2><p><span class="styles-badge ${r.tier}">${esc(STYLE_SOURCES[r.tier])}</span></p>
<div class="styles-detail-mock">${mock(r)}</div>
<h3>Colours</h3><div class="styles-chips">${r.colours.map(c => `<button type="button" class="styles-chip" data-hex="${safeHex(c.hex)}" aria-label="Copy ${esc(c.name)} ${esc(c.hex)}"><span style="background:${safeHex(c.hex)}"></span><b>${esc(c.name)}</b><code>${esc(safeHex(c.hex).toUpperCase())}</code><em>${esc(c.role)}</em></button>`).join('')}</div>
${r.alt ? `<p class="styles-note">${esc(r.alt)}</p>` : ''}
<h3>Typography</h3>${r.fonts.length ? `<ul>${r.fonts.map(f => `<li><strong>${esc(f.name)}</strong> <span>${esc(f.note)}</span></li>`).join('')}</ul><p class="styles-note">Previews use a stand-in font.</p>` : '<p class="styles-note">No typeface was stated in the sources read.</p>'}
${tokenBlock(r)}<h3>Rules and notes</h3><ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
<h3>Sources</h3><ul>${r.links.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`).join('')}</ul>
<p class="styles-note">Brand names and marks belong to their owners. This record holds colour and type information only, not logos. Checked 4 December 2026.</p>
<div class="styles-actions"><button type="button" class="button" data-act="prompt">Copy AI prompt</button><button type="button" class="button outline" data-act="css">Copy CSS variables</button><button type="button" class="button outline" data-act="close">Close</button></div>`;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }

  function build() {
    built = true;
    tag.innerHTML = '<option value="">All categories</option>' + tags.map(t => `<option value="${esc(t)}">${esc(t[0].toUpperCase() + t.slice(1))}</option>`).join('');
    tier.innerHTML = '<option value="">All sources</option>' + Object.entries(STYLE_SOURCES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
    q.oninput = render; tier.onchange = render; tag.onchange = render;
    document.getElementById('styles-form').onsubmit = e => e.preventDefault();
    grid.addEventListener('click', e => { const b = e.target.closest('.styles-open'); if (b) open(b.dataset.id) });
    body.addEventListener('click', e => {
      const chip = e.target.closest('.styles-chip'); if (chip) return void copy(chip.dataset.hex.toUpperCase(), chip.querySelector('code'), 'Copied');
      const act = e.target.closest('[data-act]')?.dataset.act, btn = e.target.closest('[data-act]'); if (!act || !current) return;
      if (act === 'prompt') copy(aiPrompt(current), btn); else if (act === 'css') copy(cssVariables(current), btn); else dlg.close?.();
    });
    dlg.querySelector('.close')?.addEventListener('click', () => dlg.close?.());
    render();
  }
  return { activate(on) { if (on && !built) build() } };
}
