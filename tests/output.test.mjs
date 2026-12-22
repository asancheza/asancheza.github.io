import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFile(resolve(root, path), 'utf8');

async function filesIn(directory) {
  const entries = await readdir(resolve(root, directory), { withFileTypes: true });
  const paths = await Promise.all(entries.map(entry => entry.isDirectory() ?
    filesIn(`${directory}/${entry.name}`) : `${directory}/${entry.name}`));
  return paths.flat();
}

test('one artifact preserves root pages, domain, legacy assets and catalog media verbatim', async () => {
  const preserved = [
    'index.html', 'site.css', 'site.js', 'newsletter/index.html',
    'blog.html', 'curso.html', 'CNAME',
    ...await filesIn('css'),
    ...await filesIn('opensource/media'),
    'opensource/site.js', 'opensource/LICENSE',
  ];
  for (const path of preserved) {
    const source = await readFile(resolve(root, path));
    const output = await readFile(resolve(root, 'dist', path));
    assert.deepEqual(output, source, path);
  }
  assert.equal((await read('dist/CNAME')).trim(), 'alejandrosanchezacosta.com');
  await access(new URL('../dist/.nojekyll', import.meta.url));
});

test('all article URLs are published alongside the blog index and recovery page', async () => {
  for (const file of await readdir(new URL('../blog/_articles', import.meta.url))) {
    if (!file.endsWith('.md')) continue;
    const route = `/blog/${file.replace(/\.md$/, '')}/`;
    const html = await read(`dist${route}index.html`);
    assert.ok(html.includes(`href="https://alejandrosanchezacosta.com${route}"`), route);
    assert.match(html, /class="prose"><p>/);
    assert.match(html, /<html lang="en">/);
  }
  await access(new URL('../dist/blog/404.html', import.meta.url));
});

test('blog and catalog headers and footers link to every unified section and GitHub', async () => {
  const pages = (await filesIn('dist/blog')).filter(path => path.endsWith('.html'));
  pages.push('dist/opensource/index.html');
  for (const page of pages) {
    const html = await read(page);
    for (const tag of ['header', 'footer']) {
      const section = html.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`))?.[1];
      assert.ok(section, `${page}: ${tag}`);
      for (const href of ['/', '/blog/', '/opensource/', '/newsletter/']) {
        assert.ok(section.includes(`href="${href}"`), `${page}: ${tag}: ${href}`);
      }
      assert.ok(section.includes('Newsletter (ES)'), `${page}: ${tag}: language label`);
      assert.ok(section.includes('https://github.com/asancheza/asancheza.github.io/tree/main/'), `${page}: ${tag}: source`);
    }
  }
});

test('unified pages resolve their own links, scripts, styles and local demo assets', async () => {
  const pages = ['dist/index.html', 'dist/newsletter/index.html', 'dist/opensource/index.html',
    ...(await filesIn('dist/blog')).filter(path => path.endsWith('.html'))];
  for (const page of pages) {
    const html = await read(page);
    const base = new URL(page.slice('dist'.length), 'https://alejandrosanchezacosta.com');
    for (const match of html.matchAll(/(?:href|src|data-gif)="([^"]+)"/g)) {
      const url = new URL(match[1].replaceAll('&amp;', '&'), base);
      if (url.origin !== base.origin) continue;
      if (!['/', '/newsletter/', '/blog/', '/opensource/', '/site.css', '/site.js']
        .some(path => url.pathname === path || (path.endsWith('/') && path !== '/' && url.pathname.startsWith(path)))) continue;
      const pathname = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;
      await access(new URL(`../dist${pathname}`, import.meta.url));
    }
  }
});

test('published output contains only website files, not sources, dependencies or build tooling', async () => {
  const paths = await filesIn('dist');
  assert.ok(paths.some(path => /^dist\/blog\/assets\/.+\.js$/.test(path)));
  assert.ok(paths.some(path => /^dist\/blog\/assets\/.+\.css$/.test(path)));
  for (const path of paths) {
    assert.doesNotMatch(path, /\/(?:node_modules|\.git|_articles|src|scripts|tests|\.prerender)\//);
    assert.doesNotMatch(path, /\/(?:package(?:-lock)?\.json|README\.md|vite\.config\.js)$/);
  }
});
