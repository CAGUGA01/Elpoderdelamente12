// build.mjs — ensambla index.html (autocontenido) a partir de src/
// Uso:  node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('.', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

const template = read('./src/template.html');
const styles = read('./src/styles.css');
const engine = read('./src/engine.js');
const app = read('./src/app.js');

for (const [name, code] of [['engine.js', engine], ['app.js', app]]) {
  if (/<\/script/i.test(code)) throw new Error(`${name} contiene "</script" — rompería el HTML`);
}

const once = (hay, needle, repl, label) => {
  const i = hay.indexOf(needle);
  if (i < 0) throw new Error(`marcador no encontrado: ${needle}`);
  if (hay.indexOf(needle, i + 1) >= 0) throw new Error(`marcador duplicado: ${needle}`);
  return hay.slice(0, i) + repl + hay.slice(i + needle.length);
};

let out = template;
out = once(out, '/*__STYLES__*/', styles, 'styles');
out = once(out, '/*__ENGINE__*/', engine, 'engine');
out = once(out, '/*__APP__*/', app, 'app');

writeFileSync(new URL('./index.html', root), out, 'utf8');
console.log(`index.html escrito: ${(out.length / 1024).toFixed(1)} kB`);
