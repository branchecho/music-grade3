import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173'],{stdio:'ignore'});
try{let ready=false;for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:5173/music-grade3/');if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}if(!ready)throw Error('Vite failed to start');const test=spawn(process.execPath,['tests/browser.mjs'],{stdio:'inherit',env:process.env});const code=await new Promise(res=>test.on('exit',res));process.exitCode=code??1;}finally{server.kill();}
