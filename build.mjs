// data/*.json -> dist/
//
//   node build.mjs
//
// Plain HTML, one folder per page so every URL ends in a slash. Games that
// aren't ready (no approved codes, or missing redeem steps / notes) are left
// out entirely: no page, no sitemap entry, no card. See draftReason().

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import { ROOT, IMAGES_DIR, loadGames, settings as loadSettings, liveCodes, draftReason } from './lib/store.mjs';
import { ogImage } from './lib/og.mjs';
import { layout } from './templates/layout.mjs';
import { HOME_FAQ, homeBody, guidesHomeBody, gameBody, staticBody, notFoundBody, authorBody, authorPath, articlesIndexBody, topicGroups, slugify, guideBody, updatesBody } from './templates/pages.mjs';
import { parseFrontMatter, renderMarkdown } from './lib/markdown.mjs';
import { about, method, contact, privacy, terms, disclaimer } from './templates/content.mjs';
import { devexBody, DEVEX_FAQ, toolsIndexBody } from './templates/tools.mjs';
import { esc, monthYear, shortMonthYear, plural, clip, dateShort } from './templates/helpers.mjs';

const t0 = Date.now();
const DIST = path.join(ROOT, 'dist');
const CACHE = path.join(ROOT, '.cache');
const site = loadSettings();
const NOW = Date.now();
// "codes": false in settings.json turns the site into guides only: no game pages,
// no code search, and the home page lists articles. Game data is still read for card pictures.
const CODES = site.codes !== false;
const DAY = 864e5;

// empty it rather than delete it, so a shell or server sitting in dist/ can't block the build
fs.mkdirSync(DIST, { recursive: true });
for (const e of fs.readdirSync(DIST)) fs.rmSync(path.join(DIST, e), { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const write = (rel, content) => {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
};
const copy = (from, rel) => {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.copyFileSync(from, f);
};
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

// ---------------------------------------------------------------- assets

// Fingerprinted names, so vercel.json can cache them for a year.
const assets = {};
for (const [key, file] of [['css', 'style.css'], ['js', 'app.js']]) {
  const src = fs.readFileSync(path.join(ROOT, 'static', file));
  const [base, ext] = file.split('.');
  assets[key] = `/assets/${base}.${hash(src)}.${ext}`;
  write(assets[key], src);
}
for (const font of fs.readdirSync(path.join(ROOT, 'static', 'fonts')).filter(x => x.endsWith('.woff2'))) copy(path.join(ROOT, 'static', 'fonts', font), `fonts/${font}`);

// Site logo and favicons: the AllanIsGreasy channel picture, as a circle.
const LOGO_SRC = path.join(IMAGES_DIR, 'site-logo.jpg');
const circle = n => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`);
const roundLogo = n => sharp(LOGO_SRC).resize(n, n).composite([{ input: circle(n), blend: 'dest-in' }]).png().toBuffer();
const logo64 = await roundLogo(64);
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,${logo64.toString('base64')}"/></svg>`);
write('favicon-32.png', await roundLogo(32));
write('favicon.ico', await roundLogo(32));
write('logo-64.png', logo64);
write('apple-touch-icon.png', await sharp(LOGO_SRC).resize(180, 180).png().toBuffer()); // iOS rounds the corners itself
write('logo-512.png', await sharp(await roundLogo(512)).png({ palette: true, quality: 85 }).toBuffer()); // only used in structured data and as a fallback icon

// ---------------------------------------------------------------- games

// Codes that were already there when the site launched aren't "new" to anyone.
const LAUNCH = Date.parse(site.launchDate ?? '1970-01-01');
const isFresh = (c, window) => Date.parse(c.firstSeen) > LAUNCH && NOW - Date.parse(c.firstSeen) < window;

const all = loadGames();
const drafts = [];
const views = [];
// Update tag shown after the title, like [RELEASE] or [UPD 6]. "tag" in the game file
// wins ("" turns it off); otherwise it comes from the first [...] in the game's Roblox name.
function updateTag(g) {
  if (typeof g.tag === 'string') return g.tag.trim() || null;
  const m = (g.robloxName ?? '').match(/\[([^\]]+)\]/);
  if (!m) return null;
  const t = m[1].replace(/[^\p{L}\p{N}&+ ]/gu, ' ').replace(/\s+/g, ' ').trim().toUpperCase();
  return (t.match(/\p{L}/gu) ?? []).length >= 2 && t.length <= 20 ? t : null;
}

