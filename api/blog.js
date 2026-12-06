/*
 * /blog, /blog/<slug> and /blog/feed.xml (see the rewrites in vercel.json).
 * Rendered on request so scheduled posts appear on their date without a
 * redeploy. Cached at the edge for an hour.
 */
import { livePosts, CATEGORIES } from './_blog/posts.js';
import { renderIndex, renderPost, renderFeed, renderNotFound } from './_blog/render.js';

const CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

export default function handler(req, res) {
  const url = new URL(req.url, 'https://www.clouddispatchops.com');
  const slug = String(req.query?.slug || '').toLowerCase();
  const posts = livePosts();
  const live = new Set(posts.map((p) => p.slug));
  res.setHeader('Cache-Control', CACHE);

  if (req.query?.feed) {
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    return res.status(200).send(renderFeed(posts));
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (!slug) {
    const cat = url.searchParams.get('category');
    const activeCat = CATEGORIES.includes(cat) ? cat : null;
    return res.status(200).send(renderIndex(posts, CATEGORIES, activeCat));
  }

  const post = posts.find((p) => p.slug === slug);
  if (!post) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600');
    return res.status(404).send(renderNotFound());
  }

  // Related: same category first, then the newest others.
  const others = posts.filter((p) => p.slug !== slug);
  const related = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 4);
  return res.status(200).send(renderPost(post, related, (s) => live.has(s)));
}
