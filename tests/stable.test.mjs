import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cp, glob, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { recordings } from '../src/voices.ts'
import { memoryFiles } from '../src/memories.ts'

test('stable build excludes experimental gameplay and removes only its stale outputs', async t => {
  const root = await mkdtemp(join(tmpdir(), 'relevo-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await cp('src', join(root, 'src'), { recursive: true })
  // Stand in for large media without copying the videos on every test run.
  for await (const file of glob(['*.css', 'index.html', 'artifacts/{audio,bosses,cinema,poses,trailer,voices}/*.*',
    'artifacts/estacion/*/*.png', 'artifacts/pruebas/bestiario.html'])) {
    await mkdir(join(root, dirname(file)), { recursive: true })
    await writeFile(join(root, file), file)
  }
  const modules = ['depth', 'districts', 'expedition', 'field', 'figures']
  const sources = ['expedition.css', ...modules.map(name => `src/${name}.ts`)]
  const stale = ['expedition.css', ...modules.map(name => `src/${name}.js`)]
  await mkdir(join(root, 'dist/src'), { recursive: true })
  for (const file of sources) await writeFile(join(root, file), '// experimental')
  for (const file of [...stale, 'src/unrelated.js']) await writeFile(join(root, 'dist', file), 'old')

  const result = spawnSync(process.execPath, [join(process.cwd(), 'build.mjs')], { cwd: root, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  const emitted = file => existsSync(join(root, 'dist', file))
  assert.deepEqual(stale.filter(emitted), [])
  for (const {file} of recordings) assert.ok(emitted(file), file)
  for (const file of sources) assert.equal(await readFile(join(root, file), 'utf8'), '// experimental')
  assert.equal(await readFile(join(root, 'dist/src/unrelated.js'), 'utf8'), 'old')
  for (const file of ['index.html', 'src/world.js', 'src/atlas.js', 'atlas.css', 'bestiario.html',
    'artifacts/cinema/anden.mp4', 'artifacts/cinema/nido.mp4', ...memoryFiles]) assert.ok(emitted(file), file)
})