for (const g of all) {
  const why = draftReason(g);
  if (why) { drafts.push(`${g.slug}: ${why}`); continue; }
  const live = liveCodes(g).sort((a, b) => Date.parse(b.firstSeen) - Date.parse(a.firstSeen));
  const checked = g.lastChecked ?? g.lastChanged;
  // a month in the title only while the list is fresh: codes changed in the last 31 days
  const fresh = NOW - Date.parse(g.lastChanged) < 31 * DAY;
  const month = fresh ? monthYear(checked) : '';
  const when = month ? ` (${month})` : '';
  // when the page itself last changed: only a real code change counts
  const changed = [g.lastChanged, g.published ?? g.added].filter(Boolean).sort().pop();
  // one code or none and nothing of my own on the page (no tested code, no screenshot): kept for visitors, hidden from search
  const thin = live.length <= 1 && !(g.redeemImage || g.redeemShots?.length || live.some(c => c.tested));
  const tag = updateTag(g);
  const h1 = `${g.name} Codes${when}${tag ? ` [${tag}]` : ''}`;
  views.push({
    g, live,
    path: `/${g.slug}-codes/`,
    icon: g.icon ? `/img/${g.icon.replace(/.webp$/, '-128.webp')}` : '/logo-512.png',
    iconLg: g.icon ? `/img/${g.icon}` : '/logo-512.png',
    thumb: g.thumb ? `/img/${g.thumb}` : null,
    og: `/og/${g.slug}.jpg`,
    h1,
    tag,
    month, when, checked, changed, thin,
    isNew: c => isFresh(c, (site.newCodeDays ?? 3) * DAY),
    recentNew: live.filter(c => isFresh(c, (site.newCodeDays ?? 3) * DAY)).length,
    // newest code on the page; the browser compares it with the last visit
    latest: live.reduce((m, c) => ((c.approvedAt ?? c.firstSeen) > m ? (c.approvedAt ?? c.firstSeen) : m), ''),
  });
}
// newest code changes first, everywhere
views.sort((a, b) => Date.parse(b.g.lastChanged) - Date.parse(a.g.lastChanged) || b.live.length - a.live.length);

