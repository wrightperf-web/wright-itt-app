// Combat. Heroes live in b.party, the current wave in b.foes. Each foe has its own id, HP, break and turn meter.
const foeNames={6:['Duskfang','Ridge wolf'],7:['Boneguard','Bonewalker'],8:['Fallen Prince','Oathless'],9:['The Crownless','Wyrm']},heavy={6:'Red Moon Howl',7:'Grave Sweep',8:'Soul Drain',9:'Crownfire'}
// Share of the hit that also lands on the other enemies, by hero and skill.
const splash=[[.35,0,.6],[0,0,.4],[0,0,.8],[0,0,1],[0,0,.5],[0,0,.6]]
// Extra HP and attack by story stage, so longer wave fights stay tense. Hunts and the Abyss have their own line.
const tough=[[1.1,1.1],[1.5,1.5],[1.75,1.9],[1.85,2.3],[1.9,2.5],[1.95,2.75],[2,2.9],[1.95,2.5]],toughOther={bounty:[1.2,1.1],abyss:[1.7,1.8],h0:[1.4,1.5],h1:[1.7,1.7],h2:[1.3,1.35]}
function waves({e,h,d,tier,i,hunt,plan}){
if(plan)return plan(h,d,...(i>7?[1,1]:i>=0?tough[i]:[1.7,2]))
let [hx,dx]=hunt!=null?toughOther[tier]||[1.3,1.35]:i==ABYSS?toughOther.abyss:i<0?toughOther.bounty:tough[i];h*=hx;d=Math.round(d*dx)
const m=(k,hp,dmg=.42)=>({e:k,h:Math.round(h*hp),d:Math.round(d*dmg)}),boss=hp=>({e,h:Math.round(h*hp),d,boss:true}),a=e==7?7:6
return {0:[[boss(1)]],1:[[m(a,.16),m(a,.16)],[boss(.78)]],2:[[m(6,.13),m(7,.15)],[m(7,.13),boss(.72)]],3:[[m(6,.11),m(7,.13),m(6,.11)],[m(7,.11),boss(.7),m(6,.1)]],
h0:[[boss(1)]],h1:[[m(7,.14),boss(.84)]],h2:[[m(6,.1),boss(.78),m(7,.12)]]}[tier]||[[m(7,.1),boss(.8),m(6,.1)]]}
// Shields keep pace with health in the later books.
const ward=()=>1+Math.max(0,s.n-8)*.045
// Book Nine takes the closest friend out of the party until stage 104.
const gone=i=>!!i&&i==s.taken&&s.n>=97&&s.n<103
let fast=s.fast,busy=false
function spawn(){b.foes=b.waves[b.wave].map(x=>recruit(x,(b.rule?.foeStart||0)+5*Math.random()));b.sel=null;b.banner=true}
// Speed by enemy kind: wolves are quick, skeletons slow. Later stages and hunts are a little faster.
const pace={6:112,7:90,8:106,9:98}
function recruit(x,cr=0){return {...x,foe:true,id:'f'+b.fid++,max:x.h,SPD:Math.round((pace[x.e]+(x.boss?0:4)+Math.min(3,b.hunt||0)*6+(b.i>0?Math.min(12,b.i*1.5):0))*(b.rule?.foeSpd||1)),cr,haste:0,slow:0,brk:0,need:x.boss?4:2,turn:0}}
// The action bar runs 0 to 100. Everyone fills it by their speed and acts at 100. Skills can push it forward or back.
const speed=p=>p.SPD*(p.haste?1.3:1)*(p.slow?.7:1)
function shove(p,n,out){if(!p.h)return;p.cr=Math.max(0,Math.min(100,p.cr+n));out.push([p.id,(n>0?'Bar +':'Bar −')+Math.abs(n)+'%'])}
function tempo(p,up,out){if(!p.h)return;p.haste=up?2:0;p.slow=up?0:2;out.push([p.id,up?'Speed up':'Slowed'])}
function start(){
b.party=(s.team.some(i=>!gone(i))?s.team.filter(i=>!gone(i)):[0]).map(i=>{let x=stats(i);return {...x,i,id:'h'+i,SPD:Math.round(x.SPD*(b.rule?.heroSpd||1)),h:x.HP,max:x.HP,cd:0,charge:0,cr:5*Math.random(),haste:0,slow:0}})
Object.assign(b,{waves:waves(b),wave:0,fid:0,round:1,guard:0,gt:0,msg:b.rule?.text||'Tap a skill. Hold it for details.'})
auto=s.auto;fast=s.fast;spawn();advance()}
function alive(){return b.party.filter(p=>p.h>0)}
function foes(){return b.foes.filter(f=>f.h>0)}
function target(){return alive()[(b.round-1)%alive().length]}
function aim(){return foes().find(f=>f.id==b.sel)||foes().slice().sort((x,y)=>(y.brk>=y.need)-(x.brk>=x.need)||x.h-y.h)[0]}
function pickFoe(id){if(!b||!foes().some(f=>f.id==id))return;b.sel=id;if(!busy)paint()}
function order(){return [...alive(),...foes()].sort((a,c)=>(100-a.cr)/speed(a)-(100-c.cr)/speed(c))}
const isHeavy=f=>f.boss&&(f.turn+1)%3==0
function advance(){
busy=false
if(!alive().length)return finish(false)
if(!foes().length){if(b.wave==b.waves.length-1)return finish(true);b.wave++;spawn();b.msg='Another wave approaches'}
let q=order(),p=q[0],dt=(100-p.cr)/speed(p)
q.forEach(a=>a.cr=Math.min(100,a.cr+dt*speed(a)));p.cr=100;b.actor=p;draw()}
function choose(){let p=b.actor;return p.charge>=2?2:!p.cd&&(p.i==1?alive().some(x=>x.h<x.max*.8):p.i==4?!b.guard&&foes().some(isHeavy):true)?1:0}
function setAuto(on){auto=s.auto=on;save();let el=root.querySelector('#auto');if(el){el.textContent=on?'Stop':'Auto';el.className=on?'action':'ghost'}if(!busy){clearTimeout(timer);draw()}}
function toggle(){setAuto(!auto)}
function speedToggle(el){fast=s.fast=3-fast;save();el.textContent=fast+'×';Stage.speed=fast;root.querySelector('.battle').style.setProperty('--pace',1/fast)}

