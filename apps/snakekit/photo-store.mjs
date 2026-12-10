import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const appAssets = new URL('app/src/main/assets/', import.meta.url);
const sha = b => createHash('sha256').update(b).digest('hex');
const jpeg = b => {if(b.length<512||b[0]!==255||b[1]!==216||b.at(-2)!==255||b.at(-1)!==217)throw Error('Invalid JPEG');return b};
const idOK = id => /^[a-z0-9-]+$/.test(id);
const parseHTML = (html,key) => {
 const start=html.indexOf('const '+key+'=');
 if(start<0)throw Error('Missing '+key);
 const end=html.indexOf(';\n',start);
 if(end<0)throw Error('Missing end '+key);
 return JSON.parse(html.slice(start+('const '+key+'=').length,end));
};
function validateCatalog(catalog){
 if(!Array.isArray(catalog)||catalog.length!==500||new Set(catalog.map(s=>s.id)).size!==500||new Set(catalog.map(s=>s.scientific)).size!==500||catalog.some(s=>!idOK(s.id)||typeof s.scientific!=='string'))throw Error('Expected 500 unique catalog species');
}
function verify(snapshot,dir){
 const {catalog,curated,extra}=snapshot;
 validateCatalog(catalog);
 const byId=new Map(catalog.map(s=>[s.id,s]));
 if(Object.keys(curated).length!==6)throw Error('Missing six curated photos');
 for(const [id,p] of Object.entries(curated)){
  if(!byId.has(id)||!p.credit||!p.data.startsWith('data:image/jpeg;base64,'))throw Error('Invalid curated photo '+id);
  jpeg(Buffer.from(p.data.split(',')[1],'base64'));
 }
 const sources=new Set();
 for(const [id,p] of Object.entries(extra)){
  if(!idOK(id)||!byId.has(id)||curated[id]||p.scientific!==byId.get(id).scientific||p.data!=='species-photos/'+id+'.jpg'||!p.credit||!p.source||!p.license?.startsWith('https://creativecommons.org/')||sources.has(p.source))throw Error('Invalid photo metadata '+id);
  sources.add(p.source);
  const bytes=jpeg(readFileSync(join(dir,p.data)));
  if(sha(bytes)!==p.sha256)throw Error('Photo hash mismatch '+id);
 }
 return snapshot;
}
export function readStore(dir){
 return verify(JSON.parse(readFileSync(join(dir,'snapshot.json'),'utf8')),dir);
}
function coverage(s){
 const missing=s.catalog.filter(x=>!s.curated[x.id]&&!s.extra[x.id]).map(({id,scientific})=>({id,scientific}));
 return {total:s.catalog.length,photographed:s.catalog.length-missing.length,curated:Object.keys(s.curated).length,missing};
}
function replaceConst(html,key,value){
 const start=html.indexOf('const '+key+'='),end=html.indexOf(';\n',start);
 if(start<0||end<0)throw Error('Missing '+key);
 return html.slice(0,start)+'const '+key+'='+JSON.stringify(value).replaceAll('<','\\u003c')+html.slice(end);
}
export function applyCatalog(snapshot){
 const file=new URL('index.html',appAssets),html=readFileSync(file,'utf8');
 const current=parseHTML(html,'SNAKES'),stored=new Map(snapshot.catalog.map(x=>[x.id,x]));
 // Keep editorial updates to the 100 seed entries, but never silently change photo identity.
 if(current.some(x=>!stored.has(x.id)||stored.get(x.id).scientific!==x.scientific))throw Error('Catalog identity changed; explicitly migrate the photo store');
 const edits=new Map(current.map(x=>[x.id,x]));
 writeFileSync(file,replaceConst(html,'SNAKES',snapshot.catalog.map(x=>edits.get(x.id)||x)));
}
function apply(dir){
 const s=readStore(dir);applyCatalog(s);
 const file=new URL('index.html',appAssets);
 let html=readFileSync(file,'utf8');
 html=replaceConst(replaceConst(html,'PHOTO_DATA',s.curated),'EXTRA_PHOTO_DATA',s.extra);
 mkdirSync(new URL('species-photos/',appAssets),{recursive:true});
 for(const p of Object.values(s.extra))copyFileSync(join(dir,p.data),new URL(p.data,appAssets));
 writeFileSync(file,html);
 const c=coverage(s);
 writeFileSync(new URL('photo-coverage.json',appAssets),JSON.stringify(c,null,2));
 if(c.photographed<249)throw Error('Stored preview below 249 photos');
 console.log('Stored offline photo coverage '+c.photographed+'/'+c.total);
}
function importAssets(assets,dir){
 const html=readFileSync(join(assets,'index.html'),'utf8');
 const incoming=verify({catalog:parseHTML(html,'SNAKES'),curated:parseHTML(html,'PHOTO_DATA'),extra:parseHTML(html,'EXTRA_PHOTO_DATA')},assets);
 const old=existsSync(join(dir,'snapshot.json'))?readStore(dir):null;
 const result=old||{catalog:incoming.catalog,curated:incoming.curated,extra:{}};
 const catalog=new Map(result.catalog.map(x=>[x.id,x]));
 const used=new Set(Object.values(result.extra).map(p=>p.source));
 mkdirSync(join(dir,'species-photos'),{recursive:true});
 for(const [id,p] of Object.entries(incoming.extra)){
  if(result.curated[id]||result.extra[id]||catalog.get(id)?.scientific!==p.scientific||used.has(p.source))continue;
  copyFileSync(join(assets,p.data),join(dir,p.data));
  result.extra[id]=p;used.add(p.source);
 }
 verify(result,dir);
 writeFileSync(join(dir,'snapshot.json'),JSON.stringify(result,null,2)+'\n');
 const c=coverage(result);
 writeFileSync(join(dir,'coverage.json'),JSON.stringify(c,null,2)+'\n');
 console.log('Persistent photo coverage '+c.photographed+'/'+c.total);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [action,dir,assets]=process.argv.slice(2);
 if(!dir)throw Error('Usage: photo-store.mjs apply|catalog|import <store> [assets]');
 if(action==='apply')apply(dir);
 else if(action==='catalog')applyCatalog(readStore(dir));
 else if(action==='import'&&assets)importAssets(assets,dir);
 else throw Error('Unknown photo store action');
}