// Code updates, by day: codes added or retired after a game got its page. The
// codes a game already had on the day it was added are its starting list, not news.
const updateDays = (() => {
  const days = new Map();
  const at = (day, v) => {
    if (!days.has(day)) days.set(day, new Map());
    const m = days.get(day);
    if (!m.has(v)) m.set(v, { v, added: [], expired: [] });
    return m.get(v);
  };
  for (const v of views) {
    const start = (v.g.added ?? '').slice(0, 10);
    for (const c of v.live) {
      const day = (c.approvedAt ?? c.firstSeen).slice(0, 10);
      if (day > start) at(day, v).added.push(c);
    }
    for (const e of v.g.expired ?? []) if (e.approved !== false && e.removed && e.removed.slice(0, 10) > start) at(e.removed.slice(0, 10), v).expired.push(e);
  }
  return [...days].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 30)
    .map(([day, m]) => ({ day, rows: [...m.values()].sort((a, b) => (b.v.g.stats?.playing ?? 0) - (a.v.g.stats?.playing ?? 0)) }));
})();
// The Updates page is switched off for now (too few entries to be worth a page).
site.hasUpdates = false;
site.gameCount = CODES ? views.length : 0;
site.footerGames = !CODES ? [] : [...views].sort((a, b) => (b.g.stats?.playing ?? 0) - (a.g.stats?.playing ?? 0)).slice(0, 5).map(v => ({ path: v.path, name: v.g.name.replace(/\s*[\[(].*$/, '') }));

// <title>: 60 characters at most, dropping the least useful parts first
function gameTitle(v) {
  const n = v.g.name;
  const tg = v.tag ? ` [${v.tag}]` : '';
  const sh = v.month ? ` (${shortMonthYear(v.checked)})` : '';
  for (const t of [`${n} Codes${v.when}${tg} - ${site.siteName}`, `${n} Codes${v.when}${tg}`, `${n} Codes${v.when} - ${site.siteName}`, `${n} Codes${sh} - ${site.siteName}`,
    `${n} Codes${v.when}`, `${n} Codes${sh}`, `${n} Codes`]) {
    if (t.length <= 60) return t;
  }
  return clip(`${n} Codes`, 60);
}

// meta description: how many codes and the best reward, 155 characters at most
function gameDescription(v) {
  const n = v.live.length;
  const topCode = v.live.find(c => c.reward);
  const top = topCode?.reward.replace(/[.!]+$/, '');
  const lead = `${plural(n, `working ${v.g.name} code`)}${v.month ? ` for ${v.month}` : ''}`;
  const parts = [
    n === 1 && top ? `${lead}: ${topCode.code} gives ${top}.` : `${lead}${top ? `, including ${top}` : ''}.`,
    'Checked every few hours, with rewards and how to redeem.',
  ];
  let d = parts.join(' ');
  if (d.length > 155) d = parts[0].length <= 155 ? parts[0] : `${lead}. Checked every few hours.`;
  return clip(d, 155);
}

// 6 related games: same genre first, then the most played
function related(v) {
  const others = views.filter(o => o !== v);
  const score = o => (o.g.subgenre && o.g.subgenre === v.g.subgenre ? 2 : 0) + (o.g.genre && o.g.genre === v.g.genre ? 1 : 0);
  return others
    .sort((a, b) => score(b) - score(a) || (b.g.stats?.playing ?? 0) - (a.g.stats?.playing ?? 0))
    .slice(0, site.relatedCount ?? 6);
}

// The person behind the site: bylines, the Article author, the author page.
const AUTHOR = site.author;
const PERSON = {
  '@type': 'Person', '@id': `${site.url}${authorPath(site)}#person`, name: AUTHOR.name, url: site.url + authorPath(site),
  image: `${site.url}/img/${AUTHOR.image}`,
  sameAs: [AUTHOR.youtube, AUTHOR.roblox, AUTHOR.discord].filter(Boolean),
};
const ORG = { '@type': 'Organization', '@id': `${site.url}/#org`, sameAs: [AUTHOR.youtube, AUTHOR.discord].filter(Boolean), name: site.siteName, url: site.url + '/', logo: { '@type': 'ImageObject', url: `${site.url}/logo-512.png`, width: 512, height: 512 } };

// images: copy only what published pages use, plus a 128px icon for cards
for (const v of views) {
  for (const f of [v.g.icon, v.g.thumb, v.g.redeemImage, ...(v.g.redeemShots ?? []).map(x => x.file)]) {
    if (f) copy(path.join(IMAGES_DIR, f), `img/${f}`);
  }
  if (v.g.thumb) write(`img/${v.g.thumb.replace(/\.webp$/, '-480.webp')}`, await sharp(path.join(IMAGES_DIR, v.g.thumb)).resize(480).webp({ quality: 72 }).toBuffer());
  if (v.g.icon) write(v.icon.slice(1), await sharp(path.join(IMAGES_DIR, v.g.icon)).resize(128, 128).webp({ quality: 80 }).toBuffer());
}

// author avatar, full size for the author page and 64px for bylines
copy(path.join(IMAGES_DIR, AUTHOR.image), `img/${AUTHOR.image}`);
write(`img/${AUTHOR.image.replace(/.webp$/, '-64.webp')}`, await sharp(path.join(IMAGES_DIR, AUTHOR.image)).resize(64, 64).webp({ quality: 85 }).toBuffer());

// OG images, cached on disk by their inputs so local rebuilds stay fast
fs.mkdirSync(path.join(CACHE, 'og'), { recursive: true });
async function og(key, opts, rel) {
  const bg = opts.background && fs.existsSync(opts.background) ? fs.statSync(opts.background).mtimeMs : 0;
  const id = hash(JSON.stringify({ ...opts, bg, v: 8 }));
  const cached = path.join(CACHE, 'og', `${key}-${id}.jpg`);
  if (!fs.existsSync(cached)) {
    for (const old of fs.readdirSync(path.join(CACHE, 'og')).filter(f => f.startsWith(`${key}-`))) fs.rmSync(path.join(CACHE, 'og', old));
    await ogImage({ ...opts, out: cached });
  }
  copy(cached, rel);
}

// ---------------------------------------------------------------- guides (loaded before game pages, which link to them)

// Articles: code guides in data/guides (/guides/...) and dev-blog posts in
// data/blog (/blog/...). Same Markdown format; pictures live in data/images/guides.
const GUIDE_IMAGES = path.join(IMAGES_DIR, 'guides');
if (fs.existsSync(GUIDE_IMAGES)) for (const f of fs.readdirSync(GUIDE_IMAGES)) {
  copy(path.join(GUIDE_IMAGES, f), `img/guides/${f}`);
  if (f.endsWith('.webp')) write(`img/guides/${f.replace(/\.webp$/, '-480.webp')}`, await sharp(path.join(GUIDE_IMAGES, f)).resize(480).webp({ quality: 72 }).toBuffer());
}
const thumbOf = new Map(views.map(v => [v.g.slug, v.thumb]));
const livePaths = new Set(CODES ? views.map(v => v.path) : []);
function loadArticles(section) {
  const dir = path.join(ROOT, 'data', section);
  return (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .filter(f => f.endsWith('.md'))
    .map(f => {
      const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(dir, f), 'utf8'));
      const r = renderMarkdown(body);
      const slug = f.replace(/\.md$/, '');
      const list = k => (meta[k] ?? '').split(',').map(s => s.trim()).filter(Boolean);
      const games = list('games');
      return {
        slug, section, path: `/${section}/${slug}/`, ...meta,
        updated: meta.updated ?? meta.published, published: meta.published,
        games, order: Number(meta.order ?? 99),
        // card picture: the article's own image, else a card-only picture (not shown at the top of the article), else the first game's thumbnail
        cover: meta.image ? `/img/guides/${meta.image}` : meta.card ? `/img/guides/${meta.card}` : thumbOf.get(meta.cover ?? games[0]) ?? null,
        onGamePages: meta.onGamePages === 'true', draft: meta.draft === 'true',
        html: r.html, headings: r.headings, words: r.words, minutes: Math.max(2, Math.round(r.words / 220)),
      };
    })
    // a game page that's hidden right now (no working codes) isn't linked; the name stays as text
    .map(gd => ({ ...gd, html: gd.html.replace(/<a href="\/([a-z0-9-]+)-codes\/">([\s\S]*?)<\/a>/g, (m, slug, text) => (livePaths.has(`/${slug}-codes/`) ? m : text)) }))
    // a post still waiting for Allan's part ([ALLAN] boxes) never goes live
    .map(gd => (gd.html.includes('[ALLAN]') ? { ...gd, draft: true } : gd))
    .filter(gd => (process.env.PREVIEW_DRAFTS || !gd.draft) && gd.title && gd.description && gd.published)
    // scheduled: an article with a future "published" date stays hidden until that day
    .filter(gd => process.env.PREVIEW_SCHEDULED || Date.parse(gd.published) <= NOW); // PREVIEW_SCHEDULED=1 shows future posts locally
}
const guides = loadArticles('guides').sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
const posts = loadArticles('blog').sort((a, b) => a.order - b.order || a.published.localeCompare(b.published)); // devlogs read in order: 1, 2, 3...
// a link to a guide or blog post that isn't published (a draft, or scheduled) becomes plain text
const liveArticles = new Set([...guides, ...posts].map(gd => gd.path));
for (const gd of [...guides, ...posts]) gd.html = gd.html.replace(/<a href="(\/(?:guides|blog)\/[a-z0-9-]+\/)">([\s\S]*?)<\/a>/g, (m, href, text) => (liveArticles.has(href) ? m : text));
const gameGuides = guides.filter(gd => gd.onGamePages).slice(0, 3);
site.hasGuides = guides.length > 0;
site.hasBlog = posts.length > 0;
// topics for the Articles menu in the header (same groups as the Articles page)
site.articleTopics = [...topicGroups([...guides, ...posts.map(p => ({ ...p, series: p.series ?? 'Blog' }))])].map(([name, list]) => ({ name, href: `/articles/#${slugify(name)}`, n: list.length }));

const lastCheck = all.reduce((m, g) => (g.lastChecked > m ? g.lastChecked : m), '');
const totalCodes = views.reduce((n, v) => n + v.live.length, 0);
const pages = []; // { path, lastmod }

for (const v of CODES ? views : []) {
  const g = v.g;
  await og(g.slug, {
    background: g.thumb ? path.join(IMAGES_DIR, g.thumb) : null,
    title: g.name, kicker: 'CODES',
    sub: `${plural(v.live.length, 'working code')}${v.month ? ` · ${v.month}` : ''}`,
  }, `og/${g.slug}.jpg`);

  const url = site.url + v.path;
  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: v.h1,
      description: gameDescription(v),
      image: [`${site.url}${v.og}`],
      datePublished: g.published ?? g.added,
      dateModified: v.changed,
      author: PERSON, publisher: ORG,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      isPartOf: { '@id': `${site.url}/#website` },
      about: { '@type': 'VideoGame', name: g.name, url: g.gameUrl, gamePlatform: 'Roblox', ...(g.icon ? { image: `${site.url}/img/${g.icon}` } : {}) },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' },
        { '@type': 'ListItem', position: 2, name: `${g.name} Codes`, item: url },
      ],
    },
  ];
  write(`${g.slug}-codes/index.html`, layout({
    site, assets, path: v.path,
    title: gameTitle(v),
    description: gameDescription(v),
    ogImage: site.url + v.og, ogType: 'article',
    jsonld,
    noindex: v.thin,
    ads: true,
    // this game's own guides first, then the general ones
    body: gameBody({ site, v, related: related(v), guides: [...new Set([...guides.filter(gd => gd.games.includes(g.slug) && gd.games.length <= 2).slice(0, 2), ...guides.filter(gd => ['roblox-code-not-working', 'how-to-redeem-roblox-codes'].includes(gd.slug))])].slice(0, 3), total: views.length }),
  }));
  if (!v.thin) pages.push({ path: v.path, lastmod: v.changed });
}

