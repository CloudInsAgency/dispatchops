/*
 * Server-rendered blog pages. Plain HTML with inline CSS, so search engines
 * and AI crawlers read the full article without running JavaScript (the main
 * site is a React app, which most crawlers see as an empty page).
 */
export const SITE = 'https://www.clouddispatchops.com';

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Inline markdown: links, bold, italic. `isLive(slug)` decides whether a
   link to another post is shown (posts not yet released render as text). */
function inline(text, isLive) {
  let s = esc(text);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const m = href.match(/^\/blog\/([a-z0-9-]+)\/?$/);
    if (m && !isLive(m[1])) return label;
    const external = /^https?:\/\//.test(href) && !href.startsWith(SITE);
    return `<a href="${href}"${external ? ' rel="noopener" target="_blank"' : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s;
}

export function markdown(md, isLive = () => true) {
  const out = [];
  let list = null; // 'ul' | 'ol'
  let para = [];
  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(' '), isLive)}</p>`); para = []; } };
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };

  for (const raw of String(md).split('\n')) {
    const line = raw.trim();
    if (!line) { flushPara(); closeList(); continue; }
    let m;
    if ((m = line.match(/^(#{2,3})\s+(.*)$/))) {
      flushPara(); closeList();
      const tag = m[1].length === 2 ? 'h2' : 'h3';
      out.push(`<${tag}>${inline(m[2], isLive)}</${tag}>`);
    } else if ((m = line.match(/^[-*]\s+(.*)$/)) || (m = line.match(/^\d+[.)]\s+(.*)$/))) {
      flushPara();
      const kind = /^\d/.test(line) ? 'ol' : 'ul';
      if (list !== kind) { closeList(); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline(m[1], isLive)}</li>`);
    } else {
      closeList();
      para.push(line);
    }
  }
  flushPara(); closeList();
  return out.join('\n');
}

export const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const CSS = `
:root{--navy:#21518B;--navyDark:#1A4070;--ink:#1f2937;--muted:#4b5563;--line:#e5e7eb;--amber:#F3BA5A;--amberDark:#C8912F;--bg:#f6f8fb}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--ink);font:17px/1.7 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
a{color:var(--navy)}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
nav.top{background:var(--navyDark);position:sticky;top:0;z-index:10}
nav.top .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:12px}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font:800 18px/1 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;min-width:0}
.brand img{width:34px;height:34px;border-radius:8px;background:#fff;flex:none}
.brand span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.navlinks{display:flex;align-items:center;gap:22px}
.navlinks a{color:#dbeafe;text-decoration:none;font-size:15px}
.navlinks a:hover{color:#fff}
.btn{display:inline-block;background:var(--amber);color:var(--navyDark)!important;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:8px;white-space:nowrap}
.btn:hover{background:#F6C977}
@media(max-width:720px){.navlinks .hide-sm{display:none}}
header.hero{background:linear-gradient(180deg,var(--navyDark),var(--navy));color:#fff;padding:56px 0 64px}
header.hero h1{font:800 clamp(30px,5vw,44px)/1.15 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;margin:0;letter-spacing:-.01em}
header.hero p{color:#dbeafe;font-size:18px;max-width:640px;margin:14px 0 0}
.eyebrow{font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--amber);margin:0 0 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px;padding:44px 0 64px}
.card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;padding:24px;text-decoration:none;color:inherit;background:#fff;transition:box-shadow .15s,transform .15s}
.card:hover{box-shadow:0 10px 30px rgba(33,81,139,.12);transform:translateY(-2px)}
.card .cat{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--amberDark)}
.card h2{font:800 20px/1.3 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;margin:8px 0 10px;color:#111827}
.card p{margin:0;color:var(--muted);font-size:15.5px;line-height:1.6;flex:1}
.card .meta{margin-top:16px;font-size:14px;color:#6b7280}
.filters{display:flex;flex-wrap:wrap;gap:8px;padding-top:28px}
.filters a{font-size:14px;font-weight:600;text-decoration:none;padding:7px 14px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}
.filters a.on{background:var(--navy);border-color:var(--navy);color:#fff}
article{max-width:720px;margin:0 auto;padding:44px 0 24px}
.crumbs{font-size:14px;color:#cbd5e1;margin-bottom:14px}
.crumbs a{color:#dbeafe}
.meta-line{color:#cbd5e1;font-size:15px;margin-top:16px}
article h2{font:800 26px/1.3 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;color:#111827;margin:40px 0 12px;letter-spacing:-.01em}
article h3{font:700 20px/1.35 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;color:#111827;margin:28px 0 8px}
article p{margin:0 0 18px}
article ul,article ol{margin:0 0 20px;padding-left:24px}
article li{margin:6px 0}
article li::marker{color:var(--navy);font-weight:700}
.cta{max-width:720px;margin:24px auto 56px;background:var(--bg);border:1px solid #dbe4f0;border-radius:16px;padding:28px}
.cta h2{font:800 22px/1.3 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;margin:0 0 8px;color:#111827}
.cta p{margin:0 0 18px;color:var(--muted)}
.related{max-width:720px;margin:0 auto 64px}
.related h2{font:800 20px/1.3 "Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;margin:0 0 14px}
.related ul{list-style:none;padding:0;margin:0;border-top:1px solid var(--line)}
.related li{border-bottom:1px solid var(--line)}
.related a{display:block;padding:14px 0;text-decoration:none;font-weight:600}
footer{background:#0F2A4A;color:#bfdbfe;padding:40px 0;font-size:15px}
footer .wrap{display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:space-between}
footer a{color:#bfdbfe;text-decoration:none}
footer a:hover{color:#fff}
footer .links{display:flex;flex-wrap:wrap;gap:10px 22px}
`;

function shell({ title, description, canonical, jsonLd, body, ogType = 'website' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#21518B">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Cloud Dispatch Ops Blog" href="${SITE}/blog/feed.xml">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Cloud Dispatch Ops">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&display=swap">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>
<body>
<nav class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/logo.png" alt="" width="34" height="34"><span>Cloud Dispatch Ops</span></a>
  <div class="navlinks">
    <a class="hide-sm" href="/#features">Features</a>
    <a class="hide-sm" href="/#pricing">Pricing</a>
    <a href="/blog">Blog</a>
    <a class="btn" href="/signup">Free Trial</a>
  </div>
</div></nav>
${body}
<footer><div class="wrap">
  <div>&copy; ${new Date().getFullYear()} Cloud Dispatch Ops. Dispatch software built by dispatch managers.</div>
  <div class="links"><a href="/">Home</a><a href="/blog">Blog</a><a href="/help">Help Center</a><a href="/contact">Contact</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
</div></footer>
</body>
</html>`;
}

const PUBLISHER = { '@type': 'Organization', name: 'Cloud Dispatch Ops', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/logo.png` } };

export function renderIndex(posts, categories, activeCat) {
  const shown = activeCat ? posts.filter((p) => p.category === activeCat) : posts;
  const catLink = (c) => (c ? `/blog?category=${encodeURIComponent(c)}` : '/blog');
  const canonical = `${SITE}/blog`;
  const body = `
<header class="hero"><div class="wrap">
  <p class="eyebrow">The Dispatch Desk</p>
  <h1>Dispatching tips for HVAC, plumbing &amp; electrical teams</h1>
  <p>Practical guides for owners and dispatchers running 1 to 40 technicians: scheduling, busy seasons, getting paid and growing the crew.</p>
</div></header>
<main class="wrap">
  <div class="filters">
    <a href="/blog" class="${activeCat ? '' : 'on'}">All</a>
    ${categories.map((c) => `<a href="${catLink(c)}" class="${c === activeCat ? 'on' : ''}">${esc(c)}</a>`).join('')}
  </div>
  <div class="grid">
    ${shown.map((p) => `<a class="card" href="/blog/${p.slug}">
      <span class="cat">${esc(p.category)}</span>
      <h2>${esc(p.title)}</h2>
      <p>${esc(p.description)}</p>
      <span class="meta">${fmtDate(p.date)} · ${p.readMinutes} min read</span>
    </a>`).join('\n')}
  </div>
</main>`;
  return shell({
    title: 'Dispatching Tips for HVAC, Plumbing & Electrical | Cloud Dispatch Ops Blog',
    description: 'Practical dispatching, scheduling and business guides for small HVAC, plumbing and electrical companies with 1 to 40 technicians.',
    canonical: activeCat ? `${SITE}${catLink(activeCat)}` : canonical,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Cloud Dispatch Ops Blog',
      url: canonical,
      publisher: PUBLISHER,
      blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}`, datePublished: p.date })),
    },
    body,
  });
}

export function renderPost(post, related, isLive) {
  const url = `${SITE}/blog/${post.slug}`;
  const body = `
<header class="hero"><div class="wrap" style="max-width:760px">
  <div class="crumbs"><a href="/blog">Blog</a> › ${esc(post.category)}</div>
  <h1>${esc(post.title)}</h1>
  <div class="meta-line">${fmtDate(post.date)} · ${post.readMinutes} min read · Cloud Dispatch Ops</div>
</div></header>
<main class="wrap">
  <article>
${markdown(post.body, isLive)}
  </article>
  <section class="cta">
    <h2>Run your dispatch board from one screen</h2>
    <p>Cloud Dispatch Ops gives your office a live job board and gives your technicians a simple phone app, with nothing to download. Try it free for 14 days, no credit card.</p>
    <a class="btn" href="/signup">Start your free trial</a>
  </section>
  ${related.length ? `<section class="related"><h2>Keep reading</h2><ul>${related.map((r) => `<li><a href="/blog/${r.slug}">${esc(r.title)}</a></li>`).join('')}</ul></section>` : ''}
</main>`;
  return shell({
    title: `${post.title} | Cloud Dispatch Ops`,
    description: post.description,
    canonical: url,
    ogType: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.date,
        mainEntityOfPage: url,
        url,
        image: `${SITE}/og-image.png`,
        articleSection: post.category,
        author: { '@type': 'Organization', name: 'Cloud Dispatch Ops', url: `${SITE}/` },
        publisher: PUBLISHER,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
    body,
  });
}

export function renderFeed(posts) {
  const items = posts.slice(0, 30).map((p) => `<item>
<title>${esc(p.title)}</title>
<link>${SITE}/blog/${p.slug}</link>
<guid isPermaLink="true">${SITE}/blog/${p.slug}</guid>
<pubDate>${new Date(`${p.date}T13:00:00Z`).toUTCString()}</pubDate>
<category>${esc(p.category)}</category>
<description>${esc(p.description)}</description>
</item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Cloud Dispatch Ops Blog</title>
<link>${SITE}/blog</link>
<description>Dispatching tips for HVAC, plumbing and electrical teams.</description>
<language>en-us</language>
${items}
</channel></rss>`;
}

export function renderNotFound() {
  return shell({
    title: 'Post not found | Cloud Dispatch Ops',
    description: 'This article is not available.',
    canonical: `${SITE}/blog`,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Not found' },
    body: `<header class="hero"><div class="wrap"><h1>That article isn't here</h1><p>It may have moved. <a href="/blog" style="color:#F3BA5A">See all articles</a>.</p></div></header>`,
  });
}
