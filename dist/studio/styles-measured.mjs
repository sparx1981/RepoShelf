// Studio → Styles. Layout and type values MEASURED from each brand's public website with
// scripts/measure-style.mjs (headless browser, 1440px wide, computed styles only), then checked by eye
// against screenshots. Only values that matched the screenshot are kept; anything uncertain is left out.
// These describe what the live site looks like on the date given, which can differ from the brand guide.
// "match" is the closest FREE Google Font, chosen by style (curated, not automatic):
//   real: true  → the live site itself uses this free font.
//   real: false → the live font is licensed; this is the nearest free stand-in.
const f = (family, size, weight) => ({ family, size, weight });
const m = (family, real = false) => ({ family, real });
const s = (hex, name) => ({ hex, name });
const DATE = '2026-12-04';

export const MEASURED = {
  stripe: { url: 'https://stripe.com', date: DATE,
    header: { height: 64, bg: '#FFFFFF', sticky: false }, footer: { height: 1299, bg: '#F8FAFD', text: '#50617A' },
    button: { bg: '#533AFD', text: '#FFFFFF', radius: 4, height: 40, size: 14 }, card: { radius: 6 },
    fonts: { heading: f('Söhne (sohne-var)', 48, 300), body: f('Söhne (sohne-var)', 16, 300) }, match: { body: m('Inter'), heading: m('Inter') },
    status: { confirm: s('#00B261', 'color-core-success-400'), danger: s('#F3432A', 'color-core-error-400') } },
  asana: { url: 'https://asana.com', date: DATE,
    header: { height: 68, bg: '#FFFFFF', sticky: true }, footer: { height: 846, bg: '#0D0D0D' },
    button: { bg: '#FFC9FF', text: '#0D0D0D', radius: 64, height: 56, size: 16 },
    fonts: { heading: f('TWK Lausanne', 102, 300), body: f('TWK Lausanne', 16, 300) }, match: { body: m('Inter'), heading: m('Inter') } },
  dropbox: { url: 'https://www.dropbox.com', date: DATE,
    header: { height: 72, bg: '#FFFFFF', sticky: true }, footer: { height: 835, bg: '#000000', text: '#F7F5F2' },
    button: { bg: '#0061FE', text: '#F7F5F2', radius: 8, height: 39, size: 16 }, card: { radius: 12 },
    fonts: { heading: f('Sharp Grotesk', 40, 500), body: f('Atlas Grotesk Web', 16, 400) }, match: { body: m('Hanken Grotesk'), heading: m('Hanken Grotesk') },
    status: { confirm: s('#0F503C', 'dig-color-success-base'), warning: s('#845909', 'dig-color-warning-base') } },
  mailchimp: { url: 'https://www.mailchimp.com', date: DATE,
    header: { height: 44, bg: '#FFFFFF', sticky: true },
    button: { bg: '#FFE01B', text: '#231E15', radius: 26, height: 44, size: 13 },
    fonts: { heading: f('Means Web', 64, 400), body: f('Tally', 13, 400) }, match: { body: m('Inter'), heading: m('Fraunces') },
    status: { danger: s('#FF7346', 'color-error') } },
  spotify: { url: 'https://www.spotify.com', date: DATE, pageBg: '#121212',
    header: { height: 64, bg: '#000000', sticky: false }, card: { radius: 8, bg: '#1F1F1F', padding: 16 },
    fonts: { heading: f('SpotifyMixUI', 16, 700), body: f('SpotifyMixUI', 16, 400) }, match: { body: m('Figtree'), heading: m('Figtree') },
    status: { confirm: s('#1ED760', 'essential-positive'), danger: s('#ED2C3F', 'essential-negative'), warning: s('#FFA42B', 'essential-warning') } },
  duolingo: { url: 'https://www.duolingo.com', date: DATE,
    footer: { height: 827, bg: '#58CC02', text: '#A5ED6E' },
    fonts: { heading: f('duolingo-sans', 32, 700), body: f('duolingo-sans', 17, 400) }, match: { body: m('Nunito'), heading: m('Nunito') } },
  twitch: { url: 'https://www.twitch.tv', date: DATE, pageBg: '#F7F7F8',
    header: { height: 50, bg: '#FFFFFF', sticky: false },
    button: { bg: '#9147FF', text: '#FFFFFF', radius: 9999, height: 32, size: 14 },
    fonts: { body: f('Inter', 14, 400) }, match: { body: m('Inter', true), heading: m('Inter', true) } },
  trello: { url: 'https://www.trello.com', date: DATE,
    header: { height: 60, bg: '#FFFFFF', sticky: true }, footer: { height: 229, bg: '#172B4D', text: '#FFFFFF' },
    button: { bg: '#0065FF', text: '#FFFFFF', radius: 0, height: 60, size: 19 }, card: { radius: 8, bg: '#FAFBFC', padding: 24 },
    fonts: { heading: f('Charlie Display', 48, 500), body: f('Charlie Text', 20, 400) }, match: { body: m('Inter'), heading: m('Inter') },
    status: { confirm: s('#4C6B1F', 'ds-text-success'), danger: s('#AE2E24', 'ds-text-danger'), warning: s('#9E4C00', 'ds-text-warning'), info: s('#1558BC', 'ds-text-information') } },
  zoom: { url: 'https://www.zoom.com', date: DATE,
    button: { bg: '#0B5CFF', text: '#FFFFFF', radius: 12, height: 46, size: 14 },
    fonts: { heading: f('Newsreader', 54, 500), body: f('Inter', 14, 400) }, match: { body: m('Inter', true), heading: m('Newsreader', true) } },
  airbnb: { url: 'https://www.airbnb.com', date: DATE,
    header: { height: 96, bg: '#FFFFFF', sticky: true }, footer: { height: 741, bg: '#F7F7F7', text: '#222222' },
    fonts: { heading: f('Airbnb Cereal VF', 28, 700), body: f('Airbnb Cereal VF', 14, 400) }, match: { body: m('DM Sans'), heading: m('DM Sans') },
    status: { confirm: s('#038026', 'palette-text-success'), danger: s('#C13515', 'palette-text-primary-error'), warning: s('#EB6100', 'palette-status-warning'), info: s('#318CF7', 'palette-icon-info') } }
};
export const measuredOf = r => MEASURED[r.id] || null;