// ---------------------------------------------------------------- home

const allArticles = [...guides, ...posts.map(p => ({ ...p, series: p.series ?? 'Blog' }))];
if (CODES) {
await og('default', { background: null, title: 'Working Roblox codes, checked every few hours', kicker: 'CODES', sub: `${plural(views.length, 'game')} · updated all day` }, 'og/default.jpg');
var homeLastmod = views[0]?.g.lastChanged ?? new Date().toISOString();
write('index.html', layout({
  site, assets, path: '/', modified: homeLastmod,
  title: `Roblox Codes (${monthYear(new Date().toISOString())}), Guides & News - ${site.siteName}`,
  description: clip(`Working codes for ${views.length} Roblox games, read from each game's official page every few hours and approved by hand, with rewards and redeem steps.`, 155),
  jsonld: [{
    '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.siteName, url: site.url + '/',
    description: site.description,
    publisher: ORG,
    potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/?q={search_term_string}` }, 'query-input': 'required name=search_term_string' },
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: HOME_FAQ(site, views.length).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })),
  }],
  ads: true,
  nav: 'games',
  body: homeBody({ site, views, guides, posts, lastCheck: lastCheck || new Date().toISOString(), totalCodes }),
}));
} else {
  await og('default', { background: null, title: 'Roblox guides from a player since 2015', kicker: 'GUIDES', sub: `${plural(allArticles.length, 'guide')} · by ${AUTHOR.name}` }, 'og/default.jpg');
  var homeLastmod = new Date(allArticles.map(g => g.updated).sort().pop()).toISOString();
  write('index.html', layout({
    site, assets, path: '/', modified: homeLastmod,
    title: `Roblox Guides, Studio Tutorials and Devlogs - ${site.siteName}`,
    description: clip(`Roblox game guides, Roblox Studio tutorials and devlogs by ${AUTHOR.name}, a Roblox player since ${AUTHOR.robloxSince}, written from my own playing and building.`, 155),
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.siteName, url: site.url + '/',
      description: site.description, publisher: ORG,
    }],
    ads: true,
    nav: 'home',
    body: guidesHomeBody({ site, articles: allArticles }),
  }));
}
pages.unshift({ path: '/', lastmod: homeLastmod });

// ---------------------------------------------------------------- guide and blog pages

const byslug = new Map(CODES ? views.map(v => [v.g.slug, v]) : []);
const SECTIONS = {
  guides: { name: 'Guides', kicker: 'GUIDE', list: guides },
  blog: { name: 'Blog', kicker: 'DEVLOG', list: posts },
};
for (const [key, sec] of Object.entries(SECTIONS)) {
  for (const gd of sec.list) {
    const url = site.url + gd.path;
    const cover = gd.image ? path.join(GUIDE_IMAGES, gd.image) : gd.cover ? path.join(IMAGES_DIR, gd.cover.replace(/^\/img\//, '')) : null;
    await og(`${key === 'blog' ? 'blog' : 'guide'}-${gd.slug}`, { background: cover, title: gd.short ?? gd.title, kicker: sec.kicker, sub: `By ${AUTHOR.name} · ${gd.minutes} min read` }, `og/${key === 'blog' ? 'blog' : 'guide'}-${gd.slug}.jpg`);
    const ogUrl = `${site.url}/og/${key === 'blog' ? 'blog' : 'guide'}-${gd.slug}.jpg`;
    const related = sec.list.filter(o => o !== gd);
    write(`${key}/${gd.slug}/index.html`, layout({
      site, assets, path: gd.path,
      title: gd.seoTitle ?? gd.title, description: gd.description,
      ogImage: ogUrl, ogType: 'article',
      preload: gd.image ? [`/img/guides/${gd.image}`] : [],
      jsonld: [
        {
          '@context': 'https://schema.org', '@type': key === 'blog' ? 'BlogPosting' : 'Article',
          headline: gd.title, description: gd.description,
          image: [gd.image ? `${site.url}/img/guides/${gd.image}` : ogUrl],
          datePublished: gd.published, dateModified: gd.updated,
          author: PERSON, publisher: ORG,
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        },
        {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' },
            { '@type': 'ListItem', position: 2, name: 'Articles', item: `${site.url}/articles/` },
            { '@type': 'ListItem', position: 3, name: gd.short ?? gd.title, item: url },
          ],
        },
      ],
      ads: true,
      nav: key,
      body: guideBody({
        site, gd, section: sec.name,
        games: gd.games.map(s => byslug.get(s)).filter(Boolean).slice(0, 6),
        // same series first, then the rest
        more: [...related.filter(o => o.series && o.series === gd.series), ...related.filter(o => !o.series || o.series !== gd.series)].slice(0, 3),
      }),
    }));
    pages.push({ path: gd.path, lastmod: new Date(gd.updated).toISOString() });
  }
}
if (guides.length || posts.length) {
  // guides and blog posts on one page, grouped by series; the old /guides/ and
  // /blog/ index URLs redirect here (vercel.json)
  const all = [...guides, ...posts.map(p => ({ ...p, series: p.series ?? 'Blog' }))];
  write('articles/index.html', layout({
    site, assets, path: '/articles/',
    title: `Roblox Guides, News and Devlogs - ${site.siteName}`,
    description: clip(`Roblox game guides, Roblox Studio tutorials, codes help, game news and devlogs by ${AUTHOR.name}, all from my own playing and testing.`, 155),
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${site.siteName} articles`, url: site.url + '/articles/',
      author: PERSON,
      hasPart: all.map(a => ({ '@type': a.section === 'blog' ? 'BlogPosting' : 'Article', headline: a.title, url: site.url + a.path, datePublished: a.published })),
    }],
    nav: 'articles',
    body: articlesIndexBody({ site, articles: all }),
  }));
  pages.push({ path: '/articles/', lastmod: new Date(all.map(g => g.updated).sort().pop()).toISOString() });
}

