// Build-time SEO: absolute URLs, sitemap.xml, robots.txt and Search Console verification.
// The address comes from SITE_URL, or from Vercel's production domain.
export default function seo() {
  const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || '';
  const site = host && `https://${host.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  const token = process.env.GOOGLE_SITE_VERIFICATION || '';
  const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' });

  return {
    name: 'tablekings-seo',
    apply: 'build',
    transformIndexHtml(html) {
      const tags = [];
      if (token) tags.push(meta({ name: 'google-site-verification', content: token }));
      if (site) {
        html = html.replaceAll('content="/app-icon.png"', `content="${site}/app-icon.png"`);
        tags.push(
          { tag: 'link', attrs: { rel: 'canonical', href: `${site}/` }, injectTo: 'head' },
          meta({ property: 'og:url', content: `${site}/` }),
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'TableKings',
              alternateName: ['Tables Hub', 'eFootball Tables Hub'],
              url: `${site}/`,
            }),
            injectTo: 'head',
          },
        );
      }
      return { html, tags };
    },
    generateBundle() {
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
      // Private pages are not blocked here: Google must crawl them to see their noindex header.
      emit('robots.txt', `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
      if (site) {
        emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc></url>\n</urlset>\n`);
      }
    },
  };
}
