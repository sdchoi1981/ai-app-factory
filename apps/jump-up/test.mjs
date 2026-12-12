import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const game=read('./app/src/main/assets/game.js'),ui=read('./app/src/main/assets/ui.js'),html=read('./app/src/main/assets/index.html');
const effects=read('./app/src/main/assets/effects.js');
new Function(game+effects+ui);
const a=new Function(game+';return {makeGame,tap,advance,flight,timing,windowFor,worldFor,visual,rewardAmount,cameraFrame,skyColor,CLIPS,clipFrame,animationFrame,MAX_HEIGHT,worldHeight,worldAltitude,ZONE_HEIGHTS}')();
const g=a.makeGame();
for(let i=0;i<100;i++){const old=g.height,turn=g.turn;while(a.timing(g)<-1e-8)a.advance(g,Math.min(.02,-a.timing(g)));assert.equal(a.tap(g),'perfect');assert(g.height>=old);assert.equal(g.turn,1-turn);assert.equal(g.lives,3);assert.equal(g.combo,i+1);assert(g.height<=a.MAX_HEIGHT)}
assert(g.best>150000&&g.best<a.MAX_HEIGHT);assert.equal(g.lives,3);for(let i=0;i<3;i++)a.tap(g);assert.equal(g.done,true);assert.equal(a.tap(g),'ignored');
const h=a.makeGame();h.elapsed=a.flight(h.height)-.17;assert.equal(a.tap(h),'good');const m=a.makeGame();for(let i=0;i<300;i++)a.advance(m,.05);assert.equal(m.done,true);assert.equal(m.impacts,3);
for(const H of [240,360,640,780,1080])for(const W of [180,320,390,480]){let last=-1;for(const height of [3,80,250,400,800,6000,12000,50000,100000,150000]){const f=a.flight(height),start=a.cameraFrame(height,0,H,W),peak=a.cameraFrame(height,f/2,H,W),end=a.cameraFrame(height,f,H,W);assert.equal(start.meters,0);assert.equal(end.meters,0);assert.equal(start.offset,0);assert.equal(end.offset,0);assert.equal(start.boardY,end.boardY);assert(peak.lift>last);assert(peak.offset>0);assert(peak.boardY-peak.lift>=H*.33-1);assert.equal(peak.zone,a.worldFor(height));assert(Math.abs(peak.meters-height)<1e-8);assert(Math.abs(a.cameraFrame(height,f*.25,H,W).offset-a.cameraFrame(height,f*.75,H,W).offset)<1e-7);last=peak.lift}}
assert.equal(a.CLIPS.fall[0],24);assert.equal(a.CLIPS.land[0],30);assert.match(a.skyColor(2500),/^#[0-9a-f]{6}$/);assert.equal(a.rewardAmount({pending:2,claimed:false,amount:15},2,true),15);assert.equal(a.rewardAmount({pending:2,claimed:true,amount:15},2,true),0);
assert.match(html,/id="altitude"/);assert.match(ui,/loadArt\(\)/);assert.match(ui,/frame\.boardY/);assert.match(ui,/jump-up-v1/);assert.doesNotMatch(game,/paintDuo/);assert.match(game,/anim-red-v050.png/);assert.match(game,/anim-blue-v050.png/);assert.match(game,/rooftop-v040.png/);assert.doesNotMatch(read('./app/src/main/AndroidManifest.xml'),/android.permission.INTERNET/);
for(const [name,w,h] of [['anim-red-v050.png',1536,1152],['anim-blue-v050.png',1536,1152],['rooftop-v040.png',480,854]]){const b=readFileSync(new URL('./app/src/main/assets/'+name,import.meta.url));assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h)}
console.log('PASS: gameplay, current-altitude camera, board return, asset dimensions, offline');

