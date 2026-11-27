import fs from 'node:fs';
import path from 'node:path';
import { transformSync } from 'esbuild';
const root = process.cwd();
const dist = path.join(root, 'dist');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
// RAF fotografije i logotipi (public/raf) postaju data: adrese, pa offline HTML
// prikazuje slike i kada se kopira sam, bez foldera raf/.
const inlineRafAssets = code => code.replace(/\.\/raf\/[a-z0-9-]+\.(?:jpg|svg)/g, ref => {
  const mime = ref.endsWith('.svg') ? 'image/svg+xml' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(path.join(dist, ref.slice(2))).toString('base64')}`;
});
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_, file) => {
  const js = inlineRafAssets(fs.readFileSync(path.join(dist, file.replace(/^\.\//, '')), 'utf8'));
  const code = transformSync(js, { format: 'iife', minify: true }).code.replace(/<\/script/gi, '<\\/script');
  return `<script defer>${code}</script>`;
});
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, file) => {
  const stylesheetPath = path.join(dist, file.replace(/^\.\//, ''));
  let css = fs.readFileSync(stylesheetPath, 'utf8');
  css = css.replace(/url\((?:["']([^"']+)["']|([^)]*))\)/g, (match, quoted, bare) => {
    const url = (quoted ?? bare).trim();
    if (!/\.(ttf|woff2?)(?:\?.*)?$/i.test(url) || /^(data:|https?:)/i.test(url)) return match;
    const asset = url.startsWith('/') ? path.join(dist, url.slice(1)) : path.resolve(path.dirname(stylesheetPath), url);
    const relative = path.relative(dist, asset);
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Font asset must stay inside dist');
    const mime = url.endsWith('.ttf') ? 'font/ttf' : url.endsWith('.woff2') ? 'font/woff2' : 'font/woff';
    return `url("data:${mime};base64,${fs.readFileSync(asset).toString('base64')}")`;
  });
  return `<style>${css}</style>`;
});
// Keep the font license inside the standalone HTML, even when copied alone.
const fontLicense = fs.readFileSync(path.join(root, 'public/fonts/OFL.txt'), 'utf8').replace(/<\/script/gi, '<\\/script');
html = html.replace('</head>', () => `<script type="text/plain" id="raf-font-license">${fontLicense}</script>\n</head>`);
const icon = fs.readFileSync(path.join(root, 'public/favicon.svg'), 'utf8');
html = html.replace('href="./favicon.svg"', `href="data:image/svg+xml,${encodeURIComponent(icon)}"`);
// Inline scripts execute immediately, so place them after the React root.
const scripts = html.match(/<script defer>[\s\S]*?<\/script>/g) ?? [];
html = html.replace(/<script defer>[\s\S]*?<\/script>/g, '').replace('</body>', () => `${scripts.join('')}\n</body>`);
const out = path.resolve(root, '../ISPORUKA');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'RAF_Cyber_Lab_OFFLINE.html'), html);
for (const file of ['RAF_Cyber_Lab.pptx', 'RAF_Cyber_Lab_50_min.pptx', 'RAF_Cyber_Lab_VELIKI_FONT.pptx', 'RAF_Cyber_Lab_50_min_VELIKI_FONT.pptx', 'VODIC_ZA_PREDAVACA.md', 'TRANSKRIPT_PREDAVACA.md', 'IZVORI_SAVREMENE_PRETNJE.md', 'TEORIJA_NAPADA.md', 'VIBE_CODING.md']) {
  const source = path.join(root, 'public', file), destination = path.join(out, file);
  if (!fs.existsSync(destination) || !fs.readFileSync(source).equals(fs.readFileSync(destination))) fs.copyFileSync(source, destination);
}
fs.copyFileSync(path.resolve(root, '../PRIJAVA_PREDAVANJA.md'), path.join(out, 'PRIJAVA_PREDAVANJA.md'));
console.log('ISPORUKA: self-contained app with embedded Roboto, original and large-font PowerPoint copies, guides and abstract.');
