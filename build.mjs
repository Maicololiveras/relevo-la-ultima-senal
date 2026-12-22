import { stripTypeScriptTypes } from 'node:module';
import { mkdir, readFile, writeFile, copyFile, readdir, lstat, rm } from 'node:fs/promises';
import { recordings } from './src/voices.ts';
import { memoryFiles } from './src/memories.ts';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';

// Older builds emitted the experimental mode alongside the 2D campaign.
const experimental = new Set(['depth', 'districts', 'expedition', 'field', 'figures']);
for (const dir of ['dist', 'dist/src']) {
  const entry = await lstat(dir).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (entry?.isSymbolicLink()) throw new Error(`Refusing linked build directory: ${dir}`);
}
await rm('dist/expedition.css', { force: true });
for (const name of experimental) await rm(`dist/src/${name}.js`, { force: true });

// Emit only game assets. No development tools or capture files in the browser build.
const files = [...recordings.map(r => r.file), ...memoryFiles, 'index.html', 'game.css', 'touch.css', 'briefing.css', 'mixer.css', 'atlas.css', 'forge.css', 'rewind.css',
  ...Array.from({length:10},(_,i)=>'artifacts/bosses/'+(i+1)+'.svg'), 'artifacts/audio/estacion.wav',
  ...Array.from({length:10}, (_,i) => `artifacts/audio/${String(i+1).padStart(2,'0')}.mp3`),
  'artifacts/audio/boss.mp3',
  ...['industrial','alien','finale'].map(theme=>'artifacts/audio/mutacion-'+theme+'.mp3'),
  'artifacts/trailer/estreno.mp4', 'artifacts/trailer/visor.mp4', 'artifacts/trailer/final.jpg',
  ...['anden', 'nido'].flatMap(name => ['jpg', 'mp4'].map(ext => `artifacts/cinema/${name}.${ext}`)),
  ...['Brasa', 'Tiza', 'Muro', 'Maix'].map(name => `artifacts/poses/${name}.png`)];
for (const folder of ['arsenal', 'centinela']) {
  const dir = `artifacts/estacion/${folder}`;
  for (const file of await readdir(dir)) if (file.endsWith('.png')) files.push(`${dir}/${file}`);
}
for (const file of files) {
  await mkdir(dirname(`dist/${file}`), { recursive: true });
  await copyFile(file, `dist/${file}`);
}
// Browsers may keep old styles or modules after an update. One mark per build keeps them all from the same version.
const sources = [];
for (const dir of ['src', 'src/stages', 'src/foes']) {
  for (const file of (await readdir(dir)).sort()) if (file.endsWith('.ts')) sources.push(`${dir}/${file}`);
}
const digest = createHash('sha256');
for (const file of ['index.html', ...files.filter(f => f.endsWith('.css')), ...sources]) digest.update(await readFile(file));
const mark = '?v=' + digest.digest('hex').slice(0, 10);
const stamp = text => text.replace(/((?:from\s*|import\s*\(?\s*|src=|href=)['"](?:\.{0,2}\/)?[\w./-]+\.(?:js|css))(['"])/g, `$1${mark}$2`);
await writeFile('dist/index.html', stamp(await readFile('index.html', 'utf8')));
await writeFile('dist/bestiario.html', stamp(await readFile('artifacts/pruebas/bestiario.html', 'utf8')));
for (const dir of ['src', 'src/stages', 'src/foes']) {
  await mkdir(`dist/${dir}`, { recursive: true });
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.ts')) continue;
    if (dir === 'src' && experimental.has(file.slice(0, -3))) continue;
    const source = await readFile(`${dir}/${file}`, 'utf8');
    const js = stamp(stripTypeScriptTypes(source).replace(/(from\s+['"]\.\.?\/[^'"]+)\.ts(['"])/g, '$1.js$2'));
    await writeFile(`dist/${dir}/${file.slice(0, -3)}.js`, js);
  }
}
