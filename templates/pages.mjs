import { esc, ago, plural, fmtNum, compact, dateLong, dateShort, numberWord, searchKey, ICONS } from './helpers.mjs';
import { adSlot } from './layout.mjs';

export const authorPath = site => `/author/${site.author.slug}/`;
const avatar64 = site => `/img/${site.author.image.replace(/\.webp$/, '-64.webp')}`;
export const byName = (a, b) => a.g.name.localeCompare(b.g.name, 'en', { sensitivity: 'base', ignorePunctuation: true });

// ---------------------------------------------------------------- lists

// One row in a game list (home A-Z, related games, author page, 404).
export function gameRow(v, { lazy = true } = {}) {
  const alias = v.g.aliases?.length ? ` data-alias="${esc(v.g.aliases.join(' ').toLowerCase())}"` : '';
  return `<li><a href="${v.path}" data-name="${esc(searchKey(v.g.name.replace(/\+/g, ' plus ')))}" data-latest="${v.latest}"${alias}>
  <img src="${v.icon}" alt="${esc(v.g.name)} icon" width="40" height="40"${lazy ? ' loading="lazy" decoding="async"' : ''}>
  <span class="name">${esc(v.g.name)}${v.recentNew ? '<span class="tag">new</span>' : ''}</span>
  <span class="n">${plural(v.live.length, 'code')}</span>
</a></li>`;
}

function updateRow(v) {
  const sub = v.recentNew
    ? `<strong>${v.recentNew} new</strong> ${v.recentNew === 1 ? 'code' : 'codes'} · ${ago(v.g.lastChanged, true)}`
    : `${plural(v.live.length, 'working code')} · updated ${ago(v.g.lastChanged, true)}`;
  return `<li><a href="${v.path}">
  <img src="${v.icon}" alt="${esc(v.g.name)} icon" width="48" height="48">
  <span class="t"><b>${esc(v.g.name)}</b><span class="sub">${sub}</span></span>
  ${ICONS.chev}
</a></li>`;
}

export function guideRow(gd) {
  return `<li><a href="${gd.path}"><h3>${esc(gd.title)}</h3><p>${esc(gd.summary)}</p></a></li>`;
}

// ---------------------------------------------------------------- home

// A game tile for the home grid: big icon, name, code count.
function gameTile(v, { lazy = true } = {}) {
  const alias = v.g.aliases?.length ? ` data-alias="${esc(v.g.aliases.join(' ').toLowerCase())}"` : '';
  return `<li><a class="tile" href="${v.path}" data-name="${esc(searchKey(v.g.name.replace(/\+/g, ' plus ')))}" data-latest="${v.latest}"${alias}>
  <img src="${v.iconLg}" alt="${esc(v.g.name)} icon" width="160" height="160"${lazy ? ' loading="lazy" decoding="async"' : ''}>
  <span class="name">${esc(v.g.name)}</span>
  <span class="n">${plural(v.live.length, 'code')}${v.recentNew ? ' <span class="tag">new</span>' : ''}</span>
</a></li>`;
}

