// Junta fonte/pagina.html + fonte/*.js + three.js + fonte pixelada em um único jogo.html
import { build } from 'esbuild';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const r = await build({
  entryPoints: ['fonte/jogo.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', charset: 'utf8', write: false,
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const woff = fs.readFileSync('node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2').toString('base64');
const fonte = `/* Jersey 10, SIL Open Font License 1.1 */@font-face{font-family:"Jersey 10";size-adjust:122%;src:url(data:font/woff2;base64,${woff}) format("woff2")}`;
const html = fs.readFileSync('fonte/pagina.html', 'utf8').replaceAll('\r\n', '\n').replace('/*FONTE*/', () => fonte).replace('/*JOGO*/', () => js);
fs.writeFileSync('jogo.html', html);
console.log(`jogo.html gerado (${Math.round(html.length / 1024)} KB)`);
