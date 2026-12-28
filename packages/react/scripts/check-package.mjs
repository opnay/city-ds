import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const pack = JSON.parse(execSync('pnpm pack --dry-run --json', { cwd: root, encoding: 'utf8' }));
const packedFiles = new Set(pack.files.map(({ path }) => path));
const isPacked = (path) => packedFiles.has(relative(root, path).split(sep).join('/'));
let importCount = 0;

// Use Node's own resolver, not a bundler, for the root and all public JS subpaths.
for (const [subpath, target] of Object.entries(manifest.exports)) {
  if (typeof target !== 'object' || !target.import) continue;
  const specifier = subpath === '.' ? manifest.name : `${manifest.name}${subpath.slice(1)}`;
  assert.ok(isPacked(resolve(root, target.types)), `${specifier}: missing packed declaration`);
  assert.ok(isPacked(resolve(root, target.import)), `${specifier}: missing packed module`);
  await import(specifier);
  importCount += 1;
}

const maps = readdirSync(join(root, 'dist'), { recursive: true, withFileTypes: true }).filter(
  (entry) => entry.isFile() && entry.name.endsWith('.map'),
);
assert.ok(
  maps.some((entry) => entry.name.endsWith('.js.map')),
  'Missing JavaScript sourcemaps',
);
assert.ok(
  maps.some((entry) => entry.name.endsWith('.d.ts.map')),
  'Missing declaration sourcemaps',
);

for (const entry of maps) {
  const mapPath = join(entry.parentPath, entry.name);
  assert.ok(isPacked(mapPath), `${mapPath}: missing packed sourcemap`);
  const map = JSON.parse(readFileSync(mapPath, 'utf8'));
  for (const [index, source] of map.sources.entries()) {
    const sourcePath = resolve(dirname(mapPath), map.sourceRoot ?? '', source);
    assert.ok(
      typeof map.sourcesContent?.[index] === 'string' || isPacked(sourcePath),
      `${mapPath}: missing source ${source}`,
    );
  }
}

console.log(
  `Checked ${importCount} Node.js ESM entry points and ${maps.length} packed sourcemaps.`,
);
