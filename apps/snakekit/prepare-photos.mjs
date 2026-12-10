import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { readStore } from './photo-store.mjs';
const storeDir=process.argv[2];
if(!storeDir)throw Error('Photo collection requires a persistent store directory');
const cached=readStore(storeDir);
const root=new URL('./',import.meta.url);
const photos=JSON.parse(readFileSync(new URL('photos.json',root),'utf8'));
const htmlPath=new URL('app/src/main/assets/index.html',root);
const html=readFileSync(htmlPath,'utf8');
const entries=JSON.parse(html.match(/const SNAKES=(\[.*?\]);\nconst GROUPS/s)[1]);
if(entries.length!==500)throw Error('SnakeKit photo edition requires exactly 500 catalog species');
const data={...cached.curated};
const headers={'User-Agent':'SnakeKit educational offline photo build (https://github.com/sdchoi1981/ai-app-factory)'};
async function get(url,host){
 const u=new URL(url);
 if(u.protocol!=='https:'||u.hostname!==host)throw Error('Unapproved image host');
 const response=await fetch(u,{headers,redirect:'error',signal:AbortSignal.timeout(40000)});
 if(!response.ok)throw Error('HTTP '+response.status+' for '+u.pathname);
 return response;
}
for(const p of photos){
 if(!entries.some(s=>s.id===p.id))throw Error('Unexpected photo ID');
 if(data[p.id])continue;
 const url=new URL('https://commons.wikimedia.org/w/api.php');
 url.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',titles:'File:'+p.title,prop:'imageinfo',iiprop:'url|mime|size|sha1|timestamp|extmetadata',iilimit:'1'});
 const j=await(await get(url,'commons.wikimedia.org')).json();
 const info=j.query?.pages?.[0]?.imageinfo?.[0];
 if(!info||info.mime!=='image/jpeg'||info.size>2000000||info.extmetadata?.LicenseShortName?.value!==p.license||info.timestamp.slice(0,16)!==p.timestamp.slice(0,16))throw Error('Photo source changed: '+p.title);
 const bytes=Buffer.from(await(await get(info.url,'upload.wikimedia.org')).arrayBuffer());
 const hash=createHash('sha1').update(bytes).digest('hex');
 const apiHash=BigInt('0x'+hash).toString(36).padStart(31,'0');
 if(bytes.length!==info.size||bytes[0]!==255||bytes[1]!==216||(info.sha1!==apiHash&&info.sha1!==hash)||(p.sha1&&p.sha1!==hash))throw Error('Photo integrity failure: '+p.title);
 const source='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.title.replaceAll(' ','_'));
 data[p.id]={data:'data:image/jpeg;base64,'+bytes.toString('base64'),credit:p.author+' · '+p.license+' · Wikimedia Commons · '+source+' · '+p.licenseUrl};
 console.log('Verified '+p.id+' '+hash);
}