const foeName=f=>f.name||foeNames[f.e][f.boss?0:1]
const skillText=(p,j)=>{let i=p.i,a=p.ATK,near=splash[i][j],cut=near?' Nearby enemies take '+Math.round(near*100)+'%.':'';
if(j==0)return 'Hit for '+a+'.'+(cut||' Adds 1 break.')
if(j==1)return ['Hit for '+a+', shield the party for '+Math.round(14*ward())+', and move Kael 20% up the action bar.','Heal the party for 35% of their health.','Hit for '+Math.round(a*1.6)+', add 2 breaks, and push the target 20% back.','Hit for '+a*2+' and slow the target by 30% for 2 turns.','Shield the party for '+Math.round(40*ward())+' and move everyone 10% up the action bar.','Hit for '+a+', add 3 breaks, and move the party 15% up the action bar.'][i]+(p.cd?' Ready in '+p.cd+(p.cd>1?' turns.':' turn.'):'')
return ['Hit for '+Math.round(a*3.5)+'.'+cut,'Hit for '+Math.round(a*3.5)+', heal the party for 60%, and speed them up by 30% for 2 turns.','Hit for '+Math.round(a*3.5)+'.'+cut,'Hit every enemy for '+Math.round(a*3.5)+' and push them 15% back.','Hit for '+Math.round(a*3.5)+' and push the target 30% back.'+cut,'Hit for '+Math.round(a*3.5)+' and speed the party up by 30% for 2 turns.'+cut][i]+(p.charge<2?' Charged '+p.charge+' of 2.':'')}
// One line icon per skill, by hero.
const glyphs=[['M4 19C12 18 19 12 20 4 C16 10 11 14 4 19z M7 9l-3-3m8 1L10 3','M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M8 15l8-8m-5 1h5v5','M12 21c-2-4-8-5-10-12 4 3 6 2 7 1-1-3 1-6 3-7 2 1 4 4 3 7 1 1 3 2 7-1-2 7-8 8-10 12z'],['M12 3v18M8 7h8M12 10l6-3M12 10L6 7M9 21h6','M12 20C5 15 3 11 5 7.500 7 4 11 5 12 8c1-3 5-4 7-.5 2 3.500 0 7.500-7 12.500z M12 10v5m-2.500-2.500h5','M12 8a4 4 0 100 8 4 4 0 000-8z M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10l2 2M5 19l2-2M17 7l2-2'],['M4 20L19 5m0 0h-5m5 0v5M4 20l1-5m-1 5l5-1','M3 12h15m-4-4l4 4-4 4M8 7v10m13-12v14','M12 3l1.500 4 4 .5-3 2.500 1 4-3.500-2-3.500 2 1-4-3-2.500 4-.5z M5 15l-2 5m7-3l-1 4m10-6l-2 5'],['M12 3l8 5v8l-8 5-8-5V8z M12 3v18M4 8l16 8M20 8L4 16','M12 21V11M12 11C8 11 6 8 6 4c4 0 6 3 6 7zm0 3c3 0 6-1 7-5-4-1-7 1-7 5z M7 21h10','M15 4a8.500 8.500 0 100 16A7 7 0 0115 4z M19 9v.1M21 14v.1'],['M6 4h8v7H6z M10 11l7 9M14 6l4-2m-4 4h5','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z M12 7v10M8 11h8','M12 2v11m-4-8h8v6H8z M4 21l4-4m12 4l-4-4m-4 0v5'],['M6 3l4 7v11M18 3l-4 7M10 13h4M6 3c4 3 8 3 12 0','M3 8h11v9H3z M3 8l5.500 5L14 8M17 9h4m-5 4h5m-4 4h4','M4 10h16v11H4z M2 6h20v4H2z M12 6v15M12 6C9 1 5 3 7 6m5 0c3-5 7-3 5 0']]
const glyph=(i,j)=>'<svg viewBox="0 0 24 24"><path d="'+glyphs[i][j]+'"/></svg>'
let holdT=0,held=false
function showTip(j){let p=b?.actor,el=root.querySelector('.tip');if(!p||p.foe||!el)return;el.innerHTML='<b>'+skills[p.i][j]+'</b> '+skillText(p,j);el.hidden=false}
function holdSkill(j){held=false;clearTimeout(holdT);holdT=setTimeout(()=>{held=true;showTip(j)},320)}
function dropSkill(){clearTimeout(holdT);if(held)setTimeout(()=>{held=false;let el=root.querySelector('.tip');if(el)el.hidden=true},60)}
function tapSkill(j){if(held||busy||auto)return;let p=b?.actor;if(!p||p.foe)return;if(j==2&&p.charge<2||j==1&&p.cd)return showTip(j);act(j)}
// Leaving takes two taps, because the button is small.
function leave(el){if(el.dataset.ask)return home();el.dataset.ask=1;el.textContent='Leave?';setTimeout(()=>{if(el.isConnected){delete el.dataset.ask;el.textContent='‹'}},2500)}
// Portraits stay in place between turns, so they slide along the bar instead of jumping.
function paintGauge(hold){let box=root.querySelector('.gauge');if(!box||!b)return
let on=[...alive(),...foes()],ids=new Set(on.map(x=>x.id));for(let el of box.querySelectorAll('div'))if(!ids.has(el.dataset.id))el.remove()
let first=b.actor&&!busy?b.actor.id:hold
for(let x of on){let el=box.querySelector('[data-id='+x.id+']');if(!el){el=document.createElement('div');el.dataset.id=x.id;el.className=x.foe?'enemy':'ally';el.innerHTML=pic(x.foe?x.e:x.i)+'<small></small>';el.style.setProperty('--at',0);box.append(el);void el.offsetWidth}
let at=x.id==hold?100:x.cr;el.style.setProperty('--at',at/100);el.style.zIndex=Math.round(at)+1;el.classList.toggle('now',x.id==first);el.classList.toggle('quick',!!x.haste);el.classList.toggle('slowed',!!x.slow);el.firstChild.nextSibling.textContent=Math.round(at)}}
function bossBar(){let f=aim();if(!f)return '';let n=foes().find(isHeavy);return '<b>'+foeName(f)+' · '+f.h+' / '+f.max+'</b>'+meter(f.h,f.max)+'<small>Wave '+(b.wave+1)+'/'+b.waves.length+' &nbsp; '+(f.brk>=f.need?'Broken +50%':'Break '+f.brk+'/'+f.need)+' &nbsp; Speed '+Math.round(speed(f))+(n?' &nbsp; <em>'+heavy[n.e]+' next</em>':'')+'</small>'}
function strike(f,d,out,crit){ // damage one foe; a broken foe takes 50% more once, then recovers
let broken=f.brk>=f.need;if(broken){d=Math.round(d*1.5);f.brk=0}
f.h=Math.max(0,f.h-d);out.push([f.id,(crit?'Crit! ':'')+d]);return broken}
function resolve(j){
let p=b.actor,out=[];p.cr=0;if(p.haste)p.haste--;if(p.slow)p.slow--;b.assist=null
if(p.foe){
let all=isHeavy(p),dealt=0;p.turn++
for(let a of all?alive():[target()]){let dmg=Math.max(0,Math.round(p.d*(all?.76:1)*80/(80+a.DEF))-b.guard);a.h=Math.max(0,a.h-dmg);dealt+=dmg;out.push([a.id,dmg?'−'+dmg:'Blocked'])}
b.msg='Your move. Hold a skill for details.';b.wasHeavy=all
if(all&&p.e==8&&dealt){let gain=Math.min(p.max-p.h,Math.round(dealt*.4));if(gain){p.h+=gain;out.push([p.id,'+'+gain])}}
if(b.guard&&--b.gt<=0)b.guard=0
if(all){if(p.e==6)foes().forEach(f=>tempo(f,true,out));if(p.e==7)alive().forEach(a=>shove(a,-15,out));if(p.e==9)alive().forEach(a=>tempo(a,false,out))}
b.round++;return out}
let i=p.i,f=aim(),crit=Math.random()*100<p.Crit,d=Math.round(p.ATK*(j==2?3.5:j==1?[1,0,1.6,2,0,1][i]:1)*(crit?1.5:1))
p.cd=j==1?2:Math.max(0,p.cd-1);p.charge=j==2?0:Math.min(2,p.charge+1);b.msg=skills[i][j]
if(j&&i==1)alive().forEach(a=>{let old=a.h;a.h=Math.min(a.max,a.h+Math.ceil(a.max*(j==2?.6:.35)));out.push([a.id,'+'+(a.h-old)])})
if(j==1){let v=Math.round([14,0,0,0,40,0][i]*ward());if(v){b.guard=Math.min(Math.round(80*ward()),b.guard+v);b.gt=2;out.push([p.id,'Shield '+v])}}
if(i==0&&j==1)shove(p,20,out);if(i==4&&j==1||i==5&&j==1)alive().forEach(a=>shove(a,i==5?15:10,out));if(j==2&&(i==1||i==5))alive().forEach(a=>tempo(a,true,out))
if(d){
let others=foes().filter(x=>x!=f),wasBroken=strike(f,d,out,crit),cut=splash[i][j]
if(cut)others.forEach(x=>strike(x,Math.max(1,Math.round(d*cut)),out,false))
if(!wasBroken&&f.h){let was=f.brk;f.brk=Math.min(f.need,f.brk+(j==0?1:j==1&&i==2?2:j==1&&i==5?3:0));if(was<f.need&&f.brk>=f.need){shove(f,-35,out);b.msg+=' · Break!'}}
if(i==2&&j==1)shove(f,-20,out);if(i==3&&j==1&&f.h)tempo(f,false,out);if(i==4&&j==2)shove(f,-30,out);if(i==3&&j==2)foes().forEach(x=>shove(x,-15,out))
// A close friend (bond rank 4) sometimes joins Kael's basic attack for half a hit.
if(i==0&&j==0&&f.h){let pal=alive().find(a=>a.i&&s.rank[a.i]>=4&&Math.random()<.1);if(pal){let more=[];strike(f,Math.round(pal.ATK*.5),more,false);b.assist={p:pal,f,out:more};b.msg+=' · '+names[pal.i]+' joins in'}}
for(let x of b.foes)if(x.boss&&x.e==9&&!x.called&&x.h&&x.h<=x.max/2&&foes().length<3){x.called=true;b.msg='The Crownless calls its guard';while(foes().length<3)b.foes.push(recruit({e:7,h:Math.round(x.max*.1),d:Math.round(x.d*.4)}))}}
return out}