// ---------------------------------------------------------------- code updates
{
  const list = updateDays;
  if (site.hasUpdates && list.length) {
    write('updates/index.html', layout({
      site, assets, path: '/updates/',
      title: `Roblox Code Updates: New and Expired Codes - ${site.siteName}`.length <= 60
        ? `Roblox Code Updates: New and Expired Codes - ${site.siteName}` : 'Roblox Code Updates: New and Expired Codes',
      description: clip(`Every Roblox code added to or removed from ${site.siteName}, day by day, across ${views.length} games. See what's new since your last visit.`, 155),
      jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Roblox code updates', url: site.url + '/updates/', dateModified: list[0].day }],
      nav: 'updates',
      body: updatesBody({ site, list }),
    }));
    pages.push({ path: '/updates/', lastmod: new Date(list[0].day).toISOString() });
  }
}

// ---------------------------------------------------------------- static pages

const STATIC_LASTMOD = '2026-09-29T00:00:00Z';
for (const [slug, h1, title, description, html] of [
  ['about', `About ${site.siteName}`, `About ${site.siteName}`, `Who writes the ${site.siteName} Roblox guides, how they're written from my own playing and building, and how to report a mistake.`, about(site)],
  ['how-we-check-codes', 'How I check codes', `How I Check Roblox Codes - ${site.siteName}`, `Exactly how ${site.siteName} finds Roblox codes, approves each one by hand, and what "working" and "no longer listed" mean on this site.`, method(site)],
  ['contact', 'Contact', `Contact - ${site.siteName}`, `Report a mistake in a guide, or ask for a Roblox guide you'd like ${site.siteName} to write.`, contact(site)],
  ['terms', 'Terms of Use', `Terms of Use - ${site.siteName}`, `The terms for using ${site.siteName}: what the guides are, why games can change after a guide is written, staying safe, and trademarks.`, terms(site, site.privacyUpdated)],
  ['disclaimer', 'Disclaimer', `Disclaimer - ${site.siteName}`, `${site.siteName} is an independent fan site: not affiliated with Roblox, games can change after a guide is written, and copyright requests.`, disclaimer(site, site.privacyUpdated)],
  ['privacy', 'Privacy Policy', `Privacy Policy - ${site.siteName}`, `What ${site.siteName} collects, how Google Analytics and AdSense cookies are used, and how to opt out.`, privacy(site, site.privacyUpdated)],
]) {
  if (!CODES && slug === 'how-we-check-codes') continue;
  write(`${slug}/index.html`, layout({ site, assets, path: `/${slug}/`, title, description, nav: slug, body: staticBody(h1, html) }));
  pages.push({ path: `/${slug}/`, lastmod: STATIC_LASTMOD });
}

