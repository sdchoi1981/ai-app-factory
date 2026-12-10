import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {readStore} from './photo-store.mjs';

const root=mkdtempSync(join(tmpdir(),'snakekit-store-test-'));
try {
 const dir=join(root,'store'), assets=join(root,'assets');
 mkdirSync(join(assets,'species-photos'),{recursive:true});
 const catalog=Array.from({length:500},(_,i)=>({id:'snake-'+i,scientific:'Fixture species-'+i}));
 // Synthetic marker bytes exercise storage and hash validation only; CI decodes real JPEGs.
 const jpeg=Buffer.alloc(600,1);jpeg[0]=255;jpeg[1]=216;jpeg[598]=255;jpeg[599]=217;
 const curated=Object.fromEntries(catalog.slice(0,6).map(s=>[s.id,{data:'data:image/jpeg;base64,'+jpeg.toString('base64'),credit:'Fixture'}]));
 function photo(i,source,byte=1){
  const id=catalog[i].id, data='species-photos/'+id+'.jpg';
  const bytes=Buffer.from(jpeg);bytes[10]=byte;writeFileSync(join(assets,data),bytes);
  return [id,{data,scientific:catalog[i].scientific,source,license:'https://creativecommons.org/licenses/by/4.0/',credit:'Fixture',sha256:createHash('sha256').update(bytes).digest('hex')}];
 }
 function importPhotos(items,success=true){
  const html='const SNAKES='+JSON.stringify(catalog)+';\nconst PHOTO_DATA='+JSON.stringify(curated)+';\nconst EXTRA_PHOTO_DATA='+JSON.stringify(Object.fromEntries(items))+';\n';
  writeFileSync(join(assets,'index.html'),html);
  const r=spawnSync(process.execPath,['photo-store.mjs','import',dir,assets],{encoding:'utf8'});
  assert.equal(r.status===0,success,r.stderr||r.stdout);
 }
 importPhotos([photo(6,'https://example.test/6')]);
 const first=readStore(dir).extra['snake-6'];
 importPhotos([photo(6,'https://example.test/replacement',2),photo(7,'https://example.test/7'),photo(8,'https://example.test/6')]);
 const next=readStore(dir);
 assert.deepEqual(next.extra['snake-6'],first);
 assert.deepEqual(Object.keys(next.extra).sort(),['snake-6','snake-7']);
 assert.equal(JSON.parse(readFileSync(join(dir,'coverage.json'),'utf8')).photographed,8);
 const corrupt=photo(9,'https://example.test/9');corrupt[1].sha256='bad';
 importPhotos([corrupt],false);
 assert.deepEqual(readStore(dir).extra,next.extra);
 console.log('Photo store: import, append-only merge, duplicate source rejection and hash validation passed');
}finally{rmSync(root,{recursive:true,force:true})}
