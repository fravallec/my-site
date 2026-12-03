import { defineMiddleware } from 'astro:middleware';

// Old domain: frank-digital.com (hacked WordPress, retired Dec 2026).
// Every request to it is either 301'd to fravallec.com or answered 410 Gone.
const OLD_HOSTS = new Set(['frank-digital.com', 'www.frank-digital.com']);
const NEW_ORIGIN = 'https://www.fravallec.com';

// Real pages that had traffic → their new home (paths without trailing slash).
const REDIRECTS: Record<string, string> = {
  '/': '/',
  '/seo': '/',
  '/google-ads': '/services/google-ads-consultant',
  '/facebook-ads': '/services/google-ads-consultant',
  '/international-seo': '/services/technical-seo',
  '/privacy-policy-2': '/about',
  '/future-seo-trends': '/blog',
  '/about-us': '/about',
  '/blog': '/blog',
  '/seo/blog-12-future-seo-trends': '/blog',
  '/contact-us-2': '/about',
  '/case-studies': '/about',
};

// Spam injected by the hack: tell search engines these are gone for good.
const GONE_PREFIXES = [
  '/wp-admin/',
  '/items/',
  '/ajax/',
  '/kaden/',
  '/uncategorized/',
  '/category/',
  '/review/',
  '/author/',
];

const gone = () =>
  new Response('410 Gone', {
    status: 410,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });

// fravallec.com: old homepage "My Services" links to pages that were never built
// (lowercase keys, paths without trailing slash).
const SITE_REDIRECTS: Record<string, string> = {
  '/services/migrations': '/services/seo-migration',
  '/services/technical-audits': '/services/technical-seo',
  '/services/llms': '/services/geo-ai-seo',
  '/services/indexation': '/services/technical-seo',
  '/services/rendering': '/services/javascript-seo',
  '/services/ecommerce-seo': '/industries/ecommerce',
  '/services/cro': '/about',
};

export const onRequest = defineMiddleware((context, next) => {
  const host = context.url.hostname.toLowerCase();
  if (!OLD_HOSTS.has(host)) {
    const sitePath = context.url.pathname.toLowerCase().replace(/\/+$/, '');
    const siteTarget = SITE_REDIRECTS[sitePath];
    if (siteTarget) return Response.redirect(new URL(siteTarget, context.url).toString(), 301);
    return next();
  }

  const raw = context.url.pathname.toLowerCase();
  const withSlash = raw.endsWith('/') ? raw : `${raw}/`;
  const path = raw.length > 1 ? raw.replace(/\/+$/, '') : '/';

  if (GONE_PREFIXES.some((p) => withSlash.startsWith(p))) return gone();
  if (/^\/sitemap[^/]*\.xml$/.test(path)) return gone();

  let target = REDIRECTS[path];
  if (!target && path.startsWith('/blog/page/')) target = '/blog';

  return Response.redirect(`${NEW_ORIGIN}${target ?? '/'}`, 301);
});
