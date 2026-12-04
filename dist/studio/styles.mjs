// Studio → Styles. A searchable library of brand colour and type records, with a
// mock-up preview, copyable CSS variables and a prompt for AI tools.
// Everything renders locally from styles-data.mjs; no logos are shown or fetched.
import { STYLES, STYLE_SOURCES } from '/studio/styles-data.mjs';
import { mock, practice, measuredPanel, contrastBlock, contrastChecks, fontPlan, coverage, googleFontsHref, readableOn, provenanceBadge } from '/studio/styles-preview.mjs';
import { measuredOf } from '/studio/styles-measured.mjs';

const HEX = /^#[0-9A-F]{6}$/i;
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const safeHex = h => HEX.test(h) ? h : '#808080';
export { readableOn };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function cssVariables(r) {
  const used = new Map();
  const lines = r.colours.map(c => { let n = slug(c.name) || 'colour'; const k = used.get(n) || 0; used.set(n, k + 1); if (k) n += '-' + (k + 1); return `  --${slug(r.name.split('(')[0])}-${n}: ${safeHex(c.hex).toUpperCase()};` });
  const t = r.tokens || {}, base = slug(r.name.split('(')[0]);
  const safeVal = v => /^[0-9a-z.%/ ]+$/i.test(v) ? v : null;
  for (const [key, label] of [['spacing', 'space'], ['radius', 'radius'], ['type', 'type']]) for (const tk of t[key] || []) { const v = key === 'type' ? safeVal(tk.v) : tk.v; if (v && !/ \/ /.test(v)) lines.push(`  --${base}-${label}-${slug(tk.n) || 'x'}: ${v};`) }
  const me = measuredOf(r), num = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi ? v : null, hexv = v => typeof v === 'string' && HEX.test(v) ? v.toUpperCase() : null;
  const add = (n, v, out = lines) => { if (v !== null && v !== undefined && v !== '') out.push(`  --${base}-${n}: ${v};`) };
  const px = v => v === null ? null : v >= 9999 ? '9999px' : `${v}px`;
  let dark = '';
  if (me) {
    const T = me.text || {}; add('page-bg', hexv(me.pageBg)); add('text', hexv(T.body)); add('heading', hexv(T.heading)); add('muted', hexv(T.muted)); add('link', hexv(T.link));
    if (me.header?.bg && !me.header.overlay) { add('header-bg', hexv(me.header.bg)); add('header-height', px(num(me.header.height, 20, 300))); add('header-text', hexv(me.header.text)) }
    if (me.footer?.bg) { add('footer-bg', hexv(me.footer.bg)); add('footer-height', px(num(me.footer.height, 20, 900))); add('footer-text', hexv(me.footer.text)) }
    const b = me.button; if (b) { add('button-bg', hexv(b.bg)); add('button-text', hexv(b.text)); add('button-radius', px(num(b.radius, 0, 9999))); add('button-height', px(num(b.height, 20, 100))); add('button-hover-bg', hexv(b.hover?.background)) }
    if (me.card) { add('card-radius', px(num(me.card.radius, 0, 9999))); add('card-bg', hexv(me.card.bg)) }
    const f = me.field; if (f) { add('field-bg', hexv(f.bg)); add('field-text', hexv(f.text)); add('field-height', px(num(f.height, 20, 100))); add('field-radius', px(num(f.radius, 0, 9999))); add('field-border', hexv(f.border?.colour)); add('focus-ring', hexv(f.focus?.colour)) }
    for (const [k, v] of Object.entries(me.status || {})) if (/^[a-z]+$/.test(k)) add('status-' + k, hexv(v));
    (me.spacing?.values || []).forEach(v => add('space-measured-' + v, px(num(v, 1, 400))));
    (me.radii || []).forEach(v => add('radius-measured-' + v, px(num(v, 1, 9999))));
    for (const [k, L] of Object.entries(me.ladder || {})) if (/^[a-z0-9]+$/.test(k)) add('size-' + k, px(num(L.size, 8, 140)));
    const d = me.dark; if (d) { const dl = []; add('page-bg', hexv(d.pageBg), dl); add('text', hexv(d.text), dl); add('link', hexv(d.link), dl); add('header-bg', hexv(d.headerBg), dl); add('footer-bg', hexv(d.footerBg), dl); add('button-bg', hexv(d.buttonBg), dl); add('button-text', hexv(d.buttonText), dl); if (dl.length) dark = `\n\n@media (prefers-color-scheme: dark) {\n  :root {\n${dl.map(l => '  ' + l).join('\n')}\n  }\n}` }
  }
  return `:root {\n${lines.join('\n')}\n}${dark}`;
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
  const me = measuredOf(r);
  if (me) {
    const bits = [];
    const lay = me.layout || {}; if (me.pageBg) bits.push(`Page background ${me.pageBg}.`);
    if (me.text?.body) bits.push(`Body text ${me.text.body}${me.text.link ? `, links ${me.text.link}` : ''}${me.text.muted ? `, muted text ${me.text.muted}` : ''}.`);
    if (me.header?.bg && !me.header.overlay) bits.push(`Header ${me.header.height}px tall on ${me.header.bg}${me.header.text ? ` with ${me.header.text} links` : ''}.`);
    if (me.footer?.bg) bits.push(`Footer ${me.footer.height}px tall on ${me.footer.bg}.`);
    if (me.button) bits.push(`Main button ${me.button.bg} with ${me.button.text} text, ${me.button.radius >= 9999 ? 'fully rounded' : me.button.radius + 'px corners'}, ${me.button.height}px tall${me.button.hover?.background ? `, hover ${me.button.hover.background}` : ''}.`);
    if (me.buttons?.outline) bits.push(`Secondary button is outlined in ${me.buttons.outline.borderColour}.`);
    if (me.field) bits.push(`Inputs ${me.field.height}px tall on ${me.field.bg}, ${me.field.radius}px corners${me.field.focus ? `, focus ring ${me.field.focus.colour}` : ''}.`);
    if (me.spacing?.values?.length) bits.push(`Measured spacing steps: ${me.spacing.values.join(', ')}px${me.spacing.base ? ` (${me.spacing.base}px grid)` : ''}.`);
    if (me.radii?.length) bits.push(`Corner radii in use: ${me.radii.map(v => v >= 9999 ? 'pill' : v + 'px').join(', ')}.`);
    const L = me.ladder; if (L) bits.push('Type ladder: ' + ['h1', 'h2', 'h3', 'body', 'small'].filter(k => L[k]).map(k => `${k} ${L[k].size}px/${L[k].weight}`).join(', ') + '.');
    if (me.dark) bits.push(`Dark mode: page ${me.dark.pageBg}${me.dark.text ? `, text ${me.dark.text}` : ''}${me.dark.buttonBg ? `, buttons ${me.dark.buttonBg}` : ''}.`);
    if (bits.length) parts.push('Measured from the live site: ' + bits.join(' '));
  }
  const fonts = r.fonts.length ? `Typography: inspired by ${r.fonts.map(f => f.name).join(' and ')}. Use a similar freely available typeface if the original is not licensed for the project.` : 'Typography: choose a clean sans-serif that suits this palette.';
  const rules = r.notes.filter(n => /^Official/.test(n)).map(n => n.replace(/^Official:\s*/, '')).filter(n => !/logo|mark|trademark|merch|imitate|copy the/i.test(n));
  return [
    `Design a user interface with a visual style inspired by the public brand colours of ${r.name}. Take inspiration only: do not use ${r.name}'s name, logo or other trademarks, and do not imitate its product.`,
    ...parts, fonts,
    rules.length ? `Documented style rules to follow: ${rules.join(' ')}` : '',
    'Build one reusable set of CSS variables from these values, keep text contrast at WCAG AA or better, and use the primary colour only for the main actions on each screen.'
  ].filter(Boolean).join('\n');
}

