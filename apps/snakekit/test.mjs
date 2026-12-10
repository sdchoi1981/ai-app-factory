import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createContext,runInContext} from 'node:vm';const html=readFileSync('app/src/main/assets/index.html','utf8');const scripts=[...html.matchAll(/<script(?: id="engine")?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);assert.equal(scripts.length,2);new (await import('node:vm')).Script(scripts[1]);const ctx=createContext({});runInContext(scripts[0],ctx);const run=s=>runInContext(s,ctx);const expected=process.env.SNAKEKIT_EXTENDED==='true'?500:100;assert.equal(run('SNAKES.length'),expected);assert.equal(run('new Set(SNAKES.map(s=>s.id)).size'),expected);assert.equal(run('new Set(SNAKES.map(s=>s.scientific)).size'),expected);assert.equal(run('SNAKES.every(s=>s.ko&&s.en&&s.scientific&&s.source.startsWith("https://")&&s.fact&&GROUPS[s.group])'),true);assert.equal(run('filterSnakes("샌드 보아","all")[0].id'),'sandboa');assert.equal(run('filterSnakes("Eryx borrii","all")[0].id'),'eryx-borrii');assert.equal(run('filterSnakes("샌드보아","all").slice(0,5).every(s=>!s.basic)'),true);assert.equal(run('filterSnakes("","sea").length'),33);assert.equal(run('filterSnakes("","favorite",["death"]).length'),1);assert.equal(run('filterSnakes("","favorite",[]).length'),0);assert.equal(run('filterSnakes("Pseudocerastes","all")[0].id'),'spider');assert.equal(run('filterSnakes("zzzz","all").length'),0);for(let i=0;i<48;i++){assert.equal(run('new Set(quiz('+i+').choices.map(s=>s.id)).size'),4);assert.equal(run('quiz('+i+').choices.filter(s=>s.id===quiz('+i+').answer).length'),1)}assert.equal(run('venomLabel("rear")'),'뒤쪽 이빨 · 독성 분비물');assert.ok(!/<uses-permission/.test(readFileSync('app/src/main/AndroidManifest.xml','utf8')));assert.equal(run('filterSnakes("레드 샌드보아","all")[0].id'),'redboa');assert.equal(run('filterSnakes("샌드보아","all").slice(0,5).every(s=>s.ko.includes("샌드보아"))'),true);assert.equal(run('TAILS.every(t=>SNAKES.some(s=>s.id===t.id))'),true);assert.equal(run('MORPHS.length'),6);assert.equal(run('FOSSILS.length'),2);assert.equal(run('sizeRatio(13)'),100);assert.equal(run('sizeRatio(0)'),0);assert.equal(run('SNAKES.filter(s=>s.basic).length'),expected-24);assert.equal(run('SNAKES.filter(s=>s.taxonomySource).length'),expected-100);assert.equal(run('SNAKES.filter(s=>s.taxonomySource).every(s=>s.venom==="unknown"&&s.source.startsWith("https://www.gbif.org/species/"))'),true);assert.equal(run('quiz(25).choices.every(s=>!s.basic)'),true);assert.equal(run('nextCup(["a","b"],[],"b").round[0]'),'b');assert.equal(run('nextCup(["a","b","c","d"],["a"],"d").round.join(",")'),'a,d');assert.throws(()=>run('nextCup(["a","b"],[],"x")'));assert.equal(run('CONSERVATION.length'),2);assert.equal(run('SPECIES_SIZES.length'),3);assert.equal(run('levelFor(0).level'),1);assert.equal(run('levelFor(3).level'),2);assert.equal(run('levelFor(24).next'),null);assert.equal(run('venomLabel("unknown")'),'독 정보 확인 중');console.log('SnakeKit expanded catalog, quiz, search, exploration and offline checks passed');
assert.equal(run('makerNormalize({length:999,thickness:0,tail:"invalid",color:"<script>"}).length'),15);
assert.equal(run('makerNormalize({length:999,thickness:0,tail:"invalid",color:"<script>"}).thickness'),10);
assert.equal(run('makerNormalize({tail:"invalid"}).tail'),'point');
assert.equal(run('makerNormalize({color:"<script>"}).color'),'#84984d');
assert.equal(run('makerNormalize({name:"  보라뱀  "}).name'),'보라뱀');
assert.equal(run('makerNormalize({name:"🐍".repeat(40)}).name.length'),48);
assert.notEqual(run('makerPath(.3)'),run('makerPath(15)'));
assert.equal(run('Object.keys(MAKER_OPTIONS.tail).length'),6);
assert.equal(run('Object.keys(MAKER_PRESETS).length'),6);
assert.equal(run('makerUpsert([],"snake-a",{name:"테스트"}).length'),1);
assert.equal(run('makerUpsert(makerUpsert([],"snake-a",{name:"첫 뱀"}),"snake-a",{name:"수정"} )[0].config.name'),'수정');
assert.equal(run('makerRead([{id:"snake-a",config:{name:"뱀"}},{id:"snake-a",config:{name:"중복"}},{id:"bad",config:{name:"오류"}}]).length'),1);
assert.throws(()=>run('makerUpsert([],"snake-a",{name:" "})'));
assert.throws(()=>run('makerUpsert(Array.from({length:30},(_,i)=>({id:"snake-"+i,config:{name:"뱀"+i}})),"snake-extra",{name:"추가"})'));
assert.equal(run('makerRead(JSON.parse(JSON.stringify(makerUpsert([],"snake-a",{name:"라벤더",tail:"spider",color:"#C4ACD8",length:12.5})) ))[0].config.length'),12.5);
assert.equal(run('makerRead(JSON.parse(JSON.stringify(makerUpsert([],"snake-a",{name:"라벤더",tail:"spider",color:"#C4ACD8",length:12.5})) ))[0].config.color'),'#c4acd8');
console.log('SnakeKit maker: normalization, shapes, local collection, edit and capacity checks passed');

assert.equal(run('simTarget(-100,999).x'),22);
assert.equal(run('simTarget(-100,999).y'),218);
assert.equal(run('simStart({length:15}).trail.length'),42);
assert.ok(run('simStart({length:.3}).trail.length<simStart({length:15}).trail.length'));
assert.equal(run('simStep(simStart({}),{x:180,y:120},"normal","land",.05).x'),180);
assert.ok(run('simStep(simStart({}),{x:300,y:120},"fast","land",.05).x>simStep(simStart({}),{x:300,y:120},"slow","land",.05).x'));
assert.ok(run('simStep(simStart({}),{x:300,y:120},"normal","land",.05).x>simStep(simStart({}),{x:300,y:120},"normal","water",.05).x'));
assert.equal(run('simStep(simStart({}),{x:300,y:120},"normal","land",999).x'),run('simStep(simStart({}),{x:300,y:120},"normal","land",.05).x'));
assert.ok(run('(()=>{let s=simStart({length:15});for(let i=0;i<200;i++)s=simStep(s,{x:999,y:-999},"fast","water",.05);return s.x<=338&&s.y>=22&&s.trail.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))})()'));
console.log('SnakeKit simulator: movement limits, terrain, speed and trail checks passed');

assert.equal(run('Object.keys(HUNT_TYPES).length'),5);
assert.ok(run('(()=>{let h=huntStart();return huntAdd(h,"mouse",0,999)&&h.foods[0].x===22&&h.foods[0].y===218&&!h.foods[0].seen})()'));
assert.ok(run('(()=>{let h=huntStart();for(let i=0;i<30;i++)huntAdd(h,"bird",180,120);return !huntAdd(h,"bird",180,120)&&!huntAdd(h,"invalid",180,120)&&h.foods.length===30})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"mouse",200,120);return huntTarget(h,s).x===200&&huntTick(h,s,.05)===null&&h.foods[0].seen})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"mouse",180,120);huntAdd(h,"bird",180,120);return huntTick(h,s,.05)==="mouse"&&huntTick(h,s,.05)===null&&h.score===1&&h.foods.length===1})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});h.full=85;huntAdd(h,"mouse",180,120);huntTick(h,s,.05);return h.rest&&h.full===100&&huntTarget(h,s).x===s.x})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"fish",22,22);for(let i=0;i<3000&&!h.score;i++){s=simStep(s,huntTarget(h,s),"normal","water",.05);huntTick(h,s,.05)}return h.score===1})()'));
console.log('SnakeKit hunting: hiding, sensing, automatic search, capture, cooldown, fullness and capacity checks passed');

assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"mouse",210,120);let f=h.foods[0];huntTick(h,s,.05,false);return f.seen&&f.x>210&&h.score===0})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"mouse",200,120);huntTick(h,s,.05,false);return h.score===0&&huntStrike(h,s)==="mouse"&&h.score===1&&h.points===100&&huntStrike(h,s)===null})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"bird",300,120);return huntStrike(h,s)===false&&h.score===0&&h.foods.length===1&&h.cooldown>0})()'));
assert.ok(run('(()=>{let h=huntStart();huntMission(h,"water",()=>.5);return h.goal===5&&h.foods.length===5&&new Set(h.foods.map(f=>f.x+","+f.y)).size===5})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"mouse",180,120);huntStrike(h,s);for(let i=0;i<25;i++)huntTick(h,s,.05,false);huntAdd(h,"bird",180,120);huntStrike(h,s);return h.combo===2&&h.points===420})()'));
assert.ok(run('(()=>{let h=huntStart(),s=simStart({});huntAdd(h,"bird",338,218);let f=h.foods[0];f.seen=true;for(let i=0;i<400;i++)huntMove(f,s,.05,"fast","water","hard");return f.x>=22&&f.x<=338&&f.y>=22&&f.y<=218})()'));
console.log('SnakeKit chase: escaping prey, manual strike, miss, cooldown, combo, mission and boundaries checks passed');

