import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const source = { title: 'string', url: 'url' };
const article = {
  background: 'string',
  listening: 'string',
  titleOrigin: ['string'],
  episode: ['string'],
  movements: [{ array: { title: 'string', description: 'string' } }],
  sources: [{ array: source }],
};
const schemas = {
  eras: {
    id: 'id',
    name: 'string',
    years: 'string',
    description: 'string',
    contextTitle: ['string'],
    context: ['string'],
    sound: ['string'],
    headline: ['string'],
    story: ['string'],
    timeline: [{ array: 'string' }],
    listen: ['string'],
    sources: [{ array: source }],
    representativeWorkIds: { array: 'id' },
  },
  composers: {
    id: 'id',
    name: 'string',
    eraId: 'id',
    birth: 'integer',
    death: 'integer',
    birthApproximate: ['boolean'],
    portrait: ['string'],
    order: 'order',
    profile: ['string'],
    relationships: [{ array: { id: 'id', label: 'string' } }],
  },
  works: {
    id: 'id',
    composerId: 'id',
    title: 'string',
    order: 'order',
    guide: ['string'],
    article: [article],
    compositionYear: ['integer'],
    compositionPeriod: ['string'],
    featured: ['boolean'],
  },
};

export function readCatalog(root = ROOT) {
  const errors = [];
  const fail = (file, field, message) =>
    errors.push(`${file}${field ? ` (${field})` : ''}: ${message}`);
  function validate(value, schema, file, field = '') {
    if (Array.isArray(schema)) {
      if (value === undefined) return;
      return validate(value, schema[0], file, field);
    }
    if (typeof schema === 'string') {
      let valid = typeof value === schema;
      if (schema === 'integer') valid = Number.isInteger(value);
      if (schema === 'order') valid = Number.isSafeInteger(value) && value >= 0;
      if (schema === 'id')
        valid = typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
      if (schema === 'url') {
        try {
          valid =
            typeof value === 'string' && ['https:', 'http:'].includes(new URL(value).protocol);
        } catch {
          valid = false;
        }
      }
      if (!valid) fail(file, field, `Expected ${schema}`);
      return;
    }
    if ('array' in schema) {
      if (!Array.isArray(value)) return fail(file, field, 'Expected array');
      value.forEach((entry, index) => validate(entry, schema.array, file, `${field}[${index}]`));
      return;
    }
    if (!value || typeof value !== 'object' || Array.isArray(value))
      return fail(file, field, 'Expected object');
    for (const key of Object.keys(value))
      if (!Object.hasOwn(schema, key)) fail(file, field ? `${field}.${key}` : key, 'Unknown field');
    for (const [key, rule] of Object.entries(schema))
      validate(value[key], rule, file, field ? `${field}.${key}` : key);
  }
  function read(file) {
    try {
      return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    } catch (error) {
      fail(file, '', error.message);
      return undefined;
    }
  }
  function files(directory, nested = false) {
    const result = [];
    try {
      for (const entry of fs.readdirSync(path.join(root, directory), { withFileTypes: true })) {
        const file = `${directory}/${entry.name}`;
        if (entry.isSymbolicLink()) fail(file, '', 'Symlinks are not supported');
        else if (entry.isDirectory() && nested) result.push(...files(file));
        else if (entry.isFile() && entry.name.endsWith('.json')) result.push(file);
        else fail(file, '', 'Unexpected file or directory');
      }
    } catch (error) {
      fail(directory, '', error.message);
    }
    return result.sort();
  }
  const eraData = read('content/eras.json');
  const eras = Array.isArray(eraData)
    ? eraData.map((value, index) => ({ value, file: `content/eras.json[${index}]` }))
    : [];
  if (!Array.isArray(eraData)) fail('content/eras.json', '', 'Expected array');
  const load = (directory) =>
    files(`content/${directory}`, directory === 'works').map((file) => ({
      file,
      value: read(file),
    }));
  const entries = { eras, composers: load('composers'), works: load('works') };
  for (const [kind, rows] of Object.entries(entries)) {
    if (!rows.length) fail(`content/${kind}`, '', 'Catalog must not be empty');
    const ids = new Set();
    const orders = new Set();
    for (const { value, file } of rows) {
      validate(value, schemas[kind], file);
      if (!value || typeof value !== 'object') continue;
      if (ids.has(value.id)) fail(file, 'id', `Duplicate ID: ${value.id}`);
      ids.add(value.id);
      if (kind !== 'eras') {
        if (orders.has(value.order)) fail(file, 'order', `Duplicate order: ${value.order}`);
        orders.add(value.order);
        const expected =
          kind === 'works'
            ? `content/works/${value.composerId}/${value.id}.json`
            : `content/composers/${value.id}.json`;
        if (file !== expected) fail(file, 'id', `Expected path: ${expected}`);
      }
    }
  }
  // Stop before traversing references when the document shapes are invalid.
  if (errors.length) throw new Error(errors.join('\n'));
  const eraIds = new Set(entries.eras.map((row) => row.value.id));
  const composerIds = new Set(entries.composers.map((row) => row.value.id));
  const workIds = new Set(entries.works.map((row) => row.value.id));
  function references(ids, known, file, field) {
    for (const id of ids) if (!known.has(id)) fail(file, field, `Unknown reference: ${id}`);
  }
  for (const { value, file } of entries.composers) {
    references([value.eraId], eraIds, file, 'eraId');
    references(
      (value.relationships ?? []).map((relation) => relation.id),
      composerIds,
      file,
      'relationships',
    );
    if (value.portrait) {
      const publicRoot = path.resolve(root, 'public');
      const image = path.resolve(publicRoot, value.portrait);
      if (
        !image.startsWith(publicRoot + path.sep) ||
        !fs.existsSync(image) ||
        !fs.statSync(image).isFile()
      )
        fail(file, 'portrait', `Missing or invalid local image: ${value.portrait}`);
    }
  }
  for (const { value, file } of entries.works)
    references([value.composerId], composerIds, file, 'composerId');
  for (const { value, file } of entries.eras)
    references(value.representativeWorkIds, workIds, file, 'representativeWorkIds');
  if (errors.length) throw new Error(errors.join('\n'));
  return Object.fromEntries(
    Object.entries(entries).map(([kind, rows]) => [
      kind,
      (kind === 'eras' ? rows : rows.sort((a, b) => a.value.order - b.value.order)).map(
        ({ value }) => {
          const { order: _order, ...published } = value;
          return published;
        },
      ),
    ]),
  );
}

