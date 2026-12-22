import {build, transform} from 'esbuild';
const OLD = ['chrome80', 'safari13.1', 'firefox78']; // older phones: newer syntax is rewritten for them
import fs from 'fs';
const r = await build({entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, target: OLD, supported: {destructuring: true}, legalComments: 'none'});
const js = '/* Bundles three.js, MIT License, (c) three.js authors */' + r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const f = (n, p, w) => `@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/' + p).toString('base64')}) format("woff2")}`;
const fonts = [
  f('Archivo', '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', '100 900;font-stretch:62% 125%'),
  f('JetBrains Mono', '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2', 400)].join('\n');
const poster = fs.existsSync('poster.webp') ? 'data:image/webp;base64,' + fs.readFileSync('poster.webp').toString('base64') : 'data:,';
const css = (await transform(fs.readFileSync('src/style.css', 'utf8').replace('/*POSTER*/', () => poster).replace('/*POSTER-M*/', () => 'data:image/webp;base64,' + fs.readFileSync('poster-m.webp').toString('base64')), {loader: 'css', target: OLD, minify: true})).code;
const h = fs.readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css).replace('/*APP*/', () => js)
  .replace(/src="img\/([\w-]+\.webp)"/g, (m, n) => 'src="data:image/webp;base64,' + fs.readFileSync('src/img/' + n).toString('base64') + '"');
// link preview picture: needs the full live address, so set "homepage" in package.json
const home = (JSON.parse(fs.readFileSync('package.json', 'utf8')).homepage || '').replace(/\/*$/, '/');
const share = home === '/' ? '' : `<link rel="canonical" href="${home}">\n<meta property="og:url" content="${home}">\n<meta property="og:image" content="${home}share.jpg">`;
const page = h.replace('<!--SHARE-->', () => share);
const out = process.argv[2] || 'index.html';
fs.writeFileSync(out, page);
console.log(out, Math.round(page.length / 1024) + ' KB');
