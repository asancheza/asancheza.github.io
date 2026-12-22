import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { headerContent } from '../shared/header.js';

const build = spawnSync('npm', ['run', 'build', '--workspace', 'blog'], { stdio: 'inherit' });
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const path of ['index.html', 'site.css', 'site.js', 'newsletter', 'blog.html', 'curso.html', 'css', 'CNAME']) {
  await cp(path, `dist/${path}`, { recursive: true });
}
await mkdir('dist/shared');
for (const path of ['header.css', 'theme.js', 'avatar.png']) {
  await cp(`shared/${path}`, `dist/shared/${path}`);
}
await cp('blog/dist', 'dist/blog', { recursive: true });
await mkdir('dist/opensource');
for (const path of ['index.html', 'style.css', 'site.js', 'media', 'LICENSE']) {
  await cp(`opensource/${path}`, `dist/opensource/${path}`, { recursive: true });
}
for (const [file, pathname, language] of [
  ['index.html', '/', 'en'],
  ['newsletter/index.html', '/newsletter/', 'es'],
  ['opensource/index.html', '/opensource/', 'en'],
]) {
  const html = await readFile(`dist/${file}`, 'utf8');
  if (!html.includes('<!-- global-header -->')) throw new Error(`Missing global header placeholder: ${file}`);
  await writeFile(`dist/${file}`, html.replace('<!-- global-header -->',
    `<header class="global-header">${headerContent(pathname, language)}</header>`));
}
await writeFile('dist/.nojekyll', '');
console.log('Unified Pages artifact: dist/ (home, newsletter, blog, opensource, legacy pages).');
