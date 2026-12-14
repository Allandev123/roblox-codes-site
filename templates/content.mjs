import { esc } from './helpers.mjs';

const authorLink = site => `<a href="/author/${esc(site.author.slug)}/" rel="author">${esc(site.author.name)}</a>`;
const host = site => esc(site.url.replace(/^https?:\/\//, ''));

// Who is legally responsible for the site (GDPR controller). Falls back to the
// author's handle until data/settings.json "operator.name" is filled in.
const operator = site => esc(site.operator?.name || `${site.author.name}, the owner of ${site.siteName}`);

export const about = site => `
<p>Hi, I'm ${esc(site.author.firstName)}, ${authorLink(site)} on YouTube and Roblox. I run ${esc(site.siteName)} on my own. It's where I write Roblox guides: game guides for the games I play, Roblox Studio tutorials, and devlogs about the game I'm making.</p>

<h2>Who I am</h2>
<p>I've played Roblox since ${esc(site.author.robloxSince)}. My favourite back then was Lumber Tycoon 2, and I've loved Roblox ever since. In 2018 I started my <a href="${esc(site.author.youtube)}" rel="noopener" target="_blank">YouTube channel</a>. Most of my videos ended up being about BedWars, and lately Rivals too. In BedWars ranked I climbed from Bronze to Nightmare, the top rank, in about a week and reached #26 on the leaderboard. This is a one-person site, not a company. More about me on my <a href="/author/${esc(site.author.slug)}/">author page</a>.</p>

<figure class="shot"><img src="/img/guides/roblox-20-bedwars-nightmare.webp" alt="My BedWars stats: Nightmare rank, #26 on the leaderboard" width="760" height="777" loading="lazy" decoding="async"><figcaption>My BedWars ranked stats: Nightmare, #26 on the leaderboard. My screenshot.</figcaption></figure>

<h2>Why I made this site</h2>
<p>Too many Roblox guides take forever to get to the point, or are clearly written by someone who never played the game. I wanted guides that are short, easy to read and come from actually playing. This site started as a codes site, but the part people (and I) cared about most was the guides, so that's what it is now.</p>

<h2>How the guides are written</h2>
<ul>
  <li><strong>From my own playing and building.</strong> Game guides are about games I've put real time into, like BedWars and RIVALS. Roblox Studio guides are about systems I've built and tested myself in Studio.</li>
  <li><strong>My own screenshots.</strong> Pictures marked "my screenshot" were taken by me. When a picture or a piece of code comes from someone else, the guide says who made it and links to them.</li>
  <li><strong>Checked and kept up to date.</strong> AI tools help me research and tidy up drafts, but I check and edit everything before it goes up, and fix a guide when a game update changes something.</li>
</ul>

<h2>How the site pays for itself</h2>
<p>The site is free. It may show ads, which are set to be suitable for young players (no personalised ads).</p>

<h2>Not affiliated with Roblox</h2>
<p>${esc(site.siteName)} is an independent fan site. It is not affiliated with, endorsed by or sponsored by Roblox Corporation or any game developer. Game names and artwork belong to their owners.</p>

<h2>Spotted a mistake?</h2>
<p>If something in a guide is wrong or out of date, or there's a guide you'd like to see, <a href="/contact/">tell me</a>. I usually fix it the same day.</p>
`;

export const method = site => `
<p>This page explains exactly how a code gets onto ${esc(site.siteName)}, what "working" and "expired" mean here, and what I do and don't check. If something on the site is wrong, <a href="/contact/">tell me</a>.</p>

<h2>1. The game's own Roblox page is the source</h2>
<p>Most Roblox developers announce codes in their game's description on Roblox. Every 3 hours, a small program on this site downloads the description of every game I cover, using Roblox's public game information. It looks for lines like "Use code X" or a list under "CODES:", and ignores words that only look like codes, such as "UPDATE" or "NEW CODE AT 1M LIKES".</p>

<h2>2. Every new code waits for me</h2>
<p>When the program spots something new, it doesn't publish it. It puts it in a queue with the exact line it came from. I read that line, check it's a real code, and write down the reward in plain words. Only then does it appear on the game's page. If it isn't a code, I reject it and it never shows up.</p>

<h2>3. What "working" means</h2>
<p>A code is listed as working while the game's developers still list it. That's the most reliable signal there is, because the developers decide when codes end. It isn't a promise that it will work on your account: some codes are one per account, some are only for new players, and some need something first (like finishing the tutorial). Each game page says so when a game has a rule like that.</p>

<h2>4. What "no longer listed" means</h2>
<p>When a developer removes a code from their description, the next check moves it to that game's expired list, with the date from now on. I don't call it "dead" or "tested expired", just "no longer listed by the game", because that's what I can actually see.</p>

<h2>5. Codes from Discord, X and in-game</h2>
<p>Many big games post codes only on Discord, X or an in-game board, not on their Roblox page. I add those by hand, and only when the developers' own post or at least two code lists updated that month agree the code works. When sources disagree about a code, I leave it out. The program never removes these codes, so I recheck them and move them to the expired list myself.</p>

<h2>6. Redeem steps and game guides</h2>
<p>Where the code box is changes from game to game, so every page has its own steps. I research them from the game's Roblox page, the developers' posts and other players' reports, and use AI tools to help research and draft. I edit every page before it's published. When I've checked a game's steps in-game myself, the page shows "checked in-game" with the date. If a game moves its Codes button in an update, the steps get fixed.</p>
<p>The beginner tips on game pages are researched the same way, from the game's own description and the developers' posts. My guides and blog posts are written from my own play, with my own screenshots.</p>

<h2>7. Dates you'll see</h2>
<ul>
  <li><strong>Last checked</strong>: when the program last read that game's Roblox page.</li>
  <li><strong>Added</strong>: when a code first appeared on the game's page.</li>
  <li><strong>Codes updated</strong>: the last time a code was added to or removed from that page.</li>
</ul>

<h2>8. What I'll never do</h2>
<ul>
  <li>Send you to a download or "verification" page.</li>
  <li>Charge you for a code.</li>
</ul>
`;

export const contact = site => `
<p>Found a mistake in a guide, or want a guide about something? Email me:</p>
<p><a class="btn" href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a></p>
<p>I usually reply within 2 to 3 days.</p>
<h2>Helpful things to include</h2>
<ul>
  <li>The link to the guide and what's wrong or out of date.</li>
  <li>For a guide idea: the game or Studio topic, and what you're stuck on.</li>
</ul>
<p>You can also find me on <a href="${esc(site.author.youtube)}" rel="noopener" target="_blank">YouTube</a>${site.author.discord ? ` and in <a href="${esc(site.author.discord)}" rel="noopener" target="_blank">my Discord server</a>` : ''}, but email is the fastest way to reach me.</p>
<p>I read every message. I can't help with account problems, lost items or purchases. Those go to <a href="https://www.roblox.com/support" rel="noopener" target="_blank">Roblox Support</a> or the game's developers.</p>
`;

export const privacy = (site, updated) => {
  const ga = Boolean(site.analyticsId);
  const child = Boolean(site.adsense?.childTreatment);
  return `
<p><em>Last updated: ${esc(updated)}</em></p>
<p>This policy explains what ${esc(site.siteName)} (${host(site)}) collects and why. The short version: I don't ask for or store personal information. The site has no accounts, comments or sign-up forms.${ga || site.adsense?.client ? ' Google services used for statistics and ads are described below.' : ''}</p>

<h2>Who is responsible</h2>
<p>The site is run by ${operator(site)}, based in ${esc(site.operator?.country ?? 'Denmark')}. Contact: <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>.</p>

<h2>What is collected</h2>
<ul>
  <li><strong>Emails you send me.</strong> I receive your email address and message and use them only to reply and fix what you reported. Legal basis: legitimate interest in answering you. I delete them within 12 months, or sooner if you ask.</li>
  <li><strong>Your theme choice.</strong> Light or dark mode is saved in your browser's local storage. It never leaves your device.</li>
${site.vercelAnalytics ? `  <li><strong>Visit counts.</strong> Vercel Web Analytics counts page views without cookies and without storing anything that identifies you, so I can see how many people visit and which pages they read.</li>
` : ''}  <li><strong>Server logs.</strong> The hosting provider keeps short-lived technical logs (such as IP address and page requested) to run and protect the site.</li>
</ul>

${ga ? `<h2>Analytics</h2>
<p>I use Google Analytics to see which pages are visited and how people find the site. It collects things like pages viewed, approximate location, device and browser type. It doesn't tell me who you are. Google Signals and ad personalisation are turned off. You can opt out with the <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener" target="_blank">Google Analytics opt-out add-on</a>.</p>
` : ''}
<h2>Advertising</h2>
<p>The site may show ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads.${child
    ? ` Because many visitors are young, every ad request on this site is marked for child-directed treatment: Google turns off personalised ads and remarketing, and ads are chosen from the page you're on rather than your browsing history.`
    : ` Google's use of advertising cookies enables it and its partners to serve ads based on your visits to this site and/or other sites on the internet.`}</p>
<p>You can manage Google's ad settings at <a href="https://adssettings.google.com" rel="noopener" target="_blank">Google Ads Settings</a> and opt out of some third-party vendors' cookies at <a href="https://www.aboutads.info/choices/" rel="noopener" target="_blank">aboutads.info</a>. See <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">how Google uses information from sites that use its services</a>.</p>

<h2 id="cookies">Cookie policy</h2>
<p>Cookies are small files a website saves in your browser. Here is everything this site stores on your device, and why.</p>
<div class="table-wrap"><table>
<thead><tr><th>Name</th><th>What it's for</th><th>Type</th><th>How long</th></tr></thead>
<tbody>
<tr><td><code>theme</code></td><td>Remembers light or dark mode</td><td>Necessary (local storage)</td><td>Until you clear it</td></tr>
<tr><td><code>consent</code></td><td>Remembers your cookie choice</td><td>Necessary (local storage)</td><td>Until you clear it</td></tr>
${site.codes !== false ? `<tr><td><code>rbx:games</code></td><td>Your "Recently viewed" games and their "new" tags</td><td>Necessary (local storage)</td><td>Until you clear it</td></tr>
` : ''}${ga ? `<tr><td><code>_ga</code>, <code>_ga_*</code></td><td>Google Analytics: counts visits and pages, only if you allow analytics</td><td>Analytics (cookie)</td><td>Up to 2 years</td></tr>
` : ''}</tbody>
</table></div>
${site.vercelAnalytics ? '<p>Vercel Web Analytics, which counts page views, uses no cookies and stores nothing on your device.</p>' : ''}
<p>Necessary items never leave your device and don't need consent. Analytics cookies are only set if you choose Allow or Accept all. You can change your choice any time with the <strong>Cookie settings</strong> link at the bottom of every page, or delete everything in your browser's settings.</p>

<h2>Consent in the EU, UK and Switzerland</h2>
<p>Visitors in Europe are asked before any optional cookies are used. Right now that is a small banner that asks about analytics cookies only, and nothing is stored until you press Allow. If ads are added, Google's certified consent message will ask about advertising cookies the same way. Until you choose, those cookies stay switched off. You can change your choice any time with the Cookie settings link at the bottom of every page. Legal basis: your consent.</p>

<h2>Children</h2>
<p>Roblox is popular with young players, so the site is built to collect as little as possible. I don't knowingly collect personal information from children. If you're a parent and think your child emailed me personal information, contact me and I'll delete it.</p>

<h2>Your rights</h2>
<p>You can ask to see, correct or delete personal data I hold about you (in practice, emails you sent), and you can withdraw consent at any time. Email <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>. For data Google holds, use your <a href="https://myaccount.google.com/data-and-privacy" rel="noopener" target="_blank">Google account</a>. You also have the right to complain to the Danish Data Protection Agency, <a href="https://www.datatilsynet.dk" rel="noopener" target="_blank">Datatilsynet</a>.</p>

<h2>Changes</h2>
<p>If this policy changes, the date at the top changes with it.</p>
`;
};

export const disclaimer = (site, updated) => `
<p><em>Last updated: ${esc(updated)}</em></p>
<p>${esc(site.siteName)} is a free fan site with Roblox guides. Please read this before relying on anything here.</p>

<h2>Not affiliated with Roblox</h2>
<p>${esc(site.siteName)} is independent. It is not made by, affiliated with, endorsed by or sponsored by Roblox Corporation or any game developer. Roblox, the Roblox logo and the names of Roblox games are trademarks of their owners.</p>

<h2>Games change</h2>
<p>Roblox games update often. A guide shows how a game worked when I wrote or last updated it, and the date is on every guide. Developers can change items, prices, ranks and menus at any time, so a guide can fall behind until I update it.</p>

<h2>Roblox Studio code</h2>
<p>Code in the Roblox Studio guides is shared so you can learn from it and use it in your own games. Test it in your own game before you rely on it. When the code was made by someone else, the guide credits them and links to the original.</p>

<h2>Game names and pictures</h2>
<p>Game icons, thumbnails and names belong to their creators and are shown only to identify which game a guide is about. Screenshots marked "my screenshot" were taken by me while playing. Guides and devlogs about +1 Nose to Escape are about my own game.</p>

<h2>How the pages are written</h2>
<p>I write and check the pages myself, and use AI tools to help with research and drafts. Everything is edited by me before it's published. If you spot a mistake, <a href="/contact/">tell me</a> and I'll fix it.</p>

<h2>Ads and links</h2>
<p>The site may show ads to pay for itself. I don't use affiliate links and nobody pays to have a game written about. Links to other sites, like a game's Roblox page or the Creator Store, go to places I don't control.</p>

<h2>Copyright and removal requests</h2>
<p>If you own a game, picture or text on this site and want it changed or removed, email <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a> with the page link and what you'd like changed. I reply quickly and remove content that shouldn't be here.</p>
`;

export const terms = (site, updated) => `
<p><em>Last updated: ${esc(updated)}</em></p>
<p>By using ${esc(site.siteName)} (${host(site)}) you agree to these terms. They're short because the site is simple.</p>

<h2>What the site is</h2>
<p>A free fan site with Roblox game guides, Roblox Studio tutorials and devlogs. It is not affiliated with, endorsed by or sponsored by Roblox Corporation or any game developer.</p>

<h2>No guarantee</h2>
<p>Guides describe games as they were when written or last updated. Games change, so I can't guarantee a guide still matches the game, or that Roblox Studio code from a guide fits your game without changes.</p>

<h2>Play safe</h2>
<p>Never share your Roblox login with anyone, and never download anything that promises free items. Nothing on this site will ever ask you to.</p>

<h2>Trademarks and content</h2>
<p>Roblox and game names, icons and artwork belong to their owners and are used here only to identify the games being described. The text, design and code of this site are mine; please don't copy whole pages. Linking to any page is always welcome.</p>

<h2>Links to other sites</h2>
<p>I link to Roblox game pages, the Creator Store and other creators' work. I don't control those sites and I'm not responsible for their content.</p>

<h2>Changes</h2>
<p>I may update these terms; the date at the top shows the latest version. Questions: <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>.</p>
`;
