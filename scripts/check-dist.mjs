import fs from 'node:fs';
import path from 'node:path';
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);}
for(const f of walk('dist')){if(/sources|backup|\.pdf$|\.png$|\.jpe?g$|\.env/i.test(f))throw Error('Unexpected protected or private artifact: '+f);}
console.log('PASS: deployment has no scans, sources, backups or environment files.');
