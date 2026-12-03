import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readCatalog, buildCatalog } from '../scripts/content/catalog.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'prelude-content-test-'));
  t.after(() => {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('prelude-content-test-'));
    fs.rmSync(root, { recursive: true, force: true });
  });
  const write = (file, value) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), JSON.stringify(value));
  };
  const composer = {
    id: 'bach',
    name: 'Bach',
    eraId: 'baroque',
    birth: 1685,
    death: 1750,
    order: 0,
    profile: 'Original biography',
    relationships: [],
  };
  const work = {
    id: 'bach-1',
    composerId: 'bach',
    title: 'Original work',
    order: 0,
    article: {
      background: 'Original background',
      listening: 'Original listening',
      sources: [{ title: 'Source', url: 'https://example.com/' }],
    },
  };
  write('content/eras.json', [
    {
      id: 'baroque',
      name: 'Baroque',
      years: '1600–1750',
      description: 'Original description',
      representativeWorkIds: ['bach-1'],
    },
  ]);
  write('content/composers/bach.json', composer);
  write('content/works/bach/bach-1.json', work);
  return { root, write, composer, work };
}

test('generation from a clean directory preserves data and is deterministic', (t) => {
  const { root } = fixture(t);
  const data = buildCatalog(root);
  assert.equal(data.composers[0].profile, 'Original biography');
  assert.deepEqual(data.eras[0].representativeWorkIds, ['bach-1']);
  assert.equal(data.works[0].article.background, 'Original background');
  assert.equal('order' in data.works[0], false);
  const file = path.join(root, 'public/data/master/works.json');
  const before = fs.readFileSync(file, 'utf8');
  const mtime = fs.statSync(file).mtimeMs;
  buildCatalog(root);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  assert.equal(fs.statSync(file).mtimeMs, mtime);
});

test('order controls output rather than filename; deletion removes generated records', (t) => {
  const { root, write, work } = fixture(t);
  write('content/works/bach/bach-1.json', { ...work, order: 10 });
  write('content/works/bach/bach-2.json', { ...work, id: 'bach-2', order: 0 });
  assert.deepEqual(
    buildCatalog(root).works.map((item) => item.id),
    ['bach-2', 'bach-1'],
  );
  fs.unlinkSync(path.join(root, 'content/works/bach/bach-2.json'));
  assert.deepEqual(
    buildCatalog(root).works.map((item) => item.id),
    ['bach-1'],
  );
});

test('failed validation leaves every previously generated file unchanged', (t) => {
  const { root, write, work } = fixture(t);
  buildCatalog(root);
  const directory = path.join(root, 'public/data/master');
  const snapshot = () =>
    fs
      .readdirSync(directory)
      .map((name) => [name, fs.readFileSync(path.join(directory, name), 'utf8')]);
  const before = snapshot();
  write('content/works/bach/bach-1.json', { ...work, composerId: 'missing' });
  assert.throws(() => buildCatalog(root), /Expected path/);
  assert.deepEqual(snapshot(), before);
});

test('invalid JSON and missing required fields identify the source file', (t) => {
  const { root, write, work } = fixture(t);
  fs.writeFileSync(path.join(root, 'content/works/bach/bach-1.json'), '{');
  assert.throws(() => readCatalog(root), /content\/works\/bach\/bach-1.json/);
  const { title: _title, ...missingTitle } = work;
  write('content/works/bach/bach-1.json', missingTitle);
  assert.throws(() => readCatalog(root), /title.*Expected string/);
});

test('duplicate IDs, order values, incorrect types and unknown fields fail', (t) => {
  const { root, write, work } = fixture(t);
  write('content/works/bach/bach-2.json', work);
  assert.throws(() => readCatalog(root), /Duplicate ID/);
  write('content/works/bach/bach-2.json', { ...work, id: 'bach-2' });
  assert.throws(() => readCatalog(root), /Duplicate order/);
  fs.unlinkSync(path.join(root, 'content/works/bach/bach-2.json'));
  write('content/works/bach/bach-1.json', { ...work, featured: 'true', typo: 'unexpected' });
  assert.throws(() => readCatalog(root), /Unknown field/);
  assert.throws(() => readCatalog(root), /Expected boolean/);
});

test('era, related composer and representative work references are validated', (t) => {
  const { root, write, composer } = fixture(t);
  write('content/composers/bach.json', {
    ...composer,
    eraId: 'missing',
    relationships: [{ id: 'unknown', label: 'Teacher' }],
  });
  assert.throws(() => readCatalog(root), /eraId.*Unknown reference/);
  assert.throws(() => readCatalog(root), /relationships.*Unknown reference/);
  write('content/composers/bach.json', composer);
  const eras = JSON.parse(fs.readFileSync(path.join(root, 'content/eras.json'), 'utf8'));
  eras[0].representativeWorkIds = ['missing'];
  write('content/eras.json', eras);
  assert.throws(() => readCatalog(root), /representativeWorkIds.*Unknown reference/);
});

test('missing composer references fail even when folder and ID match', (t) => {
  const { root, write, work } = fixture(t);
  fs.unlinkSync(path.join(root, 'content/works/bach/bach-1.json'));
  write('content/works/missing/bach-1.json', { ...work, composerId: 'missing' });
  assert.throws(() => readCatalog(root), /composerId.*Unknown reference/);
});

test('local portraits must exist inside public; source URLs must be HTTP(S)', (t) => {
  const { root, write, composer, work } = fixture(t);
  write('content/composers/bach.json', { ...composer, portrait: '../content/eras.json' });
  assert.throws(() => readCatalog(root), /Missing or invalid local image/);
  write('content/composers/bach.json', { ...composer, portrait: 'images/missing.webp' });
  assert.throws(() => readCatalog(root), /Missing or invalid local image/);
  write('content/composers/bach.json', composer);
  write('content/works/bach/bach-1.json', {
    ...work,
    article: { ...work.article, sources: [{ title: 'Invalid', url: 'javascript:alert(1)' }] },
  });
  assert.throws(() => readCatalog(root), /Expected url/);
});

test('actual concert references resolve against the generated catalog', () => {
  const catalog = readCatalog();
  const composerIds = new Set(catalog.composers.map((item) => item.id));
  const workIds = new Set(catalog.works.map((item) => item.id));
  const directory = new URL('../public/data/concerts/', import.meta.url);
  for (const file of fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.json') && file !== 'latest.json')) {
    for (const concert of JSON.parse(fs.readFileSync(new URL(file, directory), 'utf8'))) {
      for (const id of concert.composerIds ?? []) assert.ok(composerIds.has(id), `${file}: ${id}`);
      for (const id of concert.workIds ?? []) assert.ok(workIds.has(id), `${file}: ${id}`);
    }
  }
});

test('a failed file replacement restores the previous complete generation', (t) => {
  const { root, write, work } = fixture(t);
  buildCatalog(root);
  const directory = path.join(root, 'public/data/master');
  const before = fs.readFileSync(path.join(directory, 'works.json'), 'utf8');
  write('content/works/bach/bach-1.json', { ...work, title: 'Changed' });
  const rename = fs.renameSync;
  const mocked = t.mock.method(fs, 'renameSync', (from, to) => {
    if (to === path.join(directory, 'composers.json')) throw new Error('Simulated write failure');
    return rename(from, to);
  });
  assert.throws(() => buildCatalog(root), /Simulated write failure/);
  mocked.mock.restore();
  assert.equal(fs.readFileSync(path.join(directory, 'works.json'), 'utf8'), before);
  assert.deepEqual(fs.readdirSync(path.dirname(directory)), ['master']);
});
