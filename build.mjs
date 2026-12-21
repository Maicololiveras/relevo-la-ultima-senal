import { stripTypeScriptTypes } from 'node:module';
import { mkdir, readFile, writeFile, copyFile, readdir } from 'node:fs/promises';
import { dirname } from 'node:path';

// Emit only game assets. No development tools or capture files in the browser build.
const files = ['index.html', 'game.css', 'touch.css', 'artifacts/audio/estacion.wav',
  'artifacts/trailer/relevo.mp4', 'artifacts/trailer/poster.jpg',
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
await mkdir('dist/src', { recursive: true });
for (const file of await readdir('src')) {
  if (!file.endsWith('.ts')) continue;
  const source = await readFile(`src/${file}`, 'utf8');
  const js = stripTypeScriptTypes(source).replace(/(from\s+['"]\.\/[^'"]+)\.ts(['"])/g, '$1.js$2');
  await writeFile(`dist/src/${file.slice(0, -3)}.js`, js);
}
