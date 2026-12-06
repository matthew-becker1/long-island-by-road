// Builds public/index.html from src/: the page shell with the map data, shield symbols and app inlined.
// No dependencies. Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const html = read('./src/shell.html')
  .replace('__MAP__', () => read('./src/map.json').trim())
  .replace('__INST__', () => read('./src/inst.json').trim())
  .replace('__SYMS__', () => JSON.stringify(read('./src/symbols.svgfrag')))
  .replace('__APP__', () => read('./src/app.js'));
for (const token of ['__MAP__', '__INST__', '__SYMS__', '__APP__']) if (html.includes(token)) throw new Error(`build: ${token} was not replaced`);
mkdirSync(new URL('./public/', import.meta.url), { recursive: true });
writeFileSync(new URL('./public/index.html', import.meta.url), html);
console.log(`public/index.html  ${(html.length / 1024).toFixed(0)} KB`);