// A magazine-style post row: picture, kicker, title, short intro, byline.
function postRow({ href, img, kicker, title, text, meta, lazy = true, prio = false }) {
  return `<li><a class="post" href="${href}">
    ${img ? `<img src="${esc(small(img))}" alt="${esc(title)}" width="480" height="270"${lazy ? ' loading="lazy"' : ''}${prio ? ' fetchpriority="high"' : ''} decoding="async">` : '<span class="card-blank" aria-hidden="true"></span>'}
    <span class="post-text">
      <span class="kicker">${esc(kicker)}</span>
      <h3>${esc(title)}</h3>
      <span class="post-sum">${esc(text)}</span>
      <span class="post-meta">${meta}</span>
    </span>
  </a></li>`;
}
const firstSentence = t => clipText((t ?? '').split('\n')[0].match(/^.*?[.?](\s|$)/)?.[0] ?? t ?? '', 170);
const clipText = (t, n) => (t.length <= n ? t.trim() : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

// the 480px copy the build makes of every card picture
const small = u => (/^\/img\/.*\.webp$/.test(u ?? '') ? u.replace(/\.webp$/, '-480.webp') : u);

// Home page FAQ. Answers are HTML (they link to other pages).
export const HOME_FAQ = (site, games) => [
  { q: 'Is this site safe to use?', a: `Yes. The site only lists codes, and you type them into the game yourself. There's nothing to download, no sign-ups and no account needed. Every code comes from the game's own developers.` },
  { q: 'How do I redeem a Roblox code?', a: `Open the game, find its Codes button (often a gift, a shop tab or a settings menu), type the code and press Redeem. Every game hides the box somewhere different, so each game page has its own steps. I'm adding my own screenshots game by game; RIVALS and Clone to Steal Eggs have them already. <a href="/guides/how-to-redeem-roblox-codes/">The full redeem guide</a>.` },
  { q: "Why isn't a code working for me?", a: `Usually it's a typo, the wrong capital letters, a code you already used, or a game that needs you to reach a level or join its group first. Tap Copy to avoid typos. <a href="/guides/roblox-code-not-working/">Every reason and how to fix it</a>. If a listed code is really dead, <a href="/contact/">tell me</a> and I'll move it to expired.` },
  { q: 'How often are the codes updated?', a: `A program reads each game's Roblox page every 3 hours, and I approve every new code by hand before it shows up. Codes that games only post on Discord or X, I add and recheck myself. Codes a game stops listing move to that page's expired list with the date. <a href="/how-we-check-codes/">How I check codes</a>.` },
  { q: 'What do Roblox codes give you?', a: `Free items inside that one game, like gems, coins, boosts, spins, pets or skins. Each code on this site shows exactly what it gives, and the developers decide how long it works.` },
  { q: 'Do the codes work on phone, tablet and console?', a: `Yes. A game's codes work wherever you can play that game: PC, Mac, phone, tablet or console. The code box is in the same place on every device, you just tap instead of click. On a phone, press and hold the box to paste.` },
  { q: 'Can you add a game I play?', a: `Probably! I cover ${games} games right now and add a game as soon as it has working codes. <a href="/contact/">Send me its name or Roblox link</a>.` },
  { q: 'Who runs this site?', a: `Me, <a href="/author/${esc(site.author.slug)}/">${esc(site.author.name)}</a>. I've played Roblox since ${esc(site.author.robloxSince)}, make Roblox videos on <a href="${esc(site.author.youtube)}" rel="noopener" target="_blank">YouTube</a>, and I'm making my own game. It's an independent fan site, not made by or connected to Roblox. <a href="/about/">More about the site</a>.` },
];

export function homeBody({ site, views, guides = [], posts = [], lastCheck }) {
  const a = site.author;
  const byPlayers = [...views].sort((x, y) => (y.g.stats?.playing ?? 0) - (x.g.stats?.playing ?? 0));
  // "Latest": game pages, guides and blog posts together, newest first
  const feed = [
    ...views.map(v => ({
      date: v.g.lastChanged ?? '',
      href: v.path, img: v.thumb ?? v.iconLg, kicker: 'Roblox codes', title: v.h1,
      text: firstSentence(v.g.notes),
      meta: `${esc(a.name)} · ${dateShort(v.g.lastChanged)} · ${plural(v.live.length, 'working code')}`,
    })),
    ...[...posts, ...guides].map(art => ({
      date: art.published ?? '',
      href: art.path, img: art.cover, kicker: art.section === 'blog' ? (art.series ?? 'Blog') : 'Guide', title: art.title, text: art.summary,
      meta: `${esc(a.name)} · ${dateShort(art.published)} · ${art.minutes} min read`,
    })),
  ].sort((x, y) => y.date.slice(0, 10).localeCompare(x.date.slice(0, 10)) || y.date.localeCompare(x.date)).slice(0, 16);
  const total = views.reduce((n, v) => n + v.live.length, 0);
  // newest codes across every game, one line each, biggest games first on a tie
  const playing = v => v.g.stats?.playing ?? 0;
  const newest = views.flatMap(v => v.live.map(c => ({ v, c })))
    .sort((x, y) => (y.c.firstSeen > x.c.firstSeen ? 1 : y.c.firstSeen < x.c.firstSeen ? -1 : playing(y.v) - playing(x.v)))
    .filter((x, i, all) => all.slice(0, i).filter(y => y.v === x.v).length < 2)
    .slice(0, 10);
  return `<section class="hub-head">
  <h1>Roblox Codes</h1>
  <p class="sub">Working codes, beginner guides and game news for Roblox, from a player since ${esc(a.robloxSince)}.</p>
  <p class="sub">${total} working codes for ${views.length} games · checked ${ago(lastCheck)}</p>
  <form class="search" role="search" action="/" method="get">
    <label for="q" class="sr-only">Search games or codes</label>
    <div class="field">${ICONS.search}<input id="q" name="q" type="search" placeholder="Search games or codes..." autocomplete="off" enterkeyhint="search" aria-describedby="games-count" aria-keyshortcuts="/" role="combobox" aria-expanded="false" aria-controls="q-list" aria-autocomplete="list">
      <div class="suggest" id="q-pop" hidden></div>
    </div>
    <p class="count" id="games-count"></p>
  </form>
</section>

<section id="mine" class="sec" hidden aria-labelledby="mine-h">
  <div class="sec-head"><h2 id="mine-h">Recently viewed</h2><button type="button" class="aside mine-clear">Clear</button></div>
  <p class="mine-note">Games you opened on this device. They get a <span class="tag">new</span> tag when codes are added.</p>
  <ul class="mine"></ul>
</section>

<div class="mag">
  <section class="mag-main" aria-labelledby="latest-h">
    <div class="sec-head"><h2 id="latest-h">Latest</h2><a class="aside" href="#games">All ${views.length} games</a></div>
    <ul class="posts">
${feed.map((x, i) => postRow({ ...x, lazy: i > 1, prio: i === 0 })).join('\n')}
    </ul>
  </section>
  <aside class="mag-side" aria-label="More">
    <section class="side-box" aria-labelledby="ru-h">
      <h2 id="ru-h">Recently updated</h2>
      <ul class="side-list">
${views.slice(0, 10).map(v => `        <li><a href="${v.path}"><b>${esc(v.g.name)} Codes${esc(v.when)}</b><span>Updated ${dateShort(v.g.lastChanged)} · ${plural(v.live.length, 'code')}</span></a></li>`).join('\n')}
      </ul>
    </section>
    <section class="side-box" aria-labelledby="pop-h">
      <h2 id="pop-h">Most played</h2>
      <ol class="side-pop">
${byPlayers.slice(0, 8).map(v => `        <li><a href="${v.path}"><img src="${v.icon}" alt="${esc(v.g.name)} icon" width="36" height="36" loading="lazy"><span><b>${esc(v.g.name)}</b><span>${compact(v.g.stats?.playing ?? 0)} playing now</span></span></a></li>`).join('\n')}
      </ol>
    </section>
    ${guides.length ? `<section class="side-box" aria-labelledby="sg-h">
      <h2 id="sg-h">Guides</h2>
      <ul class="side-list">
${guides.slice(0, 5).map(gd => `        <li><a href="${gd.path}"><b>${esc(gd.short ?? gd.title)}</b><span>${gd.minutes} min read</span></a></li>`).join('\n')}
      </ul>
      <a class="side-more" href="/articles/">All articles</a>
    </section>` : ''}
  </aside>
</div>

<section id="newest" class="sec" aria-labelledby="newest-h">
  <div class="sec-head"><h2 id="newest-h">Newest codes</h2>${site.hasUpdates ? '<a class="aside" href="/updates/">All code updates</a>' : ''}</div>
  <ul class="feed codes">
${newest.map(({ v, c }) => `    <li>
      <a class="feed-game" href="${v.path}"><img src="${v.icon}" alt="${esc(v.g.name)} icon" width="40" height="40" loading="lazy">${esc(v.g.name)}</a>
      <code class="code">${esc(c.code)}</code>
      <span class="feed-reward">${c.reward ? esc(c.reward) : 'Reward not stated'}</span>
      <button class="copy" type="button" data-code="${esc(c.code)}" aria-label="Copy code ${esc(c.code)} for ${esc(v.g.name)}">${ICONS.check}<span>Copy</span></button>
    </li>`).join('\n')}
  </ul>
</section>

<section id="games" class="sec" aria-labelledby="games-h">
  <div class="sec-head"><h2 id="games-h">All games</h2><span class="aside" id="games-aside">Most played first</span></div>
  <div class="field games-filter">${ICONS.search}<input id="games-q" type="search" placeholder="Search ${views.length} games..." aria-label="Search all games" autocomplete="off" enterkeyhint="search"></div>
  <ul class="tiles all">
${byPlayers.map(v => gameTile(v)).join('\n')}
  </ul>
  <div class="empty" id="no-results" hidden>
    <p>That game isn't on the site yet. <a href="/contact/">Tell me which one</a> and I'll look for its codes.</p>
    <button type="button" class="btn" id="clear-q">Clear search</button>
  </div>
</section>

<section id="faq" class="sec" aria-labelledby="faq-h">
  <p class="faq-kicker">FAQ</p>
  <h2 id="faq-h">Common questions</h2>
  <p class="faq-sub">Everything people ask about Roblox codes and this site.</p>
  <div class="faq-list">
${HOME_FAQ(site, views.length).map((f, i) => `    <details class="faq"${i === 0 ? ' open' : ''}><summary><h3>${esc(f.q)}</h3><span class="faq-icon" aria-hidden="true"></span></summary><p>${f.a}</p></details>`).join('\n')}
  </div>
</section>

<section id="how" class="sec run-by">
  <img src="/img/${esc(a.image)}" alt="${esc(a.name)}" width="56" height="56" loading="lazy">
  <p>Run by <a href="/author/${esc(a.slug)}/">${esc(a.name)}</a>, a Roblox YouTuber who's also making a game, <a href="/blog/how-plus-1-nose-to-escape-started/">+1 Nose to Escape</a>. A program reads each game's Roblox page every 3 hours and I approve every new code by hand. <a href="/how-we-check-codes/">How I check codes</a></p>
</section>`;
}

// The home page once the site is guides only (settings.json "codes": false):
// every article, newest first, with the topics and the author beside them.
export function guidesHomeBody({ site, articles }) {
  const a = site.author;
  const feed = [...articles].sort((x, y) => y.published.localeCompare(x.published));
  const groups = topicGroups(articles);
  return `<section class="hub-head">
  <h1>Roblox Guides</h1>
  <p class="sub">Game guides, Roblox Studio tutorials and devlogs from ${esc(a.name)}, a Roblox player since ${esc(a.robloxSince)}. Everything here comes from my own playing, testing and building.</p>
</section>

<nav class="series-jump sec" aria-label="Topics"><ul>${[...groups].map(([name, list]) => `<li><a href="/articles/#${slugify(name)}">${esc(name)} <span>${list.length}</span></a></li>`).join('')}</ul></nav>

<div class="mag">
  <section class="mag-main" aria-labelledby="latest-h">
    <div class="sec-head"><h2 id="latest-h">Latest</h2><a class="aside" href="/articles/">All ${feed.length} articles</a></div>
    <ul class="posts">
${feed.slice(0, 16).map((art, i) => postRow({
    href: art.path, img: art.cover, kicker: art.series ?? (art.section === 'blog' ? 'Blog' : 'Guide'), title: art.title, text: art.summary,
    meta: `${esc(a.name)} · ${dateShort(art.published)} · ${art.minutes} min read`, lazy: i > 1, prio: i === 0,
  })).join('\n')}
    </ul>
  </section>
  <aside class="mag-side" aria-label="More">
${[...groups].map(([name, list]) => `    <section class="side-box" aria-label="${esc(name)}">
      <h2>${esc(name)}</h2>
      <ul class="side-list">
${list.slice(0, 5).map(gd => `        <li><a href="${gd.path}"><b>${esc(gd.short ?? gd.title)}</b><span>${gd.minutes} min read</span></a></li>`).join('\n')}
      </ul>
      ${list.length > 5 ? `<a class="side-more" href="/articles/#${slugify(name)}">All ${list.length}</a>` : ''}
    </section>`).join('\n')}
  </aside>
</div>

<section id="how" class="sec run-by">
  <img src="/img/${esc(a.image)}" alt="${esc(a.name)}" width="56" height="56" loading="lazy">
  <p>Written by <a href="/author/${esc(a.slug)}/">${esc(a.name)}</a>, a Roblox YouTuber with ${esc(a.youtubeSubscribers)} subscribers who's also making a game, <a href="/blog/how-plus-1-nose-to-escape-started/">+1 Nose to Escape</a>. The screenshots are mine unless a caption says otherwise.</p>
</section>`;
}

// ---------------------------------------------------------------- game

function codeRow(c, isNew) {
  return `<li class="code-row">
  <div class="code-main">
    <code class="code">${esc(c.code)}</code>${isNew ? '<span class="tag">new<span class="sr-only"> code</span></span>' : ''}
    <p class="code-meta"><span class="reward">${c.reward ? esc(c.reward) : 'Reward not stated by the developer'}</span></p>
    <p class="code-sub">${c.where ? `${esc(c.where)} · ` : ''}added ${dateShort(c.firstSeen)}</p>
  </div>
  <button class="copy" type="button" data-code="${esc(c.code)}" aria-label="Copy code ${esc(c.code)}">${ICONS.check}<span>Copy</span></button>
</li>`;
}

function dek(v) {
  const n = v.live.length;
  const lists = v.live.every(c => c.tested) ? 'I tested' : v.live.every(c => c.source === 'manual') ? 'The developers have posted' : 'The game lists';
  const top = v.live.find(c => c.reward);
  if (n === 1) {
    const c = v.live[0];
    if (c.tested) return `One working code right now, and I redeemed it in game myself: <strong>${esc(c.code)}</strong>.${c.reward ? ` Reward: ${esc(c.reward.replace(/\.$/, ''))}.` : ''}`;
    return `${lists} one working code right now: <strong>${esc(c.code)}</strong>.${c.reward ? ` Reward: ${esc(c.reward.replace(/\.$/, ''))}.` : ''}`;
  }
  const intro = v.live.every(c => c.tested)
    ? `There are ${numberWord(n)} working codes right now, and I redeemed ${n === 2 ? 'both' : 'all of them'} in game myself.`
    : `${lists} ${numberWord(n)} working codes right now.`;
  return `${intro}${top ? ` Start with <strong>${esc(top.code)}</strong>. Reward: ${esc(top.reward.replace(/\.$/, ''))}.` : ''}`;
}

// A plain-numbers summary of this game's codes on the site: how many, how recent.
function codeHistory(v) {
  const g = v.g;
  const all = [...v.live, ...(g.expired ?? [])];
  if (all.length < 2) return '';
  const firsts = v.live.map(c => c.approvedAt ?? c.firstSeen).filter(Boolean).sort();
  const newest = firsts[firsts.length - 1];
  const dated = (g.expired ?? []).filter(e => e.removed).map(e => e.removed).sort();
  const bits = [`I've listed ${plural(all.length, 'code')} for ${esc(g.name)} so far: ${v.live.length} working and ${all.length - v.live.length} expired.`];
  if (newest) bits.push(`The newest one was added ${dateLong(newest)}.`);
  if (dated.length) bits.push(`The last code to stop working went on ${dateLong(dated[dated.length - 1])}.`);
  return bits.join(' ');
}

export function gameBody({ site, v, related, guides = [], total }) {
  const g = v.g;
  const a = site.author;
  const fromDesc = v.live.filter(c => c.source === 'description').length;
  const tested = v.live.filter(c => c.source !== 'description' && c.tested).length;
  const manual = v.live.length - fromDesc - tested;
  const one = v.live.length === 1;
  const source = [
    fromDesc ? `${one ? 'From' : fromDesc === v.live.length ? 'All from' : `${fromDesc} from`} the game's Roblox page` : '',
    tested ? `${tested === v.live.length ? (one ? 'Tested' : 'All tested') : `${tested} tested`} in game by me` : '',
    manual ? `${manual === v.live.length ? (one ? 'Posted' : 'All posted') : `${manual} posted`} outside Roblox, so each one is checked against at least two up-to-date sources` : '',
  ].filter(Boolean).join('; ');
  const stats = g.stats ?? {};
  const notWorking = guides.find(gd => gd.slug === 'roblox-code-not-working');

  return `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">${esc(g.name)} codes</li></ol></nav>
<header>
  <div class="post-head">
    <h1>${esc(v.h1)}</h1>
    <img src="${v.iconLg}" alt="${esc(v.g.name)} icon" width="80" height="80">
  </div>
  <p class="dek">${dek(v)}</p>
  <p class="byline"><img src="${avatar64(site)}" alt="${esc(site.author.name)}" width="36" height="36"><span>By <a href="${authorPath(site)}" rel="author">${esc(a.name)}</a> · checked ${ago(g.lastChecked)} · codes last changed ${dateShort(g.lastChanged)} ·<a href="/how-we-check-codes/">how I check</a></span></p>
</header>

<section class="sec" aria-labelledby="codes-h">
  <div class="sec-head"><h2 id="codes-h">Working codes</h2><span class="aside">${plural(v.live.length, 'code')}</span></div>
  <ul class="ruled codes" data-latest="${v.latest}">
${v.live.map(c => codeRow(c, v.isNew(c))).join('\n')}
  </ul>
  <p class="note">${g.codesNote ? esc(g.codesNote) : `${source}. Capital letters matter, so tap Copy.`}</p>
${g.codeChannels ? `  <p class="note">Where new codes appear: ${esc(g.codeChannels.replace(/\.$/, '').replace(/^The /, 'the '))}.</p>
` : ''}${g.requirement ? `  <p class="req"><strong>Before you redeem:</strong> ${esc(g.requirement)}</p>
` : ''}  <div class="next-step">
    <a class="btn" href="${esc(g.gameUrl)}" rel="noopener" target="_blank">${ICONS.play} Open ${esc(g.name)}<span class="sr-only"> on Roblox (opens in a new tab)</span></a>
    <a class="jump" href="#redeem-h">How to redeem</a>
  </div>
</section>

<section class="sec" aria-labelledby="redeem-h">
  <h2 id="redeem-h">How to redeem ${esc(g.name)} codes</h2>
  <ol class="steps">
${g.redeem.map(s => `    <li>${esc(s)}</li>`).join('\n')}
  </ol>
  ${(g.redeemShots ?? []).map(x => `<figure class="shot"><img src="/img/${esc(x.file)}" alt="${esc(x.caption)}" width="1280" height="720" loading="lazy" decoding="async"><figcaption>${esc(x.caption)} My screenshot${g.checkedInGame ? `, ${dateLong(g.checkedInGame)}` : ''}.</figcaption></figure>`).join('')}
  ${g.redeemImage ? `<figure class="shot"><img src="/img/${esc(g.redeemImage)}" alt="${esc(g.redeemCaption ?? `The code box in ${g.name}`)}" width="1280" height="720" loading="lazy" decoding="async"><figcaption>${esc(g.redeemCaption ?? `The code box in ${g.name}.`)} My screenshot${g.checkedInGame ? `, ${dateLong(g.checkedInGame)}` : ''}.</figcaption></figure>` : ''}
  <p class="tip">On a phone, tap the game's code box, then press and hold and choose Paste.${notWorking ? ` Code not working? <a href="${notWorking.path}">Here's why</a>.` : ''}${g.checkedInGame ? ` I checked these steps in-game on ${dateLong(g.checkedInGame)}.` : ''}</p>
</section>

${g.faq?.length ? `<section class="sec" aria-labelledby="faq-h">
  <h2 id="faq-h">${esc(g.name)} codes FAQ</h2>
${g.faq.map(f => `  <div class="qa"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join('\n')}
</section>` : ''}

${adSlot(site, 'afterRedeem')}

${g.tips?.length || g.useRewards ? `<section class="sec" aria-labelledby="tips-h">
  <h2 id="tips-h">${esc(g.tipsTitle ?? `Tips for new ${g.name} players`)}</h2>
${g.tips?.length ? `  <ul class="tips">
${g.tips.map(t => `    <li>${esc(t)}</li>`).join('\n')}
  </ul>
` : ''}${g.useRewards ? `  <h3>Getting the most out of the code rewards</h3>
  <p>${esc(g.useRewards)}</p>
` : ''}</section>` : ''}

<section class="sec" aria-labelledby="about-h">
  <h2 id="about-h">About ${esc(g.name)}</h2>
  ${v.thumb ? `<figure class="shot"><img src="${v.thumb}" alt="${esc(g.name)} on Roblox" width="768" height="432" loading="lazy" decoding="async"><figcaption>Image: ${esc(g.name)}${g.creator ? ` by ${esc(g.creator)}` : ''} on Roblox</figcaption></figure>` : ''}
  ${g.notes.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('\n  ')}
  <dl class="facts">
    ${g.creator ? `<div><dt>Made by</dt><dd>${esc(g.creator)}</dd></div>` : ''}
    ${g.subgenre || g.genre ? `<div><dt>Type of game</dt><dd>${esc(g.subgenre || g.genre)}</dd></div>` : ''}
    ${stats.playing ? `<div><dt>Playing at last check</dt><dd>${fmtNum(stats.playing)}</dd></div>` : ''}
    ${stats.visits ? `<div><dt>Visits</dt><dd>${compact(stats.visits)}</dd></div>` : ''}
    ${stats.favorites ? `<div><dt>Favourites</dt><dd>${compact(stats.favorites)}</dd></div>` : ''}
    ${stats.upVotes + stats.downVotes > 100 ? `<div><dt>Liked by players</dt><dd>${Math.round(100 * stats.upVotes / (stats.upVotes + stats.downVotes))}%</dd></div>` : ''}
    ${stats.maxPlayers ? `<div><dt>Players per server</dt><dd>${stats.maxPlayers}</dd></div>` : ''}
    ${stats.created ? `<div><dt>Released on Roblox</dt><dd>${dateLong(stats.created)}</dd></div>` : ''}
    ${stats.updated ? `<div><dt>Last game update</dt><dd><time datetime="${esc(stats.updated)}">${dateLong(stats.updated)}</time></dd></div>` : ''}
  </dl>
  <p class="note">Numbers from the game's Roblox page, refreshed every few hours.</p>
  <a class="btn" href="${esc(g.gameUrl)}" rel="noopener" target="_blank">Play ${esc(g.name)} on Roblox ${ICONS.ext}<span class="sr-only"> (opens in a new tab)</span></a>
</section>

${codeHistory(v) ? `<section class="sec" aria-labelledby="hist-h">
  <h2 id="hist-h">Code history</h2>
  <p>${codeHistory(v)}</p>
</section>` : ''}

${g.expired.length ? `<section class="sec">
  <details class="expired">
    <summary><h2>Expired codes</h2><span class="aside">${g.expired.length}</span>${ICONS.down}</summary>
    <ul>
${g.expired.slice(0, 60).map(e => `      <li><code>${esc(e.code)}</code><span>${e.reason === 'expired' ? 'Expired' : 'No longer listed by the game'}${e.removed ? ` · ${dateShort(e.removed)}` : ''}</span></li>`).join('\n')}
    </ul>
  </details>
</section>` : ''}

${v.live.length >= 3 ? adSlot(site, 'inContent') : ''}

${guides.length ? `<section class="sec" aria-labelledby="help-h">
  <h2 id="help-h">Helpful guides</h2>
  <ul class="ruled guides">
${guides.map(gd => `    <li><a href="${gd.path}"><h3>${esc(gd.title)}</h3></a></li>`).join('\n')}
  </ul>
</section>` : ''}

<section class="sec" aria-labelledby="more-h">
  <h2 id="more-h">More games with codes</h2>
  <ul class="ruled games">
${related.map(r => gameRow(r)).join('\n')}
  </ul>
  <a class="more-link" href="/#games">See all ${total} games</a>
</section>

${adSlot(site, 'bottom')}`;
}

// ---------------------------------------------------------------- static pages

export const staticBody = (h1, html) => `<article class="prose"><h1>${esc(h1)}</h1>
${html}
</article>`;

export function notFoundBody(views, articles = []) {
  if (!views.length) return `<h1>That page isn't here</h1>
<p class="dek">The link may be old or wrong. Here are the newest articles instead.</p>
<section class="sec" aria-label="Newest articles">
  <ul class="cards">
${[...articles].sort((x, y) => y.published.localeCompare(x.published)).slice(0, 6).map(art => articleCard(art)).join('\n')}
  </ul>
  <a class="more-link" href="/articles/">See all ${articles.length} articles</a>
</section>`;
  const popular = [...views].sort((a, b) => (b.g.stats?.playing ?? 0) - (a.g.stats?.playing ?? 0)).slice(0, 6);
  return `<h1>That page isn't here</h1>
<p class="dek">The game may have been renamed, or the link is wrong. Search for it:</p>
<form class="search" role="search" action="/" method="get">
  <label for="q404" class="sr-only">Search a game</label>
  <div class="field">${ICONS.search}<input id="q404" name="q" type="search" placeholder="Type a game name" autocomplete="off" enterkeyhint="search"></div>
</form>
<section class="sec" aria-labelledby="pop-h">
  <h2 id="pop-h">Popular games</h2>
  <ul class="ruled games">
${popular.map(v => gameRow(v)).join('\n')}
  </ul>
  <a class="more-link" href="/#games">See all ${views.length} games</a>
</section>`;
}

// ---------------------------------------------------------------- author

export function authorBody({ site, views }) {
  const a = site.author;
  return `<article class="prose">
  <header class="author-head">
    <img src="/img/${esc(a.image)}" alt="${esc(a.name)}'s Roblox avatar" width="96" height="96">
    <div>
      <h1>${esc(a.name)}</h1>
      <p>Runs ${esc(site.siteName)} · Roblox player since ${esc(a.robloxSince)} · YouTube creator</p>
    </div>
  </header>
  <p>Hi, I'm ${esc(a.firstName)}. I've played Roblox since ${esc(a.robloxSince)}, when my favourite game was Lumber Tycoon 2. In 2018 I started my YouTube channel, <a href="${esc(a.youtube)}" rel="me noopener">${esc(a.name)}</a>, which now has ${esc(a.youtubeSubscribers)} subscribers and more than ${Math.floor(a.youtubeVideos / 10) * 10} videos. Most of them are about BedWars (ranked from Bronze to Nightmare and #26 on the leaderboard, kit guides and win streaks), and lately Rivals.</p>
  ${views.length ? `<p>I started ${esc(site.siteName)} because I got tired of code lists full of dead codes. So this site does one thing: it lists the codes a game's developers are giving out right now, what each one gives, and where the code box is in that game.</p>

  <h2>What I do on this site</h2>
  <ul>
    <li>Approve every new code before it appears. A program reads each game's Roblox page every 3 hours, but nothing goes live until I've read the developer's post and confirmed it's a real code.</li>
    <li>Write the redeem steps for each game (where its Codes button actually is) and the short guide about the game.</li>
    <li>Fix mistakes. If a code or a step is wrong, <a href="/contact/">tell me</a> and I'll correct it, usually the same day.</li>
  </ul>
  <p>The whole process is on <a href="/how-we-check-codes/">How I check codes</a>.</p>` : `<p>On ${esc(site.siteName)} I write the guides I wish I'd had: how to get good at the games I actually play, how things in Roblox Studio work, and what I learn making my own game.</p>

  <h2>What I write here</h2>
  <ul>
    <li><strong>Game guides</strong> for games I play a lot, like BedWars and RIVALS, with my own screenshots and settings.</li>
    <li><strong>Roblox Studio guides</strong> that go through how a system works, part by part, after I've built and tested it myself.</li>
    <li><strong>Devlogs</strong> about +1 Nose to Escape, the game I'm making.</li>
  </ul>
  <p>If something in a guide is wrong or out of date, <a href="/contact/">tell me</a> and I'll fix it.</p>`}

  <h2>The game I'm making</h2>
  <p>I'm also building my own Roblox game, <a href="/blog/how-plus-1-nose-to-escape-started/">+1 Nose to Escape</a>, where you grow a Pinocchio nose and stretch it across lava. It's in testing now. I write about making it in <a href="/articles/">my articles</a>.</p>

  <h2>Find me elsewhere</h2>
  <ul>
    <li>YouTube: <a href="${esc(a.youtube)}" rel="me noopener">${esc(a.youtube.replace('https://www.', ''))}</a></li>
    <li>Roblox: <a href="${esc(a.roblox)}" rel="me noopener">${esc(a.name)}</a></li>
    ${a.discord ? `<li>Discord: <a href="${esc(a.discord)}" rel="me noopener">my Discord server</a></li>` : ''}
    <li>My Roblox group: <a href="https://www.roblox.com/communities/16078632" rel="noopener" target="_blank">Group insane</a></li>
  </ul>

  ${views.length ? '<h2>Games I cover</h2>' : ''}
</article>
${views.length ? `<ul class="ruled games cols">
${[...views].sort(byName).map(v => gameRow(v)).join('\n')}
</ul>` : ''}`;
}

// ---------------------------------------------------------------- code updates

export function updatesBody({ site, list }) {
  const codes = arr => arr.slice(0, 8).map(c => `<code>${esc(c.code)}</code>`).join(' ') + (arr.length > 8 ? ` and ${arr.length - 8} more` : '');
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Updates</li></ol></nav>
<header class="index-head">
<h1>Code updates</h1>
<p class="dek">What changed, day by day: new codes that games released, and codes that stopped working. It's the quickest way to see what's new since you last checked.</p>
</header>
${list.map(({ day, rows }) => {
    const added = rows.reduce((n, r) => n + r.added.length, 0), gone = rows.reduce((n, r) => n + r.expired.length, 0);
    return `<section class="sec" aria-labelledby="d-${day}">
  <div class="sec-head"><h2 id="d-${day}">${dateLong(day)}</h2><span class="aside">${[added ? `${added} new` : '', gone ? `${gone} expired` : ''].filter(Boolean).join(' · ')}</span></div>
  <ul class="ruled updates">
${rows.map(r => `    <li><a href="${r.v.path}"><img src="${r.v.icon}" alt="${esc(r.v.g.name)} icon" width="40" height="40" loading="lazy"><span class="u-text"><b>${esc(r.v.g.name)}</b>${r.added.length ? `<span class="u-line"><span class="u-new">${plural(r.added.length, 'new code')}</span> ${codes(r.added)}</span>` : ''}${r.expired.length ? `<span class="u-line"><span class="u-old">${r.expired.length} expired</span> ${codes(r.expired)}</span>` : ''}</span></a></li>`).join('\n')}
  </ul>
</section>`;
  }).join('\n')}`;
}

// ---------------------------------------------------------------- guides and blog

// A picture card for an article (guide or blog post)
export function articleCard(gd, { lazy = true, date = true } = {}) {
  return `<li><a class="card" href="${gd.path}">
    ${gd.cover ? `<img src="${esc(small(gd.cover))}" srcset="${esc(small(gd.cover))} 480w, ${esc(gd.cover)} 960w" sizes="(min-width: 720px) 340px, 100vw" alt="${esc(gd.title)}" width="640" height="360"${lazy ? ' loading="lazy"' : ''} decoding="async">` : '<span class="card-blank" aria-hidden="true"></span>'}
    <span class="card-text">
      ${gd.series ? `<span class="kicker">${esc(gd.series)}</span>` : ''}
      <h3>${esc(gd.title)}</h3>
      <span class="card-sum">${esc(gd.summary)}</span>
      <span class="card-meta">${date ? `${dateLong(gd.published)} · ` : ''}${gd.minutes} min read</span>
    </span>
  </a></li>`;
}

export const slugify = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// one group per series, newest group first; codes help without a series gets its own group.
// Used by the Articles page and the Articles menu in the header.
export function topicGroups(articles) {
  const groups = new Map();
  for (const art of [...articles].sort((x, y) => y.published.localeCompare(x.published))) {
    const k = art.series ?? 'Getting codes to work';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(art);
  }
  return groups;
}

export function articlesIndexBody({ site, articles }) {
  const a = site.author;
  const groups = topicGroups(articles);
  let n = 0;
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Articles</li></ol></nav>
<header class="index-head">
<h1>Articles</h1>
<p class="dek">Roblox game guides for BedWars, RIVALS and more, Roblox Studio tutorials, game news and devlogs about the game I'm making.</p>
</header>
<div class="run-by sec">
  <img src="/img/${esc(a.image)}" alt="${esc(a.name)}" width="56" height="56">
  <p>Written by <a href="${authorPath(site)}" rel="author">${esc(a.name)}</a>, who plays Roblox, makes YouTube videos about it, and is now building a game.</p>
</div>
<nav class="series-jump sec" aria-label="Jump to a topic"><ul>${[...groups].map(([name, list]) => `<li><a href="#${slugify(name)}">${esc(name)} <span>${list.length}</span></a></li>`).join('')}</ul></nav>
${[...groups].map(([name, list]) => `<section class="sec" id="${slugify(name)}" aria-label="${esc(name)}">
  <div class="sec-head"><h2>${esc(name)}</h2><span class="aside">${plural(list.length, 'article')}</span></div>
  <ul class="cards">
${list.map(art => articleCard({ ...art, series: null }, { lazy: n++ > 2 })).join('\n')}
  </ul>
</section>`).join('\n')}`;
}

export function guideBody({ site, gd, games, more, section = 'Guides' }) {
  const toc = gd.headings.filter(h => h.level === 2);
  const when = section === 'Blog'
    ? `${dateLong(gd.published)}${gd.updated !== gd.published ? ` · updated ${dateShort(gd.updated)}` : ''}`
    : `updated ${dateShort(gd.updated)}`;
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/articles/">Articles</a></li><li aria-current="page">${esc(gd.short ?? gd.title)}</li></ol></nav>
<article class="prose">
  ${gd.series ? `<p class="kicker">${esc(gd.series)}</p>` : ''}
  <h1>${esc(gd.title)}</h1>
  <p class="byline"><img src="${avatar64(site)}" alt="${esc(site.author.name)}" width="36" height="36"><span>By <a href="${authorPath(site)}" rel="author">${esc(site.author.name)}</a> · ${when} · ${gd.minutes} min read</span></p>
  ${gd.image ? `<figure class="shot lead"><img src="/img/guides/${esc(gd.image)}" alt="${esc(gd.imageAlt ?? '')}" width="1280" height="720" decoding="async" fetchpriority="high"></figure>` : ''}
  ${toc.length >= 4 ? `<nav class="toc" aria-label="On this page"><p>On this page</p><ol>${toc.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>` : ''}
${gd.html}
</article>
${adSlot(site, 'bottom')}
${games.length ? `<section class="sec" aria-labelledby="games-h">
  <h2 id="games-h">Games in this guide</h2>
  <ul class="ruled games">
${games.map(v => gameRow(v)).join('\n')}
  </ul>
</section>` : ''}
${more.length ? `<section class="sec" aria-labelledby="more-guides-h">
  <div class="sec-head"><h2 id="more-guides-h">${gd.series && more.every(o => o.series === gd.series) ? (/^more /i.test(gd.series) ? esc(gd.series) : /guides$/i.test(gd.series) ? `More ${esc(gd.series)}` : `More in ${esc(gd.series)}`) : 'More articles'}</h2><a class="aside" href="/articles/${gd.series ? `#${slugify(gd.series)}` : ''}">See all</a></div>
  <ul class="cards">
${more.map(o => articleCard(o, {})).join('\n')}
  </ul>
</section>` : ''}`;
}
