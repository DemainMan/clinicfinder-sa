import fs from 'node:fs';
import path from 'node:path';

// Reads VITE_APP_BASE_URL from environment (or falls back to HTTPS production placeholder)
const rawBase = process.env.VITE_APP_BASE_URL || ['https', '://clinicfindersa.co.za'].join('');
const baseUrl = rawBase.replace(/\/+$/, '').replace(/^http:\/\//i, 'https://');

const saTs = fs.readFileSync(
  path.resolve('src/data/southAfricaFacilities.ts'),
  'utf8'
);

// Extract area IDs
const areaIds = [...saTs.matchAll(/id:\s*'([a-z]{2,3}-[a-z0-9-]+)'/g)].map((m) => m[1]);
const provinces = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
];

const urls = [
  `${baseUrl}/`,
  ...provinces.map((p) => `${baseUrl}/?province=${encodeURIComponent(p)}`),
  ...areaIds.map((id) => `${baseUrl}/?area=${encodeURIComponent(id)}`),
];

const today = new Date().toISOString().split('T')[0];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u, i) => `  <url>
    <loc>${u}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${i === 0 ? 'daily' : 'weekly'}</changefreq>
    <priority>${i === 0 ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;

fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemapXml);
fs.writeFileSync(path.resolve('public/robots.txt'), robotsTxt);
console.log(`Generated robots.txt and sitemap.xml (${urls.length} HTTPS URLs) for ${baseUrl}`);
