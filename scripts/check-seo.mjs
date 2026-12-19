// Check the HTML and XML a crawler receives before any client JavaScript executes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const origin = 'https://kazi-ziaur-rahman-majba.vercel.app';
const name = 'Kazi Ziaur Rahman Majba';
const read = (path) => readFileSync('.next/server/app/' + path, 'utf8');
const { routes } = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'));
const pages = Object.keys(routes).filter((path) => routes[path].srcRoute === '/[[...route]]');
const sitemap = [...read('sitemap.xml.body').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const titles = new Set();
const descriptions = new Set();
const publicPages = [];

assert.ok(read('robots.txt.body').includes('Sitemap: ' + origin + '/sitemap.xml'));
assert.ok(pages.includes('/') && pages.includes('/about'));
for (const path of pages) {
    const html = read((path === '/' ? 'index' : path.slice(1)) + '.html');
    const head = html.split('</head>')[0];
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
    const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(title?.includes(name) && !titles.has(title), 'Invalid or repeated title ' + path);
    assert.ok(
        description && !descriptions.has(description),
        'Missing or repeated description ' + path,
    );
    titles.add(title);
    descriptions.add(description);
    assert.equal(new URL(canonical).href, origin + path, 'Canonical ' + path);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, 'Main heading ' + path);
    assert.ok(
        head.includes('<meta property="og:image" content="' + origin + '/'),
        'Share image ' + path,
    );

    const excluded = path === '/privacy' || path.startsWith('/projects/filter/');
    const directives = head.match(/<meta name="robots" content="([^"]+)"/)?.[1];
    assert.equal(directives?.split(',')[0], excluded ? 'noindex' : 'index', 'Robots ' + path);
    if (!excluded) publicPages.push(origin + path);

    const schema = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1];
    if (path === '/' || path === '/about') {
        const graph = JSON.parse(schema)['@graph'];
        const person = graph.find((node) => node['@type'] === 'ProfilePage').mainEntity;
        assert.equal(person.name, name);
        assert.equal(person['@id'], origin + '/#person');
        assert.ok(person.alternateName.includes('Majba'));
    } else if (!excluded && path.startsWith('/projects/')) {
        assert.equal(JSON.parse(schema).creator.name, name);
    }
}
assert.deepEqual(sitemap.sort(), publicPages.sort());
console.log('SEO checks passed for', pages.length, 'pages and', sitemap.length, 'sitemap URLs.');
