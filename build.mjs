import { stripTypeScriptTypes } from 'node:module';
import { mkdir, readFile, writeFile, copyFile, readdir, lstat, rm } from 'node:fs/promises';
import { recordings } from './src/voices.ts';
import { memoryFiles } from './src/memories.ts';
import { dirname } from 'node:path';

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
await copyFile('artifacts/pruebas/bestiario.html','dist/bestiario.html');
for (const dir of ['src', 'src/stages', 'src/foes']) {
  await mkdir(`dist/${dir}`, { recursive: true });
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.ts')) continue;
    if (dir === 'src' && experimental.has(file.slice(0, -3))) continue;
    const source = await readFile(`${dir}/${file}`, 'utf8');
    const js = stripTypeScriptTypes(source).replace(/(from\s+['"]\.\.?\/[^'"]+)\.ts(['"])/g, '$1.js$2');
    await writeFile(`dist/${dir}/${file.slice(0, -3)}.js`, js);
  }
}