const safeNum = v => Number.isFinite(v) ? v : null;
export function compareTable(ids) {
  const rs = ids.map(id => STYLES.find(x => x.id === id)).filter(Boolean).slice(0, 3); if (rs.length < 2) return '';
  const sw = (h, label) => `<span class="cmp-sw" style="background:${safeHex(h)}" title="${esc(label || h)}"></span>`;
  const hexTxt = h => h ? `${sw(h)}<code>${esc(safeHex(h).toUpperCase())}</code>` : '–';
  const px = v => safeNum(v) === null ? '–' : v >= 9999 ? 'pill' : v + 'px';
  const rows = [
    ['Palette', r => `<span class="cmp-pal">${r.colours.slice(0, 8).map(c => sw(c.hex, c.name + ' ' + c.hex)).join('')}</span>`],
    ['Primary', r => hexTxt(r.preview.primary)],
    ['Page background', r => hexTxt(measuredOf(r)?.pageBg || r.preview.bg)],
    ['Heading font', r => { const p = fontPlan(r); return esc(r.fonts[0]?.name || '–') + (p?.note ? `<small>${esc(p.note)}</small>` : '') }],
    ['Header', r => { const h = measuredOf(r)?.header; return h ? `${px(h.height)} tall ${h.overlay ? '(over an image)' : hexTxt(h.bg)}` : '–' }],
    ['Footer', r => { const f = measuredOf(r)?.footer; return f ? `${px(f.height)} tall ${hexTxt(f.bg)}` : '–' }],
    ['Main button', r => { const b = measuredOf(r)?.button; return b ? `${hexTxt(b.bg)}<small>${px(b.radius)} corners, ${px(b.height)} tall</small>` : '–' }],
    ['Input field', r => { const f = measuredOf(r)?.field; return f ? `${px(f.height)} tall, ${px(f.radius)} corners${f.focus ? `<small>focus ring ${esc(f.focus.colour)}</small>` : ''}` : '–' }],
    ['Spacing steps', r => { const s = measuredOf(r)?.spacing; return s ? esc(s.values.join(', ')) + (s.base ? `<small>${s.base}px grid</small>` : '') : '–' }],
    ['Corner radii', r => { const a = measuredOf(r)?.radii; return a?.length ? esc(a.map(v => v >= 9999 ? 'pill' : v).join(', ')) : '–' }],
    ['Body text size', r => { const l = measuredOf(r)?.ladder?.body; return l ? `${l.size}px, weight ${esc(l.weight)}` : '–' }],
    ['Dark mode', r => { const d = measuredOf(r)?.dark; return d ? hexTxt(d.pageBg) : 'not recorded' }],
    ['Contrast checks', r => { const c = contrastChecks(r), bad = c.filter(x => !x.ok).length; return c.length ? `${c.length - bad} of ${c.length} pass${bad ? `<small>lowest ${Math.min(...c.map(x => x.ratio))}:1</small>` : ''}` : '–' }]
  ];
  return `<h2 id="styles-dialog-title">Compare styles</h2><div class="cmp-wrap"><table class="cmp"><thead><tr><th></th>${rs.map(r => `<th>${esc(r.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, f]) => `<tr><th scope="row">${esc(n)}</th>${rs.map(r => `<td>${f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="styles-note">Measured rows come from the live sites on the dates in each record. A dash means that detail was not recorded.</p><div class="styles-actions"><button type="button" class="button outline" data-act="close">Close</button></div>`;
}

function tokenBlock(r) {
  const t = r.tokens; if (!t) return '';
  const row = (title, a) => a?.length ? `<div class="styles-token"><h4>${title}</h4><p>${a.map(x => `<code title="${esc(x.n)}">${esc(x.v)}</code>`).join('')}</p></div>` : '';
  return `<h3>Design tokens</h3><div class="styles-tokens">${row('Spacing', t.spacing)}${row('Corner radius', t.radius?.map(x => ({ n: x.n, v: `${x.n}: ${x.v}` })))}${row('Type sizes', t.type?.map(x => ({ n: x.n, v: `${x.n}: ${x.v}` })))}</div><p class="styles-note">Values are exactly as printed by the source, so units vary.</p>`;
}

export function stylesTool({ status = () => {}, save = async () => {}, isSaved = () => false, isSaving = () => false, change = () => {} } = {}) {
  const root = document.getElementById('studio-styles');
  if (!root) return { activate() {} };
  const grid = document.getElementById('styles-grid'), count = document.getElementById('styles-count'), q = document.getElementById('styles-search'),
    tier = document.getElementById('styles-tier'), tag = document.getElementById('styles-tag'), dlg = document.getElementById('styles-dialog'), body = document.getElementById('styles-detail');
  let built = false, current = null; const picked = new Set(), bar = document.getElementById('styles-compare');

  const tags = [...new Set(STYLES.flatMap(r => r.tags))].sort();
  const haystack = r => [r.name, ...r.tags, ...r.fonts.map(f => f.name), ...r.colours.flatMap(c => [c.name, c.hex, c.hex.slice(1)]), STYLE_SOURCES[r.tier]].join(' ').toLowerCase();
  const index = new Map(STYLES.map(r => [r.id, haystack(r)]));

  function saveButton(r) {
    const on = isSaved('ss:styles/' + r.id), busy = isSaving('ss:styles/' + r.id);
    return `<button type="button" class="button outline styles-save" data-style-save="${r.id}" aria-label="${on ? 'Remove ' + esc(r.name) + ' from' : 'Add ' + esc(r.name) + ' to'} My collection"${busy ? ' disabled' : ''}>${busy ? 'Saving…' : on ? 'Saved · remove' : 'Add to My collection'}</button>`;
  }
  function refreshSaves() {
    for (const button of root.querySelectorAll('[data-style-save]')) {
      const r = STYLES.find(r => r.id === button.dataset.styleSave); if (!r) continue;
      const on = isSaved('ss:styles/' + r.id), busy = isSaving('ss:styles/' + r.id);
      button.disabled = busy;
      button.textContent = busy ? 'Saving…' : on ? 'Saved · remove' : 'Add to My collection';
      button.setAttribute('aria-label', (on ? 'Remove ' + r.name + ' from' : 'Add ' + r.name + ' to') + ' My collection');
    }
    const link = body.querySelector('[data-style-collection]'); if (link) link.hidden = !current || !isSaved('ss:styles/' + current.id);
  }
  function card(r) {
    const sw = r.colours.slice(0, 8).map(c => `<span style="background:${safeHex(c.hex)}" title="${esc(c.name)} ${esc(c.hex)}"></span>`).join('');
    return `<article class="styles-card"><button type="button" class="styles-open" data-id="${r.id}" aria-label="Open ${esc(r.name)} style record">${mock(r)}</button><div class="styles-meta"><h3>${esc(r.name)}</h3><span class="styles-badge ${r.tier}">${esc(STYLE_SOURCES[r.tier])}</span></div><div class="styles-swatches" aria-hidden="true">${sw}</div><p class="styles-cover">${coverage(r).map(([n, ok]) => `<span class="${ok ? 'has' : 'miss'}" title="${ok ? n + ' recorded' : n + ' not recorded'}">${n}</span>`).join('')}</p><p class="styles-tags">${r.tags.map(esc).join(' · ')}</p><div class="styles-card-actions">${saveButton(r)}<label class="styles-cmp"><input type="checkbox" data-cmp="${r.id}"${picked.has(r.id) ? ' checked' : ''}> Compare</label></div></article>`;
  }
  function render() {
    const term = q.value.trim().toLowerCase().replace(/^#/, ''), t = tier.value, g = tag.value;
    const list = STYLES.filter(r => (!t || r.tier === t) && (!g || r.tags.includes(g)) && (!term || term.split(/\s+/).every(w => index.get(r.id).includes(w)))).sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = list.map(card).join('') || '<p class="styles-empty">No styles match. Try a brand name, a category such as “payments”, or a hex code.</p>';
    count.textContent = `${list.length} of ${STYLES.length} styles`;
    updateBar();
  }
  function updateBar() {
    if (!bar) return; bar.hidden = picked.size === 0;
    bar.innerHTML = picked.size ? `<span>${picked.size} selected${picked.size < 2 ? ' – pick one more' : picked.size === 3 ? ' (most you can compare)' : ''}</span><button type="button" class="button" data-cmp-go${picked.size < 2 ? ' disabled' : ''}>Compare</button><button type="button" class="button outline" data-cmp-clear>Clear</button>` : '';
  }
  function showCompare() { body.innerHTML = compareTable([...picked]); current = null; change(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '') }
  async function copy(text, button, done = 'Copied') {
    const old = button.textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = done; status(done) } catch { button.textContent = 'Copy failed' }
    setTimeout(() => { button.textContent = old }, 1500);
  }
  function open(id) {
    if (!built) build();
    const r = STYLES.find(x => x.id === id); if (!r) return false; current = r;
    body.innerHTML = `<h2 id="styles-dialog-title">${esc(r.name)}</h2><div class="styles-actions styles-save-actions">${saveButton(r)}<a class="studio-link" data-style-collection href="/#collection"${isSaved('ss:styles/' + r.id) ? '' : ' hidden'}>View in My collection · add to a board</a></div><p><span class="styles-badge ${r.tier}">${esc(STYLE_SOURCES[r.tier])}</span></p>
<div class="styles-detail-mock">${mock(r)}</div>
<h3>Colours</h3><div class="styles-chips">${r.colours.map(c => `<button type="button" class="styles-chip" data-hex="${safeHex(c.hex)}" aria-label="Copy ${esc(c.name)} ${esc(c.hex)}"><span style="background:${safeHex(c.hex)}"></span><b>${esc(c.name)}</b><code>${esc(safeHex(c.hex).toUpperCase())}</code><em>${esc(c.role)}</em></button>`).join('')}</div>
${r.alt ? `<p class="styles-note">${esc(r.alt)}</p>` : ''}
<h3>Typography ${provenanceBadge(r, 'fonts')}</h3>${r.fonts.length ? `<ul>${r.fonts.map(f => `<li><strong>${esc(f.name)}</strong> <span>${esc(f.note)}</span></li>`).join('')}</ul><p class="styles-note">Free typefaces are shown as themselves. Licensed ones are shown in a similar free font and labelled below.</p>` : '<p class="styles-note">No typeface was stated in the sources read.</p>'}
${practice(r)}${measuredPanel(r)}${contrastBlock(r)}${tokenBlock(r)}<h3>Rules and notes</h3><ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
<h3>Sources</h3><ul>${r.links.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`).join('')}</ul>
<p class="styles-note">Brand names and marks belong to their owners. This record holds colour and type information only, not logos. Checked 4 December 2026.</p>
<div class="styles-actions"><button type="button" class="button" data-act="prompt">Copy AI prompt</button><button type="button" class="button outline" data-act="css">Copy CSS variables</button><button type="button" class="button outline" data-act="close">Close</button></div>`;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    change(); return true;
  }

  function build() {
    built = true;
    const href = googleFontsHref(STYLES); if (href && document.head && !document.querySelector('link[data-styles-fonts]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.stylesFonts = '1'; document.head.appendChild(l) }
    tag.innerHTML = '<option value="">All categories</option>' + tags.map(t => `<option value="${esc(t)}">${esc(t[0].toUpperCase() + t.slice(1))}</option>`).join('');
    tier.innerHTML = '<option value="">All sources</option>' + Object.entries(STYLE_SOURCES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
    q.oninput = render; tier.onchange = render; tag.onchange = render;
    document.getElementById('styles-form').onsubmit = e => e.preventDefault();
    grid.addEventListener('change', e => { const c = e.target.closest('[data-cmp]'); if (!c) return; if (c.checked && picked.size >= 3) { c.checked = false; status('You can compare up to 3 styles'); return } c.checked ? picked.add(c.dataset.cmp) : picked.delete(c.dataset.cmp); updateBar() });
    bar?.addEventListener('click', e => { if (e.target.closest('[data-cmp-go]') && picked.size >= 2) showCompare(); else if (e.target.closest('[data-cmp-clear]')) { picked.clear(); render() } });
    root.addEventListener('click', event => { const button = event.target.closest('[data-style-save]'); if (button && !button.disabled) void save('styles', { id: button.dataset.styleSave }) });
    grid.addEventListener('click', e => { const b = e.target.closest('.styles-open'); if (b) open(b.dataset.id) });
    body.addEventListener('click', e => {
      const chip = e.target.closest('.styles-chip'); if (chip) return void copy(chip.dataset.hex.toUpperCase(), chip.querySelector('code'), 'Copied');
      const act = e.target.closest('[data-act]')?.dataset.act, btn = e.target.closest('[data-act]'); if (!act) return;
      if (act === 'close') { dlg.close?.(); return }
      if (!current) return;
      if (act === 'prompt') copy(aiPrompt(current), btn); else if (act === 'css') copy(cssVariables(current), btn); else dlg.close?.();
    });
    dlg.addEventListener('close', () => { current = null; change() });
    dlg.querySelector('.close')?.addEventListener('click', () => dlg.close?.());
    render();
  }
  return { activate(on) { if (on && !built) build(); if (!on && dlg.open) dlg.close?.() }, open, get: () => current?.id, close() { if (dlg.open) dlg.close?.(); current = null }, refreshSaves };
}
