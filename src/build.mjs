import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Inline OFL-1.1 open-source WOFF2 fonts as base64 @font-face rules so the UI
// stays 100% offline under strict default-src 'none' CSP (zero external requests).
const BUNDLED_FONTS = [
  { pkg: 'inter', family: 'ATC Inter', prefix: 'inter-latin' },
  { pkg: 'plus-jakarta-sans', family: 'ATC Plus Jakarta Sans', prefix: 'plus-jakarta-sans-latin' },
  { pkg: 'ibm-plex-sans', family: 'ATC IBM Plex Sans', prefix: 'ibm-plex-sans-latin' },
  { pkg: 'jetbrains-mono', family: 'ATC JetBrains Mono', prefix: 'jetbrains-mono-latin' },
];
const BUNDLED_WEIGHTS = [400, 500, 600];

function buildBundledFontCss() {
  const blocks = [];
  for (const font of BUNDLED_FONTS) {
    for (const weight of BUNDLED_WEIGHTS) {
      const woffPath = path.join(
        ROOT,
        'node_modules',
        '@fontsource',
        font.pkg,
        'files',
        `${font.prefix}-${weight}-normal.woff2`
      );
      if (!fs.existsSync(woffPath)) {
        throw new Error(`Missing bundled font file: ${woffPath}`);
      }
      const b64 = fs.readFileSync(woffPath).toString('base64');
      blocks.push(
        `@font-face{font-family:'${font.family}';font-style:normal;font-weight:${weight};font-display:swap;src:url('data:font/woff2;base64,${b64}') format('woff2');}`
      );
    }
  }
  return blocks.join('\n');
}

async function build() {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'app.mjs')],
    bundle: true,
    format: 'esm',
    minify: true,
    target: ['es2022'],
    write: false,
  });

  const jsCode = result.outputFiles[0].text;
  const fontCss = buildBundledFontCss();
  const cssCode = fs.readFileSync(path.join(ROOT, 'src', 'styles.css'), 'utf8');

  const safeJs = jsCode.replace(/<\/script>/gi, '<\\/script>');
  const html = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Antigravity Token &amp; Cache</title>
  <style>${fontCss}\n${cssCode}</style>
</head>
<body>
  <div id="app"></div>
  <script type="module">${safeJs}</script>
</body>
</html>
`;

  const outDir = path.join(ROOT, 'dist');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'app.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Built ${outPath} (${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB)`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
