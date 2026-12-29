import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { headerContent } from '../shared/header.js';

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
    'site.css', 'site.js', 'shared/theme.js', 'shared/header.css', 'shared/avatar.png',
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

test('static page templates gain the shared header without changing page content', async () => {
  for (const file of ['index.html', 'newsletter/index.html', 'opensource/index.html']) {
    const output = await read(`dist/${file}`);
    const template = output.replace(/<header class="global-header">[\s\S]*?<\/header>/, '<!-- global-header -->');
    assert.equal(template, await read(file), file);
  }
});

test('Open Source publishes LinuxScope and CloudAI Templates as filterable projects with previews', async () => {
  const html = await read('dist/opensource/index.html');
  for (const [id, title] of [['linuxscope', 'linuxscope'], ['cloudai-templates', 'cloudai-templates']]) {
    const card = html.match(new RegExp(`<article id="${id}" class="card" data-category="development(?: [^"]*)?">([\\s\\S]*?)</article>`))?.[1];
    assert.ok(card, `Missing filterable project: ${title}`);
    assert.ok(card.includes(`<h3>${title}</h3>`));
    assert.ok(card.includes(`href="https://alejandrosanchezacosta.com/${id}/"`));
    assert.ok(card.includes(`href="https://github.com/asancheza/${id}"`));
    assert.match(card, /<figure class="project-preview"><img [^>]+alt="[^"]+"/);
    assert.match(card, /<figcaption>[^<]+/);
  }
  assert.ok(html.includes('href="https://alejandrosanchezacosta.com/linuxscope/demo/"'));
});

test('topic filters include multi-topic projects and restore the catalog with All', async () => {
  const html = await read('dist/opensource/index.html');
  const cards = [...html.matchAll(/<article\b[^>]*data-category="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)]
    .map(match => ({
      dataset: { category: match[1] },
      title: match[2].match(/<h3>([^<]+)<\/h3>/)[1],
      hidden: false,
    }));
  const buttons = [...html.matchAll(/<button\b[^>]*data-filter="([^"]+)"[^>]*>/g)].map(match => ({
    dataset: { filter: match[1] },
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, callback) { this[name] = callback; },
  }));
  const filters = { hidden: true, querySelectorAll: () => buttons };
  const count = { hidden: true };
  const motion = { setAttribute() {}, addEventListener() {} };
  const topics = buttons.map(button => button.dataset.filter);
  for (const card of cards) {
    for (const topic of card.dataset.category.split(/\s+/)) {
      assert.ok(topics.includes(topic), `Unreachable topic: ${topic}`);
    }
  }
  runInNewContext(await read('dist/opensource/site.js'), {
    document: {
      querySelector: selector => ({ '#filters': filters, '#project-count': count, '#motion-toggle': motion })[selector],
      querySelectorAll: selector => selector === '.card' ? cards : [],
    },
    window: { matchMedia: () => ({ matches: true, addEventListener() {} }) },
    IntersectionObserver: class { observe() {} },
  });
  assert.equal(filters.hidden, false);
  assert.equal(count.hidden, false);
  const select = topic => {
    buttons.find(button => button.dataset.filter === topic).click();
    assert.deepEqual(buttons.filter(button => button['aria-pressed'] === 'true').map(button => button.dataset.filter), [topic]);
    const visible = cards.filter(card => !card.hidden);
    assert.equal(count.textContent, `${visible.length} of ${cards.length} projects`);
    return visible.map(card => card.title);
  };
  assert.deepEqual(select('security'), ['dockscan', 'pkt', 'codeater', 'srfc']);
  assert.deepEqual(select('cloud'), ['kube-commander', 'cloudtidy', 'cloud-dojo', 'agent-harbor', 'cloudai-templates', 'sre-trends']);
  assert.deepEqual(select('gpu'), ['korral', 'gpumend', 'minik-cuda']);
  assert.deepEqual(select('linux'), ['podtui', 'linuxscope', 'pkt', 'assembly']);
  assert.deepEqual(select('learning'), ['cloud-dojo', 'sre-trends', 'minik', 'assembly']);
  assert.deepEqual(select('ai'), ['agentdeck', 'agent-harbor', 'cloudai-templates', 'sre-trends', 'korral', 'gpumend']);
  assert.ok(select('kubernetes').includes('cloudai-templates'));
  assert.ok(select('development').includes('kubeop'));
  assert.deepEqual(select('all'), cards.map(card => card.title));
});