/** Validate everything before replacing the owned output files. Roll back failed writes. */
export function buildCatalog(root = ROOT) {
  const catalog = readCatalog(root);
  const directory = path.join(root, 'public/data/master');
  const outputs = Object.fromEntries(
    Object.entries(catalog).map(([name, rows]) => [
      `${name}.json`,
      JSON.stringify(rows, null, 2) + '\n',
    ]),
  );
  if (fs.existsSync(directory)) {
    const extra = fs.readdirSync(directory).filter((name) => !Object.hasOwn(outputs, name));
    if (extra.length)
      throw new Error(`Unexpected generated files in ${directory}: ${extra.join(', ')}`);
    if (
      Object.entries(outputs).every(
        ([name, text]) =>
          fs.existsSync(path.join(directory, name)) &&
          fs.readFileSync(path.join(directory, name), 'utf8') === text,
      )
    )
      return catalog;
  }
  fs.mkdirSync(path.dirname(directory), { recursive: true });
  const stage = fs.mkdtempSync(path.join(path.dirname(directory), '.master-stage-'));
  const replaced = [];
  let canClean = true;
  try {
    for (const [name, text] of Object.entries(outputs)) {
      fs.writeFileSync(path.join(stage, name), text);
      const target = path.join(directory, name);
      if (fs.existsSync(target)) fs.copyFileSync(target, path.join(stage, name + '.previous'));
    }
    fs.mkdirSync(directory, { recursive: true });
    try {
      for (const name of Object.keys(outputs)) {
        replaced.push(name);
        const temporary = path.join(stage, name);
        const target = path.join(directory, name);
        try {
          fs.renameSync(temporary, target);
        } catch (error) {
          if (process.platform !== 'win32' || !['EPERM', 'EACCES', 'EBUSY'].includes(error.code))
            throw error;
          // IDEs/watchers may disallow replacing an open file on Windows.
          // The previous bytes are retained above, including for a partial copy failure.
          fs.copyFileSync(temporary, target);
        }
      }
      canClean = true;
    } catch (error) {
      const recoveryErrors = [];
      for (const name of replaced.reverse()) {
        try {
          const previous = path.join(stage, name + '.previous');
          const target = path.join(directory, name);
          if (fs.existsSync(previous)) fs.copyFileSync(previous, target);
          else fs.unlinkSync(target);
        } catch (recoveryError) {
          recoveryErrors.push(recoveryError);
        }
      }
      canClean = recoveryErrors.length === 0;
      if (!canClean)
        throw new AggregateError(
          [error, ...recoveryErrors],
          'Content update failed; recovery copies retained at ' + stage,
        );
      throw error;
    }
  } finally {
    // Never remove the output directory: Windows dev-server watchers can hold it open.
    // Only remove this operation's fresh staging directory after successful recovery.
    if (canClean) fs.rmSync(stage, { recursive: true });
  }
  return catalog;
}