const ids=[];for(const [name,[first,count]] of Object.entries(a.CLIPS)){for(let i=0;i<count;i++){const frame=a.clipFrame(name,(i+.5)/count);assert.equal(frame,first+i);ids.push(frame)}assert.equal(a.clipFrame(name,1),first+count-1)}assert.equal(new Set(ids).size,48);assert.equal(Math.min(...ids),0);assert.equal(Math.max(...ids),47);
for(let i=0;i<=1000;i++){const u=i/1000;const f=a.animationFrame({flying:true,demo:false,u,age:500,clock:0,last:'perfect',combo:5});assert(f>=10&&f<=29);const s=a.animationFrame({flying:false,demo:false,u,age:i,clock:i,last:'perfect',combo:5});assert(s>=0&&s<=47)}
assert.equal(a.animationFrame({flying:false,demo:false,u:.1,age:20,clock:20,last:'miss',combo:0}),44);assert.equal(a.animationFrame({flying:false,demo:false,u:.4,age:600,clock:600,last:'perfect',combo:5}),39);assert.match(ui,/animationFrame\(/);console.log('PASS: 96 PNG cells, eight clips, flight phases and landing response');

const fx=new Function(game+effects+';return {skyBlend,boardMotion,deckY,layerY,CLOUD_NODES}')();
for(const H of [300,640,844])for(const height of [3,25,80,200,500,2500])for(let i=0;i<=100;i++){const u=i/100,f=a.cameraFrame(height,a.flight(height)*u,H,390),b=fx.skyBlend(f.meters),m=fx.boardMotion(u,1000*u,'perfect',0,140);assert(f.meters>=0&&f.offset>=0);assert(b.cloud>=0&&b.cloud<=1&&b.space>=0&&b.space<=1);assert(Number.isFinite(fx.deckY(m,-140,140)));assert(Math.abs(m.shake)<=3.01);if(i===0||i===100)assert(f.offset===0&&f.meters===0)}
assert.match(html,/src="effects.js"/);assert.match(ui,/paintBoard\(/);assert.match(ui,/impactFX\(/);
const sky=readFileSync(new URL('./app/src/main/assets/sky-v060.png',import.meta.url));assert.equal(sky.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(sky.readUInt32BE(16),960);assert.equal(sky.readUInt32BE(20),854);
console.log('PASS: sky atlas, altitude blends, board motion and impact');

assert.equal(a.worldFor(400),2);assert.equal(a.worldFor(12000),5);assert.equal(a.worldFor(100000),7);assert.equal(a.worldFor(11999),4);assert.equal(a.worldFor(99999),6);assert.equal(a.MAX_HEIGHT,9.4607304725808e15);
for(const H of [240,360,640,844,1080])for(const W of [180,320,390,480])for(const m of [3,80,250,400,800,6000,12000,50000,100000,150000]){const f=a.flight(m);let prev=-1;for(let i=0;i<=100;i++){const x=a.cameraFrame(m,f*i/100,H,W),y=a.cameraFrame(m,f*(100-i)/100,H,W);assert(Math.abs(x.offset-y.offset)<1e-7);assert(Math.abs(x.meters-y.meters)<1e-7);assert(Math.abs(a.worldAltitude(x.lift,H)-x.meters)<1e-6);assert(x.boardY-x.lift>=H*.38-1e-7);if(i<=50){assert(x.offset>=prev-1e-8);prev=x.offset}for(const node of fx.CLOUD_NODES)assert(Math.abs(fx.layerY(node.alt,x,H,node.depth)-fx.layerY(node.alt,y,H,node.depth))<1e-7)}assert.equal(a.cameraFrame(m,0,H,W).offset,0);assert.equal(a.cameraFrame(m,f,H,W).offset,0)}
const clouds=readFileSync(new URL('./app/src/main/assets/clouds-v070.png',import.meta.url));assert.equal(clouds.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(clouds.readUInt32BE(16),768);assert.equal(clouds.readUInt32BE(20),512);assert.match(ui,/WORLDS\[f.zone\]/);assert.doesNotMatch(effects,/function skyPanel/);console.log('PASS: continuous world, 400m cloud layer, 12km stratosphere, 100km space, mirrored ascent and descent');

const guest=new Function(game+';return {GUEST_CLIPS,TEAMS,teamFor,clipFrame,animationFrame}')();
assert.deepEqual(guest.teamFor(0),[0,1]);assert.deepEqual(guest.teamFor(1),[2,1]);assert.deepEqual(guest.teamFor(2),[0,2]);assert.deepEqual(guest.teamFor(guest.TEAMS.length),[0,1]);
const guestIds=[];for(const [name,[first,count]] of Object.entries(guest.GUEST_CLIPS)){for(let i=0;i<count;i++){const id=guest.clipFrame(name,(i+.5)/count,false,2);assert.equal(id,first+i);guestIds.push(id)}}assert.equal(new Set(guestIds).size,48);assert.equal(guest.animationFrame({flying:false,demo:false,u:.1,age:20,clock:20,last:'miss',combo:0,variant:2}),40);assert.equal(guest.animationFrame({flying:false,demo:false,u:.4,age:600,clock:600,last:'perfect',combo:5,variant:2}),37);
const guestPng=readFileSync(new URL('./app/src/main/assets/anim-guest-v071.png',import.meta.url));assert.equal(guestPng.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(guestPng.readUInt32BE(16),1536);assert.equal(guestPng.readUInt32BE(20),1152);assert.match(ui,/teamFor\(data.team\)/);console.log('PASS: selectable guest and original teams, 48 guest slots');

const hud=html.slice(html.indexOf('id="hud"'),html.indexOf('id="result"'));assert(hud.indexOf('id="world"')<hud.indexOf('id="altitude"'));assert(hud.indexOf('id="altitude"')<hud.indexOf('id="height"'));assert(hud.indexOf('id="height"')<hud.indexOf('id="routeProgress"'));assert(hud.indexOf('id="altitude"')<hud.indexOf('id="flash"'));assert.match(html,/\.hud \.flash\{position:absolute/);assert.match(html,/\.hud \.judgmentAnchor\{position:absolute;top:100%/);assert.match(html,/\.hud \.bottom\{margin-top:auto\}/);assert.match(ui,/flash\.dataset\.quality/);console.log('PASS: independent judgment overlay, v0.14.1 compact HUD order, bottom controls anchored');

const sel=new Function(game+';return {teamFor,teamIndex,TEAMS,CHAR_NAMES,chooseCharacter,judgmentFor}')();
assert.equal(sel.TEAMS.length,132);assert.equal(sel.CHAR_NAMES.length,12);
for(let i=0;i<sel.TEAMS.length;i++){const pair=sel.teamFor(i);assert.equal(sel.teamIndex(pair),i);for(let step=0;step<2;step++)for(let id=0;id<sel.CHAR_NAMES.length;id++){const next=sel.chooseCharacter(pair,step,id);assert(next[0]!==next[1]);assert(sel.teamIndex(next)>=0);if(step===1&&id===pair[0])assert.equal(next,pair);else assert.equal(next[step],id)}}
assert.deepEqual(sel.chooseCharacter([0,1],0,1),[1,0]);assert.equal(sel.teamIndex([2,2]),-1);
for(const [last,duration] of [['perfect',780],['good',520],['miss',540]]){assert.equal(sel.judgmentFor({last,combo:12},0).quality,last);assert(sel.judgmentFor({last,combo:12},duration-1));assert.equal(sel.judgmentFor({last,combo:12},duration),null);assert.equal(sel.judgmentFor({last,combo:12},-1),null)}
assert.match(html,/id="selectClose"/);assert.match(html,/id="selectBack"/);assert.match(html,/id="selectNext"/);assert.match(html,/@keyframes perfectPop/);assert.match(ui,/window\.jumpUpBack/);assert.match(ui,/selectDraft=teamFor\(data.team\)\.slice\(\)/);assert.match(ui,/judgmentSeq===key/);assert.match(read('./app/src/main/java/com/factory/jumpup/MainActivity.java'),/registerOnBackInvokedCallback/);
console.log('PASS: 6 ordered pairs, 3 existing characters, independent judgment timing and native back hook');

assert.match(ui,/\$\('play'\)\.onclick=\(\)=>skins\(true\)/);
assert.match(ui,/\$\('retry'\)\.onclick=\(\)=>start\(\)/);
assert.match(ui,/\$\('skinBtn'\)\.onclick=skins/);
assert.match(ui,/selectDraft=null;selectStartsGame=false;clearReward\(\)/);
assert.match(ui,/selectStartsGame\?'게임 시작':'팀 선택 완료'/);
const selectionFlow=new Function('teamFor','teamIndex',[
 "let state='home',selectDraft=null,selectStartsGame=false,selectStep=0,selectPulse=-1,previewAt=0;const art={ready:true},data={team:0},calls=[];",
 "function show(s){calls.push(s)}function renderSelect(){}function persist(){calls.push('persist')}function home(){state='home';selectDraft=null;selectStartsGame=false;calls.push('home')}function start(){state='play';calls.push('play')}",
 ...ui.split('\n').filter(line=>/^function (skins|selectNext|selectBack)\(/.test(line)),
 "return {skins,selectNext,selectBack,snapshot:()=>({state,selectDraft,selectStartsGame,selectStep,calls:[...calls]})}"
].join('\n'))(sel.teamFor,sel.teamIndex);
selectionFlow.skins(true);assert.equal(selectionFlow.snapshot().state,'select');
selectionFlow.selectNext();assert.equal(selectionFlow.snapshot().selectStep,1);assert.equal(selectionFlow.snapshot().state,'select');
selectionFlow.selectBack();assert.equal(selectionFlow.snapshot().selectStep,0);
selectionFlow.selectNext();selectionFlow.selectNext();assert.equal(selectionFlow.snapshot().state,'play');assert.deepEqual(selectionFlow.snapshot().calls,['select','persist','play']);assert.equal(selectionFlow.snapshot().selectDraft,null);
selectionFlow.skins({type:'click'});selectionFlow.selectNext();selectionFlow.selectNext();assert.equal(selectionFlow.snapshot().state,'home');assert.deepEqual(selectionFlow.snapshot().calls.slice(-3),['select','persist','home']);
selectionFlow.skins(true);selectionFlow.selectBack();assert.equal(selectionFlow.snapshot().state,'home');assert.equal(selectionFlow.snapshot().selectStartsGame,false);
console.log('PASS: play opens team selection, confirm starts, collection selection returns home, back cancels, retry stays direct');

const selectGagSource=ui.slice(ui.indexOf('const SELECT_GAGS='),ui.indexOf('function skins('));
const gagPreview=new Function(game+selectGagSource+';return {SELECT_GAGS,SELECT_REACTION_MS,selectionFrame,clipFrame,CHAR_NAMES}')();
assert.equal(gagPreview.SELECT_GAGS.length,gagPreview.CHAR_NAMES.length);
assert.equal(new Set(gagPreview.SELECT_GAGS.map(g=>g[0])).size,12);
assert.equal(new Set(gagPreview.SELECT_GAGS.map(g=>g[1])).size,12);
for(let v=0;v<gagPreview.CHAR_NAMES.length;v++){
 const gag=gagPreview.SELECT_GAGS[v];
 assert.equal(gagPreview.selectionFrame(v,0,0),gagPreview.clipFrame(gag[2],0,false,v));
 assert.equal(gagPreview.selectionFrame(v,0,600),gagPreview.clipFrame(gag[3],.24,false,v));
 assert.equal(gagPreview.selectionFrame(v,0,0,true),gagPreview.clipFrame(gag[3],1,false,v));
 assert.equal(gagPreview.selectionFrame(v,0,gagPreview.SELECT_REACTION_MS),gagPreview.clipFrame('idle',0,true,v));
 for(let t=-1;t<=1200;t+=17){const frame=gagPreview.selectionFrame(v,t,t);assert(Number.isInteger(frame)&&frame>=0&&frame<48)}
}
for(let i=0;i<2;i++)for(const name of ['heroGag','heroQuote','heroBurst'])assert(html.includes('id="'+name+i+'"'));
console.log('PASS: 12 unique selection gags, bounded two-stage atlas animation, reduced-motion pose and UI fields');



const nativeBack=read('./app/src/main/java/com/factory/jumpup/MainActivity.java');assert.match(nativeBack,/Build.VERSION.SDK_INT < 33 && keyCode == KeyEvent.KEYCODE_BACK/);assert.match(nativeBack,/event.isTracking\(\) && !event.isCanceled\(\)/);assert.doesNotMatch(nativeBack,/void onBackPressed\(/);assert.match(read('./app/src/main/AndroidManifest.xml'),/android:enableOnBackInvokedCallback="true"/);console.log('PASS: native API 33+ callback and legacy tracked back key');

const tg=new Function(game+';return {makeGame,flight,flightFor,windowFor,timingQuality,timingGauge,tap,advance}')();
for(const height of [3,80,400,12000,100000,150000])for(const jumps of [0,10,40,80,120]){
 const g=tg.makeGame();g.height=height;g.jumps=jumps;const f=tg.flightFor(g),w=tg.windowFor(g),v=tg.timingGauge(g);
 assert.equal(v.cursor,0);assert(v.goodStart<v.perfectStart&&v.perfectStart<v.landing&&v.landing<v.perfectEnd&&v.perfectEnd<v.goodEnd&&v.goodEnd<1);
 let prev=-1;for(let j=0;j<=400;j++){g.elapsed=(f+.36)*j/400;const x=tg.timingGauge(g);assert(x.cursor>=prev);prev=x.cursor;assert.equal(x.quality,tg.timingQuality(g));assert.equal(tg.tap({...g}),x.quality);const z=x.cursor>=x.perfectStart&&x.cursor<=x.perfectEnd?'perfect':x.cursor>=x.goodStart&&x.cursor<=x.goodEnd?'good':'miss';assert.equal(x.quality,z)}
 for(const [e,q,key] of [[-w.good-.001,'miss',null],[-w.good,'good','goodStart'],[-w.perfect,'perfect','perfectStart'],[0,'perfect','landing'],[w.perfect,'perfect','perfectEnd'],[w.good,'good','goodEnd'],[w.good+.001,'miss',null]]){g.elapsed=f+e;const x=tg.timingGauge(g);assert.equal(x.quality,q);assert.equal(tg.tap({...g}),q);if(key)assert(Math.abs(x.cursor-x[key])<1e-8)}
 g.elapsed=f+w.good-.005;const before=g.impacts;tg.advance(g,.01);assert.equal(g.last,'miss');assert.equal(g.impacts,before+1);assert.equal(g.elapsed,0);assert.equal(tg.timingGauge(g).cursor,0);
}
assert(hud.indexOf('id="altitude"')<hud.indexOf('id="timingGauge"'));assert(hud.indexOf('id="timingGauge"')<hud.indexOf('id="flash"'));assert(hud.indexOf('id="prompt"')<hud.indexOf('class="bottom"'));assert.equal((html.match(/id="prompt"/g)||[]).length,1);assert.match(ui,/renderGauge\(\);renderJudgment\(\)/);assert.match(html,/\.timingGauge\{[^}]*pointer-events:none!important/);console.log('PASS: upper gauge, 30 flight/difficulty combinations, exact tap classification, automatic late miss and reset');

const scene=new Function(game+effects+';return {playSceneLayout,cameraFrame,flight,boardMotion,deckY}')();
let sceneSamples=0;
for(const [W,H,header,button] of [[320,568,174,510],[360,640,190,572],[390,844,200,772],[480,960,205,888],[320,480,162,430],[300,420,145,371],[360,720,200,650],[480,1080,210,1008]]){
 const layout=scene.playSceneLayout(H,W,header,button),half=Math.round(W*.4),dx=Math.min(half-12,W/2-52*layout.scale-3);
 assert(layout.scale>0);assert(layout.boardBase+28<button);assert(layout.headRoom<=layout.boardBase);assert(layout.safeTop>=header+8);
 for(const altitude of [3,80,400,12000,100000,150000])for(let j=0;j<=100;j++){
  const t=scene.flight(altitude)*j/100,frame=scene.cameraFrame(altitude,t,H,W,false,layout);
  assert(frame.boardY-frame.lift>=layout.headRoom-1e-7);
  assert(Math.abs(frame.offset-scene.cameraFrame(altitude,scene.flight(altitude)-t,H,W,false,layout).offset)<1e-7);
  for(const turn of [0,1])for(const quality of ['perfect','good','miss'])for(const age of [0,20,65,130,230,500,700]){
   const motion=scene.boardMotion(frame.u,age,quality,turn,half);
   for(const side of [0,1]){
    const foot=frame.boardY-7+scene.deckY(motion,side===0?-dx:dx,half)-(side===turn?frame.lift:0);
    const spriteTop=foot-104*layout.scale-(side===turn?0:8);
    assert(spriteTop>=layout.safeTop-1e-7);
    sceneSamples++;
   }
  }
 }
 assert.equal(scene.cameraFrame(3,0,H,W,false,layout).offset,0);
 assert.equal(scene.cameraFrame(150000,scene.flight(150000),H,W,false,layout).offset,0);
}
assert.match(ui,/measurePlayScene\(\)/);assert.match(ui,/header\.bottom-a\.top/);assert.match(ui,/cameraFrame\(g\.height,g\.elapsed,H,W,demo,layout,flightFor\(g\)\)/);assert.match(html,/id="hudHeader"/);console.log('PASS: HUD-safe complete character bounds across '+sceneSamples+' camera/board poses; unchanged flight and gauge');

const v8=new Function(game+';return {makeGame,flight,flightFor,timingGauge,timingQuality,tap,advance,impact,visual,cameraFrame,windowFor,judgmentFor,milestoneMask,newMilestones,milestoneLabel,MAX_HEIGHT}')();
const boost=v8.makeGame();
for(let i=1;i<=15;i++){const before=boost.height;boost.elapsed=v8.flightFor(boost);assert.equal(v8.tap(boost),'perfect');assert.equal(boost.perfectStreak,i);assert.equal(boost.superJump,i%7===0);assert.equal(boost.height,Math.min(v8.MAX_HEIGHT,(before*1.17+1.8)*(i%7===0?1.35:1)));if(boost.superJump)assert.match(v8.judgmentFor(boost,100).label,/SUPER JUMP/)}
boost.elapsed=v8.flightFor(boost)-.17;assert.equal(v8.tap(boost),'good');assert.equal(boost.perfectStreak,0);assert.equal(boost.superJump,false);
for(let i=0;i<4;i++){boost.elapsed=v8.flightFor(boost);v8.tap(boost);assert.equal(boost.superJump,false)}boost.elapsed=0;assert.equal(v8.tap(boost),'miss');assert.equal(boost.perfectStreak,0);assert.equal(boost.combo,0);assert.equal(boost.superJump,false);
for(const height of [3,100,1000,10000,100000,150000])for(const combo of [0,5,15,30,80])for(const superJump of [false,true]){
 const g={...v8.makeGame(),height,combo,jumps:combo,superJump};const f=v8.flightFor(g),w=v8.windowFor(g);assert(f<=v8.flight(height));assert(f>=.96);
 for(const e of [-w.good-.001,-w.good,-w.perfect,0,w.perfect,w.good,w.good+.001]){g.elapsed=f+e;const x=v8.timingGauge(g);assert.equal(x.quality,v8.timingQuality(g));assert.equal(x.quality,v8.tap({...g}));}
 g.elapsed=f/2;assert.equal(v8.visual(g).u,.5);assert.equal(v8.cameraFrame(height,g.elapsed,844,390,false,null,f).meters,height);
}
let mask=0;for(const [m,expected,label] of [[99,0,''],[100,1,'100m 돌파!'],[999,0,''],[1000,2,'1km 돌파!'],[10000,4,'10km 돌파!'],[100000,8,'100km 돌파!'],[150000,0,''],[0,0,'']]){const fresh=v8.newMilestones(m,mask);assert.equal(fresh,expected);assert.equal(v8.milestoneLabel(fresh),label);mask|=fresh}
assert.equal(mask,15);assert.equal(v8.newMilestones(100000,0),15);
assert.doesNotMatch(html.slice(html.indexOf('/* v0.7.3'),html.indexOf('</style>')) ,/#9e425d|#ffbed0/);
assert.match(html,/\.timingTrack\{[^}]*#42445e/);assert.match(ui,/recordMilestones\(f\.meters\)/);assert.match(ui,/superAura\(ctx/);assert.match(ui,/comboWind\(ctx/);
console.log('PASS: every seventh consecutive PERFECT, GOOD/MISS reset, actual flight/gauge sync, first altitude milestones, neutral MISS gauge');

const homeV81=new Function(game+';return {initialTeam,teamFor,MAIN_CHARACTER,homeSceneLayout,gameSceneVisible,homeBackdropVisible,CHAR_NAMES}')();
assert.equal(homeV81.MAIN_CHARACTER,2);assert.equal(homeV81.CHAR_NAMES[2],'용팔이 아저씨');assert.deepEqual(homeV81.teamFor(homeV81.initialTeam(undefined)),[2,1]);
const teamCount=homeV81.CHAR_NAMES.length*(homeV81.CHAR_NAMES.length-1);
for(let i=0;i<teamCount;i++)assert.equal(homeV81.initialTeam(i),i);for(const n of [-1,teamCount,teamCount+1,1.5,null,'1',NaN,Infinity])assert.equal(homeV81.initialTeam(n),1);
for(const [w,h] of [[300,70],[320,120],[360,220],[390,350],[480,500]]){const p=homeV81.homeSceneLayout(w,h);assert(p.x>=0&&p.x<=w);assert(p.foot<=h);assert(p.scale>=0&&p.scale*104<=h);assert(p.scale*104<=w)}
for(const [s,p,g,b] of [['home','home',false,true],['hud','home',true,false],['result','home',true,false],['select','home',false,false],['modal','home',false,true],['modal','select',false,true],['modal','play',true,false]]){assert.equal(homeV81.gameSceneVisible(s,p),g);assert.equal(homeV81.homeBackdropVisible(s,p),b)}
assert.match(html,/class="homePoster"/);assert.match(html,/home-ensemble-v190\.png/);assert.doesNotMatch(html,/id="homeScene"|class="homeName"|class="subtitle">옥탑방/);assert.doesNotMatch(ui,/drawHome\(|homeHero|homeCanvas/);assert.doesNotMatch(game,/load\('home-yongpal/);assert.match(html,/id="homeBackdrop"/);assert.match(ui,/if\(state==='home'\)return;/);assert.match(ui,/team:initialTeam\(saved.team\)/);assert.match(ui,/\$\('coins'\)\.onclick=\$\('shopBtn'\)\.onclick/);assert.match(game,/data.bestCombo=Math.max\(data.bestCombo,g.maxCombo\)/);
const room=readFileSync(new URL('./app/src/main/assets/home-room-v081.png',import.meta.url));assert.equal(room.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(room.readUInt32BE(16),941);assert.equal(room.readUInt32BE(20),1672);
console.log('PASS: separate room/flight scenes, Dave protagonist, default migration, preserved selected teams, high-resolution room asset');

const v82=new Function(game+';return {startGate,stepGate,boardHalf,homeArtLayout,makeGame,advance}')();
for(const dt of [.01,.016,.033,.05,.2,.8,1.2]){
 let gate=v82.startGate(),g=v82.makeGame(),sum=0,starts=0;
 for(let i=0;i<Math.ceil(1.3/dt);i++){gate=v82.stepGate(gate,dt);sum+=dt;if(gate.started)starts++;if(gate.ready>0){assert.equal(gate.playDt,0);assert.equal(g.elapsed,0)}v82.advance(g,gate.playDt);}
 assert.equal(starts,1);assert(gate.ready===0);assert(gate.go>=0&&gate.go<=.4);
}
let gate82=v82.startGate();gate82=v82.stepGate(gate82,.3);assert.equal(gate82.playDt,0);gate82=v82.stepGate(gate82,.5);assert.equal(gate82.started,true);assert.equal(gate82.go,.4);assert.equal(gate82.playDt,0);gate82=v82.stepGate(gate82,.1);assert.equal(gate82.playDt,.1);
for(const [w,h] of [[320,640],[390,844],[480,800],[600,700],[720,840],[876,555],[1024,768],[280,400]]){const p=v82.homeArtLayout(w,h,h*.69);assert(p.x<=1e-6&&p.y<=1e-6);assert(p.x+p.w>=w-1e-6);assert(p.y+p.h>=h-1e-6);assert(p.heroX>=-p.w*.2);assert(p.heroY<=h);assert(p.heroW>0&&p.heroH>0);assert(v82.boardHalf(w)<=192)}
assert.match(ui,/gate.ready>0\)return/);assert.match(ui,/advance\(g,gate.playDt\)/);assert.match(html,/#app\{position:relative;width:100%/);assert.match(html,/id="startCue"/);assert.match(ui,/gate=startGate\(\);measurePlayScene\(\);refresh\(\);renderStartCue/);assert.match(read('./app/src/main/AndroidManifest.xml'),/android:resizeableActivity="true"/);

for(const [name,w,h] of [['home-rooftop-retro-v082.png',360,640],['home-yongpal-v082.png',256,129]]){const image=readFileSync(new URL('./app/src/main/assets/'+name,import.meta.url));assert.equal(image.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(image.readUInt32BE(16),w);assert.equal(image.readUInt32BE(20),h)}
console.log('PASS: start/resume gate, no early input, full-width layout, capped board, retro home assets');

const v83=new Function(game+';'+effects+';return {SKY_OBJECTS,SKY_MASK,skyTier,chooseSkyObject,makeSkyRun,skyRandom,scheduleSkyEncounter,skyObjectPose,skyObjectVisible,trackSkyEncounter,cameraFrame,flightFor,makeGame,playSceneLayout,drawSkyEncounter}')();
assert.equal(v83.SKY_OBJECTS.length,9);assert.equal(v83.SKY_MASK,511);
for(const [r,t] of [[0,'rare'],[.019,'rare'],[.02,'special'],[.119,'special'],[.12,'normal'],[.469,'normal'],[.47,null],[1,null]])assert.equal(v83.skyTier(r),t);
for(const [peak,roll,id] of [[79,.2,null],[80,.2,'helicopter'],[249,.2,'helicopter'],[250,.2,'balloon'],[800,.2,'airliner'],[2500,.01,'fisher'],[3500,.05,'weather'],[12000,.2,'rocket'],[99999,.2,'rocket'],[100000,.2,'satellite'],[100000,.05,'astronaut'],[150000,.01,'ufo'],[150001,.2,null],[500,.01,null]])assert.equal(v83.chooseSkyObject(peak,roll,.5)?.id??null,id);
let encountered=0,rare=0,special=0,normal=0;
for(let seed=1;seed<=400;seed++){
 const run=v83.makeSkyRun(seed*2654435761),g={...v83.makeGame(),height:120000},before=JSON.stringify(g);
 const node=v83.scheduleSkyEncounter(run,g,1000);assert.equal(JSON.stringify(g),before);const rng=run.rng;
 assert.equal(v83.scheduleSkyEncounter(run,g,1000),node);assert.equal(run.rng,rng);
 if(!node)continue;encountered++;const spec=v83.SKY_OBJECTS[node.cell];if(spec.tier==='rare')rare++;if(spec.tier==='special')special++;if(spec.tier==='normal')normal++;
 assert(node.alt>=spec.min&&node.alt<=g.height&&node.alt<=spec.max);assert(run.nextAt>=6000&&run.nextAt<=9500);
 for(const [w,h] of [[320,640],[390,844],[720,840],[876,555]]){
  const layout=v83.playSceneLayout(h,w,140,h-60),f=v83.cameraFrame(g.height,v83.flightFor(g)/2,h,w,false,layout,v83.flightFor(g)),pose=v83.skyObjectPose(node,f,w,h,1200);
  assert(pose.w<=w*.28);assert(pose.sw>0&&pose.sh>0);assert(pose.sx>=0&&pose.sy>=0&&pose.sx+pose.sw<=576&&pose.sy+pose.sh<=576);
  const f1=v83.cameraFrame(g.height,v83.flightFor(g)*.25,h,w,false,layout,v83.flightFor(g)),f2=v83.cameraFrame(g.height,v83.flightFor(g)*.75,h,w,false,layout,v83.flightFor(g));assert.equal(v83.skyObjectPose(node,f1,w,h,1200).y,v83.skyObjectPose(node,f2,w,h,1200).y);
 }
 g.impacts++;assert.equal(v83.scheduleSkyEncounter(run,g,2000),null);assert.equal(run.rng,rng);
}
assert(encountered>100&&encountered<250);assert(rare>0&&special>0&&normal>0);
for(const s of v83.SKY_OBJECTS){const run=v83.makeSkyRun(42);run.node={cell:s.cell,alt:s.min,born:0,x:.5,vx:0,phase:0,flip:false};const w=390,h=844,frame={boardBase:420,offset:h*.8*Math.log2(1+s.min/18)};assert(v83.skyObjectVisible(v83.skyObjectPose(run.node,frame,w,h,200),w,h,100));for(let i=0;i<3;i++)assert.equal(v83.trackSkyEncounter(run,frame,w,h,200+i*50,.05,100,0),0);assert.equal(v83.trackSkyEncounter(run,frame,w,h,350,.05,100,0),s.bit);assert.equal(v83.trackSkyEncounter(run,frame,w,h,400,.05,100,0),0);assert.equal(run.newMask,s.bit);const known=v83.makeSkyRun(1);known.node={...run.node};for(let i=0;i<4;i++)assert.equal(v83.trackSkyEncounter(known,frame,w,h,200+i*50,.05,100,s.bit),0);assert.equal(known.newMask,0);assert.equal(known.seenMask,s.bit)}
assert.match(ui,/scheduleSkyEncounter\(skyRun,g,clock\)/);assert.match(ui,/trackSkyEncounter\(skyRun,f,W,H,clock,dt/);assert.match(ui,/refresh\(gate.playDt\)/);assert.match(ui,/data.skySeen\|=fresh;persist\(\)/);assert.match(effects,/drawSkyEncounter\(q,node,frame,w,h,t,top\)/);assert.doesNotMatch(effects,/layerY\(9800/);assert.match(effects,/q.drawImage\(art.objects/);

const skyObjects=readFileSync(new URL('./app/src/main/assets/sky-objects-v083.png',import.meta.url));assert.equal(skyObjects.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(skyObjects.readUInt32BE(16),576);assert.equal(skyObjects.readUInt32BE(20),576);assert.equal(skyObjects[25],6);
console.log('PASS: seeded per-flight sky encounters, altitude tiers, cooldown, stable projection, visible-only persistent discovery and transparent atlas');

const v85=new Function(game+';'+effects+';return {chooseDayTheme,themeTint,makeRecordRun,trackRecord,recordFlagPose,flightGhosts,makeGame,cameraFrame,flightFor,playSceneLayout,worldHeight,MAX_HEIGHT}')();
for(const [r,t] of [[0,'day'],[.599,'day'],[.6,'sunset'],[.849,'sunset'],[.85,'night'],[1,'night']])assert.equal(v85.chooseDayTheme(r),t);
for(const theme of ['day','sunset','night']){let previous=1;for(const alt of [0,100,12000,25000,50000,70000,100000,150000]){const a=v85.themeTint(theme,alt).alpha;assert(a>=0&&a<=.4);assert(a<=previous);previous=a;}assert.equal(v85.themeTint(theme,70000).alpha,0)}
for(const best of [0,100,1000,100000,150000]){const r=v85.makeRecordRun(best);assert.equal(v85.trackRecord(r,best,100),false);assert.equal(v85.trackRecord(r,best+1,200),best>0&&best<v85.MAX_HEIGHT);assert.equal(v85.trackRecord(r,best+10,300),false);if(r.crossed)assert.equal(r.at,200)}
for(const [w,h] of [[320,640],[390,844],[720,840],[876,555]]){const layout=v85.playSceneLayout(h,w,140,h-60);for(const height of [3,100,1000,10000,100000,150000]){
 const g={...v85.makeGame(),height,superJump:true,combo:5};const duration=v85.flightFor(g);
 for(let i=0;i<=100;i++){g.elapsed=duration*i/100;const frame=v85.cameraFrame(height,g.elapsed,h,w,false,layout,duration),before=JSON.stringify(g),p=v85.flightGhosts(g,frame,h,layout.scale,false);
 assert.equal(JSON.stringify(g),before);assert(p.length<=3);assert.equal(v85.flightGhosts(g,frame,h,layout.scale,true).length,0);
 for(const ghost of p){assert(Math.abs(ghost.dy)<=104*layout.scale*1.6+1e-8);assert(ghost.alpha>0&&ghost.alpha<=.31);assert(ghost.u<=frame.u)}
 const record=v85.makeRecordRun(height*.7),flag=v85.recordFlagPose(record,frame,w,h,layout.hudSafe);if(flag){assert(flag.y>=layout.hudSafe+26);assert(flag.y<=h-16);assert(flag.width<=126)}record.crossed=true;assert.equal(v85.recordFlagPose(record,frame,w,h,layout.hudSafe),null)
 }
 g.superJump=false;assert.equal(v85.flightGhosts(g,v85.cameraFrame(height,duration/2,h,w,false,layout,duration),h,layout.scale).length,0)
}}
assert.match(ui,/dayTheme=chooseDayTheme\(Math.random\(\)\)/);assert.match(ui,/trackRecord\(recordRun,f.meters,clock\)/);assert.match(ui,/WORLDS\[f.zone\]/);assert.match(ui,/drawFlightTrail\(ctx/);assert.match(ui,/drawComicReaction\(ctx/);assert.match(ui,/drawRecordFlag\(ctx/);assert.match(effects,/themeTint\(theme,frame.meters\)/);assert.match(html,/worldBadge.record-crossed/);
console.log('PASS: stable run theme, actual altitude record crossing, HUD-safe flag, bounded visual ghosts, reduced-motion support');

const v90=new Function(game+';return {CHALLENGES,CHALLENGE_MASK,SKY_OBJECTS,seenCount,challengeProgress,claimChallenge,claimableCount,collectionEntry}')();
assert.equal(v90.CHALLENGES.length,10);assert.equal(v90.CHALLENGE_MASK,1023);
for(let mask=0;mask<512;mask++){assert.equal(v90.seenCount(mask),mask.toString(2).replace(/0/g,'').length);for(const o of v90.SKY_OBJECTS){const e=v90.collectionEntry(mask,o);assert.equal(e.known,Boolean(mask&o.bit));assert.equal(e.name,e.known?o.name:'미발견')}}
for(const c of v90.CHALLENGES){const data={actualBest:0,bestCombo:0,skySeen:0,claimedChallenges:0,coins:7};assert.equal(v90.claimChallenge(data,c.id),0);assert.equal(data.coins,7);
 if(c.kind==='height')data.actualBest=c.target;else if(c.kind==='combo')data.bestCombo=c.target;else data.skySeen=(1<<c.target)-1;
 assert.equal(v90.challengeProgress(data,c),c.target);assert.equal(v90.claimChallenge(data,c.id),c.reward);assert.equal(data.coins,7+c.reward);assert.equal(data.claimedChallenges,c.bit);assert.equal(v90.claimChallenge(data,c.id),0);assert.equal(v90.claimChallenge(data,'bad'),0);assert.equal(data.coins,7+c.reward);}
const all90={actualBest:150000,bestCombo:30,skySeen:511,coins:0,claimedChallenges:0};assert.equal(v90.claimableCount(all90),10);for(const c of v90.CHALLENGES)v90.claimChallenge(all90,c.id);assert.equal(v90.claimableCount(all90),0);assert.equal(all90.claimedChallenges,1023);
assert.match(game,/data.actualBest=Math.max\(data.actualBest,peak\)/);assert.match(ui,/claimChallenge\(data,c.id\)\)\{persist\(\);challenges\(\)/);assert.match(ui,/q.globalCompositeOperation='source-in'/);assert.match(html,/id="collectionBtn"/);assert.match(html,/id="challengeBtn"/);assert.doesNotMatch(html,/id="actualPeak"/);
console.log('PASS: nine discovery entries, ten lifetime challenges, one-time claims, actual peak and existing save migration');

const sound=read('./app/src/main/assets/sound.js');

const audio95=new Function(sound+';return {JumpAudio,audioScene,MUSIC_PATTERNS,EFFECT_PATTERNS,midiHz}')();
assert.equal(audio95.midiHz(69),440);
for(const [state,ready,alt,visible,enabled,mode] of [['home',false,0,true,true,'home'],['select',false,0,true,true,'home'],['play',true,0,true,true,null],['play',false,3,true,true,'play'],['play',false,100000,true,true,'space'],['modal',false,3,true,true,null],['result',false,3,true,true,null],['home',false,0,false,true,null],['home',false,0,true,false,null]])assert.equal(audio95.audioScene(state,ready,alt,visible,enabled),mode);
const fakeParam=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
let started95=0,stopped95=0;const fake95={state:'running',currentTime:0,destination:{},createGain(){return {gain:fakeParam(),connect(){},disconnect(){}}},createOscillator(){return {frequency:fakeParam(),connect(){},disconnect(){},start(){started95++},stop(){stopped95++}}}};
const audioTest95=new audio95.JumpAudio(()=>fake95);
audioTest95.setMode('home');audioTest95.pump();assert.equal(started95,0);
audioTest95.unlock();audioTest95.setMode('home');audioTest95.pump();assert(started95>0);assert(audioTest95.voices.size<=48);
const initial95=started95;for(let i=0;i<100;i++)audioTest95.pump();assert.equal(started95,initial95);
fake95.currentTime=50;audioTest95.pump();assert(started95-initial95<=12);
audioTest95.setPreferences(false,true);assert.equal(audioTest95.mode,null);assert.equal(audioTest95.voices.size,0);
audioTest95.cue('super');assert.equal(audioTest95.voices.size,4);audioTest95.setPreferences(false,false);assert.equal(audioTest95.voices.size,0);const muted95=started95;audioTest95.cue('go');assert.equal(started95,muted95);
audioTest95.setPreferences(true,true);audioTest95.setMode('play');audioTest95.pump();audioTest95.setActive(false);assert.equal(audioTest95.voices.size,0);assert.equal(audioTest95.mode,null);const hidden95=started95;audioTest95.cue('record');audioTest95.setMode('home');audioTest95.pump();assert.equal(started95,hidden95);
audioTest95.setActive(true);audioTest95.setMode('space');audioTest95.pump();assert(started95>hidden95);assert(stopped95>0);
assert.match(html,/src="sound.js"/);assert.match(ui,/audio\.cue\('discovery'\)/);assert.match(ui,/audio\.cue\('milestone'\)/);assert.match(ui,/audio\.cue\('record'\)/);assert.match(ui,/syncAudio\(\);audio\.pump\(\)/);assert.match(ui,/id="music"/);assert.match(sound,/voices.size>=48/);
console.log('PASS: original offline audio patterns, scene transitions, separate mute controls, scheduler bound and background cleanup');

const v96=new Function(game+';return {TEAMS,teamFor,teamIndex,initialTeam,CHAR_NAMES,clipFrame,CLIPS,FANGIRL_FRAMES,idleDuration,animationFrame,art,sprite}')();
assert.equal(v96.CHAR_NAMES[3],'아이돌 덕후');
assert.deepEqual(v96.TEAMS.slice(0,6),[[0,1],[2,1],[0,2],[1,0],[1,2],[2,0]]);
assert.equal(new Set(v96.TEAMS.map(t=>t.join(','))).size,132);
for(let i=0;i<12;i++){assert.equal(v96.initialTeam(i),i);assert.equal(v96.teamIndex(v96.teamFor(i)),i)}
// The idol atlas deliberately omits visually inconsistent poses; all other characters retain their original maps.
const frames96=[];for(const [name,[first,count]] of Object.entries(v96.CLIPS))for(let i=0;i<count;i++){const frame=v96.clipFrame(name,(i+.5)/count,false,3);assert.equal(frame,v96.FANGIRL_FRAMES[name][i]);assert(frame>=0&&frame<48);frames96.push(frame);for(const other of [0,1,5])assert.equal(v96.clipFrame(name,(i+.5)/count,false,other),first+i)}assert.equal(frames96.length,48);
assert.deepEqual(v96.FANGIRL_FRAMES.idle,[0,5,0,1,0,5]);assert.equal(v96.idleDuration(3),1600);assert.equal(v96.idleDuration(0),650);
assert(!v96.FANGIRL_FRAMES.air.includes(22));assert(v96.FANGIRL_FRAMES.success.every(id=>id>=37&&id<=40));assert.match(ui,/t\/idleDuration\(variant\)/);
for(let i=0;i<=1000;i++){const u=i/1000;const id=v96.animationFrame({flying:true,demo:false,u,age:600,clock:0,last:'perfect',combo:5,variant:3});assert(id>=10&&id<=29&&id!==22)}
console.log('PASS: idol-specific continuous prop poses, slower idle, and unchanged other character clips');
assert.equal(v96.animationFrame({flying:false,demo:false,u:.1,age:20,clock:20,last:'miss',combo:0,variant:3}),44);
assert.equal(v96.animationFrame({flying:true,demo:false,u:.4,age:200,clock:200,last:'perfect',combo:5,variant:3}),17);
let atlas96=null;v96.art.ready=true;v96.art.atlas=[0,1,2,3];const q96={save(){},restore(){},translate(){},scale(){},drawImage(a){atlas96=a}};v96.sprite(q96,50,100,1,undefined,'stand',true,3,20);assert.equal(atlas96,3);v96.art.ready=false;
assert.match(html,/id="pick3"/);assert.match(html,/id="face3"/);assert.match(ui,/i<CHAR_NAMES.length/);assert.match(game,/anim-fangirl-v097.png/);assert.match(sound,/voice3:/);
const fan96=readFileSync(new URL('./app/src/main/assets/anim-fangirl-v097.png',import.meta.url));assert.equal(fan96.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(fan96.readUInt32BE(16),1536);assert.equal(fan96.readUInt32BE(20),1152);console.log('PASS: fourth character, twelve ordered teams, legacy indices preserved, 48 animation slots, fourth character audio');

assert.equal(createHash('sha256').update(fan96).digest('hex'),'678e0818117bfed3318a5c5746499d96f4c4e935ff14c5c6c4526151ee81edeb','Approved v0.9.7 animation PNG must be present and unmodified');

// v0.9.8: two independently generated atlases, append-only save indices.
assert.deepEqual(v96.TEAMS.slice(0,12),[[0,1],[2,1],[0,2],[1,0],[1,2],[2,0],[0,3],[3,0],[1,3],[3,1],[2,3],[3,2]]);
for(let i=0;i<30;i++){assert.equal(v96.initialTeam(i),i);assert.equal(v96.teamIndex(v96.teamFor(i)),i)}
for(const [id,name,file,digest] of [[4,'김부장','anim-boss-v098.png','d922f0961e5ccd279106737bff0c5d1282b145e6fd29635af5768e6b9008b1ac'],[5,'수능 여고생','anim-student-v180.png']]){
 assert.equal(v96.CHAR_NAMES[id],name);assert(html.includes('id="pick'+id+'"'));assert(html.includes('id="face'+id+'"'));assert(sound.includes('voice'+id+':'));assert(game.includes(file));const png=readFileSync(new URL('./app/src/main/assets/'+file,import.meta.url));assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1152);if(digest)assert.equal(createHash('sha256').update(png).digest('hex'),digest);v96.art.ready=true;v96.art.atlas=[0,1,2,3,4,5];v96.sprite(q96,50,100,1,undefined,'stand',false,id,20);assert.equal(atlas96,id);v96.art.ready=false;}
console.log('PASS: six characters, 30 ordered teams, previous 12 team IDs, two approved 48-cell atlases and reaction cues');

// v0.9.9: character-specific motion, long flight clips and stable foot bounds.
const v99=new Function(game+';return {animationFrame,neighborhoodMotion,neighborhoodAir,art,sprite}')();
for(const variant of [4,5]){
 for(const duration of [1.32,2.4,4,5.6]){const ids=new Set();for(let j=0;j<=1000;j++){const u=j/1000,anim={variant,flying:true,u,age:600,clock:u*duration*1000,last:'perfect',combo:5,duration};const id=v99.animationFrame(anim),body=v99.neighborhoodMotion(anim);assert(variant===4?id>=9&&id<=22:id>=10&&id<=29);ids.add(id);assert(body.sx>=.76&&body.sx<=1&&body.sy>=.76&&body.sy<=1);assert.deepEqual(v99.neighborhoodMotion({...anim,quiet:true}),{sx:1,sy:1});}assert.equal(ids.size,variant===4?14:12);}
 assert.equal(v99.neighborhoodAir(0,5.6,variant),0);assert.equal(v99.neighborhoodAir(1,5.6,variant),1);assert(v99.neighborhoodAir(.35,5.6,variant)!==.35);
 const idle={variant,flying:false,u:0,age:-1,clock:0,last:'',combo:0};assert.equal(v99.animationFrame({...idle,ready:.8}),variant===4?4:6);assert.equal(v99.animationFrame({...idle,ready:.001}),variant===4?8:9);assert(v99.neighborhoodMotion({...idle,ready:.01}).sy<.9);assert(v99.neighborhoodMotion({...idle,last:'miss',age:0}).sy<.8);assert(v99.neighborhoodMotion({...idle,clock:200}).sy!==v99.neighborhoodMotion(idle).sy);
 for(const last of ['good','perfect','miss'])for(let age=0;age<=1000;age+=5){const body=v99.neighborhoodMotion({...idle,last,age,combo:5,u:.95,clock:age});assert(body.sx>=.76&&body.sx<=1&&body.sy>=.76&&body.sy<=1);}
}
for(const variant of [0,1,2,3])assert.deepEqual(v99.neighborhoodMotion({variant,flying:true,u:.5,age:0,clock:300}),{sx:1,sy:1});
assert.match(ui,/neighborhoodMotion\(anim\)/);assert.match(ui,/duration:flightFor\(g\)/);
console.log('PASS: neighborhood motion phases, long-air pose replay, grounded squash, original characters and reduced-motion path');

// Student presentation is isolated to the existing character ID.
const studentArt = new Function(game+effects+';return {STUDENT_CHARACTER,studentFlightCue,studentAbsorptionFrame,animationFrame,drawComicReaction,makeGame}')();
assert.equal(studentArt.STUDENT_CHARACTER,5);
const studentRun=studentArt.makeGame(42),cue=studentArt.studentFlightCue;
assert.equal(cue({...studentRun,height:249.999}),'');
assert.equal(cue({...studentRun,height:250}),'cloud');
assert.equal(cue({...studentRun,height:11999}),'cloud');
assert.equal(cue({...studentRun,height:12000}),'stratosphere');
assert.equal(cue({...studentRun,height:100000,gateIndex:2,superJump:true}),'super');
assert.equal(cue({...studentRun,height:100000,gateIndex:2,superJump:true},true),'');
assert.notEqual(cue({...studentRun,height:100000,gateIndex:1,superJump:true}),'super');
for(const seed of [0,1,42,0xffffffff]){
 const launches=[];
 for(let impacts=0;impacts<100;impacts++){
  const g=Object.freeze({...studentRun,height:100000,impacts,rhythmSeed:seed});
  assert.equal(cue(g),cue(g));
  if(cue(g)==='paper')launches.push(impacts);
  assert.equal(cue(g,true),'');
 }
 assert.equal(launches.length,20);
 for(let i=1;i<launches.length;i++)assert(launches[i]-launches[i-1]>=4);
}
const studentAnim={variant:5,flying:true,u:.5,age:0,clock:0,last:'',combo:0};
const studentFrame=(studentCue,extra={})=>studentArt.animationFrame({...studentAnim,studentCue,...extra});
for(let i=0;i<100;i++){
 const u=.31+i*.0037;
 for(const frame of [studentFrame('',{u}),studentFrame('paper',{u,quiet:true})])assert([14,15,24,25].includes(frame));
}

for(const [motif,frames] of [
 ['cloud',[16,17,18]],['stratosphere',[18,19,20]],['study',[16,17,18,19,20]],
 ['paper',[20,21,22,23]],['super',[38,39,40,41,42,43]]
]){
 const found=new Set();
 for(let i=0;i<100;i++)found.add(studentFrame(motif,{u:.31+i*.0037}));
 assert.deepEqual([...found].sort((a,b)=>a-b),frames);
 assert.equal(studentFrame(motif,{quiet:true}),studentFrame(''));
}
for(const [age,frame] of [[0,44],[191,45],[381,46],[571,47]])assert.equal(studentFrame('',{flying:false,last:'miss',age}),frame);
assert.equal(studentFrame('',{flying:false,last:'miss',age:0,quiet:true}),47);
assert.equal(studentFrame('',{u:.15,last:'miss',studentGameOver:true}),47);
assert.equal(studentFrame('super',{flying:false,age:640}),41);
assert.equal(studentArt.studentAbsorptionFrame(0,false),20);
assert.equal(studentArt.studentAbsorptionFrame(.82,false),28);
assert.equal(studentArt.studentAbsorptionFrame(.82,true),24);
const draws=[],comicCanvas={canvas:{width:360},save(){},restore(){},fillRect(...rect){draws.push(rect)}};
const drawStudentCue=(name,u,hudTop=0,quiet=false)=>studentArt.drawComicReaction(comicCanvas,150,275,1,0,0,{u},5,hudTop,quiet,name,true);
drawStudentCue('cloud',.8);
drawStudentCue('paper',.5);
drawStudentCue('stratosphere',.8,220);
drawStudentCue('super',.5,0,true);
assert.equal(draws.length,0);
drawStudentCue('stratosphere',.8);
drawStudentCue('super',.5);
assert.equal(draws.length,6);
console.log('PASS: student story poses, seeded paper spacing, MISS and game-over frames, SUPER/black-hole reactions and reduced motion');

// v0.10.0: independent score accounting, streak boundaries, migration and final miss.
const v100=new Function(game+';return {makeGame,impact,scoreMultiplier,scoreAward,safeScore,tap,advance,flightFor}')();
for(const [s,m] of [[0,1],[1,1],[4,1],[5,2],[9,2],[10,3],[19,3],[20,4],[29,4],[30,5],[100,5]])assert.equal(v100.scoreMultiplier(s),m);
const scored=v100.makeGame();let total=0;for(let n=1;n<=35;n++){scored.height=3;scored.elapsed=v100.flightFor(scored);assert.equal(v100.tap(scored),'perfect');const m=n>=30?5:n>=20?4:n>=10?3:n>=5?2:1;const earned=100*m+(n%7===0?500:0);total+=earned;assert.equal(scored.lastScore,earned);assert.equal(scored.score,total);assert.equal(scored.perfectCount,n);}
v100.impact(scored,'good');total+=50;assert.equal(scored.score,total);assert.equal(scored.goodCount,1);assert.equal(scored.perfectStreak,0);v100.impact(scored,'perfect');total+=100;assert.equal(scored.score,total);assert.equal(scored.lastScore,100);for(let n=1;n<=3;n++){v100.impact(scored,'miss');assert.equal(scored.score,total);assert.equal(scored.lastScore,0);assert.equal(scored.missCount,n)}assert(scored.done);v100.impact(scored,'perfect');assert.equal(scored.score,total);assert.equal(scored.perfectCount,36);
const auto=v100.makeGame();auto.elapsed=v100.flightFor(auto)+1;v100.advance(auto,.01);assert.equal(auto.missCount,1);assert.equal(auto.score,0);assert.equal(v100.makeGame().score,0);
for(const n of [undefined,null,-1,1.1,NaN,Infinity,'200',Number.MAX_SAFE_INTEGER+1])assert.equal(v100.safeScore(n),0);assert.equal(v100.safeScore(100),100);
for(const id of ['homeBestScore','runScore','scoreMultiplier','judgmentPoints','resultBestScore','resultHeight','resultCombo']){assert.equal(html.split('id="'+id+'"').length,2);assert(ui.includes("$('"+id+"')"))}
assert.match(ui,/bestScore:safeScore\(saved.bestScore\)/);assert.match(game,/data.bestScore=Math.max\(data.bestScore,g.score\)/);
console.log('PASS: scoring, 5x streak thresholds, super bonuses, misses, migration, UI and reset');

// v0.11.0: real ascent crosses former cap; black-hole ending is a clear, not a miss.
const v110=new Function(game+';return {makeGame,advance,tap,flightFor,MAX_HEIGHT,BLACK_HOLE_SECONDS,MILESTONE_MASK,formatAltitude,awardSpaceMilestones,cameraFrame,worldAltitude,worldFor,WORLDS}')();
const space=v110.makeGame();space.gateIndex=2;space.height=150000;space.best=150000;space.elapsed=v110.flightFor(space);assert.equal(v110.tap(space),'perfect');assert(space.height>150000);assert.equal(space.done,false);
const endpoint=v110.makeGame();endpoint.gateIndex=5;endpoint.height=v110.MAX_HEIGHT;endpoint.best=endpoint.height;const duration=v110.flightFor(endpoint);assert(duration<=3.5);for(let i=0;i<100&&!endpoint.ending;i++)v110.advance(endpoint,.05);assert(endpoint.ending&&!endpoint.done);assert.equal(endpoint.elapsed,duration/2);assert.equal(endpoint.lives,3);assert.equal(v110.tap(endpoint),'ignored');assert.equal(endpoint.spaceMilestones,v110.MILESTONE_MASK&~15);const finalScore=endpoint.score;assert(finalScore>=10000);for(let i=0;i<100&&!endpoint.done;i++)v110.advance(endpoint,.05);assert(endpoint.done&&endpoint.cleared);assert.equal(endpoint.score,finalScore);assert.equal(endpoint.missCount,0);assert.equal(endpoint.endingTime,v110.BLACK_HOLE_SECONDS);assert.equal(v110.tap(endpoint),'ignored');
assert.equal(v110.formatAltitude(v110.MAX_HEIGHT),'1.00 광년');assert.equal(v110.formatAltitude(149597870700),'1.00 AU');assert.equal(v110.WORLDS[v110.worldFor(v110.MAX_HEIGHT)],'블랙홀');assert.equal(v110.awardSpaceMilestones(endpoint,v110.MAX_HEIGHT),0);
for(const h of [320,555,844,1080])for(const m of [150000,400000,1e6,384400000,1e11,1e12,v110.MAX_HEIGHT]){const f=v110.cameraFrame(m,2.8,h,390,false,null,5.6);assert(Number.isFinite(f.offset)&&Number.isFinite(f.lift));assert(Math.abs(v110.worldAltitude(f.lift,h)-m)/m<1e-12);assert.equal(v110.cameraFrame(m,5.6,h,390,false,null,5.6).offset,0);}
assert.match(ui,/drawBlackHoleEnding\(ctx/);assert.match(ui,/g.cleared\?'GAME CLEAR!'/);assert.match(html,/id="endingCue"/);console.log('PASS: extended altitude, unit conversion, one-time space bonuses, black-hole clear, timing and finite camera');

// v0.12.0: new 6-character neighborhood roster, source atlas generation and stable old saves.
const v120=new Function(game+';return {TEAMS,CHAR_NAMES,teamFor,teamIndex,initialTeam,chooseCharacter,clipFrame,CLIPS,YOGURT_CLIPS,CHICKEN_QA_CLIPS,COURIER_QA_CLIPS,animationFrame,neighborhoodMotion,art,sprite}')();
const newCharacters=[[6,"요구르트 아줌마","anim-yogurt-v120.png"],[7,"치킨집 사장님","anim-chicken-v120.png"],[8,"택배 기사","anim-courier-v120.png"],[9,"헬스장 형","anim-gym-v120.png"],[10,"PC방 알바","anim-pc-v120.png"],[11,"예비군 아저씨","anim-reserve-v120.png"]];
const legacy=[[0,1],[2,1],[0,2],[1,0],[1,2],[2,0],[0,3],[3,0],[1,3],[3,1],[2,3],[3,2]];for(let n=4;n<6;n++)for(let i=0;i<n;i++)legacy.push([i,n],[n,i]);assert.deepEqual(v120.TEAMS.slice(0,30),legacy);
for(let i=0;i<132;i++){const team=v120.teamFor(i);assert.notEqual(team[0],team[1]);assert.equal(v120.teamIndex(team),i);assert.equal(v120.initialTeam(i),i);for(let s=0;s<2;s++)for(let id=0;id<12;id++)assert(v120.teamIndex(v120.chooseCharacter(team,s,id))>=0)}
const gen120=await import('./tools/neighborhood-v120.mjs');
for(const [id,name,file] of newCharacters){assert.equal(v120.CHAR_NAMES[id],name);assert(html.includes('id="pick'+id+'"'));assert(html.includes('id="face'+id+'"'));assert(sound.includes('voice'+id+':'));assert(game.includes(file));const png=readFileSync(new URL('./app/src/main/assets/'+file,import.meta.url));assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1152);const character=gen120.characters[id-6];assert.equal(character.name,name);const poses=Array.from({length:48},(_,f)=>Buffer.from(gen120.pose(character,f)));assert.equal(new Set(poses.map(p=>p.toString('base64'))).size,48);assert(poses.every(p=>p.some(x=>x!==0)));const clips=({6:v120.YOGURT_CLIPS,7:v120.CHICKEN_QA_CLIPS,8:v120.COURIER_QA_CLIPS})[id]||v120.CLIPS;for(const [clip,[first,count]] of Object.entries(clips))for(let f=0;f<count;f++)assert.equal(v120.clipFrame(clip,(f+.5)/count,false,id),first+f);for(let j=0;j<=100;j++){const u=j/100,anim={variant:id,flying:true,u,age:200,clock:1000,last:'perfect',combo:5,duration:5.6};const frame=v120.animationFrame(anim),body=v120.neighborhoodMotion(anim);assert(frame>=clips.rise[0]&&frame<clips.fall[0]+clips.fall[1]);assert(body.sx>=.76&&body.sx<=1&&body.sy>=.76&&body.sy<=1);}v120.art.ready=true;v120.art.atlas=Array.from({length:12},(_,i)=>i);v120.sprite(q96,50,100,1,undefined,'stand',false,id,20);assert.equal(atlas96,id);v120.art.ready=false;}
assert.match(html,/overflow-y:auto;overscroll-behavior:contain/);console.log('PASS: 12 characters, 132 teams, 288 distinct new sprite frames, voices and legacy indices');

// Check actual packaged pixels; supports approved RGBA replacements without relaxing frame validation.
const {inspectAtlas,selfTest:atlasQASelfTest}=await import('./tools/atlas-qa.mjs');
atlasQASelfTest();
for(const [,name,file] of newCharacters.filter(([id])=>id>=9)){
 const png=readFileSync(new URL('./app/src/main/assets/'+file,import.meta.url));
 const report=inspectAtlas(png,name);
 assert.equal(report.frames.length,48);
 console.log('Atlas QA: '+name+' '+report.format+'; 3x nearest-neighbor='+report.nearest3x);
}
console.log('PASS: three packaged PNG atlases decoded, all 144 visible frames distinct, indexed/RGBA fixture checks');

// v0.14.1: independent QA regression suites.
const {execFileSync:runQa}=await import('node:child_process');
const {fileURLToPath:qaPath}=await import('node:url');
for(const name of ['verify-v0131.mjs','verify-continue.mjs','verify-boss.mjs','verify-pacing.mjs'])runQa(process.execPath,[qaPath(new URL('./'+name,import.meta.url)),qaPath(new URL('./app/src/main/assets/',import.meta.url))],{stdio:'inherit'});

// v0.17.1: legacy shop removal is a UI contract; retain save compatibility.
assert.doesNotMatch(ui,/function costumes\(|fxCostumes|costumesBtn/);
assert.doesNotMatch(html,/fxCostumes|costumesBtn|shopBalance/);
assert.match(ui,/saved\.owned/);assert.match(ui,/data\.owned\.includes\(saved\.skin\)/);
assert.match(ui,/cosmeticAction\(data,i\.id\)/);
console.log('PASS: retired legacy shop, retained palette save compatibility and effect shop');

assert.doesNotMatch(ui+html,/runBestScore/);assert.match(html,/class="hudScoreRow compactStats"/);assert.match(html,/<details id="resultDetails">/);assert.match(ui,/\$\('resultDetails'\)\.open=false/);

// v0.18.1: minimal result default and non-scrolling action area.
const compactResult=html.slice(html.indexOf('id="result"'),html.indexOf('</section>',html.indexOf('id="result"')));
const details=compactResult.slice(compactResult.indexOf('<details id="resultDetails">'),compactResult.indexOf('</details>'));
for(const id of ['stats','accuracy','timingSummary','retryTiming','gateSummary','resultCombo','spaceBonus','clearStats','resultDiscovery'])assert(details.includes('id="'+id+'"'));
assert.doesNotMatch(compactResult,/id="retryGoal"|일반 랭킹|이론상 최고/);
assert(compactResult.indexOf('id="retry"')<compactResult.indexOf('id="rewardAd"'));
assert(compactResult.includes('광고 보고 코인 × 2'));
assert.match(html,/#result \.resultContent\{[^}]*overflow-y:auto/);
assert.match(html,/#result \.resultActions\{flex:0 0 auto/);
console.log('PASS compact result summary, expandable stats, primary retry before optional ad, anchored actions');

// v0.18.3 super presentation: no gameplay changes, clear/reset and bounded FX.
const superQA=new Function(game+effects+';return {makeGame,impact,superVisualState,superLaunchFX,gateCeiling,BREAKTHROUGHS}')();
const superRun=superQA.makeGame();for(let i=1;i<=7;i++){superQA.impact(superRun,'perfect');assert.equal(superQA.superVisualState(superRun),i===6?'charged':i===7?'launch':'idle')}
assert.equal(superRun.lastScore,700);superQA.impact(superRun,'good');assert.equal(superQA.superVisualState(superRun),'idle');
for(const [i,b] of superQA.BREAKTHROUGHS.entries()){const g=Object.assign(superQA.makeGame(),{gateIndex:i,height:superQA.gateCeiling(b),perfectStreak:6});assert.equal(superQA.superVisualState(g),'idle');superQA.impact(g,'perfect');assert(!g.superJump)}
const fxCalls=[];const superCtx=new Proxy({},{get(o,k){return (...args)=>fxCalls.push([k,...args])},set(){return true}});for(const age of [-1,480,1000])superQA.superLaunchFX(superCtx,390,800,195,300,age,180,false);superQA.superLaunchFX(superCtx,390,800,195,300,100,180,true);assert.equal(fxCalls.length,0);superQA.superLaunchFX(superCtx,390,800,195,300,100,180,false);assert(fxCalls.some(x=>x[0]==='rect'&&x[2]===180));assert.equal(fxCalls.filter(x=>x[0]==='ellipse').length,2);assert.equal(fxCalls.filter(x=>x[0]==='save').length,fxCalls.filter(x=>x[0]==='restore').length);
assert.match(html,/id="superLabel"/);assert.match(ui,/SUPER \+500 포함/);assert.equal(audio95.EFFECT_PATTERNS.charge.length,3);
console.log('PASS super anticipation, bonus unchanged, boss suppression, clipped bounded shockwave, reduced motion');

// v0.18.4: seeded altitude events opt in for actual runs, preserve classic QA baseline.
const eventQA=new Function(game+';return {makeGame,makePracticeGame,impact,tap,advance,flightFor,altitudeEventThreshold,ALTITUDE_EVENTS,gateCeiling,BREAKTHROUGHS,continueRun}')();
for(const [i,event] of eventQA.ALTITUDE_EVENTS.entries()){
 const init=()=>{const q=eventQA.makeGame(42,true);q.eventMask=(1<<i)-1;q.gateIndex=i+1;q.height=eventQA.altitudeEventThreshold(q,i);eventQA.impact(q,'perfect');assert.equal(q.eventIndex,i);assert.equal(q.eventHits,0);return q};
 const success=init();eventQA.impact(success,'good');for(let j=0;j<event.required;j++)eventQA.impact(success,'perfect');assert.equal(success.eventBonus,event.coins);assert.equal(success.eventIndex,-1);for(let j=0;j<3;j++)eventQA.impact(success,'perfect');assert.equal(success.eventBonus,event.coins);
 const fail=init();eventQA.impact(fail,'good');eventQA.impact(fail,'good');assert.equal(fail.eventBonus,0);assert.equal(fail.eventIndex,-1);assert.equal(fail.lives,3);
 const death=init();death.lives=1;eventQA.impact(death,'miss');assert(death.done);assert.equal(death.eventIndex,-1);assert(eventQA.continueRun(death,{coins:100},'coin'));assert(death.eventMask&(1<<i));assert.equal(death.eventBonus,0);
 const gate=init();gate.height=eventQA.gateCeiling(eventQA.BREAKTHROUGHS[i+1]);eventQA.impact(gate,'perfect');assert.equal(gate.eventIndex,-1);assert.equal(gate.eventBonus,0);
 const practice=eventQA.makePracticeGame(i);practice.eventsEnabled=true;eventQA.impact(practice,'perfect');assert.equal(practice.eventMask,0);
}
for(const seed of [0,1,42,1592639710,4294967295]){
 const q=eventQA.makeGame(seed,true);let guard=0;while(!q.done&&guard++<50000){if(q.ending){eventQA.advance(q,.025);continue}const dt=Math.min(.025,eventQA.flightFor(q)-q.elapsed);if(dt>1e-9)eventQA.advance(q,dt);if(!q.ending&&q.elapsed>=eventQA.flightFor(q)-1e-8)eventQA.tap(q)}assert(q.cleared);assert.equal(q.eventMask,15);assert.equal(q.eventBonus,87);assert.equal(q.coins,1206);assert.equal(q.score,139400);
}
assert.match(ui,/makeGame\(Math.floor\(Math.random\(\)\*4294967296\),true\)/);assert.match(html,/id="eventResult"/);console.log('PASS altitude events: 4 types, no overlap or duplicate rewards, five full clears with unchanged score');

 // v0.18.5: deterministic world-anchored scenery.
const sceneryQA=new Function(game+effects+';return {SPACE_LANDMARKS,DEEP_STARS,spaceLandmarkPose,spaceStarPose,drawDeepSpace,cameraFrame,flight}')();
assert.equal(sceneryQA.SPACE_LANDMARKS.length,13);assert.equal(sceneryQA.DEEP_STARS.length,360);
const visibleScenery=new Set();
for(const [w,h] of [[320,480],[390,844],[673,841],[876,555]])for(const o of sceneryQA.SPACE_LANDMARKS){
 const f=sceneryQA.cameraFrame(o.alt,sceneryQA.flight(o.alt)/2,h,w),p=sceneryQA.spaceLandmarkPose(o,f,w,h);assert(Number.isFinite(p.y)&&p.r>0&&p.x>=0&&p.x<=w);
 if(p.y+p.r*1.5>=h*.22&&p.y-p.r*1.5<=h)visibleScenery.add(o.kind);
 const a=sceneryQA.cameraFrame(o.alt*1.1,sceneryQA.flight(o.alt*1.1)*.3,h,w),b=sceneryQA.cameraFrame(o.alt*1.1,sceneryQA.flight(o.alt*1.1)*.7,h,w);assert(Math.abs(sceneryQA.spaceLandmarkPose(o,a,w,h).y-sceneryQA.spaceLandmarkPose(o,b,w,h).y)<1e-6);
 let saves=0,restores=0,ops=0;const q=new Proxy({},{get(o,k){if(k==='createLinearGradient')return ()=>({addColorStop(){}});return (...args)=>{if(k==='save')saves++;if(k==='restore')restores++;for(const x of args)if(typeof x==='number')assert(Number.isFinite(x));ops++}},set(){return true}});sceneryQA.drawDeepSpace(q,w,h,f,h*.22);assert.equal(saves,restores);assert(ops<2000);
 for(const s of sceneryQA.DEEP_STARS.slice(0,3))assert(Math.abs(sceneryQA.spaceStarPose(s,a,w,h).y-sceneryQA.spaceStarPose(s,b,w,h).y)<1e-6);
}
assert.equal(visibleScenery.size,11);
console.log('PASS world-anchored scenery, 13 landmarks, 360 fixed stars, four viewports, finite and bounded canvas operations');

// v0.18.6: shop inventory and preview isolation.
const shopQA=new Function(game+effects+';return {COSMETICS,cosmeticState,cosmeticAction,cosmeticPreviewEquip,cosmeticPreviewFrame,cosmeticDraw}')();
assert.equal(shopQA.COSMETICS.length,10);
const shopWallet={coins:10000,...shopQA.cosmeticState({cosmeticOwned:['fire','gold'],cosmeticEquip:{trail:'fire',aura:'gold'}})};
const shopBefore=JSON.stringify(shopWallet);
for(const item of shopQA.COSMETICS){const equip=shopQA.cosmeticPreviewEquip(shopWallet,item.id,true);assert.equal(equip[item.kind],item.id)}
for(const trail of shopQA.COSMETICS.filter(x=>x.kind==='trail'))for(const aura of shopQA.COSMETICS.filter(x=>x.kind==='aura'))for(const superItem of shopQA.COSMETICS.filter(x=>x.kind==='super'))for(const quiet of [false,true])for(const time of [0,250,600,1000,2399]){
 const f=shopQA.cosmeticPreviewFrame(time,quiet),equip={trail:trail.id,aura:aura.id,super:superItem.id};
 let saves=0,restores=0,ops=0;const q=new Proxy({canvas:{width:280,height:240}},{get(o,k){if(k==='canvas')return o.canvas;return (...args)=>{ops++;if(k==='save')saves++;if(k==='restore')restores++;for(const a of args)if(typeof a==='number')assert(Number.isFinite(a))}},set(){return true}});shopQA.cosmeticDraw(q,equip,140,f.foot,.96,f.clock,f.u,f.age,f.superJump,0,quiet);assert.equal(saves,restores);assert(ops<1200);
}
assert.equal(JSON.stringify(shopWallet),shopBefore);assert.deepEqual(shopQA.cosmeticPreviewEquip(shopWallet,'confetti',false),{trail:'confetti'});assert.equal(shopQA.cosmeticPreviewEquip(shopWallet,'confetti',true).aura,'gold');assert.equal(shopQA.cosmeticState({cosmeticOwned:['fire','gold'],cosmeticEquip:{trail:'fire',aura:'gold'}}).cosmeticEquip.trail,'fire');
console.log('PASS ten shop items, 320 combined preview frames, no wallet mutation and legacy saves');

 // v0.18.7: distinct character prop reactions; student retains existing specialized effects.
const comicQA=new Function(game+effects+';return {COMIC_PROPS,COMIC_STORIES,COMIC_EXTRAS,CHAR_NAMES,comicReactionState,drawComicReaction,makeGame}')();
assert.equal(comicQA.COMIC_PROPS.length,comicQA.CHAR_NAMES.length);assert.equal(comicQA.COMIC_PROPS[5],null);
const propSignatures=new Set();
for(const [id,p] of comicQA.COMIC_PROPS.entries()){
 if(!p)continue;assert.equal(p.rows.length,8);assert(p.rows.every(r=>/^[.123]{8}$/.test(r)));propSignatures.add(p.rows.join(''));
 for(const flip of [false,true])for(const mode of ['miss','super','cheer','fall']){
  const g=Object.assign(comicQA.makeGame(),{height:500,impacts:(3-id%3)%3,last:mode==='miss'?'miss':'perfect',combo:5,superJump:mode==='super'});
  const age=mode==='miss'?210:mode==='cheer'?700:250,u=mode==='super'?.3:mode==='fall'?.8:.5,flying=mode==='super'||mode==='fall',frame={u};assert.equal(comicQA.comicReactionState(g,age,frame,id,flying),mode);
  let calls=[],saved=0,restored=0;const q={canvas:{width:390,height:844},save(){saved++},restore(){restored++},fillRect(...args){calls.push(args)}};const before=JSON.stringify(g);
  comicQA.drawComicReaction(q,195,430,1,g,age,frame,id,180,false,'',flying,flip);assert(calls.length>0&&calls.length<=128);assert.equal(saved,restored);assert(calls.every(([x,y,w,h])=>x>=0&&x+w<=390&&y>=180&&y+h<=844));assert.equal(JSON.stringify(g),before);
  calls=[];comicQA.drawComicReaction(q,195,430,1,g,age,frame,id,180,true,'',flying,flip);assert.equal(calls.length,0);comicQA.drawComicReaction(q,195,205,1,g,age,frame,id,180,false,'',flying,flip);assert.equal(calls.length,0);
 }
}
assert.equal(propSignatures.size,11);console.log('PASS 11 distinct character prop stories, 88 reaction frames, HUD safety, no state mutation, reduced motion');

 // v0.18.8: daily missions and automatic settlement.
const dailyQA=new Function(game+';return {dailyOrdinal,dailyMissions,dailyState,syncDaily,dailyRecord,makeGame}')();
const dailyCombos=new Set();
for(let i=0;i<365;i++){
 const key=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10),tasks=dailyQA.dailyMissions(key);assert(tasks.length===3||tasks.length===4);dailyCombos.add(tasks.slice(0,3).map(m=>m.id).join(','));
 const d={coins:0,daily:dailyQA.dailyState(null,key)},run=Object.assign(dailyQA.makeGame(),{settled:true,perfectCount:100,superCount:10,coins:300,eventWins:4,gateIndex:5,maxCombo:40,maxPerfectStreak:40,flawlessPeak:100000});
 const pair=tasks[3]?.pair||[0,1];assert.equal(dailyQA.dailyRecord(d,run,100000,pair,key),tasks.length===4?390:240);assert.equal(dailyQA.dailyRecord(d,run,100000,pair,key),0);
 assert.equal(dailyQA.dailyRecord(d,{...run,dailyRecorded:false},100000,pair,key),0);const before=JSON.stringify(d.daily);dailyQA.syncDaily(d,'2020-01-01');assert.equal(JSON.stringify(d.daily),before);assert.equal(dailyQA.dailyRecord(d,{...run,dailyRecorded:false},100000,pair,'2020-01-01'),0);
 const next=new Date(Date.UTC(2027,0,2+i)).toISOString().slice(0,10);dailyQA.syncDaily(d,next);assert.equal(d.daily.day,next);assert(d.daily.progress.every(n=>n===0));assert.equal(d.daily.paid,0);assert.equal(d.daily.allPaid,false);
 const pending=dailyQA.makeGame();assert.equal(dailyQA.dailyRecord(d,pending,100000,pair,next),0);
}
assert.equal(dailyCombos.size,27);assert.equal(dailyQA.dailyOrdinal('2027-02-30'),null);
console.log('PASS 365 daily rotations, all 27 combinations, reward caps, date rollover, rollback and duplicate settlement');

// Required final home art: deliberately fail until the approved PNG is packaged.
const ensembleArt=readFileSync(new URL('./app/src/main/assets/home-ensemble-v190.png',import.meta.url));assert.equal(ensembleArt.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(ensembleArt.readUInt32BE(16),1024);assert.equal(ensembleArt.readUInt32BE(20),1536);

 // v0.19.1: artwork is the backdrop, not a contained poster in the shrinking home stage.
assert.match(html,/id="homeBackdrop" aria-hidden="true"><div class="homePoster"><\/div>/);
assert.match(html,/\.homePoster\{position:absolute;inset:0;[^}]*background-size:cover,cover/);
assert.doesNotMatch(html,/<div id="homeStage"><div class="homePoster"/);
assert.match(html,/id="recordBtn"[^>]*>BEST SCORE <strong id="homeBestScore"/);
assert.match(ui,/\$\('recordBtn'\)\.onclick=homeRecords/);
assert.match(ui,/function homeRecords\(\)/);
assert.doesNotMatch(html,/id="homeTeam"|id="assistedHome"|id="bestCombo"/);
console.log('PASS full-bleed home artwork and minimal controls, detailed records remain available');

// Each roster entry must own a distinct joke; students retain their atlas-only study story.
assert.equal(comicQA.COMIC_STORIES.length,comicQA.CHAR_NAMES.length);
assert.equal(new Set(comicQA.COMIC_STORIES.map(p=>p.name)).size,12);
assert.equal(comicQA.COMIC_STORIES[5].atlas,true);
for(const [id,story] of comicQA.COMIC_STORIES.entries())if(id!==5)for(const mode of ['miss','super','cheer','fall']){const spec=story[mode];assert(spec.length>=2);for(const key of [spec[0],spec[2]].filter(Boolean))assert(key==='prop'||comicQA.COMIC_EXTRAS[key]);}
for(const prop of Object.values(comicQA.COMIC_EXTRAS))assert(prop.rows.length===8&&prop.rows.every(r=>/^[.123]{8}$/.test(r)));
assert.match(game,/Boss-only frames retain the wig-loss, retrieval and recovery sequence/);
console.log('PASS distinct comedy stories for all 12 characters; boss wig and student atlas retained');


assert.match(html,/id="splash"/);
assert.match(html,/id="splashRetry"/);
assert.match(html,/src="jump-up-splash\.webp"/);
assert.doesNotMatch(html,/studioIntro|studio-logo\.webp|data-stage="studio"/);
assert.doesNotMatch(ui,/introTimer|dataset\.stage='studio'/);
const splashArt=readFileSync(new URL("./app/src/main/assets/jump-up-splash.webp",import.meta.url));assert.equal(splashArt.toString("ascii",0,4),"RIFF");assert.equal(splashArt.toString("ascii",8,12),"WEBP");
assert.match(html,/class="splashTrack"/);
assert.match(read('./app/src/main/AndroidManifest.xml'),/@style\/JumpUpTheme/);
assert.match(read('./app/src/main/res/values-v31/styles.xml'),/windowSplashScreenAnimatedIcon/);
assert.match(read('./app/src/main/res/values/styles.xml'),/#101333/);
const splashHarness=new Function(ui.slice(ui.indexOf('function bootSplash(){'))+ `
 const nodes=new Map(),timers=new Map(),attempts=[];let now=0,seq=0;
 function $(id){if(!nodes.has(id)){const classes=new Set();nodes.set(id,{dataset:{},attrs:{},disabled:false,textContent:'',classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},setAttribute(k,v){this.attrs[k]=v}})}return nodes.get(id)}
 const performance={now:()=>now};
 function setTimeout(fn,ms){const id=++seq;timers.set(id,{fn,at:now+ms});return id}
 function clearTimeout(id){timers.delete(id)}
 function loadArt(){return {then(resolve,reject){attempts.push({resolve,reject})}}}
 function advance(ms){const end=now+ms;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);now=next[1].at;next[1].fn()}now=end}
 return {bootSplash,$,attempts,advance}
`)();
const sh=splashHarness;
sh.bootSplash();assert(sh.$('play').disabled);assert(!sh.$('splash').classList.contains('hidden'));
sh.attempts[0].resolve(true);sh.advance(599);assert(!sh.$('splash').classList.contains('hidden'));sh.advance(1);assert(sh.$('splash').classList.contains('hidden'));assert(!sh.$('play').disabled);
sh.bootSplash();sh.attempts[1].resolve(false);assert.equal(sh.$('splash').dataset.error,'true');assert(!sh.$('splashRetry').classList.contains('hidden'));
sh.bootSplash();sh.advance(12000);assert.equal(sh.$('splash').dataset.error,'true');sh.attempts[2].resolve(true);assert(sh.$('play').disabled);
sh.bootSplash();sh.attempts[3].resolve(true);sh.advance(600);assert(sh.$('splash').classList.contains('hidden'));assert(!sh.$('play').disabled);
console.log('PASS: branded splash, load gating, minimum display, asset failure, timeout and retry');

assert.doesNotMatch(html,/\.homePoster\{right:39%/);
assert.match(html,/@media\(min-aspect-ratio:4\/5\)/);
assert.match(html,/#homeBackdrop::before\{[^}]*home-ensemble-v190\.png[^}]*blur/);
assert.match(html,/\.homePoster\{[^}]*aspect-ratio:2\/3[^}]*background-size:contain/);
assert.match(html,/#home \.homeBottom\{align-self:center;margin:0 auto/);
assert.match(html,/\.splashArtwork img\{[^}]*object-fit:cover/);
assert.match(html,/\.splashArtwork img\{object-fit:contain/);
assert.match(read('./app/src/main/res/values-v31/styles.xml'),/@drawable\/splash_blank/);
assert.match(read('./app/src/main/res/drawable/splash_blank.xml'),/@android:color\/transparent/);
assert.match(read('./app/src/main/java/com/factory/jumpup/MainActivity.java'),/0xFF101333/);
console.log('PASS: fold and tablet layout rules, independent game art and native startup background');