test('catalog names match repository identifiers and the introduction stays compact', async () => {
  const html = await read('dist/opensource/index.html');
  const readme = await read('opensource/README.md');
  const cards = [...html.matchAll(/<article\b[^>]*class="card"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.ok(cards.length > 0);
  for (const [, card] of cards) {
    const name = card.match(/<h3>([^<]+)<\/h3>/)?.[1];
    const repository = card.match(/href="https:\/\/github\.com\/asancheza\/([^"/]+)"/)?.[1];
    assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(name, repository);
    assert.ok(card.includes(`aria-label="View ${name} source code on GitHub"`));
    assert.ok(readme.includes(`| ${name} |`));
  }
  assert.match(html, /<h1 id="hero-title">Open source<\/h1>/);
  assert.match(html, /id="projects-title" class="sr-only">Projects<\/h2>/);
  assert.doesNotMatch(html, /hero-actions|collection-index|section-heading|Tools to build|From source code/);
});

test('legacy blog entry redirects to the canonical blog with a non-JavaScript fallback', async () => {
  const html = await read('dist/blog.html');
  assert.match(html, /<link rel="canonical" href="https:\/\/alejandrosanchezacosta\.com\/blog\/">/);
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/blog\/">/);
  assert.match(html, /<a href="\/blog\/">Continue to the engineering blog<\/a>/);
  assert.doesNotMatch(html, /<form\b|<script\b[^>]*\bsrc=|cookieyes|growsurf|Hablemos de mejorar/i);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  for (const pathname of ['/blog', '/blog.html']) {
    for (const suffix of ['', '?source=legacy#writing']) {
      const location = new URL(`https://alejandrosanchezacosta.com${pathname}${suffix}`);
      let destination;
      runInNewContext(script, {
        window: {
          location: {
            search: location.search,
            hash: location.hash,
            replace: value => { destination = value; },
          },
        },
      });

      assert.equal(destination, `/blog/${suffix}`);
    }
  }
  const index = await read('dist/blog/index.html');
  assert.match(index, /Notes on building/);
  assert.doesNotMatch(index, /http-equiv="refresh"/);
});

test('Resh appears in the catalog with a preview and an explicit early-stage status', async () => {
  const html = await read('dist/opensource/index.html');
  const card = html.match(/<article id="resh" class="card" data-category="development">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(card, 'Missing filterable Resh card');
  assert.ok(card.includes('href="https://alejandrosanchezacosta.com/resh/"'));
  assert.ok(card.includes('href="https://github.com/asancheza/resh"'));
  assert.match(card, /early-stage/);
  assert.match(card, /planned, not shipped/);
  assert.match(card, /src="media\/resh\.png"/);
  assert.match(card, /not a functioning terminal/);
  assert.match(card, /no commands run/);
  const count = (html.match(/<article\b[^>]*class="card"/g) ?? []).length;
  assert.ok(html.includes(`aria-live="polite">${count} projects</p>`));
});

test('Minik is filterable with honest capabilities and the introduction has no fixed total', async () => {
  const html = await read('dist/opensource/index.html');
  const card = html.match(/<article id="minik" class="card" data-category="development(?: [^"]*)?">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(card, 'Missing filterable Minik card');
  assert.ok(card.includes('href="https://alejandrosanchezacosta.com/minik/"'));
  assert.ok(card.includes('href="https://github.com/asancheza/minik"'));
  assert.match(card, /own kernel, user-space processes, a shell and MicroPython/);
  assert.match(card, /QEMU in Docker, including on ARM Macs/);
  assert.match(card, /IPv4 ping, DNS, UDP sockets and TCP client sockets/);
  assert.match(card, /TCP sockets support client connections, not servers/);
  const diagram = await read('dist/opensource/media/minik.svg');
  for (const copy of [card, diagram]) {
    assert.doesNotMatch(copy, /planned|not shipped/);
    assert.match(copy, /MicroPython/);
  }
  assert.match(card, /src="media\/minik\.svg"/);
  assert.match(card, /not a running OS screenshot/);
  assert.match(card, /not Linux/);
  const introduction = html.match(/<p class="hero-description">([^<]+)<\/p>/)?.[1];
  assert.equal(introduction, 'Tools for cloud, security and development.');
  assert.match(html, /<meta name="description" content="Open source projects by asancheza/);
});

test('Korral, GPUMend and Roco are filterable, and the GPU projects are labeled as MVPs on simulated nodes', async () => {
  const html = await read('dist/opensource/index.html');
  for (const [id, category] of [['korral', 'kubernetes'], ['gpumend', 'kubernetes'], ['roco', 'development']]) {
    const card = html.match(new RegExp(`<article id="${id}" class="card" data-category="${category}(?: [^"]*)?">([\\s\\S]*?)</article>`))?.[1];
    assert.ok(card, `Missing filterable project: ${id}`);
    assert.ok(card.includes(`href="https://alejandrosanchezacosta.com/${id}/"`));
    assert.ok(card.includes(`href="https://github.com/asancheza/${id}"`));
    assert.ok(card.includes(`src="media/${id}.png"`));
    if (category === 'kubernetes') assert.match(card, /MVP tested on simulated nodes/);
  }
});

test('Gitlane is filterable with an early-alpha status and a labeled offline demo', async () => {
  const html = await read('dist/opensource/index.html');
  const card = html.match(/<article id="gitlane" class="card" data-category="kubernetes(?: [^"]*)?">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(card, 'Missing filterable Gitlane card');
  for (const url of [
    'https://alejandrosanchezacosta.com/gitlane/',
    'https://alejandrosanchezacosta.com/gitlane/demo/?demo=1',
    'https://github.com/asancheza/gitlane',
  ]) assert.ok(card.includes(`href="${url}"`));
  assert.match(card, /Early alpha/);
  assert.match(card, /no Argo CD or Argo Workflows dependency/);
  assert.match(card, /synthetic data; no Git or Kubernetes connection/);
  assert.match(card, /not a running pipeline screenshot/);
  assert.match(card, /src="media\/gitlane\.svg"/);
  await access(resolve(root, 'dist/opensource/media/gitlane.svg'));
});

test('recent projects publish filterable cards with valid previews and honest destinations', async () => {
  const html = await read('dist/opensource/index.html');
  const readme = await read('opensource/README.md');
  for (const id of ['pkt', 'assembly', 'minik-cuda', 'codeater', 'srfc']) {
    const cards = [...html.matchAll(new RegExp(`<article id="${id}" class="card" data-category="development(?: [^"]*)?">([\\s\\S]*?)</article>`, 'g'))];
    assert.equal(cards.length, 1, `Expected one filterable card: ${id}`);
    const card = cards[0][1];
    const source = `https://github.com/asancheza/${id}`;
    assert.ok(card.includes(`href="${source}"`), id);
    assert.ok(readme.includes(source), id);
    assert.ok(card.includes(`src="media/${id}.svg"`), id);
    assert.match(card, /alt="[^"]+"/);
    assert.match(card, /<figcaption>An illustrative/);
    const preview = await read(`dist/opensource/media/${id}.svg`);
    assert.match(preview, /<svg\b/);
    assert.match(preview, /<title\b/);
    assert.match(preview, /<desc\b/);
    if (id === 'minik-cuda') {
      assert.doesNotMatch(card, /alejandrosanchezacosta\.com\/minik-cuda\//);
      assert.match(card, /CUDA execution is not yet implemented/);
      assert.match(card, /no CPU-compute fallback/);
      assert.match(preview, /CUDA execution is not yet implemented/);
    } else {
      assert.ok(card.includes(`href="https://alejandrosanchezacosta.com/${id}/"`), id);
    }
  }
  assert.ok(html.includes('href="https://alejandrosanchezacosta.com/assembly/catalog/"'));
  assert.ok(html.includes('href="https://alejandrosanchezacosta.com/srfc/demo/"'));
  const count = (html.match(/<article\b[^>]*class="card"/g) ?? []).length;
  assert.ok(html.includes(`aria-live="polite">${count} projects</p>`));
  const numbers = [...html.matchAll(/<span class="number">(\d+) \//g)].map(match => Number(match[1]));
  assert.deepEqual(numbers, Array.from({ length: count }, (_, index) => index + 1));
});

test('sre-trends connects the catalog, original preview and prerendered article', async () => {
  const catalog = await read('dist/opensource/index.html');
  const card = catalog.match(/<article id="sre-trends" class="card" data-category="development(?: [^"]*)?">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(card, 'Missing filterable sre-trends card');
  assert.ok(card.includes('href="https://alejandrosanchezacosta.com/sre-trends/#/app"'));
  assert.ok(card.includes('href="https://github.com/asancheza/sre-trends"'));
  assert.match(card, /src="media\/sre-trends\.svg"/);
  assert.match(card, /not a live feed or app screenshot/);
  assert.match(card, /bounded collected sample/);
  const route = '/blog/popular-in-your-feed-is-not-evidence-of-a-trend/';
  assert.ok(card.includes(`href="${route}"`));
  assert.ok((await read('dist/blog/index.html')).includes(`href="${route}"`));
  const article = await read(`dist${route}index.html`);
  assert.match(article, /Developer workflow/);
  assert.ok(article.includes('href="https://alejandrosanchezacosta.com/sre-trends/#/app"'));
  assert.ok(article.includes('href="https://github.com/asancheza/sre-trends"'));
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

test('every page uses the shared global header with the correct active section', async () => {
  const pages = ['dist/index.html', 'dist/newsletter/index.html', 'dist/opensource/index.html',
    ...(await filesIn('dist/blog')).filter(path => path.endsWith('.html'))];
  for (const page of pages) {
    const pathname = page.slice('dist'.length).replace(/index\.html$/, '');
    const html = await read(page);
    const header = html.match(/<header class="global-header">([\s\S]*?)<\/header>/)?.[1];
    assert.equal(header, headerContent(pathname, pathname === '/newsletter/' ? 'es' : 'en'), page);
    assert.equal((header.match(/aria-current=/g) ?? []).length, 1, page);
    const active = pathname.startsWith('/blog/') ? '/blog/' : pathname;
    assert.ok(header.includes(`<a href="${active}" aria-current="${active === pathname ? 'page' : 'true'}"`), page);
    assert.equal((html.match(/id="theme-toggle"/g) ?? []).length, 1, page);
    assert.doesNotMatch(html, /<!-- global-header -->/);
  }
});

test('blog and catalog footers keep section links and their source on GitHub', async () => {
  const pages = (await filesIn('dist/blog')).filter(path => path.endsWith('.html'));
  pages.push('dist/opensource/index.html');
  for (const page of pages) {
    const html = await read(page);
    for (const tag of ['footer']) {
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
      if (!['/', '/newsletter/', '/blog/', '/opensource/', '/shared/', '/site.css', '/site.js']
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