const assets=new URL('app/src/main/assets/species-photos/',root);
mkdirSync(assets,{recursive:true});
const extra={...cached.extra};
for(const p of Object.values(extra))copyFileSync(join(storeDir,p.data),new URL(p.data,new URL('app/src/main/assets/',root)));
const licenses={'cc0':'https://creativecommons.org/publicdomain/zero/1.0/','cc-by':'https://creativecommons.org/licenses/by/4.0/','cc-by-sa':'https://creativecommons.org/licenses/by-sa/4.0/'};
const natHosts=['inaturalist-open-data.s3.amazonaws.com','static.inaturalist.org'];
const commonsLicenses=new Map([['CC0','https://creativecommons.org/publicdomain/zero/1.0/'],...['2.0','2.5','3.0','4.0'].flatMap(v=>[['CC BY '+v,'https://creativecommons.org/licenses/by/'+v+'/'],['CC BY-SA '+v,'https://creativecommons.org/licenses/by-sa/'+v+'/']])]);
const bad=/\b(dead|roadkill|road kill|carcass|decapitated|dissection|skeleton|skull|preserved|diagram|illustration|drawing|map|range map|skin shed|shed skin|museum specimen|eggs?|feeding|prey|blood|injured|holotype)\b/i;
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,400);
const canonical=s=>String(s||'').replace(/ \([^)]*\)$/,'').trim();
const nextRequest=new Map();const deadline=Date.now()+17*60*1000;
async function request(url,hosts,limit=0){
 const u=new URL(url);if(u.protocol!=='https:'||!hosts.includes(u.hostname)||u.username||u.password)throw Error('Unapproved photo source');
 if(Date.now()>deadline)throw Error('Photo collection deadline');
 if(limit){const now=Date.now(),slot=Math.max(now,nextRequest.get(u.hostname)||0);nextRequest.set(u.hostname,slot+limit);if(slot>now)await new Promise(r=>setTimeout(r,slot-now))}
 const r=await fetch(u,{headers,redirect:'error',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HTTP '+r.status+' '+u.hostname);return r;
}
async function jpeg(url,hosts){
 const r=await request(url,hosts);if(!/^image\/jpeg\b/i.test(r.headers.get('content-type')||''))throw Error('Not a JPEG');
 const length=Number(r.headers.get('content-length'));if(length>320000)throw Error('Image too large');
 const reader=r.body.getReader(),chunks=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>320000){await reader.cancel();throw Error('Image exceeds limit')}chunks.push(Buffer.from(value))}}finally{reader.releaseLock()}
 const b=Buffer.concat(chunks);if(b.length<512||b[0]!==255||b[1]!==216||b.at(-2)!==255||b.at(-1)!==217)throw Error('Invalid JPEG');return b;
}
function acceptedNat(o,name){return o?.quality_grade==='research'&&o.taxon?.rank==='species'&&o.taxon.name===name&&o.taxon.is_active!==false&&!bad.test(String(o.description||''))&&!o.annotations?.some(a=>a.controlled_attribute_id===17&&a.controlled_value_id===19)}
async function nat(s,name){
 const q=new URL('https://api.inaturalist.org/v1/observations');q.search=new URLSearchParams({taxon_name:name,quality_grade:'research',photos:'true',photo_license:'cc0,cc-by,cc-by-sa',per_page:'30',order_by:'votes',order:'desc'});
 const j=await(await request(q,['api.inaturalist.org'],1150)).json();
 for(const o of j.results||[]){if(!acceptedNat(o,name))continue;
  for(const p of o.photos||[]){const license=licenses[p.license_code],author=clean(p.attribution);if(!license||!author||!Number.isSafeInteger(p.id)||!p.url)continue;
   let u;try{u=new URL(p.url)}catch{continue}
   if(!natHosts.includes(u.hostname)||!new RegExp('^/photos/'+p.id+'/square\\.jpe?g$','i').test(u.pathname))continue;
   for(const resolution of ['medium','small']){try{u.pathname=u.pathname.replace(/\/(?:square|medium|small)(\.jpe?g)$/i,'/'+resolution+'$1');const bytes=await jpeg(u,natHosts);const source='https://www.inaturalist.org/photos/'+p.id;return {bytes,source,license,credit:author+' · iNaturalist · '+source+' · '+license}}catch{}}
  }
 }
 return null;
}
async function commons(s,name){
 const q=new URL('https://commons.wikimedia.org/w/api.php');q.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',generator:'categorymembers',gcmtitle:'Category:'+name,gcmtype:'file',gcmlimit:'35',prop:'imageinfo',iiprop:'url|mime|size|extmetadata',iiurlwidth:'500',iiextmetadatafilter:'Artist|LicenseShortName|Categories|ImageDescription'});
 const j=await(await request(q,['commons.wikimedia.org'],1100)).json();
 for(const p of j.query?.pages||[]){const i=p.imageinfo?.[0],m=i?.extmetadata,title=String(p.title||'');if(!i||i.mime!=='image/jpeg'||bad.test(title+' '+clean(m?.ImageDescription?.value))||!String(m?.Categories?.value||'').split('|').some(c=>c.trim().replaceAll('_',' ')===name)||!(title+' '+clean(m?.ImageDescription?.value)).toLowerCase().replaceAll('_',' ').includes(name.toLowerCase()))continue;
  const author=clean(m.Artist?.value),license=commonsLicenses.get(m.LicenseShortName?.value);if(!author||!license)continue;
  try{const bytes=await jpeg(i.size<=320000?i.url:i.thumburl,['upload.wikimedia.org']);const source='https://commons.wikimedia.org/wiki/'+encodeURIComponent(title.replaceAll(' ','_'));return {bytes,source,license,credit:author+' · '+m.LicenseShortName.value+' · Wikimedia Commons · '+source+' · '+license}}catch{}
 }
 return null;
}
async function gbif(s,name){
 const q=new URL('https://api.gbif.org/v1/occurrence/search');q.search=new URLSearchParams({scientificName:name,mediaType:'StillImage',basisOfRecord:'HUMAN_OBSERVATION',limit:'30'});
 const j=await(await request(q,['api.gbif.org'],500)).json();
 for(const o of j.results||[]){
  if(o.species!==name||o.taxonRank!=='SPECIES'||o.occurrenceStatus!=='PRESENT'||o.basisOfRecord!=='HUMAN_OBSERVATION'||bad.test(String(o.occurrenceRemarks||'')+' '+String(o.lifeStage||'')))continue;
  for(const m of o.media||[]){
   if(m.type!=='StillImage'||!m.identifier||!m.license||bad.test(String(m.title||'')+' '+String(m.description||'')))continue;
   const license=String(m.license).replace(/^http:/,'https:').replace(/\/legalcode$/,'/').replace(/\/?$/,'/');
   if(![...commonsLicenses.values()].includes(license))continue;
   const author=clean(m.creator||m.rightsHolder);if(!author||!Number.isSafeInteger(o.key))continue;
   let u;try{u=new URL(m.identifier)}catch{continue}
   if(!natHosts.includes(u.hostname)&&u.hostname!=='upload.wikimedia.org')continue;
   if(natHosts.includes(u.hostname)){if(!/^\/photos\/\d+\/(?:original|large|medium|small|square)\.jpe?g$/i.test(u.pathname))continue;u.pathname=u.pathname.replace(/\/(?:original|large|medium|small|square)(\.jpe?g)$/i,'/medium$1')}
   try{const bytes=await jpeg(u,[...natHosts,'upload.wikimedia.org']);const source='https://www.gbif.org/occurrence/'+o.key;return {bytes,source,license,credit:author+' · GBIF · '+source+' · '+license+' · '+u.href}}catch{}
  }
 }
 return null;
}
const used=new Set(Object.values(extra).map(p=>p.source));
const queue=entries.filter(s=>!data[s.id]&&!extra[s.id]);
console.log('Collecting only '+queue.length+' missing species; preserving '+(Object.keys(data).length+Object.keys(extra).length)+' stored photos');
const retry=[];
let index=0;
async function worker(){
 for(;;){const s=queue[index++];if(!s)return;
  const name=canonical(s.scientific);if(!/^[A-Z][a-z]+ [a-z][a-z-]+$/.test(name)||Date.now()>deadline)continue;
  let photo=null;try{photo=await nat(s,name)}catch(e){console.log('iNaturalist unavailable '+s.id+': '+e.message)}
  if(!photo)try{photo=await commons(s,name)}catch(e){console.log('Commons unavailable '+s.id+': '+e.message)}
  if(!photo||used.has(photo.source)){retry.push(s);continue}
  savePhoto(s,name,photo);
 }
}
function savePhoto(s,name,photo){
  used.add(photo.source);if(!/^[a-z0-9-]+$/.test(s.id))throw Error('Invalid species ID');
  const file=s.id+'.jpg',sha256=createHash('sha256').update(photo.bytes).digest('hex');
  writeFileSync(new URL(file,assets),photo.bytes);
  extra[s.id]={data:'species-photos/'+file,scientific:s.scientific,source:photo.source,license:photo.license,credit:photo.credit,sha256};
  console.log('Photo '+s.id+' '+name+' '+photo.source);
}
await Promise.all([worker(),worker(),worker()]);
console.log('First pass '+(Object.keys(data).length+Object.keys(extra).length)+'/'+entries.length+'; GBIF fallback '+retry.length);
let retryIndex=0;async function fallback(){for(;;){const s=retry[retryIndex++];if(!s||Date.now()>deadline)return;const name=canonical(s.scientific);let p=null;try{p=await gbif(s,name)}catch(e){console.log('GBIF unavailable '+s.id+': '+e.message)}if(p&&!used.has(p.source))savePhoto(s,name,p);else console.log('No verified photo '+s.id+' '+name)}}
await Promise.all([fallback(),fallback(),fallback()]);
const count=Object.keys(data).length+Object.keys(extra).length;
const missing=entries.filter(s=>!data[s.id]&&!extra[s.id]).map(s=>({id:s.id,scientific:s.scientific}));
writeFileSync(new URL('app/src/main/assets/photo-coverage.json',root),JSON.stringify({total:entries.length,photographed:count,curated:Object.keys(data).length,missing},null,2));
if(!html.includes('const PHOTO_DATA={};')||!html.includes('const EXTRA_PHOTO_DATA={};'))throw Error('Unexpected photo placeholders');
const encode=x=>JSON.stringify(x).replaceAll('<','\u005cu003c');
writeFileSync(htmlPath,html.replace('const PHOTO_DATA={};','const PHOTO_DATA='+encode(data)+';').replace('const EXTRA_PHOTO_DATA={};','const EXTRA_PHOTO_DATA='+encode(extra)+';'));
console.log('PHOTO COVERAGE '+count+'/'+entries.length+'; missing '+missing.length+'; no species substitutions');
const minimum=Object.keys(cached.curated).length+Object.keys(cached.extra).length;
if(count<minimum)throw Error('Photo preview below minimum '+minimum+'; actual '+count);
console.log('Installable photo preview: '+count+'/'+entries.length+' (partial coverage explicitly reported)');
