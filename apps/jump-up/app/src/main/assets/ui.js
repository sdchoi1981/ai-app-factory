'use strict';
const $=id=>document.getElementById(id),app=$('app'),c=$('scene'),ctx=c.getContext('2d');let saved={};try{saved=JSON.parse(localStorage.getItem('jump-up-v1')||'{}')||{}}catch{}const num=x=>Number.isFinite(x)&&x>=0?Math.floor(x):0;
const data={clearCount:safeScore(saved.clearCount),bestClearTime:Number.isFinite(saved.bestClearTime)&&saved.bestClearTime>0?saved.bestClearTime:0,bestScore:safeScore(saved.bestScore),best:Number.isFinite(saved.best)?clamp(saved.best,0,MAX_HEIGHT):0,coins:num(saved.coins),owned:Array.from(new Set([0,...(Array.isArray(saved.owned)?saved.owned.filter(i=>Number.isInteger(i)&&i>=0&&i<SKINS.length):[])])),skin:0,team:initialTeam(saved.team),bestCombo:num(saved.bestCombo),actualBest:Number.isFinite(saved.actualBest)?clamp(saved.actualBest,0,MAX_HEIGHT):0,claimedChallenges:Number.isInteger(saved.claimedChallenges)?saved.claimedChallenges&CHALLENGE_MASK:0,skySeen:Number.isInteger(saved.skySeen)?saved.skySeen&SKY_MASK:0,music:typeof saved.music==='boolean'?saved.music:saved.sound!==false,sound:saved.sound!==false,haptic:saved.haptic!==false};if(data.owned.includes(saved.skin))data.skin=saved.skin;data.milestones=Number.isInteger(saved.milestones)?saved.milestones&MILESTONE_MASK:milestoneMask(data.best)&15;
// Old saves store actual crossed milestones, not a verified peak. Use those as the migration floor.
if(!Number.isFinite(saved.actualBest))data.actualBest=Math.max(data.actualBest,...MILESTONES.filter((m,i)=>data.milestones&(1<<i)),0);
Object.assign(data,cosmeticState(saved),assistedState(saved));data.daily=dailyState(saved.daily,dailyKey());
let continueOffer=false,continueAdId=0;
let runPeak=0;let selectDraft=null,selectStartsGame=false,selectStep=0,selectPulse=-1,previewAt=-1000,judgmentSeq=-1,gaugeJumps=-1,playLayout=null,milestoneAt=-10000,milestonePending='',milestoneId=0,gate={ready:0,go:0},skyRun=makeSkyRun(1),recordRun=makeRecordRun(0),dayTheme='day';const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;let state='home',previous='home',g=makeGame(),last=0,clock=0,impactAt=-10000,rewardRun=null,seq=0,W=180,H=360;
const audio=new JumpAudio(()=>{const A=window.AudioContext||window.webkitAudioContext;return A?new A():null});audio.setPreferences(data.music,data.sound);let audioForeground=true;
function formatHeight(m){return formatAltitude(m)}
function formatClearTime(s){const n=Math.max(0,Math.floor(s));return Math.floor(n/60)+'분 '+String(n%60).padStart(2,'0')+'초'}
const formatScore=n=>safeScore(n).toLocaleString('ko-KR');
function persist(){try{localStorage.setItem('jump-up-v1',JSON.stringify(data))}catch{}}
const bridge=()=>window.JumpUpRewardAds;
function renderStudentResultPose(){
 const canvas=$('studentResultPose'),side=teamFor(data.team).indexOf(STUDENT_CHARACTER);
 const visible=art.ready&&side>=0&&g.done&&!g.cleared&&g.last==='miss';
 canvas.classList.toggle('hidden',!visible);
 $('resultHeading').classList.toggle('student-result',visible);
 if(!visible)return;
 const q=canvas.getContext('2d'),frame=clipFrame('fail',1,false,STUDENT_CHARACTER);
 q.clearRect(0,0,canvas.width,canvas.height);
 sprite(q,canvas.width/2,canvas.height-4,1.04,undefined,'stand',side===1,STUDENT_CHARACTER,frame,false);
}
function show(s){for(const n of ['home','hud','result','modal','select'])$(n).classList.toggle('hidden',n!==s);if(s==='result')renderStudentResultPose();c.classList.toggle('hidden',!gameSceneVisible(s,previous));$('homeBackdrop').classList.toggle('hidden',!homeBackdropVisible(s,previous));try{bridge()?.screen(s==='select'?'modal':s)}catch{}if(state==='modal'||state==='result')audio.stopAll();syncAudio()}
function clearReward(){if(continueAdId){try{bridge()?.cancel(continueAdId)}catch{}continueAdId=0}continueOffer=false;if(rewardRun?.pending)try{bridge()?.cancel(rewardRun.pending)}catch{}rewardRun=null}
function home(){if(syncDaily(data,dailyKey()))persist();shopOpen=false;selectDraft=null;selectStartsGame=false;clearReward();state='home';gate={ready:0,go:0};show('home');$('coins').textContent='코인 '+data.coins;$('homeBestScore').textContent=formatScore(data.bestScore);updateCollectionNav()}
function syncAudio(){const active=audioForeground&&!document.hidden;audio.setActive(active);audio.setMode(audioScene(state,gate.ready>0,g.height,active,data.music));}
function primeAudio(){audio.setPreferences(data.music,data.sound);audio.unlock();syncAudio()}
window.jumpUpAudioActive=active=>{audioForeground=!!active;syncAudio()};
document.addEventListener('pointerdown',primeAudio,{passive:true});
document.addEventListener('keydown',primeAudio);

function start(){
 if(!art.ready)return;
 const next=makeGame(Math.floor(Math.random()*4294967296),true);
 if(!next)return;
 clearReward();g=next;
 runPeak=0;skyRun=makeSkyRun(Math.floor(Math.random()*4294967296));recordRun=makeRecordRun(data.actualBest);dayTheme=chooseDayTheme(Math.random());last=0;impactAt=-10000;judgmentSeq=-1;gaugeJumps=-1;milestoneAt=-10000;milestonePending='';milestoneId=0;state='play';gate=startGate();show('hud');measurePlayScene();refresh();renderStartCue();primeAudio()}
