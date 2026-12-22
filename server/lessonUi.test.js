import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';
import config from '../vite.config.js';
import { selectionFromOutline } from '../src/lib/lesson.js';

const profile = {
  name: 'Ada Khan', email: 'ada@example.com', school: 'City',
  grade: '9', subject: 'Biology', duration: '45',
};
const outline = {
  id: 'lesson', grade: '9', subject: 'Biology', title: 'Biodiversity',
  subtopics: ['Conservation'], duration: 45, instructions: 'Pair up.',
  createdAt: '2026-01-12', objectives: ['Compare habitats'], materials: ['Photos'],
  sections: [{ title: 'Explore', minutes: 45, content: 'Discuss habitats.' }],
  assessment: ['What changed?'], homework: 'Draw a habitat.',
};

let vite;
let App;
let WorkspaceContext;

before(async () => {
  vite = await createServer({
    ...config,
    configFile: false,
    ssr: { resolve: { externalConditions: ['module-sync', 'node'] } },
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  ({ default: App } = await vite.ssrLoadModule('/src/App.jsx'));
  ({ WorkspaceContext } = await vite.ssrLoadModule('/src/context/WorkspaceContext.js'));
});

after(() => vite?.close());

function render(pathname, { outlines = [], state, preferences = profile } = {}) {
  const value = { user: { profile: preferences }, profile: preferences, outlines };
  return renderToStaticMarkup(createElement(
    MemoryRouter, { initialEntries: [{ pathname, state }] },
    createElement(WorkspaceContext.Provider, { value }, createElement(App)),
  ));
}

test('overview counts all outlines but shows only the first four with two links each', () => {
  const outlines = Array.from({ length: 5 }, (_, id) => ({ ...outline, id: String(id) }));
  const html = render('/', { outlines });
  assert.match(html, /Your recent outlines<span>5<\/span>/);
  assert.equal(html.match(/href="\/outlines\/\d"/g).length, 8);
  assert.doesNotMatch(html, /href="\/outlines\/4"/);
  assert.match(html, /3h 45m/);
  assert.match(render('/'), /Your next great lesson starts here/);
});

test('outline details retain section order, teaching notes and the copy link', () => {
  const html = render('/outlines/lesson', { outlines: [outline] });
  assert.match(html, /Learning objectives.*What you’ll need.*Explore.*45 min.*What changed\?.*Draw a habitat.*Pair up\./s);
  assert.match(html, /Create a similar outline/);
  assert.match(render('/outlines/missing'), /This outline isn’t in your library/);
});

test('settings keep email read-only, optional choices clearable and save initially disabled', () => {
  const html = render('/settings');
  assert.match(html, /<input[^>]*id="email"[^>]*readOnly/);
  assert.equal(html.match(/<option value="">Select a /g).length, 3);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
  assert.match(html, /Your preferences are up to date/);
});

test('blank lesson form disables dependent choices and generation', () => {
  const preferences = { ...profile, grade: '', subject: '', duration: '' };
  const html = render('/create', { preferences });
  for (const id of ['subject', 'topic']) {
    assert.match(html, new RegExp('<select[^>]*id="' + id + '"[^>]*disabled[^>]*required'));
  }
  assert.match(html, /Choose a topic to see its subtopics/);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
});

test('copied lesson overrides preferences and enables generation', () => {
  const selection = selectionFromOutline(outline);
  assert.deepEqual(selection, {
    grade: '9', subject: 'Biology', topic: 'Biodiversity',
    duration: '45', subtopics: ['Conservation'], instructions: 'Pair up.',
  });
  const preferences = { ...profile, grade: '10', subject: 'English', duration: '60' };
  const html = render('/create', { preferences, state: { selection } });
  assert.match(html, /<option selected="">Biodiversity/);
  assert.match(html, /<input[^>]*checked=""[^>]*\/><span>Conservation/);
  assert.match(html, /Pair up\./);
  assert.doesNotMatch(html, /<button[^>]*type="submit"[^>]*disabled/);
});