// ---------------------------------------------------------------- tools (/tools/...)

// DevEx and Ad Credit calculator; rates live in data/devex.json
const tools = [];
{
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'devex.json'), 'utf8'));
  const p = '/tools/devex-calculator/';
  const url = site.url + p;
  await og('tool-devex', { background: null, title: 'DevEx & Ad Credit Calculator', kicker: 'CALCULATOR', sub: 'Robux to US dollars and Ad Credits' }, 'og/tool-devex.jpg');
  write('tools/devex-calculator/index.html', layout({
    site, assets, path: p,
    title: `Roblox Ad Credit Converter & DevEx Calculator (${d.checked.slice(0, 4)})`,
    description: clip(`1 Ad Credit = $1 of ads, about ${Math.round(1 / d.rates.standard.usd)} Robux at today's rate. Work out Ad Credits and DevEx cash-outs for your Earned Robux, with payout fees.`, 155),
    ogImage: `${site.url}/og/tool-devex.jpg`,
    jsonld: [
      {
        '@context': 'https://schema.org', '@type': 'WebApplication',
        name: 'Roblox Ad Credit Converter & DevEx Calculator', url,
        applicationCategory: 'FinanceApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        datePublished: d.published, dateModified: d.checked,
        author: PERSON, publisher: ORG,
      },
      {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' },
          { '@type': 'ListItem', position: 2, name: 'Tools', item: `${site.url}/tools/` },
          { '@type': 'ListItem', position: 3, name: 'DevEx calculator', item: url },
        ],
      },
      {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: DEVEX_FAQ(d).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })),
      },
    ],
    ads: true,
    nav: 'tools',
    body: devexBody({ site, d }),
  }));
  pages.push({ path: p, lastmod: new Date(d.checked).toISOString() });
  tools.push({
    path: p, title: 'Roblox Ad Credit Converter & DevEx Calculator', kicker: 'Calculator', image: '/og/tool-devex.jpg', lastmod: d.checked,
    summary: `What your Earned Robux are worth in US dollars with DevEx, or how many Ad Credits they buy. Rates checked ${dateShort(d.checked)}.`,
  });
}

