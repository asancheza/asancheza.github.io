import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const build = spawnSync('npm', ['run', 'build', '--workspace', 'blog'], { stdio: 'inherit' });
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const path of ['index.html', 'site.css', 'site.js', 'newsletter', 'blog.html', 'curso.html', 'css', 'CNAME']) {
  await cp(path, `dist/${path}`, { recursive: true });
}
await cp('blog/dist', 'dist/blog', { recursive: true });
await mkdir('dist/opensource');
for (const path of ['index.html', 'style.css', 'site.js', 'media', 'LICENSE']) {
  await cp(`opensource/${path}`, `dist/opensource/${path}`, { recursive: true });
}
await writeFile('dist/.nojekyll', '');
console.log('Unified Pages artifact: dist/ (home, newsletter, blog, opensource, legacy pages).');