function renderStartCue(){
 const cue=$('startCue'),phase=gate.ready>0?'ready':gate.go>0?'go':'';
 if(cue.dataset.phase!==phase){cue.dataset.phase=phase;cue.textContent=phase==='ready'?'READY':phase==='go'?'GO!':'';if(phase==='ready')audio.cue('ready')}
 $('jump').disabled=gate.ready>0||g.ending;
 if(gate.ready>0)$('prompt').textContent='준비!';
}
function startTone(){audio.cue('go')}
function feedback(q){if(g.gateNotice.startsWith('WARNING'))audio.cue('milestone');else if(g.gateNotice.includes('성공!'))audio.cue('record');else if(g.eventNotice.includes('성공!'))audio.cue('claim');if(data.haptic&&navigator.vibrate)navigator.vibrate(q==='perfect'?(g.superJump?(reducedMotion()?24:[32,25,45]):24):q==='good'?9:35);audio.cue(q==='perfect'?(g.superJump?'super':superVisualState(g)==='charged'?'charge':'perfect'):q);if(g.superJump&&q==='perfect'||q==='miss')audio.cue('voice'+teamFor(data.team)[g.turn])}
function refresh(dt=0){const f=cameraFrame(g.height,g.elapsed,H,W,false,playLayout,flightFor(g));if(state==='play'&&gate.ready===0){runPeak=Math.max(runPeak,f.meters);if(g.missCount===0)g.flawlessPeak=Math.max(g.flawlessPeak,f.meters);scheduleSkyEncounter(skyRun,g,clock);const fresh=trackSkyEncounter(skyRun,f,W,H,clock,dt,playLayout?.hudSafe??0,data.skySeen);if(fresh){data.skySeen|=fresh;persist();audio.cue('discovery')}}$('height').textContent=formatHeight(runPeak);$('runScore').textContent=formatScore(g.score);$('scoreMultiplier').textContent='×'+scoreMultiplier(g.perfectStreak);$('altitude').textContent=formatHeight(f.meters);renderRoute();$('lives').textContent='♥'.repeat(Math.max(0,g.lives))+'♡'.repeat(3-Math.max(0,g.lives));if(!g.continued&&state==='play'&&gate.ready===0&&trackRecord(recordRun,f.meters,clock))audio.cue('record');const recordFlash=!g.continued&&recordRun.crossed&&clock-recordRun.at<1300;$('world').textContent=g.ending?'블랙홀 · 흡수 중':recordFlash?'NEW RECORD!':WORLDS[f.zone];$('world').classList.toggle('record-crossed',recordFlash);recordMilestones(f.meters);renderGauge();renderJudgment();$('hud').classList.toggle('blackHoleEnding',g.ending);$('assistedHUD').classList.toggle('hidden',!g.continued);$('assistedHUD').textContent='이어하기 · 별도 기록';$('endingCue').classList.toggle('hidden',!g.ending)}
function renderRoute(){
 const goal=nextRouteGoal(runPeak),pct=Math.floor(routeProgress(runPeak)*100),charge=superCharge(g);
 $('routeFill').style.width=pct+'%';$('routeProgress').setAttribute('aria-valuenow',String(pct));$('routePercent').textContent=pct+'%';
 const b=activeBreakthrough(g),rhythm=rhythmFor(g);
 const eventText=b||g.ending?'':altitudeEventText(g);$('routeGoal').textContent=g.gateNotice|| (b?b.name+' · PERFECT '+g.gateProgress+'/'+b.required:eventText|| (goal.done?'블랙홀 도달!':'다음 · '+goal.name));$('routeGoal').classList.toggle('eventActive',Boolean(eventText)&&!g.gateNotice);
 $('routeGoal').classList.toggle('gateActive',Boolean(b)||Boolean(g.gateNotice));
 $('difficultyLabel').textContent=b?'착지 '+rhythm.label+(g.gateIndex>=2?' · 변동 목표':' · 정밀 타이밍'):rhythm.name+' · '+rhythm.label+' 리듬';
 $('hud').classList.toggle('bossActive',Boolean(b));$('bossBand').classList.toggle('hidden',!b);$('normalSuperBand').classList.toggle('hidden',Boolean(b));
 if(b){$('bossTitle').textContent='⚠ '+b.boss;$('bossCount').textContent=g.gateProgress+'/'+b.required;for(let i=0;i<15;i++){const cell=$('bossMeter').children[i];cell.classList.toggle('hidden',i>=b.required);cell.classList.toggle('charged',i<g.gateProgress)}}
 $('superCount').textContent=charge+'/'+SUPER_EVERY;
 $('superMeter').dataset.ready=String(charge===SUPER_EVERY);const superState=superVisualState(g);$('normalSuperBand').dataset.superState=superState;$('superLabel').textContent=superState==='charged'?'NEXT SUPER':superState==='launch'?'SUPER!':'SUPER';
 for(let i=0;i<SUPER_EVERY;i++)$('superMeter').children[i].classList.toggle('charged',i<charge);
}
function renderGauge(){
 const model=timingGauge(g),gauge=$('timingGauge'),track=$('timingTrack'),p=$('prompt');
 if(gaugeJumps!==g.impacts){gaugeJumps=g.impacts;for(const [key,value] of [['good-start',model.goodStart],['perfect-start',model.perfectStart],['perfect-end',model.perfectEnd],['good-end',model.goodEnd],['landing',model.landing]])track.style.setProperty('--'+key,(100*value).toFixed(4)+'%')}
 track.style.setProperty('--cursor',(100*model.cursor).toFixed(4)+'%');
 const phase=model.quality!=='miss'?model.quality:model.early?'flight':'late';
 if(gauge.dataset.phase!==phase)gauge.dataset.phase=phase;
 const message=model.quality==='perfect'?'지금 터치!':model.quality==='good'?(activeBreakthrough(g)?'PERFECT 필요':'터치!'):!model.early?'시간 초과':timing(g)<-.45?'점프 중…':'착지 준비!';
 if(p.textContent!==message)p.textContent=message;
}
function recordMilestones(m){const fresh=newMilestones(m,data.milestones);if(!fresh)return;data.milestones|=fresh;milestonePending=milestoneLabel(fresh);milestoneAt=-10000;milestoneId++;persist();audio.cue('milestone')}
function renderJudgment(){const flash=$('flash');let j=judgmentFor(g,clock-impactAt),key='hit-'+g.impacts;
 if(!j&&milestonePending){if(milestoneAt===-10000)milestoneAt=clock;if(clock-milestoneAt<1050){j={quality:'milestone',label:milestonePending,combo:'NEW HEIGHT!'};key='milestone-'+milestoneId}else milestonePending=''}
 if(!j){flash.classList.remove('judgment-on');flash.dataset.quality='';flash.dataset.super='false';return}
 if(judgmentSeq===key)return;judgmentSeq=key;flash.classList.remove('judgment-on');flash.dataset.quality=j.quality;flash.dataset.super=String(j.quality==='perfect'&&g.superJump);$('judgmentText').textContent=j.label;$('judgmentCombo').textContent=j.combo;$('judgmentPoints').textContent=j.quality==='perfect'||j.quality==='good'?'+'+formatScore(g.lastScore)+(j.quality==='perfect'&&g.superJump?' · SUPER +500 포함':''):'';void flash.offsetWidth;flash.classList.add('judgment-on')
}
// Event and animation timestamps share the WebView monotonic time origin.
// Consume the fraction of a frame before judging, then the next frame consumes only its remainder.
function syncInputTime(event){const t=event?.timeStamp;if(!last||!Number.isFinite(t)||t<=last||t-last>1000)return true;const before=g.impacts,dt=clamp((t-last)/1000,0,.05);last=t;stepPlay(dt);return state==='play'&&!g.done&&!g.ending&&g.impacts===before;}
function action(event){if(state!=='play'||gate.ready>0)return;if(g.ending||!syncInputTime(event))return;const q=tap(g);if(q==='ignored')return;impactAt=clock;feedback(q);refresh();if(g.done)finish()}
function renderResultTiming(showAdvice){
 $('retryTiming').textContent=showAdvice?timingAdvice(g):'';
 $('retryTiming').classList.toggle('hidden',!showAdvice);
}
function showContinueOffer(note=''){
 renderResultTiming(false);
 continueOffer=true;state='result';show('result');
 $('resultDetails').open=false;$('resultDetails').classList.add('hidden');$('resultMode').textContent='';$('resultTitle').textContent='이어하기';$('resultScore').textContent=formatScore(g.score);$('resultBestScore').textContent=formatScore(data.bestScore);$('resultHeight').textContent=formatHeight(runPeak);$('stats').textContent='PERFECT '+g.perfectCount+' · GOOD '+g.goodCount+' · MISS '+g.missCount;$('accuracy').textContent='PERFECT 정확도 '+(g.impacts?Math.round(g.perfectCount/g.impacts*100):0)+'%';$('timingSummary').textContent=timingSummary(g);$('gateSummary').textContent=gateSummary(g);$('resultCombo').textContent='최고 콤보 '+g.maxCombo;$('spaceBonus').textContent='우주 도달 보너스 +'+formatScore(g.spaceBonus);$('clearStats').classList.add('hidden');$('resultDiscovery').textContent='';$('eventResult').textContent='';$('dailyResult').textContent='';$('rewardLabel').textContent='획득 예정 코인';$('reward').textContent='+'+formatScore(g.coins);
 $('continuePanel').classList.remove('hidden');$('continueBalance').textContent='보유 코인 '+data.coins+' · 이어하기 기록은 별도 저장';$('continueCoin').disabled=!!continueAdId||data.coins<CONTINUE_COST;$('continueAd').classList.toggle('hidden',!bridge());$('continueAd').disabled=!!continueAdId;$('continueEnd').disabled=!!continueAdId;$('continueNote').textContent=note|| (data.coins<CONTINUE_COST?'코인이 부족합니다.':'');
 for(const id of ['rewardAd','retry','toHome'])$(id).classList.add('hidden');$('rewardNote').textContent='';
}
function resumeContinue(method){if(state!=='result'||!continueOffer||!continueRun(g,data,method))return false;continueOffer=false;continueAdId=0;persist();state='play';gate=startGate();last=0;impactAt=-10000;judgmentSeq=-1;gaugeJumps=-1;milestonePending='';$('continuePanel').classList.add('hidden');show('hud');measurePlayScene();refresh();renderStartCue();primeAudio();return true}
function requestContinueAd(){if(!continueOffer||continueAdId||!bridge()||!canContinue(g))return;const id=++seq;continueAdId=id;showContinueOffer('광고 준비 중…');try{bridge().show(id)}catch{window.jumpUpRewardComplete(id,false)}}
function endContinue(){if(!continueOffer||continueAdId)return;continueOffer=false;finalizeRun()}
function finish(){if(state!=='play')return;if(canContinue(g)){showContinueOffer();audio.cue('finish');return}finalizeRun()}
function finalizeRun(){const priorBest=g.continued?data.assistedBestScore:data.bestScore,scoreRecord=!g.continued&&g.score>priorBest,record=!g.continued&&runPeak>data.actualBest;if(!settleRun(g,data,runPeak))return;const dailyBonus=dailyRecord(data,g,runPeak,teamFor(data.team),dailyKey());persist();rewardRun={amount:g.coins,pending:0,claimed:false};state='result';show('result');$('continuePanel').classList.add('hidden');for(const id of ['retry','toHome'])$(id).classList.remove('hidden');audio.cue(record||scoreRecord?'record':'finish');$('resultTitle').textContent=g.cleared?'GAME CLEAR!':scoreRecord?'NEW BEST SCORE!':record?'NEW RECORD!':'도전 종료';$('resultDetails').open=false;$('resultDetails').classList.remove('hidden');$('resultMode').textContent=g.continued?'이어하기 · 별도 기록':'';$('clearStats').classList.toggle('hidden',!g.cleared);$('clearStats').textContent=g.cleared?'블랙홀 도달! · '+formatClearTime(g.playTime)+' / 최단 '+formatClearTime(g.continued?data.assistedBestClearTime:data.bestClearTime):'';$('spaceBonus').textContent='우주 도달 보너스 +'+formatScore(g.spaceBonus);$('resultScore').textContent=formatScore(g.score);$('resultBestScore').textContent=formatScore(g.continued?data.assistedBestScore:data.bestScore);$('resultHeight').textContent=formatHeight(runPeak);$('stats').textContent='PERFECT '+g.perfectCount+' · GOOD '+g.goodCount+' · MISS '+g.missCount;$('accuracy').textContent='PERFECT 정확도 '+(g.impacts?Math.round(g.perfectCount/g.impacts*100):0)+'%';$('timingSummary').textContent=timingSummary(g);$('gateSummary').textContent=gateSummary(g);$('resultCombo').textContent='최고 콤보 '+g.maxCombo;$('resultDiscovery').textContent=skyRun.newMask?'새 발견: '+SKY_OBJECTS.filter(o=>skyRun.newMask&o.bit).map(o=>o.name).join(', '):'';$('dailyResult').textContent=dailyBonus?'오늘의 도전 보상 +'+formatScore(dailyBonus)+' 코인 (별도 지급)':'';$('eventResult').textContent=g.eventBonus?'돌발 미션 보너스 +'+formatScore(g.eventBonus)+' 코인':'';$('rewardLabel').textContent='획득 코인';$('reward').textContent='+'+formatScore(g.coins);renderResultTiming(true);renderAd()}
function renderAd(note=''){const e=$('rewardAd');e.classList.toggle('hidden',!bridge()||!rewardRun?.amount);e.disabled=!!(rewardRun?.pending||rewardRun?.claimed);e.textContent=rewardRun?.claimed?'2배 보상 완료':rewardRun?.pending?'광고 준비 중…':'광고 보고 코인 × 2';$('rewardNote').textContent=note}
function requestAd(){if(state!=='result'||!bridge()||!rewardRun?.amount||rewardRun.pending||rewardRun.claimed)return;const id=++seq;rewardRun.pending=id;renderAd();try{bridge().show(id)}catch{window.jumpUpRewardComplete(id,false)}}
window.jumpUpRewardComplete=(id,earned)=>{if(continueAdId&&id===continueAdId){continueAdId=0;if(earned===true&&resumeContinue('ad'))return;showContinueOffer('광고를 완료하지 못했습니다.');return}if(!rewardRun||rewardRun.pending!==id)return;const n=rewardAmount(rewardRun,id,earned);rewardRun.pending=0;if(n){rewardRun.claimed=true;data.coins+=n;persist();$('reward').textContent='+'+formatScore(rewardRun.amount+n);renderAd('추가 보상 지급 완료')}else renderAd('광고를 완료하지 못했습니다. 기존 보상은 유지됩니다.')};
window.jumpUpAdPrivacy=ok=>{const e=$('privacyNote');if(e)e.textContent=ok?'개인정보 설정 확인 완료':'현재 변경할 옵션이 없습니다.'};
function closeModal(){shopOpen=false;state=previous;last=0;show(state==='play'?'hud':state);if(state==='home')home();if(state==='select')renderSelect();if(state==='play'){gate=startGate();measurePlayScene();refresh();renderStartCue();primeAudio()}}
function modal(title,body){shopOpen=false;if(state!=='modal')previous=state;state='modal';show('modal');$('panel').innerHTML='<h2>'+title+'</h2>'+body+'<button id="close" class="btn">뒤로 / 닫기</button>';$('close').onclick=closeModal}
function updateCollectionNav(){
 $('collectionBtn').textContent='도감 '+seenCount(data.skySeen)+'/'+SKY_OBJECTS.length;
 const count=claimableCount(data);$('challengeBtn').textContent='도전'+(count?' · '+count:'');
}
function collection(){
 if(!art.ready)return;
 modal('하늘 발견 도감','<div class="collectionProgress">'+seenCount(data.skySeen)+' / '+SKY_OBJECTS.length+' 발견</div><progress class="collectBar" max="'+SKY_OBJECTS.length+'" value="'+seenCount(data.skySeen)+'"></progress><div class="collectionGrid">'+SKY_OBJECTS.map(o=>{const e=collectionEntry(data.skySeen,o);return '<div class="collectCard" data-known="'+e.known+'" data-tier="'+o.tier+'"><canvas id="collect'+o.cell+'" width="192" height="144" aria-hidden="true"></canvas><strong>'+e.name+'</strong><small>'+({normal:'일반',special:'특별',rare:'희귀'}[o.tier])+'</small><small>'+formatHeight(o.min)+' ~ '+formatHeight(o.max)+'</small></div>'}).join('')+'</div>');
 for(const o of SKY_OBJECTS){const cv=$('collect'+o.cell),q=cv.getContext('2d'),scale=Math.min(168/o.sw,124/o.sh),w=o.sw*scale,h=o.sh*scale;q.imageSmoothingEnabled=false;
 q.drawImage(art.objects,(o.cell%3)*192+Math.floor((192-o.sw)/2),Math.floor(o.cell/3)*192+Math.floor((192-o.sh)/2),o.sw,o.sh,(192-w)/2,(144-h)/2,w,h);
 if(!(data.skySeen&o.bit)){q.globalCompositeOperation='source-in';q.fillStyle='#141b32';q.fillRect(0,0,192,144);q.globalCompositeOperation='source-over'}
 }
}
function dailyTabs(tab){return '<div class="fxTabs dailyTabs"><button id="dailyTab" class="btn secondary" aria-pressed="'+(tab==='daily')+'">오늘의 도전</button><button id="lifetimeTab" class="btn secondary" aria-pressed="'+(tab==='lifetime')+'">누적 도전</button></div>'}
function wireDailyTabs(){$('dailyTab').onclick=dailyChallenges;$('lifetimeTab').onclick=challenges}
function dailyChallenges(){
 const key=dailyKey();if(syncDaily(data,key))persist();const d=data.daily,missions=dailyMissions(d.day),done=[0,1,2].filter(i=>d.paid&(1<<i)).length;
 const lock=key!==d.day?'<p class="fxHint">기기 날짜를 확인해 주세요. 기록된 날짜까지 일일 보상이 잠깁니다.</p>':'';
 modal('도전 과제',dailyTabs('daily')+'<div class="collectionProgress">'+d.day+' · 매일 자정 갱신 · 코인 '+formatScore(data.coins)+'</div>'+lock+'<div class="challengeList">'+missions.map((m,i)=>{const paid=Boolean(d.paid&(1<<i)),n=d.progress[i],unit=v=>['height','flawless'].includes(m.id)?formatHeight(v):String(v);return '<div class="challengeCard"><div class="challengeHead"><strong>'+m.name+'</strong><small>+'+m.reward+' 코인</small></div><p class="dailyDesc">'+m.desc+'</p><progress class="collectBar" max="'+m.target+'" value="'+n+'"></progress><div class="challengeFoot"><span>'+unit(n)+' / '+unit(m.target)+'</span><span class="dailyPaid">'+(paid?'보상 지급 완료':'진행 중')+'</span></div></div>'}).join('')+'<div class="challengeCard"><div class="challengeHead"><strong>오늘의 기본 미션 올클리어</strong><small>+50 코인</small></div><p class="dailyDesc">'+done+' / 3 · '+(d.allPaid?'보상 지급 완료':'진행 중')+'</p></div></div><p class="fxHint">판 종료 시 자동 집계 및 지급 · 광고 2배 보상 제외</p>');wireDailyTabs();
}
function challenges(){
 const units=(c,v)=>c.kind==='height'?formatHeight(v):Math.floor(v)+(c.kind==='seen'?'종':'회');
 modal('도전 과제',dailyTabs('lifetime')+'<div class="collectionProgress">받을 수 있는 보상 '+claimableCount(data)+'개 · 코인 '+data.coins+'</div><div class="challengeList">'+CHALLENGES.map(c=>{const n=challengeProgress(data,c),done=Boolean(data.claimedChallenges&c.bit);return '<div class="challengeCard"><div class="challengeHead"><strong>'+c.name+'</strong><small>+'+c.reward+' 코인</small></div><progress class="collectBar" max="'+c.target+'" value="'+n+'"></progress><div class="challengeFoot"><span>'+units(c,n)+' / '+units(c,c.target)+'</span><button id="claim-'+c.id+'" class="btn secondary" '+(done||n<c.target?'disabled':'')+'>'+(done?'받음':n>=c.target?'받기':'진행 중')+'</button></div></div>'}).join('')+'</div>');
 wireDailyTabs();for(const c of CHALLENGES)$('claim-'+c.id).onclick=()=>{if(claimChallenge(data,c.id)){persist();challenges();audio.cue('claim')}};
}
// Character-specific selection performances, in the stable CHAR_NAMES order.
const SELECT_GAGS=Object.freeze([
 ['만렙 점프','필살기 발동! 현실에서도 통하겠지?','prep','success','✦','#ff8487'],
 ['안경 파워','안경만 고쳐 쓰면 PERFECT!','prep','success','⚡','#8edbff'],
 ['옥상 고수','동네 널뛰기 경력 30년이야!','land','success','★','#ffc78b'],
 ['응원 폭발','최애야! 이 점프를 받아줘!','success','air','♥','#ff9cdd'],
 ['대머리 광채','부장님 머리가 눈부십니다!','prep','success','✧','#ffe881'],
 ['수능 탈출','이건 모의고사에 안 나오잖아!','fail','success','!?','#b6c9ff'],
 ['요구르트 특급','하늘까지 배달 갑니다~','prep','air','♪','#ffcf82'],
 ['치킨 날개','오늘은 닭 대신 제가 날아요!','rise','air','♨','#ffae75'],
 ['초고속 배송','배송 완료! 수령지는 구름 위!','rise','success','➜','#9ee5c9'],
 ['근손실 방지','하체 운동은 널뛰기로!','prep','land','✦','#c4f29c'],
 ['PC방 버프','사장님, 1시간 추가요!','fail','success','＋','#a8c1ff'],
 ['예비군 점프','훈련 끝! 집에 보내주세요!','land','success','!','#d7e5a2']
].map(Object.freeze));
const SELECT_REACTION_MS=1100;
function selectionFrame(variant,t,age,quiet=false){
 const gag=SELECT_GAGS[variant],reacting=age>=0&&age<SELECT_REACTION_MS;
 if(quiet)return clipFrame(reacting?gag[3]:'idle',reacting?1:0,false,variant);
 if(!reacting)return clipFrame('idle',t/idleDuration(variant),true,variant);
 const p=age/SELECT_REACTION_MS;
 return p<.4?clipFrame(gag[2],p/.4,false,variant):clipFrame(gag[3],(p-.4)/.6,false,variant);
}
function skins(startAfterSelection=false){if(!art.ready)return;selectStartsGame=startAfterSelection===true;selectDraft=teamFor(data.team).slice();selectStep=0;selectPulse=-1;previewAt=-1000;state='select';show('select');renderSelect()}
function renderSelect(){if(!selectDraft)return;$('selectStage').textContent=selectStep===0?'1P · 왼쪽 캐릭터 선택':'2P · 오른쪽 캐릭터 선택';$('selectNext').textContent=selectStep===0?'1P 확정 · 다음':selectStartsGame?'게임 시작':'팀 선택 완료';for(let i=0;i<2;i++){$('player'+i).classList.toggle('active',selectStep===i);const v=selectDraft[i],gag=SELECT_GAGS[v];$('playerName'+i).textContent=CHAR_NAMES[v];$('heroGag'+i).textContent=gag[0];$('heroQuote'+i).textContent=gag[1];$('heroBurst'+i).textContent=gag[4];const b=$('player'+i);b.style.setProperty('--hero-accent',gag[5]);b.setAttribute('aria-current',selectStep===i?'step':'false')}
for(let i=0;i<CHAR_NAMES.length;i++){const b=$('pick'+i);b.disabled=selectStep===1&&i===selectDraft[0];b.dataset.teamSlot=i===selectDraft[0]?'1P':i===selectDraft[1]?'2P':'';b.classList.toggle('picked',i===selectDraft[selectStep]);b.setAttribute('aria-pressed',i===selectDraft[selectStep]?'true':'false');const cv=$('face'+i),q=cv.getContext('2d');q.clearRect(0,0,cv.width,cv.height);sprite(q,cv.width/2,cv.height-4,cv.height/104*.98,SKINS[data.skin].c[i],'stand',false,i,0,false)}drawSelection(performance.now(),true)}
function drawSelection(t,force=false){if(!selectDraft||!force&&t-previewAt<75)return;previewAt=t;for(let i=0;i<2;i++){const cv=$('hero'+i),q=cv.getContext('2d'),v=selectDraft[i],age=t-selectPulse,celebrate=i===selectStep&&selectPulse>=0&&age>=0&&age<SELECT_REACTION_MS,quiet=reducedMotion();$('player'+i).dataset.reacting=String(celebrate);const id=selectionFrame(v,t,celebrate?age:-1,quiet);q.clearRect(0,0,cv.width,cv.height);sprite(q,cv.width/2,cv.height-12,cv.width/104*.98,SKINS[data.skin].c[v],'stand',i===1,v,id,false,v>=4?neighborhoodMotion({variant:v,flying:false,u:0,age:celebrate?480+Math.min(age,459):-1,clock:t,last:celebrate?'perfect':'',combo:celebrate?5:0,quiet}):null)}}
function selectPick(id){if(state!=='select'||!selectDraft)return;const next=chooseCharacter(selectDraft,selectStep,id);if(next===selectDraft)return;selectDraft=next;selectPulse=performance.now();$('player'+selectStep).dataset.reacting='false';renderSelect()}
function selectNext(){if(state!=='select'||!selectDraft)return;if(selectStep===0){selectStep=1;selectPulse=-1;renderSelect();return}const index=teamIndex(selectDraft);if(index<0)return;data.team=index;persist();const playNow=selectStartsGame;selectDraft=null;selectStartsGame=false;if(playNow)start();else home()}
function selectBack(){if(state!=='select')return;if(selectStep===1){selectStep=0;selectPulse=-1;renderSelect()}else home()}
let shopKind='trail',shopOpen=false,shopItem='',shopCombined=true,shopPreviewAt=-1,shopPreviewStart=-1;
function drawShopPreview(t,force=false){
 if(state!=='modal'||!shopOpen||document.hidden||!art.ready)return;
 const cv=$('fxLivePreview');if(!cv)return;
 const quiet=reducedMotion();
 if(shopPreviewStart<0)shopPreviewStart=t;
 if(!force&&(quiet||t-shopPreviewAt<50))return;shopPreviewAt=t;
 const q=cv.getContext('2d'),f=cosmeticPreviewFrame(t-shopPreviewStart,quiet);
 const v=teamFor(data.team)[0],equip=cosmeticPreviewEquip(data,shopItem,shopCombined);
 q.fillStyle='#131d38';q.fillRect(0,0,280,240);
 for(let j=0;j<18;j++)pixel(q,(j*71+11)%280,(j*43+15)%240,j%5===0?2:1,j%5===0?2:1,'#465675');
 pixel(q,26,224,228,3,'#63789a');
 cosmeticDraw(q,equip,140,f.foot,.96,f.clock,f.u,f.age,f.superJump,0,quiet);
 sprite(q,140,f.foot,.96,SKINS[data.skin].c[v],'stand',false,v,clipFrame(f.u<.5?'rise':'fall',quiet?.5:f.u,false,v),true);
}
function effectShop(kind=shopKind,note='',selected=shopItem){
 if(!art.ready)return;shopKind=COSMETIC_KINDS.includes(kind)?kind:'trail';
 const labels={trail:'점프 궤적',aura:'오라',super:'슈퍼 점프'},list=COSMETICS.filter(i=>i.kind===shopKind);
 shopItem=list.some(i=>i.id===selected)?selected:(data.cosmeticEquip[shopKind]||list[0].id);
 const current=list.find(i=>i.id===shopItem);
 modal('COIN SHOP','<div class="fxBalance"><span>보유 코인</span><strong>'+formatScore(data.coins)+'</strong></div><div class="fxTabs">'+COSMETIC_KINDS.map(k=>'<button class="btn secondary" id="tab-'+k+'" aria-pressed="'+(shopKind===k)+'">'+labels[k]+'</button>').join('')+'</div><div class="fxLive"><canvas id="fxLivePreview" width="280" height="240" aria-label="장착 효과 미리보기"></canvas><div class="fxLiveControls"><strong id="fxPreviewName">'+current.name+'</strong><button class="btn secondary" id="fxCompare" aria-pressed="'+shopCombined+'">'+(shopCombined?'장착 조합':'단독 효과')+'</button></div></div><p class="fxHint">미리보기는 무료 · 능력치 변화 없음</p><div class="fxStatus" role="status">'+note+'</div><div class="fxList">'+list.map(i=>{const own=data.cosmeticOwned.includes(i.id),on=data.cosmeticEquip[i.kind]===i.id;return '<article class="fxCard" data-equipped="'+on+'"><button class="fxThumb" id="fx-pick-'+i.id+'" aria-label="'+i.name+' 미리보기" aria-pressed="'+(shopItem===i.id)+'"><canvas id="fx-preview-'+i.id+'" width="240" height="176" aria-hidden="true"></canvas><span>미리보기</span></button><div class="fxInfo"><strong>'+i.name+'</strong><small>'+i.desc+'</small><button id="fx-buy-'+i.id+'" class="btn secondary" '+(!own&&data.coins<i.cost?'disabled':'')+'>'+(on?'장착 해제':own?'장착':formatScore(i.cost)+' 코인')+'</button><small class="fxOwned">'+(on?'장착 중':own?'보유 중':data.coins<i.cost?'코인 부족':'영구 소장')+'</small></div></article>'}).join('')+'</div>');
 shopOpen=true;shopPreviewStart=-1;shopPreviewAt=-1;
 for(const k of COSMETIC_KINDS)$('tab-'+k).onclick=()=>effectShop(k);
 $('fxCompare').onclick=()=>{if(state!=='modal'||!shopOpen)return;shopCombined=!shopCombined;$('fxCompare').textContent=shopCombined?'장착 조합':'단독 효과';$('fxCompare').setAttribute('aria-pressed',String(shopCombined));shopPreviewStart=-1;drawShopPreview(performance.now(),true)};
 for(const i of list){
  const cv=$('fx-preview-'+i.id),q=cv.getContext('2d'),e={};e[i.kind]=i.id;q.fillStyle='#111a36';q.fillRect(0,0,240,176);cosmeticDraw(q,e,120,112,.85,1800,.25,220,true,0,true);const v=teamFor(data.team)[0];sprite(q,120,112,.85,SKINS[data.skin].c[v],'stand',false,v,clipFrame('rise',.4,false,v),true);
  $('fx-pick-'+i.id).onclick=()=>{if(state!=='modal'||!shopOpen)return;shopItem=i.id;$('fxPreviewName').textContent=i.name;for(const item of list)$('fx-pick-'+item.id).setAttribute('aria-pressed',String(item.id===i.id));shopPreviewStart=-1;drawShopPreview(performance.now(),true);$('fxLivePreview').scrollIntoView?.({block:'nearest'})};
  $('fx-buy-'+i.id).onclick=()=>{if(state!=='modal'||!shopOpen||shopKind!==i.kind)return;const result=cosmeticAction(data,i.id);if(result==='poor'||result==='invalid')return;persist();audio.cue('claim');const scroll=$('panel').scrollTop;effectShop(shopKind,i.name+' · '+({bought:'구매 및 장착 완료',on:'장착 완료',off:'해제 완료'}[result]),i.id);$('panel').scrollTop=scroll};
 }
 drawShopPreview(performance.now(),true);
}
for(let i=0;i<CHAR_NAMES.length;i++)$('pick'+i).onclick=()=>selectPick(i);
$('selectNext').onclick=selectNext;$('selectBack').onclick=selectBack;$('selectClose').onclick=home;
window.jumpUpBack=()=>{if(state==='select'){selectBack();return true}if(state==='modal'){closeModal();return true}if(state==='play'){$('pauseBtn').click();return true}if(state==='result'){if(continueOffer){endContinue();return true}home();return true}return false};
function homeRecords(){modal('최고 기록','<div class="homeRecordDetail">'+[
 ['최고 점수',formatScore(data.bestScore)],['실제 최고 높이',formatHeight(data.actualBest)],['최고 콤보',String(data.bestCombo)],['선택 팀',teamFor(data.team).map(i=>CHAR_NAMES[i]).join(' + ')],['이어하기 최고 점수',formatScore(data.assistedBestScore)]
 ].map(([label,value])=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>').join('')+'</div>')}
$('recordBtn').onclick=homeRecords;
$('coins').onclick=$('shopBtn').onclick=()=>effectShop('trail'); $('settingsBtn').onclick=()=>{modal('설정','<label class="setting">배경 음악<input id="music" type="checkbox" '+(data.music?'checked':'')+'></label><label class="setting">효과음<input id="sound" type="checkbox" '+(data.sound?'checked':'')+'></label><label class="setting">진동<input id="haptic" type="checkbox" '+(data.haptic?'checked':'')+'></label>'+(bridge()?'<button id="privacy" class="btn secondary">광고 개인정보 설정</button><p id="privacyNote"></p>':''));for(const k of ['music','sound','haptic'])$(k).onchange=e=>{data[k]=e.target.checked;persist();primeAudio()};if(bridge())$('privacy').onclick=()=>{try{bridge().privacy()}catch{window.jumpUpAdPrivacy(false)}}};
$('helpBtn').onclick=()=>modal('게임 방법','<p>상단 게이지의 커서가 황금색 PERFECT 구간에 들어오면 터치하세요.<br>초록색은 GOOD, 너무 빠르거나 늦으면 MISS입니다.<br>반대편 친구가 더 높이 날아갑니다.<br>연속 PERFECT 7회마다 슈퍼 점프!<br>고도가 높아지면 판정 범위가 좁아지고 점프마다 리듬이 바뀝니다. 게이지는 실제 착지 시간과 일치합니다.<br>관문에 도달하면 표시된 횟수만큼 연속 PERFECT를 성공하세요. GOOD 또는 MISS는 관문 연속 기록을 초기화합니다.<br>달 이후 관문은 점프마다 금색 착지 지점과 리듬이 바뀝니다. 점프 도중에는 목표가 움직이지 않습니다.<br>돌발 미션은 표시된 횟수 안에 PERFECT를 달성하면 추가 코인을 줍니다. 미션 실패 시 별도 벌점은 없습니다.<br>관문을 통과하면 50코인! 실수 3회면 종료됩니다.</p>');$('skinBtn').onclick=skins;$('collectionBtn').onclick=collection;$('challengeBtn').onclick=dailyChallenges;
$('pauseBtn').onclick=()=>{if(state==='play'){modal('일시정지','<button id="quit" class="btn secondary">홈으로</button>');$('quit').onclick=home}};$('play').onclick=()=>skins(true);$('retry').onclick=()=>start();$('toHome').onclick=home;$('jump').onclick=action;$('rewardAd').onclick=requestAd;$('continueCoin').onclick=()=>{if(!continueAdId)resumeContinue('coin')};$('continueAd').onclick=requestContinueAd;$('continueEnd').onclick=endContinue;
c.addEventListener('pointerup',e=>{if(state==='play'){e.preventDefault();action(e)}});document.addEventListener('keydown',e=>{if(e.code==='Escape'&&window.jumpUpBack()){e.preventDefault();return}if(e.code==='Space'&&!e.repeat&&state==='play'){e.preventDefault();action(e)}});document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&state==='play')$('pauseBtn').click();syncAudio()});
function measurePlayScene(){if(state!=='play')return;const a=app.getBoundingClientRect(),header=$('hudHeader').getBoundingClientRect(),jump=$('jump').getBoundingClientRect();if(a.height<=0||header.height<=0)return;const ratio=H/a.height;playLayout=playSceneLayout(H,W,(header.bottom-a.top)*ratio,(jump.top-a.top)*ratio)}
function resize(){const r=app.getBoundingClientRect();W=Math.max(120,Math.round(r.width));H=Math.max(180,Math.round(r.height));c.width=W;c.height=H;ctx.imageSmoothingEnabled=false;measurePlayScene()}window.addEventListener('resize',resize);resize();
if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(measurePlayScene);observer.observe($('hudHeader'));observer.observe($('jump'))}
function draw(){if(state==='home')return;if(!gameSceneVisible(state==='play'?'hud':state,previous))return;if(g.ending){drawBlackHoleEnding(ctx,W,H,g,teamFor(data.team),SKINS[data.skin].c,reducedMotion());return}const demo=false,colors=SKINS[data.skin].c,layout=demo?null:playLayout,frame=cameraFrame(g.height,g.elapsed,H,W,demo,layout,flightFor(g)),base=frame.boardY,cx=Math.round(W/2),half=boardHalf(W),sc=layout?layout.scale:Math.min(1.23,Math.max(.54,(W-12)/220),Math.max(.54,H/420)),turn=demo?0:g.turn,age=clock-impactAt,motion=boardMotion(frame.u,age,g.last,turn,half,demo,g.superJump,reducedMotion());
atmosphere(ctx,W,H,clock,frame,skyRun.node,layout?.hudSafe??0,dayTheme);
if(activeBreakthrough(g)){ctx.save();const storm=ctx.createLinearGradient(0,0,W,0);storm.addColorStop(0,'rgba(190,44,70,.19)');storm.addColorStop(.24,'rgba(190,44,70,0)');storm.addColorStop(.76,'rgba(190,44,70,0)');storm.addColorStop(1,'rgba(190,44,70,.19)');ctx.fillStyle=storm;ctx.fillRect(0,0,W,H);ctx.restore()}
const quiet=reducedMotion();drawRecordFlag(ctx,recordRun,frame,W,H,layout?.hudSafe??0,formatHeight(recordRun.target));
if(!demo&&!quiet)comboWind(ctx,W,H,clock,frame,g.combo,g.superJump,layout?.hudSafe??0);
if(state==='play'&&g.superJump&&g.last==='perfect')superLaunchFX(ctx,W,H,cx,base-7,age,layout?.hudSafe??0,quiet);
if(base<H+40)paintBoard(ctx,cx,base,half,motion);
for(let i=0;i<2;i++){const sign=i===0?-1:1,dx=sign*Math.min(half-12,W/2-52*sc-3),x=cx+dx+motion.shake,y=base-7+deckY(motion,dx,half),f=i===turn,variant=teamFor(data.team)[i];
const studentGameOver=variant===STUDENT_CHARACTER&&g.done&&!g.cleared&&g.last==='miss'&&y>=0&&y<=H+8;
const foot=y-(f&&!studentGameOver?frame.lift:0);
if(foot>H+8||foot<-10)continue;
const studentCue=variant===STUDENT_CHARACTER?studentFlightCue(g,quiet):'',anim={flying:f,demo,u:frame.u,age,clock,last:g.last,combo:g.combo,variant,duration:flightFor(g),ready:gate.ready,quiet,studentCue,studentGameOver},id=gate.ready>0&&g.elapsed===0&&variant<4?clipFrame('prep',0,false,variant):animationFrame(anim),body=variant>=4&&!studentGameOver?neighborhoodMotion(anim):null;const cheer=!f&&!demo&&g.last==='perfect'&&g.combo>0&&g.combo%5===0&&age>=480&&age<940?Math.sin(clamp((age-480)/460,0,1)*Math.PI)*8:0;if(!demo&&f&&g.superJump&&!activeBreakthrough(g)){if(!quiet)superAura(ctx,x,foot-cheer,sc,frame.u,clock,layout?.hudSafe??0);drawFlightTrail(ctx,g,frame,x,foot-cheer,sc,variant,i===1,colors[variant],clock,layout?.hudSafe??0,quiet)}if(f&&!demo&&gate.ready===0)cosmeticDraw(ctx,data.cosmeticEquip,x,foot-cheer,sc,clock,frame.u,age,g.superJump&&!activeBreakthrough(g),layout?.hudSafe??0,quiet);sprite(ctx,x,foot-cheer,sc,colors[variant],'stand',i===1,variant,id,true,body);
if(f||g.last==='miss'||studentCue==='super'||g.last==='perfect'&&g.combo%5===0)drawComicReaction(ctx,x,foot-cheer,sc,g,age,frame,variant,layout?.hudSafe??0,quiet,studentCue,f,i===1);
if(!demo&&f&&Math.abs(timing(g))<=windowFor(g).good&&base<H){pixel(ctx,x-19,y+2,38,2,'#fff07a');pixel(ctx,x-21,y,2,5,'#fff07a');pixel(ctx,x+19,y,2,5,'#fff07a')}}
if(!demo&&base<H+30)impactFX(ctx,cx+(g.turn===0?1:-1)*Math.min(half-12,W/2-52*sc-3)+motion.shake,base-7+deckY(motion,(g.turn===0?1:-1)*Math.min(half-12,W/2-52*sc-3),half),age,g.last,g.impacts,g.combo,g.superJump,quiet)}
function stepPlay(dt){if(state==='play'){gate=stepGate(gate,dt);if(gate.started)startTone();if(gate.playDt>0){clock+=gate.playDt*1000;const before=g.impacts,wasEnding=g.ending;advance(g,gate.playDt);if(!wasEnding&&g.ending){audio.cue('milestone');if(data.haptic&&navigator.vibrate&&!reducedMotion())navigator.vibrate([30,60,40])}if(g.impacts!==before){impactAt=clock;feedback(g.last)}}refresh(gate.playDt);renderStartCue();if(g.done)finish()}}
function tick(t){const dt=last?clamp((t-last)/1000,0,.05):0;last=Math.max(last,t);if(state==='home')clock+=dt*1000;stepPlay(dt);syncAudio();audio.pump();if(state==='select')drawSelection(t);else if(state==='modal'&&shopOpen)drawShopPreview(t);else draw();requestAnimationFrame(tick)}home();$('splashRetry').onclick=bootSplash;bootSplash();requestAnimationFrame(tick);
function bootSplash(){
 const splash=$('splash'),retry=$('splashRetry'),started=performance.now();
 let finished=false,timeout=null;
 splash.classList.remove('hidden');splash.dataset.error='false';splash.setAttribute('aria-busy','true');
 retry.classList.add('hidden');$('splashStatus').textContent='LOADING…';
 for(const id of ['play','skinBtn','shopBtn','coins'])$(id).disabled=true;
 $('play').textContent='그래픽 로딩…';
 function finish(ok){
  if(finished)return;finished=true;
  if(timeout!==null&&typeof clearTimeout==='function')clearTimeout(timeout);
  const reveal=()=>{
   splash.setAttribute('aria-busy','false');
   if(ok){for(const id of ['play','skinBtn','shopBtn','coins'])$(id).disabled=false;$('play').textContent='GAME START!';splash.classList.add('hidden')}
   else{splash.dataset.error='true';$('splashStatus').textContent='그래픽을 불러오지 못했어요.';retry.classList.remove('hidden');$('play').textContent='그래픽 로딩 실패'}
  };
  const delay=ok?Math.max(0,600-(performance.now()-started)):0;
  if(delay>0&&typeof setTimeout==='function')setTimeout(reveal,delay);else reveal();
 }
 if(typeof setTimeout==='function')timeout=setTimeout(()=>finish(false),12000);
 loadArt().then(finish,()=>finish(false));
}

