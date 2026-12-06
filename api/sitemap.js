/*
 * /sitemap.xml (rewritten here in vercel.json). Static pages plus every
 * released blog post, so new posts are listed for search engines on the
 * day they go live.
 *
 * Only real routes belong here. /pricing, /features and /demo are anchors on
 * the home page, not separate routes, so listing them would submit URLs that
 * resolve to the home page and read as duplicates.
 */
import { livePosts } from './_blog/posts.js';
import { SITE } from './_blog/render.js';

const PAGES = [
  ['/', '2026-12-06', 'weekly', '1.0'],
  ['/signup', '2026-12-06', 'monthly', '0.9'],
  ['/about', '2026-12-06', 'monthly', '0.7'],
  ['/help', '2026-12-06', 'monthly', '0.6'],
  ['/contact', '2026-12-06', 'monthly', '0.6'],
  ['/login', '2026-12-06', 'yearly', '0.3'],
  ['/status', '2026-12-06', 'weekly', '0.3'],
  ['/privacy', '2026-02-03', 'yearly', '0.2'],
  ['/terms', '2026-02-03', 'yearly', '0.2'],
];

const url = (loc, lastmod, changefreq, priority) =>
  `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

export default function handler(req, res) {
  const posts = livePosts();
  const newest = posts[0]?.date || '2026-12-06';
  const rows = [
    ...PAGES.map((p) => url(...p)),
    url('/blog', newest, 'weekly', '0.8'),
    ...posts.map((p) => url(`/blog/${p.slug}`, p.date, 'monthly', '0.7')),
  ];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`);
}
