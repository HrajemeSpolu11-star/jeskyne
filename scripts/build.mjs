import {mkdir,cp,rm,writeFile} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist/vendor',{recursive:true});
for(const p of ['index.html','style.css','src'])await cp(p,'dist/'+p,{recursive:true});
await cp('node_modules/three/build','dist/vendor/three',{recursive:true});
await cp('node_modules/three/LICENSE','dist/vendor/THREE-LICENSE.txt');
const {readFile}=await import('node:fs/promises');
for(const p of ['main.js','art.js','materials.js']){const path='dist/src/'+p;await writeFile(path,(await readFile(path,'utf8')).replace("from 'three'","from '../vendor/three/three.module.js'"));}
await mkdir('dist/vendor/addons',{recursive:true});
for(const p of ['loaders','utils','libs'])await cp('node_modules/three/examples/jsm/'+p,'dist/vendor/addons/'+p,{recursive:true});
await import('./fetch-materials.mjs');
await import('./fetch-horror-assets.mjs');
console.log('Build ready: dist/');