const coveragePath='app/src/main/assets/photo-coverage.json';
const {existsSync}=await import('node:fs');
const {createHash}=await import('node:crypto');
if(existsSync(coveragePath)){
 const coverage=JSON.parse(readFileSync(coveragePath,'utf8'));
 const extra=JSON.parse(run('JSON.stringify(EXTRA_PHOTO_DATA)'));
 const curated=JSON.parse(run('JSON.stringify(PHOTO_DATA)'));
 const species=JSON.parse(run('JSON.stringify(SNAKES)'));
 assert.equal(coverage.total,species.length);
 assert.equal(coverage.photographed,Object.keys(curated).length+Object.keys(extra).length);
 assert.equal(coverage.photographed+coverage.missing.length,coverage.total);
 assert.equal(coverage.total,500);
 assert.ok(coverage.photographed>=249);
 const sources=new Set();
 for(const [id,p] of Object.entries(extra)){
  assert.equal(species.find(s=>s.id===id)?.scientific,p.scientific);
  assert.equal(p.data,'species-photos/'+id+'.jpg');
  assert.ok(p.credit&&p.source&&p.license.startsWith('https://creativecommons.org/'));
  assert.ok(!sources.has(p.source));sources.add(p.source);
  const bytes=readFileSync('app/src/main/assets/'+p.data);
  assert.equal(bytes[0],255);assert.equal(bytes[1],216);assert.equal(createHash('sha256').update(bytes).digest('hex'),p.sha256);
 }
 assert.deepEqual(coverage.missing.map(x=>x.id).sort(),species.filter(s=>!curated[s.id]&&!extra[s.id]).map(s=>s.id).sort());
 console.log('Verified offline photo coverage: '+coverage.photographed+'/'+coverage.total);
}
assert.equal(run('photoFor("not-a-species")'),null);
const activity=readFileSync('app/src/main/java/com/factory/snakekit/MainActivity.java','utf8');
assert.ok(activity.includes("img-src 'self' data:;"),'CSP must allow bundled image URLs');
assert.ok(activity.includes('"/assets/species-photos/"'));
assert.ok(activity.includes('getAssets().open("species-photos/" + filename)'));
assert.ok(activity.includes('filename.matches("[a-z0-9-]+\\\\.jpg")'));
assert.ok(activity.includes('"appassets.androidplatform.net".equals(url.getEncodedAuthority())'));
assert.ok(activity.includes('return blocked(403, "Forbidden")'));
console.log('SnakeKit offline image routing: bundled JPEG access and external blocking verified in source');