/* ---------- stage binding ---------- */
// Spots are [x, depth]. Landscape x values are for a 4.9-unit view and stretch with the screen.
const spots={l:{hero:[[-.95,.44],[-1.88,.5],[-1.5,.02],[-.5,.0]],boss:[1.35,.2],lead:[1.62,.36],adds:[[.7,.02],[2.2,-.05],[.64,.56]],trio:[[1.3,.56],[.66,.06],[1.95,.1]]},
p:{hero:[[-.48,.98],[-1.1,1.38],[-1.08,.42],[-.38,.0]],boss:[.76,.62],lead:[.8,.84],adds:[[.42,.14],[1.12,.0],[.72,1.5]],trio:[[.88,1.3],[.5,.66],[1.02,.0]]}}
const bulk={6:[.74,1.12],7:[.98,1.34],8:[1.05,1.38],9:[1.15,1.5]}
function spot(p,k){let v=Stage.view,S=v.portrait?spots.p:spots.l,m=v.portrait?1:Math.min(1.1,v.w/5.1),q
if(!p.foe)q=S.hero[k];else if(p.boss)q=b.foes.length>1||b.foes.some(x=>!x.boss)?S.lead:S.boss;else{let boss=b.foes.some(x=>x.boss),n=b.foes.filter(x=>!x.boss).indexOf(p)%3;q=(boss?S.adds:S.trio)[n]}
return [q[0]*m,q[1]]}
let viewKey='',turnRing=null
function syncUnits(){
let v=Stage.view,key=v.portrait+v.w.toFixed(2),moved=key!=viewKey;viewKey=key
;[...b.party.map((p,k)=>[p,k]),...b.foes.map((p,k)=>[p,k])].forEach(([p,k])=>{let u=Stage.units.get(p.id),[x,z]=spot(p,k);p.shown??=p.h
if(!u){if(!p.h)return;let sz=p.foe?bulk[p.e][p.boss?1:0]*(v.portrait?.92:1):1;u=Stage.unit(p.id,{img:'u'+(p.foe?p.e:p.i),foe:!!p.foe,kind:p.foe?p.e:p.i,s:sz,hs:sz,hx:x,hz:z,x,z,a:b.moving?1:0,sw:p.foe?[1.5,1.1,1,1][p.e-6]:.95,rate:p.foe&&p.boss?.8:1});u.px=u.x
if(b.moving)return;let enter=()=>{u.x=u.hx+(p.foe?1.2:-1.2);u.px=u.x;u.pose.sp=.22;u.pose.lean=.12;Stage.tw(u,{a:1},200);Moves.leap(u,u.hx,u.hz,380,.34).then(()=>{Moves.rest(u,300).then(()=>{if(!u.run)u.air=0})})};Stage.wait(60*k).then(enter)}
else if(moved||u.hx!=x||u.hz!=z){u.hx=x;u.hz=z;if(moved){u.x=x;u.z=z}else Stage.tw(u,{x,z},300,Stage.ease.io)}})}
function plates(){ // names, HP and break pips follow the units on screen
let box=root.querySelector('.plates');if(!box)return;let v=Stage.view,n=0
if(v.portrait+v.w.toFixed(2)!=viewKey)syncUnits()
for(let el of box.children){let u=Stage.units.get(el.dataset.u);if(!u||u.dead||u.a<.3){el.style.visibility='hidden';continue}let [x,y]=Stage.project(u.x,u.z);el.style.visibility='';el.style.transform='translate('+(x*box.clientWidth).toFixed(1)+'px,'+(y*box.clientHeight).toFixed(1)+'px)'}
habits();if(turnRing&&b?.actor){let u=Stage.units.get(b.actor.id);if(u){turnRing.x=u.x;turnRing.y=u.z+.02;turnRing.rot=Stage.time*.7;turnRing.a=.55+.25*Math.sin(Stage.time*5)}}}
// Simple picture mode for browsers without WebGL2.
function flatArt(p){if(Stage.gl)return '';let u=Stage.units.get(p.id);return u?'<span class="flatart '+(p==b.actor?'on':'')+'" id="art-'+p.id+'" style="height:'+(u.s*100/Stage.view.h).toFixed(1)+'cqh"><img alt="" src="'+pict(u.img)+'">'+(Stage.rigs[u.img].w?'<img alt="" src="'+pict(u.img+'w')+'">':'')+'</span>':''}
const mood=p=>p.haste?'<u class="up">▲</u>':p.slow?'<u class="down">▼</u>':''
function plateHtml(p){return p.foe?'<div class="plate" data-u="'+p.id+'">'+flatArt(p)+'<button class="hp foehp" id="p-'+p.id+'" aria-label="Target '+foeName(p)+'" onclick="event.stopPropagation();pickFoe(\''+p.id+'\')">'+mood(p)+meter(p.shown,p.max)+'<span class="pips">'+Array.from({length:p.need},(_,n)=>'<i class="'+(n<p.brk?'on':'')+'"></i>').join('')+'</span></button></div>'
:'<div class="plate" data-u="'+p.id+'">'+flatArt(p)+'<div class="hp" id="p-'+p.id+'" aria-label="'+names[p.i]+' '+p.shown+' health">'+mood(p)+meter(p.shown,p.max)+'</div></div>'}
function showHp(p){let el=root.querySelector('#p-'+p.id);if(!el)return;el.querySelector('.meter i').style.width=100*p.shown/p.max+'%'}
function paint(){ // light refresh after picking a target
let f=aim();root.querySelectorAll('.foehp').forEach(el=>el.classList.toggle('aimed',!!f&&el.id=='p-'+f.id));let bar=root.querySelector('.bossinfo');if(bar)bar.innerHTML=bossBar()
let next=order().find(x=>x.foe),mark=next&&target();root.querySelectorAll('.hp:not(.foehp)').forEach(el=>el.classList.toggle('marked',!!next&&(isHeavy(next)||el.id=='p-'+mark.id)))}
const fighter=id=>[...b.party,...b.foes].find(x=>x.id==id)
// Pictures a hero brings along, with the effect sheets only their own moves use. Stage.preload adds the pose sheets.
const finisherArt={5:['fx-parcel','city']}
const heroArt=i=>[...(i?['u'+i,'a'+i,'r'+i,'g'+i,'ready'+i]:['u0']),'fx'+i,...(finisherArt[i]||[])]
function buildBattle(){
root.innerHTML=`<section class="battle loading" onclick="tapStage(event)"><div class="hud row spread"><button class="ghost leave" aria-label="Retreat" onclick="leave(this)">‹</button><div class="bossinfo"></div><div class="row hudright">${btn(fast+'×','speedToggle(this)')}<button id="auto" class="${auto?'action':'ghost'}" onclick="toggle()">${auto?'Stop':'Auto'}</button></div></div>
<div class="gauge" aria-label="Action bar"><i class="go100"></i></div><div class="plates"></div><div class="numbers"></div><div class="titles"></div><div class="skiphint">Tap to skip ▸▸</div><div class="console"><div class="turnline"></div><div class="tip" hidden></div><div class="skills"></div></div></section>`
globalThis.Lobby?.leave();let el=root.querySelector('.battle');el.style.setProperty('--pace',1/fast);Stage.reset();Stage.speed=fast;Stage.onFrame=plates;viewKey='';turnRing=null
el.classList.toggle('flat',!Stage.mount(el))
let need=['ruins','sky',...b.party.flatMap(p=>heroArt(p.i)),...[...b.waves.flat().map(f=>f.e),...(b.e==9?[7]:[])].flatMap(e=>['u'+e,'ready'+e,'fx'+(e==9?0:e)])]
return Stage.preload([...new Set(need)]).then(()=>el.classList.remove('loading'))}
function draw(){
if(!root.querySelector('.battle')){let me=b;me.ready=buildBattle();return me.ready.then(async()=>{if(b!==me)return;await travel(true);if(b===me)draw()})}
let p=b.actor,enemy=p.foe,q=x=>root.querySelector(x);syncUnits()
paintGauge()
q('.plates').innerHTML=[...b.party,...b.foes].filter(x=>x.h>0).map(plateHtml).join('')
q('.tip').hidden=true;q('.turnline').innerHTML='<b>'+(enemy?foeName(p):names[p.i])+'</b> '+(enemy&&isHeavy(p)?heavy[p.e]+' hits everyone':b.msg)+(b.guard?' · Shield '+b.guard+' ×'+b.gt:'')
q('.skills').innerHTML=enemy?'':skills[p.i].map((k,j)=>{let off=j==2&&p.charge<2||j==1&&p.cd>0;return '<button class="h'+p.i+(j==2&&!off?' ready':'')+(off?' off':'')+(auto?' idle':'')+'" aria-label="'+k+'. '+skillText(p,j)+'" aria-disabled="'+(off||auto)+'" onpointerdown="holdSkill('+j+')" onpointerup="dropSkill()" onpointerleave="dropSkill()" onpointercancel="dropSkill()" onclick="tapSkill('+j+')"><span>'+glyph(p.i,j)+(j==1&&p.cd?'<em>'+p.cd+'</em>':'')+'</span><b>'+k+'</b>'+(j==2?'<s>'+[0,1].map(n=>'<i class="'+(n<p.charge?'on':'')+'"></i>').join('')+'</s>':'')+'</button>'}).join('')
let waited=b.banner&&b.waves.length>1;if(waited)banner(b.wave==b.waves.length-1?'Final wave':'Wave '+(b.wave+1))
paint();turnRing?.kill();turnRing=Stage.sprite({tex:'magic',layer:'ground',w:1.15,h:1.15,sq:.33,col:enemy?[1,.35,.25]:[1,.85,.45],a:0});plates()
let wait=waited?950:b.banner?600:enemy?380:260;b.banner=false;readyUp(p,enemy||auto?Math.min(350,wait-60):350);if(enemy||auto)timer=setTimeout(()=>act(enemy?0:choose()),wait/fast)}
// The fighter whose turn it is takes a small step forward and holds its ready pose until a skill starts.
// A redraw of the same turn (Auto on or off) finds it ready already and leaves it alone.
function readyUp(p,ms){
for(let [id,v] of Stage.units)if(id!=p.id)v.ready=null
let u=Stage.units.get(p.id);if(!u||u.ready||!Stage.ready(u,ms))return
if(Math.abs(u.x-u.hx)<.1)Stage.tw(u,{x:u.hx+(p.foe?-.08:.08)},ms*.7,Stage.ease.io)}
// The party runs on to the next group. The ground scrolls, the enemies come into view.
async function travel(first){
if(!Stage.gl)return;let me=b,el=root.querySelector('.battle'),W=Stage.world,from=W.scroll,D=first?3.15:7.2,hs,fs
b.moving=true;el.classList.add('moving');syncUnits();b.party.forEach(p=>{let u=Stage.units.get(p.id);if(u){u.ready=null;Stage.halt(u.pose);Moves.rest(u,150)}})
hs=alive().map(p=>Stage.units.get(p.id)).filter(Boolean);fs=foes().map(p=>Stage.units.get(p.id)).filter(Boolean)
let back=first?view0()*.62:0,// feet turn over by the ground they really cover, so they never slide
go={q:0,get v(){return this.q},set v(q){const ds=Math.max(0,D*(q-this.q));this.q=q;W.scroll=from+D*q;fs.forEach(u=>{u.x=u.hx+D*(1-q);u.px=u.x});hs.forEach(u=>{let x0=u.x;if(first)u.x=u.hx-back*(1-q);u.gait+=(ds+Math.max(0,u.x-x0))/(u.kind?[0,1.44,1.55,1.46,1.52,1.5][u.kind]*u.s:Stage.strideOf(u))*Math.PI*2})}};go.v=0
if(!first){hs.forEach(u=>Stage.playCels(u,u.kind?[[49,65],[52,152]]:[[118,75],[120,75]]));await Stage.wait(150);if(b!==me)return}
hs.forEach((u,k)=>{Stage.halt(u.pose);Object.assign(u.pose,Stage.zero());u.gait=u.kind?k*1.7:Stage.runGait(4);u.run=true;u.walk=0;Stage.tw(u,{walk:1},160,Stage.ease.lin)})
let steps=true;(async()=>{let n=0;while(steps&&b===me){await Stage.wait(312);if(!steps||b!==me)return;let u=hs[n++%hs.length];Moves.dust(u.x-.25,u.z,2,.6);Moves.sfx('step')}})()
await Stage.tw(go,{v:1},first?2475:3770,t=>t<.12?t*t/.2112:t>.88?1-(1-t)*(1-t)/.2112:(t-.06)/.88);steps=false;if(b!==me)return
hs.forEach(u=>{Stage.playCels(u,u.kind?[[52,132],[50,94],[49,107],[48,175]]:[[124,105],[119,85],[118,85],[117,85],[112,150]]);Moves.dust(u.x+.2,u.z,3);Stage.tw(u,{walk:0},150,Stage.ease.out);Moves.pose(u,{hy:-.06,sp:-.13,hx:-.04,arm:.12},110).then(()=>Moves.rest(u,300)).then(()=>{u.run=false;u.walk=0})});fs.forEach((u,k)=>Stage.wait(k*90).then(()=>Moves.fidget(u)));await Stage.wait(430);if(b!==me)return;nextHabit=Stage.time+1.25;b.moving=false;el.classList.remove('moving')}
const view0=()=>Stage.view.w
let nextHabit=0
function habits(){if(busy||!b||b.moving||Stage.time<nextHabit)return;nextHabit=Stage.time+2.2+Math.random()*2.6;let L=[...alive(),...foes()].map(p=>Stage.units.get(p.id)).filter(u=>u&&!u.fid&&!u.ready&&!u.dead&&u.fps==0);if(L.length)Moves.fidget(L[Math.floor(Math.random()*L.length)])}
function banner(text,cls=''){let box=root.querySelector('.titles');if(box)box.innerHTML='<div class="wavebanner '+cls+'">'+text+'</div>'}
function tapStage(e){if(e.target.closest('button'))return;let el=root.querySelector('.battle');if(el.classList.contains('cine')){Stage.skip=true;return}
let W=el.clientWidth,H=el.clientHeight,[tx,ty]=Frame.at(el,e),best=null,d0=.17*Math.min(W,H)+20;for(let f of foes()){let u=Stage.units.get(f.id);if(!u)continue;let [x,y]=Stage.project(u.x,u.z,.5*u.s),d=Math.hypot((x-tx)*W,(y-ty)*H);if(d<d0){d0=d;best=f}}if(best)pickFoe(best.id)}
Moves.ui.cine=on=>root.querySelector('.battle')?.classList.toggle('cine',on)
Moves.ui.title=(t,i,foe)=>{let box=root.querySelector('.titles');if(box&&!Stage.skip)box.innerHTML='<div class="skilltitle '+(foe?'foe':'')+'"><small>'+(foe?foeNames[i][0]:names[i])+'</small><strong>'+t+'</strong></div>'}
function number(id,text,kind){let box=root.querySelector('.numbers'),u=Stage.units.get(id);if(!box||!u)return;let [x,y]=Stage.project(u.x,u.z,(.62+Math.random()*.25)*u.s),el=document.createElement('div');el.className='num '+kind;el.innerHTML='<span>'+text+'</span>'
el.style.cssText='left:'+(Math.min(.9,Math.max(kind.includes('gauged')?.12:.07,x+(Math.random()-.5)*(kind.includes('small')?.13:.03)))*100)+'%;top:'+(Math.min(.8,Math.max(.14,y))*100)+'%;--pace:'+1/fast;box.append(el);setTimeout(()=>el.remove(),1100/fast)}
// The damage book: rules resolve first, then the animation lands each share of the result on its own beat.
function book(out){
let moves=out.filter(o=>/^(Bar|Speed|Slowed)/.test(o[1])),told=false;out=out.filter(o=>!moves.includes(o))
const tell=()=>{if(told)return;told=true;moves.forEach(([id,t])=>{if(Stage.units.get(id)&&fighter(id)?.h)number(id,t,'gauged '+(/\+|up/.test(t)?'fwd':'bck'))});paintGauge(b.actor?.id)}
let rows=out.map(([id,val])=>{let m=/^(Crit! )?[−]?(\d+)$/.exec(val);return {id,kind:/^\+/.test(val)?'heal':/^Shield/.test(val)?'buff':'hit',text:val,crit:!!m?.[1],total:m?+m[2]:/^\+(\d+)/.test(val)?+val.slice(1):0,done:0,held:0}}),hits=rows.filter(r=>r.kind=='hit')
let land=(r,n)=>{let p=fighter(r.id);if(p){p.shown=Math.max(p.h>0?1:0,Math.min(p.max,p.shown-n));showHp(p)}}
return {tell,moved:moves.length,hit(part,o={}){let last=part==1;if(last&&Stage.skip)Stage.skip=false;if(last)tell()
for(let r of hits){let n=last?r.total-r.done:Math.min(r.total-r.done,Math.round(r.total*part)),u=Stage.units.get(r.id),p=fighter(r.id);r.done+=n;land(r,n);if(Stage.skip){r.held+=n;continue}let big=last&&(o.big||part==1&&r.total>0&&o.pow>1.2)
if(n||r.text=='Blocked'&&last)number(r.id,r.text=='Blocked'?'Blocked':n+r.held,(r.crit?'crit ':'')+(r.text=='Blocked'?'restore':last?big?'big':'':'small')+(p?.foe?'':' taken'));r.held=0
if(!u)continue;if(r.text=='Blocked'){Moves.ring(...Moves.mid(u),[.6,.85,1],1.5,300);Moves.sfx('guard');continue}
if(o.still)u.flash=[1,1,1,.5];else Moves.flinch(u,Math.min(1.6,o.pow||1)*(p?.boss?.6:1)*(r==hits[0]||o.big?1:.6),o.up&&!p?.boss?o.up:0)
if(!o.quiet){let lead=(r==hits[0]?1:.55)*(hits.length>2?.62:1),c=o.col||(p?.foe?Moves.col[b.actor?.i??0]:Moves.foeCol[b.actor?.e]||Moves.col[0])[0];Moves.boom(...Moves.mid(u),c,[1,.95,.8],(.5+.4*(o.pow||1))*lead,o.dir)}
if(last&&p&&!p.h&&p.shown<=0&&!u.dead)Moves.fall(u)}
if(!o.quiet&&!Stage.skip){Moves.sfx((o.pow||1)>1.25?'heavy':'hit');Stage.kick(.03+.035*(o.pow||1))}
if(o.stop!==0)Stage.hitstop(o.stop??.05+.03*(o.pow||1))
if(last&&!b.assist&&!b.actor?.foe&&!foes().length&&b.wave==b.waves.length-1){Stage.slow=.28;setTimeout(()=>{Stage.slow=1},900/fast)}},
heal(){rows.filter(r=>r.kind=='heal'&&r.total).forEach(r=>{let p=fighter(r.id);if(p){p.shown=Math.min(p.max,p.shown+r.total);showHp(p)}number(r.id,r.text,'restore')})},
buff(){rows.filter(r=>r.kind=='buff').forEach(r=>number(r.id,r.text,'shield'))}}}
async function act(j){
if(busy||!b)return;let p=b.actor;if(!p.foe&&(j==2&&p.charge<2||j==1&&p.cd))return
busy=true;clearTimeout(timer);let me=b;await me.ready;if(b!==me)return
for(let u of Stage.units.values())if(!u.fid)u.air=0;else{Stage.halt(u.pose);Stage.halt(u);Object.assign(u.pose,Stage.zero());u.h=0;u.wt=null;u.cels=null;u.fid=false;u.air=0}
root.querySelectorAll('.skills button').forEach(el=>el.disabled=true);root.querySelector('.tip').hidden=true;turnRing?.kill();turnRing=null
let aimed=p.foe?null:aim(),out=resolve(j),H=book(out),U=id=>Stage.units.get(id),hitIds=out.filter(o=>o[0][0]==(p.foe?'h':'f')&&!/^(Bar|Speed|Slowed)/.test(o[1])).map(o=>o[0]),T=[...new Set(hitIds)].map(U).filter(Boolean),u=U(p.id)
root.querySelector('.turnline').innerHTML='<b>'+(p.foe?foeName(p):names[p.i])+'</b> '+(p.foe?b.wasHeavy?heavy[p.e]:'Attack':skills[p.i][j])
if(Stage.gl&&u&&(T.length||!p.foe)){
if(!p.foe&&j==2||p.foe&&b.wasHeavy){if(s.cine===false)Stage.skip=true}
if(p.foe)await(b.wasHeavy?Moves.foe.heavy(u,T,H,heavy[p.e]):Moves.foe.basic(u,T[0],H));else await Moves.hero[p.i][j](u,U(aimed.id),T.length?T:[U(aimed.id)],H,b.party.filter(x=>x.h>0||x.shown>0).map(x=>U(x.id)))
if(b===me&&b.assist){let {p:pal,f,out:more}=b.assist,v=U(pal.id),t=U(f.id);b.assist=null;if(v&&t){root.querySelector('.turnline').innerHTML='<b>'+names[pal.i]+'</b> joins in';await Moves.hero[pal.i][0](v,t,[t],book(more),b.party.filter(x=>x.h>0).map(x=>U(x.id)))}}}
else{let art=q=>root.querySelector('#art-'+q),me1=art(p.id);if(me1){if(!p.foe&&p.i)me1.innerHTML='<img alt="" src="'+pict('a'+p.i)+'">'+(Stage.rigs['a'+p.i].w?'<img alt="" src="'+pict('a'+p.i+'w')+'">':'');me1.classList.add(p.foe?'goL':'goR')}await new Promise(ok=>setTimeout(ok,260/fast));if(b!==me)return;H.hit(1);H.heal();H.buff();if(b.assist){let more=b.assist.out;b.assist=null;book(more).hit(1)}T.forEach(v=>art(v.id)?.classList.add('struck'));await new Promise(ok=>setTimeout(ok,560/fast))}
if(b!==me)return;Stage.settle();nextHabit=Stage.time+1.25;Moves.ui.cine(false);if(u&&!u.dead&&Math.abs(u.x-u.hx)>.004)Stage.tw(u,{x:u.hx,z:u.hz},180,Stage.ease.io);H.tell();paintGauge();if(H.moved&&foes().length)await Stage.wait(260);if(b!==me)return
for(let x of [...b.party,...b.foes]){x.shown=x.h;let v=U(x.id);if(v&&!x.h&&!v.dead)Moves.fall(v)}
b.foes=b.foes.filter(x=>x.h>0)
if(!alive().length||!foes().length){await Stage.wait(520);if(b!==me)return
if(!foes().length&&b.wave==b.waves.length-1){banner('Victory','win');Moves.sfx('heal');for(let x of alive()){let v=U(x.id);if(!x.i)Stage.playCels(v,[[145,40],[146,40],[147,50],[139,600],[140,120],[142,170],[143,230],[112,300]]);Stage.tw(v,{h:.22},170).then(()=>Stage.tw(v,{h:0},170,Stage.ease.in));Moves.embers(v.x,v.z+.2,[1,.85,.4],10)}await Stage.wait(1150);if(b!==me)return}
for(let [id,v] of Stage.units)if(v.foe)Stage.units.delete(id)
if(alive().length&&b.wave<b.waves.length-1){b.wave++;spawn();b.msg='Another wave approaches';await travel();if(b!==me)return}}
advance()}
(globalThis.Lobby?.title||home)()
if(globalThis.navigator?.serviceWorker&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})
