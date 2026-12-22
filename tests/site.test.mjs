import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { initializeTheme } from '../shared/theme.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('English home and Spanish newsletter remain separate with shared navigation', () => {
  const home = read('dist/index.html');
  const newsletter = read('dist/newsletter/index.html');
  assert.match(home, /<html lang="en">/);
  assert.match(newsletter, /<html lang="es">/);
  assert.doesNotMatch(home, /<form\b/);
  for (const html of [home, newsletter]) {
    for (const path of ['/blog/', '/opensource/', '/newsletter/']) {
      assert.ok(html.includes(`href="${path}"`), `Missing navigation: ${path}`);
    }
    assert.match(html, /href="\/site\.css\?v=/);
    assert.match(html, /src="\/site\.js\?v=/);
  }
});

test('newsletter preserves the Mailchimp list, anti-bot field and browser validation', () => {
  const newsletter = read('newsletter/index.html');
  assert.match(newsletter, /action="https:\/\/alejandrosanchezacosta\.us8\.list-manage\.com\/subscribe\/post\?u=ebd40a4659f74f3c0de63f05c&amp;id=6ff6a47a46" method="post"/);
  assert.match(newsletter, /type="email" name="EMAIL"[^>]*required/);
  assert.match(newsletter, /name="b_ebd40a4659f74f3c0de63f05c_6ff6a47a46" tabindex="-1" value=""/);
  assert.doesNotMatch(newsletter, /\bnovalidate\b/);
});

test('theme icons and localized labels track toggles and system changes', () => {
  for (const lang of ['en', 'es']) {
    for (const matches of [false, true]) {
      const events = {};
      const attributes = {};
      const listeners = new Set();
      const button = {
        dataset: {},
        hidden: true,
        setAttribute: (name, value) => { attributes[name] = value; },
        addEventListener: (name, handler) => { events[name] = handler; listeners.add(handler); },
        removeEventListener: (name, handler) => { listeners.delete(handler); },
      };
      const root = { lang, dataset: {} };
      const system = {
        matches,
        addEventListener: (name, handler) => { events.systemChange = handler; listeners.add(handler); },
        removeEventListener: (name, handler) => { listeners.delete(handler); },
      };
      const doc = { documentElement: root, querySelector: () => button, defaultView: { matchMedia: () => system } };
      const cleanup = initializeTheme(doc);
      assert.equal(listeners.size, 2);
      assert.equal(button.hidden, false);
      assert.equal(button.dataset.nextTheme, matches ? 'dark' : 'light');
      assert.equal(attributes['aria-label'], lang === 'es' ?
        `Cambiar al tema ${matches ? 'oscuro' : 'claro'}` :
        `Switch to ${matches ? 'dark' : 'light'} theme`);
      system.matches = !matches;
      events.systemChange();
      assert.equal(button.dataset.nextTheme, matches ? 'light' : 'dark');
      events.click();
      assert.equal(root.dataset.theme, matches ? 'light' : 'dark');
      assert.equal(button.dataset.nextTheme, matches ? 'dark' : 'light');
      assert.equal(attributes.title, attributes['aria-label']);
      system.matches = !system.matches;
      events.systemChange();
      assert.equal(root.dataset.theme, matches ? 'light' : 'dark');
      events.click();
      assert.equal(root.dataset.theme, matches ? 'dark' : 'light');
      cleanup();
      assert.equal(listeners.size, 0);
      const remountCleanup = initializeTheme(doc);
      assert.equal(listeners.size, 2);
      remountCleanup();
      assert.equal(listeners.size, 0);
    }
  }
});