// Check build-time photo collector syntax even in the network-free app test.
const {spawnSync}=await import('node:child_process');
const photoSyntax=spawnSync(process.execPath,['--check','prepare-photos.mjs'],{encoding:'utf8'});
assert.equal(photoSyntax.status,0,photoSyntax.stderr||'photo collector syntax check failed');
const storeTest=spawnSync(process.execPath,['photo-store.test.mjs'],{encoding:'utf8'});
assert.equal(storeTest.status,0,storeTest.stderr||storeTest.stdout);
console.log(storeTest.stdout.trim());

assert.equal(run('Object.keys(LAB_SPECIES).length'),4);
assert.equal(run('Object.keys(LAB_MODES).length'),6);
assert.equal(run('LAB_SPECIES.python.venom'),false);
assert.ok(run('(()=>{for(const kind of Object.keys(LAB_SPECIES))for(const mode of Object.keys(LAB_MODES)){const m=labMesh(kind,mode,.5,.3);if(!m.faces.length||!m.marks.every(x=>LAB_PARTS[x.id])||!m.faces.every(f=>f.p.every(p=>p.length===3&&p.every(Number.isFinite))))return false;}return true})()'));
assert.ok(run('JSON.stringify(labProject([100,0,30],0,30))!==JSON.stringify(labProject([100,0,30],90,30))'));
assert.ok(run('labMesh("python","fang",1).marks.some(m=>m.id==="teeth")&&!labMesh("python","fang",1).marks.some(m=>m.id==="fang")'));
assert.ok(run('labMesh("cobra","organs").marks.some(m=>m.id==="lung")'));
assert.ok(run('labMesh("rattle","fang",0).faces.length===labMesh("rattle","fang",1).faces.length&&JSON.stringify(labMesh("rattle","fang",0))!==JSON.stringify(labMesh("rattle","fang",1))'));
assert.ok(run('labProject([1,2,3],NaN,Infinity,NaN).every(Number.isFinite)'));
console.log('SnakeKit anatomy: four models, six layers, geometry, projection, teeth and organs checks passed');

