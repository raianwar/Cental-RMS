import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcPublic = path.join(__dirname, 'public');
const outPublic = path.join(__dirname, 'dist_web', 'public');
const tempCombined = path.join(__dirname, 'dist_web', '_combined_app.js');

const guardCode = `(function(){
  'use strict';
  var overlayId='scadaInspectGuard';
  var styleTag='scada-inspect-blur';
  function ensureOverlay(){
    var ov=document.getElementById(overlayId);
    if(ov)return ov;
    ov=document.createElement('div');
    ov.id=overlayId;
    ov.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(9,13,22,0.97);color:#f1f5f9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;';
    var box=document.createElement('div');
    box.style.cssText='max-width:460px;border:1px solid rgba(239,68,68,0.45);background:rgba(15,23,42,0.95);border-radius:14px;padding:28px 32px;box-shadow:0 20px 60px rgba(0,0,0,0.65);';
    var h=document.createElement('h2');
    h.textContent='Akses Developer Tools Dinonaktifkan';
    h.style.cssText='margin:0 0 10px 0;font-size:20px;color:#f87171;';
    var p=document.createElement('p');
    p.textContent='Sistem SCADA PLTS Terproteksi. Tutup Developer Tools lalu muat ulang halaman untuk melanjutkan.';
    p.style.cssText='margin:0;font-size:14px;line-height:1.5;color:#cbd5e1;';
    box.appendChild(h);
    box.appendChild(p);
    ov.appendChild(box);
    return ov;
  }
  function setLocked(locked){
    var m=document.querySelector('main');
    var ov=document.getElementById(overlayId);
    if(locked){
      if(m){m.style.filter='blur(18px)';m.style.visibility='hidden';}
      if(!ov){ov=ensureOverlay();if(document.body)document.body.appendChild(ov);}
      else{ov.style.display='flex';}
      document.documentElement.setAttribute('data-guard',styleTag);
    }else{
      if(m){m.style.filter='';m.style.visibility='';}
      if(ov){ov.style.display='none';}
      document.documentElement.removeAttribute('data-guard');
    }
  }
  document.addEventListener('contextmenu',function(e){e.preventDefault();},true);
  document.addEventListener('keydown',function(e){
    var k=(e.key||'').toUpperCase();
    var ctrl=e.ctrlKey||e.metaKey;
    if(
      k==='F12'||
      (e.ctrlKey&&e.shiftKey&&(k==='I'||k==='J'||k==='C'))||
      (e.metaKey&&e.altKey&&(k==='I'||k==='J'||k==='C'||k==='U'))||
      (ctrl&&(k==='U'||k==='S'))
    ){
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  },true);
  var noop=function(){};
  ['log','info','debug','warn','table','dir'].forEach(function(fn){
    try{if(window.console&&window.console[fn])window.console[fn]=noop;}catch(_){}
  });
  function checkDevTools(){
    var t0=performance.now();
    debugger;
    var dt=performance.now()-t0;
    if(dt>100){setLocked(true);}else{setLocked(false);}
  }
  setInterval(checkDevTools,1200);
})();\n`;

fs.rmSync(path.join(__dirname, 'dist_web'), { recursive: true, force: true });
fs.mkdirSync(outPublic, { recursive: true });

// Copy static assets and styles.css
fs.cpSync(path.join(srcPublic, 'assets'), path.join(outPublic, 'assets'), { recursive: true });
fs.copyFileSync(path.join(srcPublic, 'styles.css'), path.join(outPublic, 'styles.css'));

// Protect index.html: strip comments and disable text selection outside inputs
let html = fs.readFileSync(path.join(srcPublic, 'index.html'), 'utf8');
html = html.replace(/<!--[\s\S]*?-->/g, '');
const userSelectStyle = '<style>body{-webkit-user-select:none;user-select:none;}input,select,textarea{-webkit-user-select:text;user-select:text;}</style>';
if (html.includes('</head>')) {
  html = html.replace('</head>', `  ${userSelectStyle}\n</head>`);
} else {
  html = `${userSelectStyle}\n${html}`;
}
fs.writeFileSync(path.join(outPublic, 'index.html'), html, 'utf8');

// Combine guard + app.js and obfuscate
const appSrc = fs.readFileSync(path.join(srcPublic, 'app.js'), 'utf8');
fs.writeFileSync(tempCombined, guardCode + '\n' + appSrc, 'utf8');

const outAppJs = path.join(outPublic, 'app.js');
const tempCombinedRel = path.join('dist_web', '_combined_app.js');
const outAppJsRel = path.join('dist_web', 'public', 'app.js');
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

execFileSync(
  npxCmd,
  [
    '--yes',
    'javascript-obfuscator',
    tempCombinedRel,
    '--output',
    outAppJsRel,
    '--compact',
    'true',
    '--control-flow-flattening',
    'true',
    '--control-flow-flattening-threshold',
    '0.5',
    '--dead-code-injection',
    'false',
    '--string-array',
    'true',
    '--string-array-encoding',
    'base64',
    '--string-array-threshold',
    '0.75',
    '--disable-console-output',
    'true',
    '--self-defending',
    'true',
    '--rename-globals',
    'false',
  ],
  { cwd: __dirname, stdio: 'inherit', shell: process.platform === 'win32' }
);

fs.rmSync(tempCombined, { force: true });

// Syntax verify
execFileSync(process.execPath, ['--check', outAppJs], { stdio: 'inherit' });

const stat = fs.statSync(outAppJs);
const htmlStat = fs.statSync(path.join(outPublic, 'index.html'));
console.log(`Protected build complete:`);
console.log(`  index.html: ${htmlStat.size} bytes`);
console.log(`  app.js:     ${stat.size} bytes (syntax verified)`);