// the Tools index
write('tools/index.html', layout({
  site, assets, path: '/tools/',
  title: `Roblox Tools and Calculators - ${site.siteName}`,
  description: clip(`Free Roblox tools from ${site.siteName}: work out what Earned Robux are worth with DevEx, and how many Ad Credits they buy.`, 155),
  jsonld: [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Roblox tools', url: site.url + '/tools/',
    hasPart: tools.map(t => ({ '@type': 'WebApplication', name: t.title, url: site.url + t.path })),
  }],
  nav: 'tools',
  body: toolsIndexBody({ site, tools }),
}));
pages.push({ path: '/tools/', lastmod: new Date(tools.map(t => t.lastmod).sort().pop()).toISOString() });

// author page
{
  const p = authorPath(site);
  write(`${p.slice(1)}index.html`, layout({
    site, assets, path: p,
    title: `${AUTHOR.name} - ${site.siteName}`,
    description: clip(CODES ? `${AUTHOR.name} runs ${site.siteName}: a Roblox player since ${AUTHOR.robloxSince} and YouTube creator who approves every code and writes the redeem guides.`
      : `${AUTHOR.name} writes the ${site.siteName} guides: a Roblox player since ${AUTHOR.robloxSince}, YouTube creator and the developer of +1 Nose to Escape.`, 155),
    ogType: 'profile',
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'ProfilePage',
      dateModified: STATIC_LASTMOD,
      mainEntity: { ...PERSON, description: `Roblox player since ${AUTHOR.robloxSince} and YouTube creator. Runs ${site.siteName}.` },
    }],
    body: authorBody({ site, views: CODES ? views : [] }),
  }));
  pages.push({ path: p, lastmod: STATIC_LASTMOD });
}