// Anatomy number overlays are opt-in, with named controls always available.
const labHtml=readFileSync('app/src/main/assets/index.html','utf8');
assert.ok(labHtml.includes('showNumbers=false'));
assert.ok(labHtml.includes('markerToggle.checked=false'));
assert.ok(labHtml.includes('hotspots=showNumbers?mesh.marks.map'));
assert.ok(labHtml.includes('showNumbers=markerToggle.checked'));
assert.ok(labHtml.includes('ctx.fillText(m.n'));
assert.ok(labHtml.includes('hit.d<16'));
assert.ok(labHtml.includes("parts.append(btn(LAB_PARTS[m.id][0]"));
console.log('SnakeKit anatomy: number overlay off by default, opt-in switch and named controls retained');

assert.equal(run('faceNormalize({eyeSize:999,color:"bad"}).eyeSize'),27);
assert.equal(run('faceNormalize({color:"bad"}).color'),faceColorDefault());
function faceColorDefault(){return run('faceDefault().color')}
assert.equal(run('faceNormalize({strokes:[{points:[[999,-5],[NaN,3]],width:99,mirror:true,erase:true}]}).strokes[0].points.join(",")'),'300,0');
assert.equal(run('faceNormalize({strokes:Array.from({length:50},()=>({points:[[1,2]]}))}).strokes.length'),40);
assert.equal(run('faceNormalize({strokes:[{points:Array.from({length:150},()=>[1,2])}]}).strokes[0].points.length'),100);
assert.ok(run('!Object.hasOwn(makerNormalize({name:"old"}),"face")'));
assert.ok(run('makerRead(JSON.parse(JSON.stringify(makerUpsert([],"snake-face",{name:"얼굴",face:{nose:"horn",strokes:[{points:[[10,20]],mirror:true}]}}))))[0].config.face.strokes[0].mirror'));
assert.equal(run('makerNormalize({face:{nose:"horn"}}).face.nose'),'horn');
assert.ok(run('(()=>{const s={points:[]};return faceAddPoint(s,1,2)&&!faceAddPoint(s,1,2)&&faceAddPoint(s,8,9)})()'));
assert.ok(html.includes('faceSprite=config.face?faceImage(config.face):null'));
assert.ok(html.includes('simulator(id)'));
console.log('SnakeKit face studio: bounded drawing, symmetry flags, legacy storage, maker round-trip and playground integration checks passed');

