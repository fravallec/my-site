import type { APIRoute } from 'astro';

const SITE = 'https://www.fravallec.com';

// Every indexable page. Add new pages here when they go live.
const PAGES = [
  '/',
  '/about',
  '/contact',
  '/blog',
  '/case-studies',
  '/services/technical-seo',
  '/services/geo-ai-seo',
  '/services/javascript-seo',
  '/services/seo-migration',
  '/services/headless-seo',
  '/services/seo-data-automation',
  '/services/google-ads-consultant',
  '/industries/ecommerce',
  '/industries/luxury',
  '/industries/medical',
  '/industries/saas',
  '/cms/magento',
  '/cms/sanity',
  '/cms/scayle',
  '/cms/shopify',
];

export const GET: APIRoute = () => {
  const urls = PAGES.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
