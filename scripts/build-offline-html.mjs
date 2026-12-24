import { execFileSync } from 'child_process';
import * as esbuild from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';

const rootDir = process.cwd();
const distAssetsDir = path.join(rootDir, 'dist', 'assets');

// 1. Read and minify compiled Tailwind CSS from Vite build
const cssFile = fs.readdirSync(distAssetsDir).find((f) => f.endsWith('.css'));
if (!cssFile) {
  throw new Error('Compiled CSS not found in dist/assets. Run vite build first.');
}
const rawCss = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');
const cssContent = rawCss
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{}:;,>~])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();

// Build-time image optimization plugin (keeps original high-res assets untouched)
const optimizeEmbeddedImagesPlugin = {
  name: 'optimize-embedded-images',
  setup(build) {
    build.onLoad({ filter: /\.(jpg|jpeg)$/i }, (args) => {
      let buf;
      try {
        const tmpOut = path.join(
          os.tmpdir(),
          `icdl_opt_${process.pid}_${Math.random().toString(36).slice(2)}.jpg`
        );
        execFileSync(
          'convert',
          [args.path, '-resize', '880x>', '-strip', '-interlace', 'Plane', '-quality', '76', tmpOut],
          { stdio: 'ignore' }
        );
        buf = fs.readFileSync(tmpOut);
        fs.unlinkSync(tmpOut);
      } catch {
        buf = fs.readFileSync(args.path);
      }
      const dataUrl = `data:image/jpeg;base64,${buf.toString('base64')}`;
      return {
        contents: `export default ${JSON.stringify(dataUrl)};`,
        loader: 'js',
      };
    });
  },
};

// 2. Bundle React app as a single compact file://-compatible IIFE script via esbuild
const result = await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'offline-main.tsx')],
  bundle: true,
  minify: true,
  minifyWhitespace: true,
  minifyIdentifiers: true,
  minifySyntax: true,
  charset: 'utf8',
  legalComments: 'none',
  drop: ['debugger'],
  format: 'iife',
  jsx: 'automatic',
  target: ['es2020'],
  write: false,
  plugins: [optimizeEmbeddedImagesPlugin],
  loader: {
    '.png': 'dataurl',
    '.svg': 'dataurl',
    '.webp': 'dataurl',
  },
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});

const jsContent = result.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');

const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>آکادمی هوشمند ICDL (نسخه کامل تک‌فایل آفلاین)</title><style>${cssContent}body{font-family:'Vazirmatn',Tahoma,system-ui,-apple-system,'Segoe UI',sans-serif}</style></head><body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased"><div id="root"></div><script>${jsContent}</script></body></html>`;

fs.writeFileSync(path.join(rootDir, 'public', 'ICDL-Academy-Offline.html'), html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built public/ICDL-Academy-Offline.html (${kb} KB) successfully.`);