// Distribution remains a single 500-species photo edition; offline source tests may use the 100-entry seed.
const photoWorkflow=readFileSync('../../.github/workflows/build-snakekit-photos.yml','utf8');
assert.ok(!photoWorkflow.includes('matrix.edition'));
assert.ok(photoWorkflow.includes("SNAKEKIT_EXTENDED: 'true'"));
assert.ok(photoWorkflow.includes('const expected=500;'));
assert.ok(photoWorkflow.includes('snakekit-500-OFFLINE-PHOTO-APK'));
assert.ok(photoWorkflow.includes('photo-store.mjs apply'));
assert.ok(!photoWorkflow.includes('prepare-photos.mjs'));
const collectorWorkflow=readFileSync('../../.github/workflows/collect-snakekit-photos.yml','utf8');
assert.ok(collectorWorkflow.includes('prepare-photos.mjs'));
assert.ok(collectorWorkflow.includes('git push origin HEAD:snakekit-photo-assets'));

const genericWorkflow=readFileSync('../../.github/workflows/build-android.yml','utf8');
assert.ok(genericWorkflow.includes("- name: Build, lint and verify API 36\n        if: matrix.appId != 'snakekit'"));
assert.ok(readFileSync('app/build.gradle','utf8').includes('dependsOn(verifyStandardCatalog)'));
assert.ok(readFileSync('../../scripts/build-app.mjs','utf8').includes("['prepare-catalog.mjs']"));
console.log('SnakeKit distribution: extended-only photo workflow verified');

assert.equal(run('campStart("invalid").place'),'forest');
assert.equal(run('campAction(campStart(),"sleep").slept'),false);
assert.equal(run('campAction(campStart(),"stars").stars'),false);
assert.equal(run('campAction(campStart(),"morning").finished'),false);
assert.equal(run('campAction(campStart(),"lamp").lamp'),true);
assert.equal(run('campAction(campAction(campStart(),"lamp"),"lamp").lamp'),false);
assert.ok(run('(()=>{let s=campStart("mountain");for(const a of ["bed","night","stars","sleep","morning"])s=campAction(s,a);return s.finished&&s.time==="morning"&&s.place==="mountain"&&!s.lamp&&s.view==="inside"})()'));
assert.ok(run('(()=>{let s=campStart();for(const a of ["bed","night","stars","sleep"])s=campAction(s,a);return campAction(s,"lamp").lamp===false})()'));
assert.ok(html.includes("['camp','뱀과 차박'"));
assert.ok(html.includes('...makerSaved'));
assert.ok(html.includes('id="camp" hidden'));
console.log('SnakeKit camping: activity entry, place validation, light toggle, mission progression and sleep guard passed');

assert.equal(run('campStart().view'),'inside');
assert.equal(run('campStart("sea").place'),'sea');
assert.equal(run('campAction(campStart(),"hatch").hatch'),false);
assert.equal(run('campAction(campAction(campStart(),"hatch"),"hatch").hatch'),true);
assert.equal(run('campAction(campStart(),"rain").rain'),true);
assert.equal(run('["move","move","move"].reduce(campAction,campStart()).position'),0);
assert.ok(run('(()=>{let s=["rain","hatch","night","stars"].reduce(campAction,campStart());return s.stars&&s.hatch&&!s.rain&&s.view==="inside"})()'));
assert.ok(html.includes('function campRainSound()'));
console.log('SnakeKit cozy camping: first-person view, sea, hatch, rain and movement passed');


assert.equal(run('campVoiceKind({tail:"rattle"})'),'rattle');
assert.equal(run('campVoiceKind({tail:"point"})'),'hiss');
assert.equal(run('campVoiceKind(null)'),'hiss');
assert.ok(html.includes("function stopSound(){stopCampVoice();"));
assert.ok(html.includes("function campVoiceSound(kind)"));
assert.ok(html.includes("target.addEventListener('click',voice)"));
assert.ok(html.includes("voiceButton.disabled=state.slept||state.finished"));
assert.ok(html.includes("snake.classList.add('camp-friend')"));
console.log('SnakeKit camping voice: tail selection, touch wiring and lifecycle guards verified');
