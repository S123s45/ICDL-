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

// 2. Bundle React app as a single compact file://-compatible classic IIFE script via esbuild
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
  target: ['es2018'],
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

const earlyHeadGuard = `<script>(function(){if(window.__ICDL_EARLY_SHIELD__)return;window.__ICDL_EARLY_SHIELD__=true;function r(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){var a=Object.keys(d);return i>=0&&i<a.length?a[i]:null},get length(){return Object.keys(d).length}}}function s(n){try{var o=window[n];if(!o)throw 0;var p="__icdl_probe__";o.setItem(p,"1");o.removeItem(p)}catch(e){try{var m=r();Object.defineProperty(window,n,{configurable:true,enumerable:true,get:function(){return m}})}catch(e2){}}}s("localStorage");s("sessionStorage");try{var i=window.indexedDB;void i}catch(e){try{Object.defineProperty(window,"indexedDB",{configurable:true,get:function(){return undefined}})}catch(e2){}}function ig(v){var t=String(v||"").trim();return t==="Script error."||t==="Script error"}function show(t,d){try{var id="__icdl_fatal_error_overlay__";var go=function(){var p=document.body||document.documentElement;if(!p)return;var el=document.getElementById(id);if(!el){el=document.createElement("div");el.id=id;el.setAttribute("dir","rtl");el.style.cssText="position:fixed;top:12px;left:12px;right:12px;z-index:2147483647;background:#fef2f2;border:2px solid #dc2626;color:#7f1d1d;border-radius:12px;padding:14px 16px;font-family:Vazirmatn,Tahoma,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,0.22);max-height:70vh;overflow:auto";p.appendChild(el)}el.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px"><strong style="font-size:14px;color:#991b1b">'+t+'</strong><div style="display:flex;gap:6px"><button onclick="location.reload()" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:11px;cursor:pointer">تازه‌سازی</button><button onclick="var x=document.getElementById(\\''+id+'\\');if(x)x.remove()" style="background:#fff;color:#7f1d1d;border:1px solid #fca5a5;border-radius:6px;padding:4px 10px;font-size:11px;cursor:pointer">بستن</button></div></div><pre dir="ltr" style="margin:0;white-space:pre-wrap;word-break:break-word;font-size:11px;line-height:1.5;background:#fff;border:1px solid #fecaca;border-radius:8px;padding:8px;color:#450a0a">'+String(d||"Unknown error").replace(/[&<>]/g,function(c){return c==="&"?"&amp;":c==="<"?"&lt;":"&gt;"})+"</pre>"};if(document.body)go();else document.addEventListener("DOMContentLoaded",go,{once:true})}catch(e){}}window.onerror=function(m,u,l,c,e){if(ig(m)||(e&&ig(e.message)))return true;var x=String(m||"Unknown error");if(u)x+="\\nFile: "+u+(l?":"+l+(c?":"+c:""):"");if(e&&e.stack)x+="\\n"+e.stack;show("خطای اجرای برنامه (گزارش خودکار)",x);return false};window.onunhandledrejection=function(ev){var q=ev&&ev.reason;var rm=q?(q.message||String(q)):"";if(ig(rm)){if(ev&&ev.preventDefault)ev.preventDefault();return}show("خطای عملیات ناهمگام (Promise Rejection)",q?(q.stack||q.message||String(q)):"Unhandled Promise Rejection")}})();</script>`;

const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"/>${earlyHeadGuard}<meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>آکادمی هوشمند ICDL (نسخه کامل تک‌فایل آفلاین)</title><style>${cssContent}body{font-family:'Vazirmatn',Tahoma,system-ui,-apple-system,'Segoe UI',sans-serif}</style></head><body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased"><div id="root"></div><script>${jsContent}</script></body></html>`;

fs.writeFileSync(path.join(rootDir, 'public', 'ICDL-Academy-Offline.html'), html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built public/ICDL-Academy-Offline.html (${kb} KB) successfully.`);
