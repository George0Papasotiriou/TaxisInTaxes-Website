// Files the web host reads: security headers, redirects from old addresses, caching. One list, written in the forms hosts use.
import fs from 'node:fs';
export const HEADERS = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
  'Strict-Transport-Security': 'max-age=31536000', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', 'Cross-Origin-Opener-Policy': 'same-origin', 'X-Frame-Options': 'DENY',
};
// old address (start of path) -> new address, null = gone for good
export const REDIRECTS = [
  ['^/sitemap_index\\.xml$', '/sitemap.xml'], ['^/(post|page|category|author|post_tag|elementor[a-z_-]*|e-landing-page)-sitemap[0-9]*\\.xml$', '/sitemap.xml'], ['^/main-sitemap\\.xsl$', '/sitemap.xml'],
  ['^/2022(/.*)?$', '/'], ['^/category(/.*)?$', '/'], ['^/author(/.*)?$', '/'], ['^/(comments/)?feed/?$', '/'], ['^/(.+)/feed/?$', '/$1/'],
  ['^/wp-content/uploads/.*[Ll]ogo.*$', '/logo.svg'], ['^/wp-(admin|login|content|includes|json|cron|comments)(.*)$', null], ['^/xmlrpc\\.php$', null],
];
export function serverFiles(out) {
  fs.writeFileSync(`${out}/_headers`, `/*\n${Object.entries(HEADERS).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
  fs.writeFileSync(`${out}/.htaccess`, `# Apache. Needs mod_headers and mod_rewrite.
AddDefaultCharset utf-8
AddType application/octet-stream .bin
ErrorDocument 404 /404.html
<IfModule mod_headers.c>
${Object.entries(HEADERS).map(([k, v]) => `  Header always set ${k} "${v}"`).join('\n')}
  <FilesMatch "\\.(js|css|woff2|webp|bin)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(html|xml|json|svg)$">
    Header set Cache-Control "public, max-age=600"
  </FilesMatch>
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json image/svg+xml application/xml application/octet-stream
</IfModule>
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTPS} !=on
  RewriteRule ^ https://taxisintaxes.gr%{REQUEST_URI} [R=301,L]
  RewriteCond %{HTTP_HOST} ^www\\. [NC]
  RewriteRule ^ https://taxisintaxes.gr%{REQUEST_URI} [R=301,L]
${REDIRECTS.map(([a, b]) => `  RewriteRule ${a.replace('^/', '^')} ${b === null ? '- [G,L]' : `${b} [R=301,L]`}`).join('\n')}
</IfModule>
`);
}
