import { esc, ICONS } from './helpers.mjs';

// The saved theme is applied before first paint so the page never flashes.
const THEME_BOOT = `<script>try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>`;

// Consent mode v2: storage is denied by default for the EEA, UK and
// Switzerland until Google's consent message (set up in AdSense > Privacy &
// messaging) records a choice. Everywhere else it runs as normal. Until then
// the site's own cookie banner (app.js) can grant analytics only; a saved "yes"
// is re-applied here, before the analytics tag runs.
const EEA = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'];
function consentDefaults(site) {
  if (!site.analyticsId && !site.adsense?.client) return '';
  return `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(EEA)}});try{if(localStorage.getItem('consent')==='granted')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}</script>`;
}

function analytics(id) {
  if (!id) return '';
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(id)}"></script>
<script>gtag('js',new Date());gtag('config','${esc(id)}',{allow_google_signals:false,allow_ad_personalization_signals:false});</script>`;
}

function adsense(client) {
  if (!client) return '';
  return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(client)}" crossorigin="anonymous"></script>`;
}

// One ad slot with its space reserved (see .ad-slot in style.css). Renders
// nothing until AdSense is configured in data/settings.json.
export function adSlot(site, name) {
  const client = site.adsense?.client;
  const slot = site.adsense?.slots?.[name];
  if (!client || !slot) return '';
  return `<div class="ad-slot"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(client)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"${site.adsense?.childTreatment ? ` data-tag-for-age-treatment="${Number(site.adsense.childTreatment)}"` : ''}></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
}


// line icons for the Articles menu, picked by topic name
const svg = d => `<svg class="di" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MENU_ICONS = {
  all: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  studio: svg('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
  rivals: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'),
  bedwars: svg('<path d="M3 18V7M21 18v-5a3 3 0 0 0-3-3h-8v8M3 14h18"/><circle cx="6.5" cy="11" r="1.5"/>'),
  games: svg('<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M7 10v4M5 12h4M15 11h.01M18 13h.01"/>'),
  news: svg('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  channel: svg('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'),
  devlog: svg('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  book: svg('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>'),
  calc: svg('<rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h.01M12 18h.01"/>'),
  tools: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>'),
};
const topicIcon = name => {
  const n = name.toLowerCase();
  if (n.includes('studio')) return MENU_ICONS.studio;
  if (n.includes('rivals')) return MENU_ICONS.rivals;
  if (n.includes('bedwars')) return MENU_ICONS.bedwars;
  if (n.includes('news')) return MENU_ICONS.news;
  if (n.includes('channel')) return MENU_ICONS.channel;
  if (n.includes('devlog') || n.includes('blog')) return MENU_ICONS.devlog;
  if (n.includes('game')) return MENU_ICONS.games;
  return MENU_ICONS.book;
};

export function layout({ site, assets, title, description, path, body, jsonld = [], ogImage, ogType = 'website', noindex = false, preload = [], ads = false, nav = '', modified }) {
  // publish / last-change dates, from the page's structured data when it has them
  const published = jsonld.map(o => o.datePublished).find(Boolean);
  modified ??= jsonld.map(o => o.dateModified).find(Boolean);
  const url = site.url + path;
  const og = ogImage ?? `${site.url}/og/default.jpg`;
  const a = site.author;
  const cur = key => (nav === key ? ' aria-current="page"' : '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#faf6ee" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#1b1815" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${ogType}">
${published ? `<meta property="article:published_time" content="${esc(published)}">
` : ''}${modified ? `<meta property="article:modified_time" content="${esc(modified)}">
` : ''}
<meta property="og:site_name" content="${esc(site.siteName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/fraunces-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/jakarta-latin.woff2" as="font" type="font/woff2" crossorigin>
${preload.map(p => `<link rel="preload" href="${esc(p)}" as="image" fetchpriority="high">`).join('\n')}
<link rel="stylesheet" href="${assets.css}">
${THEME_BOOT}
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
${consentDefaults(site)}
${analytics(site.analyticsId)}
${site.vercelAnalytics ? '<script defer src="/_vercel/insights/script.js"></script>' : ''}
${ads && !noindex ? adsense(site.adsense?.client) : ''}
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header class="masthead">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${esc(site.siteName)} home"><img class="mark" src="/logo-64.png" alt="${esc(site.siteName)} logo" width="32" height="32"><span>RBXCodes<b>HQ</b></span></a>
    <nav class="nav" aria-label="Main">
      <div class="nav-links" id="nav-links">
        ${site.hasGuides || site.hasBlog ? `<details class="drop">
          <summary${['guides', 'blog', 'articles', 'tools'].includes(nav) ? ' class="on"' : ''}>Articles<svg class="caret" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
          <div class="drop-menu">
            <a class="drop-all" href="/articles/"${cur('articles')}>${MENU_ICONS.all}<em>All articles</em></a>
            ${(site.articleTopics ?? []).map(t => `<a href="${t.href}">${topicIcon(t.name)}<em>${esc(t.name)}</em><span>${t.n}</span></a>`).join('\n            ')}
            <p class="drop-label">Tools</p>
            <a href="/tools/devex-calculator/">${MENU_ICONS.calc}<em>DevEx calculator</em></a>
            <a href="/tools/"${cur('tools')}>${MENU_ICONS.tools}<em>All tools</em></a>
          </div>
        </details>` : `<a href="/tools/"${cur('tools')}>Tools</a>`}
        ${site.hasUpdates ? `<a href="/updates/"${cur('updates')}>Updates</a>` : ''}
        <a href="/about/"${cur('about')}>About</a>
        <a href="/contact/"${cur('contact')}>Contact</a>
      </div>
      ${site.codes !== false ? `<a class="nav-search" href="/#q" aria-label="Search games and codes">${ICONS.search}</a>` : `<div class="hsearch"><a class="nav-search" href="/articles/" role="button" aria-label="Search articles" aria-expanded="false" aria-controls="hs-panel">${ICONS.search}</a><div class="hs-panel" id="hs-panel" hidden><label class="hs-field">${ICONS.search}<input id="hs-q" type="search" placeholder="Search guides, games, devlogs..." autocomplete="off" spellcheck="false" aria-label="Search articles"><kbd>Esc</kbd></label><div class="hs-pop" id="hs-pop"></div></div></div>`}<button class="theme-toggle" type="button" aria-label="Dark theme" aria-pressed="false">${ICONS.moon}${ICONS.sun}</button>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-links"><span class="bars" aria-hidden="true"></span>Menu</button>
    </nav>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<p id="live" class="sr-only" role="status" aria-live="polite"></p>
<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <a class="brand" href="/"><img class="mark" src="/logo-64.png" alt="${esc(site.siteName)} logo" width="32" height="32" loading="lazy"><span>RBXCodes<b>HQ</b></span></a>
      <p class="foot-tag">${esc(site.tagline)}</p>
      <p>${site.codes !== false ? `Free codes for ${site.gameCount ?? 'your favourite'} Roblox games, with where to type them and what they give.` : 'Game guides, Roblox Studio tutorials and devlogs, from my own playing and building.'} Made by <a href="/author/${esc(a.slug)}/">${esc(a.name)}</a>, a Roblox player since ${esc(a.robloxSince)}.</p>
      <p class="foot-social">
        <a href="${esc(a.youtube)}" rel="noopener" target="_blank" aria-label="YouTube"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.9 3z"/></svg></a>
        ${a.roblox ? `<a href="${esc(a.roblox)}" rel="noopener" target="_blank" aria-label="Roblox profile"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 1 1 18.8 18.8 23 23 5.2zm8.3 14.5-5-1.2 1.2-5 5 1.2z"/></svg></a>` : ''}
        ${a.discord ? `<a href="${esc(a.discord)}" rel="noopener" target="_blank" aria-label="Discord"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.6 19.6 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.8 19.8 0 0 0 6 3l1.3-2a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4-2 1 1.3 2a19.7 19.7 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg></a>` : ''}
        <a href="/contact/" aria-label="Email"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg></a>
      </p>
    </div>
    ${site.codes !== false ? `<nav class="foot-col" aria-labelledby="fc-games"><h2 id="fc-games">Popular codes</h2>
      ${(site.footerGames ?? []).map(g => `<a href="${g.path}">${esc(g.name)} codes</a>`).join('\n      ')}
      <a href="/#games">All games</a>
    </nav>
    <nav class="foot-col" aria-labelledby="fc-read"><h2 id="fc-read">Guides and news</h2>
      ${site.hasGuides || site.hasBlog ? '<a href="/articles/">All articles</a>' : ''}
      <a href="/guides/how-to-redeem-roblox-codes/">How to redeem codes</a>
      <a href="/guides/roblox-code-not-working/">Code not working?</a>
      ${site.hasUpdates ? '<a href="/updates/">Code updates</a>' : ''}
      <a href="/tools/devex-calculator/">DevEx calculator</a>
    </nav>` : `<nav class="foot-col" aria-labelledby="fc-read"><h2 id="fc-read">Guides</h2>
      <a href="/articles/">All articles</a>
      ${(site.articleTopics ?? []).map(t => `<a href="${t.href}">${esc(t.name)}</a>`).join('\n      ')}
    </nav>
    <nav class="foot-col" aria-labelledby="fc-tools"><h2 id="fc-tools">Tools</h2>
      <a href="/tools/devex-calculator/">DevEx calculator</a>
      <a href="/tools/">All tools</a>
    </nav>`}
    <nav class="foot-col" aria-labelledby="fc-site"><h2 id="fc-site">Site</h2>
      <a href="/about/">About</a>
      <a href="/contact/">Contact</a>
      ${site.codes !== false ? '<a href="/how-we-check-codes/">How I check codes</a>' : ''}
      <a href="/author/${esc(a.slug)}/">About the author</a>
    </nav>
  </div>
  <div class="wrap foot-bar">
    <p>© ${new Date().getFullYear()} ${esc(site.siteName)}. A fan site, not made by or connected to Roblox Corporation.</p>
    <nav aria-label="Legal"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/disclaimer/">Disclaimer</a>${site.analyticsId ? '<button type="button" class="cookie-open">Cookie settings</button>' : ''}<a href="#top">Back to top ↑</a></nav>
  </div>
</footer>
<a class="to-top" href="#top" aria-label="Back to top" hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
<script src="${assets.js}" defer></script>
</body>
</html>
`;
}