write('404.html', layout({
  site, assets, path: '/404/', noindex: true,
  title: `Page not found - ${site.siteName}`, description: 'This page does not exist.',
  body: notFoundBody(CODES ? views : [], allArticles),
}));

// ---------------------------------------------------------------- crawl files

// search index for the live search dropdown: games and their working codes
if (CODES) {
  const byPlaying = [...views].sort((a, b) => (b.g.stats?.playing ?? 0) - (a.g.stats?.playing ?? 0));
  write('search.json', JSON.stringify({
    games: views.map(v => ({ n: v.g.name, p: v.path, i: v.icon, c: v.live.length, g: v.g.subgenre || v.g.genre || '', al: (v.g.aliases ?? []).join(' ').toLowerCase(), pl: v.g.stats?.playing ?? 0 })),
    codes: views.flatMap(v => v.live.map(c => ({ k: c.code, r: c.reward || '', n: v.g.name, p: v.path, i: v.icon }))),
    popular: byPlaying.slice(0, 6).map(v => ({ n: v.g.name.replace(/\s*[\[(].*$/, ''), p: v.path })),
  }));
}

// search index for the header search on the guides-only site
if (!CODES) {
  write('articles.json', JSON.stringify({
    articles: allArticles.map(a => ({ t: a.title, p: a.path, s: a.series || (a.section === 'blog' ? 'Blog' : 'Guide'), d: a.description, i: (a.cover && [a.cover.replace(/\.webp$/, '-480.webp')].find(c => fs.existsSync(path.join(DIST, c)))) || a.cover || '' })),
    topics: site.articleTopics.map(t => ({ n: t.name, p: t.href })),
  }));
}

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${esc(site.url + p.path)}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
if (site.indexnow?.key) write(`${site.indexnow.key}.txt`, site.indexnow.key);
if (site.adsense?.client) write('ads.txt', `google.com, ${site.adsense.client.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);

// ---------------------------------------------------------------- report

console.log(`built ${pages.length} pages (${CODES ? `${views.length} games, ${totalCodes} codes` : `guides only, ${allArticles.length} articles`}) in ${Date.now() - t0} ms`);
if (drafts.length) console.log(`${drafts.length} draft(s) not published:\n  ${drafts.join('\n  ')}`);
