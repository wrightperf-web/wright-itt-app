// Combat. Heroes live in b.party, the current wave in b.foes. Each foe has its own id, HP, break and turn meter.
const foeNames={6:['Duskfang','Ridge wolf'],7:['Boneguard','Bonewalker'],8:['Fallen Prince','Oathless'],9:['The Crownless','Wyrm']},heavy={6:'Red Moon Howl',7:'Grave Sweep',8:'Soul Drain',9:'Crownfire'}
// Share of the hit that also lands on the other enemies, by hero and skill.
const splash=[[.35,0,.6],[0,0,.4],[0,0,.8],[0,0,1],[0,0,.5],[0,0,.6]]
// Extra HP and attack by story stage, so longer wave fights stay tense. Hunts and the Abyss have their own line.
const tough=[[1,1],[1.35,1.15],[1.5,1.4],[1.5,1.55],[1.5,1.65],[1.5,1.7],[1.5,1.75],[1.45,2]],toughOther={bounty:[1.2,1.1],abyss:[1.35,1.3],h0:[1.25,1.15],h1:[1.4,1.3],h2:[1,1]}
function waves({e,h,d,tier,i,hunt}){
let [hx,dx]=hunt!=null?toughOther[tier]:i<0?toughOther.bounty:tough[i]||toughOther.abyss;h*=hx;d=Math.round(d*dx)
const m=(k,hp,dmg=.42)=>({e:k,h:Math.round(h*hp),d:Math.round(d*dmg)}),boss=hp=>({e,h:Math.round(h*hp),d,boss:true}),a=e==7?7:6
return {0:[[boss(1)]],1:[[m(a,.16),m(a,.16)],[boss(.78)]],2:[[m(6,.13),m(7,.15)],[m(7,.13),boss(.72)]],3:[[m(6,.11),m(7,.13),m(6,.11)],[m(7,.11),boss(.7),m(6,.1)]],
h0:[[boss(1)]],h1:[[m(7,.14),boss(.84)]],h2:[[m(6,.1),boss(.78),m(7,.12)]]}[tier]}
let fast=s.fast,busy=false
function spawn(){b.foes=b.waves[b.wave].map(x=>recruit(x));b.sel=null;b.banner=true}
function recruit(x){return {...x,foe:true,id:'f'+b.fid++,max:x.h,SPD:94+4*(x.e-6)+(b.hunt||0)*5-(x.boss?0:8),cr:0,brk:0,need:x.boss?4:2,turn:0}}
function start(){
b.party=s.team.map(i=>{let x=stats(i);return {...x,i,id:'h'+i,h:x.HP,max:x.HP,cd:0,charge:0,cr:0}})
Object.assign(b,{waves:waves(b),wave:0,fid:0,round:1,guard:0,gt:0,msg:'Choose a skill. Tap an enemy to target it.'})
auto=s.auto;fast=s.fast;spawn();advance()}
function alive(){return b.party.filter(p=>p.h>0)}
function foes(){return b.foes.filter(f=>f.h>0)}
function target(){return alive()[(b.round-1)%alive().length]}
function aim(){return foes().find(f=>f.id==b.sel)||foes().slice().sort((x,y)=>(y.brk>=y.need)-(x.brk>=x.need)||x.h-y.h)[0]}
function pickFoe(id){if(!b||!foes().some(f=>f.id==id))return;b.sel=id;if(!busy)paint()}
function order(){return [...alive(),...foes()].sort((a,c)=>(100-a.cr)/a.SPD-(100-c.cr)/c.SPD)}
const isHeavy=f=>f.boss&&(f.turn+1)%3==0
function advance(){
busy=false
if(!alive().length)return finish(false)
if(!foes().length){if(b.wave==b.waves.length-1)return finish(true);b.wave++;spawn();b.msg='Another wave approaches'}
let q=order(),p=q[0],dt=(100-p.cr)/p.SPD
q.forEach(a=>a.cr=Math.min(100,a.cr+dt*a.SPD));p.cr=100;b.actor=p;draw()}
function choose(){let p=b.actor;return p.charge>=2?2:!p.cd&&(p.i==1?alive().some(x=>x.h<x.max*.8):p.i==4?!b.guard&&foes().some(isHeavy):true)?1:0}
function setAuto(on){auto=s.auto=on;save();let el=root.querySelector('#auto');if(el){el.textContent=on?'Stop':'Auto';el.className=on?'action':'ghost'}if(!busy){clearTimeout(timer);draw()}}
function toggle(){setAuto(!auto)}
function speedToggle(el){fast=s.fast=3-fast;save();el.textContent=fast+'×';Stage.speed=fast;root.querySelector('.battle').style.setProperty('--pace',1/fast)}

const foeName=f=>foeNames[f.e][f.boss?0:1]
const skillText=(p,j)=>{let i=p.i,cut=splash[i][j]?' · splash':'';return j==2?(p.charge<2?'Ultimate · '+p.charge+'/2':i==1?'Heal + 3.5×':i==3?'3.5× all':'3.5×'+cut):j==1?(p.cd?'Wait '+p.cd+(p.cd>1?' turns':' turn'):['Hit + shield 14','Heal party 35%','1.6× + 2 break','2× attack','Shield 40','Hit + 3 break'][i]):p.ATK+' ATK'+(cut||' · +1 break')}
function bossBar(){let f=aim();if(!f)return '';let n=foes().find(isHeavy);return '<b>'+foeName(f)+' · '+f.h+' / '+f.max+'</b>'+meter(f.h,f.max)+'<small>Wave '+(b.wave+1)+'/'+b.waves.length+' &nbsp; '+(f.brk>=f.need?'Broken +50%':'Break '+f.brk+'/'+f.need)+(n?' &nbsp; <em>'+heavy[n.e]+' next</em>':'')+'</small>'}
function strike(f,d,out,crit){ // damage one foe; a broken foe takes 50% more once, then recovers
let broken=f.brk>=f.need;if(broken){d=Math.round(d*1.5);f.brk=0}
f.h=Math.max(0,f.h-d);out.push([f.id,(crit?'Crit! ':'')+d]);return broken}
function resolve(j){
let p=b.actor,out=[];p.cr=0
if(p.foe){
let all=isHeavy(p),dealt=0;p.turn++
for(let a of all?alive():[target()]){let dmg=Math.max(0,Math.round(p.d*(all?.76:1)*80/(80+a.DEF))-b.guard);a.h=Math.max(0,a.h-dmg);dealt+=dmg;out.push([a.id,dmg?'−'+dmg:'Blocked'])}
b.msg=all?heavy[p.e]:'Enemy strike';b.wasHeavy=all
if(all&&p.e==8&&dealt){let gain=Math.min(p.max-p.h,Math.round(dealt*.4));if(gain){p.h+=gain;out.push([p.id,'+'+gain])}}
if(b.guard&&--b.gt<=0)b.guard=0
b.round++;return out}
let i=p.i,f=aim(),crit=Math.random()*100<p.Crit,d=Math.round(p.ATK*(j==2?3.5:j==1?[1,0,1.6,2,0,1][i]:1)*(crit?1.5:1))
p.cd=j==1?2:Math.max(0,p.cd-1);p.charge=j==2?0:Math.min(2,p.charge+1);b.msg=skills[i][j]
if(j&&i==1)alive().forEach(a=>{let old=a.h;a.h=Math.min(a.max,a.h+Math.ceil(a.max*(j==2?.6:.35)));out.push([a.id,'+'+(a.h-old)])})
if(j==1){let v=[14,0,0,0,40,0][i];if(v){b.guard=Math.min(80,b.guard+v);b.gt=2;out.push([p.id,'Shield '+v])}}
if(d){
let others=foes().filter(x=>x!=f),wasBroken=strike(f,d,out,crit),cut=splash[i][j]
if(cut)others.forEach(x=>strike(x,Math.max(1,Math.round(d*cut)),out,false))
if(!wasBroken&&f.h){let was=f.brk;f.brk=Math.min(f.need,f.brk+(j==0?1:j==1&&i==2?2:j==1&&i==5?3:0));if(was<f.need&&f.brk>=f.need){f.cr=Math.max(0,f.cr-35);b.msg+=' · Break!'}}
for(let x of b.foes)if(x.boss&&x.e==9&&!x.called&&x.h&&x.h<=x.max/2&&foes().length<3){x.called=true;b.msg='The Crownless calls its guard';while(foes().length<3)b.foes.push(recruit({e:7,h:Math.round(x.max*.1),d:Math.round(x.d*.4)}))}}
return out}


/* ---------- stage binding ---------- */
// Spots are [x, depth]. Landscape x values are for a 4.9-unit view and stretch with the screen.
const spots={l:{hero:[[-.95,.44],[-2.0,.5],[-1.52,.02],[-.5,.0]],boss:[1.35,.2],lead:[1.62,.36],adds:[[.7,.02],[2.2,-.05],[.64,.56]],trio:[[.95,.5],[.85,.0],[1.85,.22]]},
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
if(b.moving)return;let enter=()=>{u.x=u.hx+(p.foe?1.2:-1.2);u.px=u.x;u.pose.sp=.22;u.pose.lean=.12;Stage.tw(u,{a:1},200);Stage.tw(u,{x:u.hx},430,Stage.ease.out).then(()=>{Moves.dust(u.x,u.z,4);Moves.rest(u,300)})};Stage.wait(60*k).then(enter)}
else if(moved||u.hx!=x||u.hz!=z){u.hx=x;u.hz=z;if(moved){u.x=x;u.z=z}else Stage.tw(u,{x,z},300,Stage.ease.io)}})}
function plates(){ // names, HP and break pips follow the units on screen
let box=root.querySelector('.plates');if(!box)return;let v=Stage.view,n=0
if(v.portrait+v.w.toFixed(2)!=viewKey)syncUnits()
for(let el of box.children){let u=Stage.units.get(el.dataset.u);if(!u||u.dead||u.a<.3){el.style.visibility='hidden';continue}let [x,y]=Stage.project(u.x,u.z);el.style.visibility='';el.style.transform='translate('+(x*box.clientWidth).toFixed(1)+'px,'+(y*box.clientHeight).toFixed(1)+'px)'}
habits();if(turnRing&&b?.actor){let u=Stage.units.get(b.actor.id);if(u){turnRing.x=u.x;turnRing.y=u.z+.02;turnRing.rot=Stage.time*.7;turnRing.a=.55+.25*Math.sin(Stage.time*5)}}}
// Simple picture mode for browsers without WebGL2.
function flatArt(p){if(Stage.gl)return '';let u=Stage.units.get(p.id);return u?'<span class="flatart '+(p==b.actor?'on':'')+'" id="art-'+p.id+'" style="height:'+(u.s*100/Stage.view.h).toFixed(1)+'cqh"><img alt="" src="'+u.img+'.webp">'+(Stage.rigs[u.img].w?'<img alt="" src="'+u.img+'w.webp">':'')+'</span>':''}
function plateHtml(p){return p.foe?'<div class="plate" data-u="'+p.id+'">'+flatArt(p)+'<button class="hp foehp" id="p-'+p.id+'" aria-label="Target '+foeName(p)+'" onclick="event.stopPropagation();pickFoe(\''+p.id+'\')"><span class="n">'+p.shown+'</span>'+meter(p.shown,p.max)+'<span class="pips">'+Array.from({length:p.need},(_,n)=>'<i class="'+(n<p.brk?'on':'')+'"></i>').join('')+'</span></button></div>'
:'<div class="plate" data-u="'+p.id+'">'+flatArt(p)+'<div class="hp" id="p-'+p.id+'">'+names[p.i]+' · <span class="n">'+p.shown+'</span>'+meter(p.shown,p.max)+'</div></div>'}
function showHp(p){let el=root.querySelector('#p-'+p.id);if(!el)return;el.querySelector('.n').textContent=p.shown;el.querySelector('.meter i').style.width=100*p.shown/p.max+'%'}
function paint(){ // light refresh after picking a target
let f=aim();root.querySelectorAll('.foehp').forEach(el=>el.classList.toggle('aimed',!!f&&el.id=='p-'+f.id));let bar=root.querySelector('.bossinfo');if(bar)bar.innerHTML=bossBar()
let next=order().find(x=>x.foe),mark=next&&target();root.querySelectorAll('.hp:not(.foehp)').forEach(el=>el.classList.toggle('marked',!!next&&(isHeavy(next)||el.id=='p-'+mark.id)))}
const fighter=id=>[...b.party,...b.foes].find(x=>x.id==id)
function buildBattle(){
root.innerHTML=`<section class="battle loading" onclick="tapStage(event)"><div class="hud row spread">${btn('Retreat','home()')}<div class="bossinfo"></div><div class="row hudright">${btn(fast+'×','speedToggle(this)')}<button id="auto" class="${auto?'action':'ghost'}" onclick="toggle()">${auto?'Stop':'Auto'}</button></div></div>
<div class="timeline"></div><div class="plates"></div><div class="numbers"></div><div class="titles"></div><div class="skiphint">Tap to skip ▸▸</div><div class="console"><div class="turnline"></div><div class="skills"></div></div></section>`
globalThis.Lobby?.leave();let el=root.querySelector('.battle');el.style.setProperty('--pace',1/fast);Stage.reset();Stage.speed=fast;Stage.onFrame=plates;viewKey='';turnRing=null
el.classList.toggle('flat',!Stage.mount(el))
let need=['ruins','sky',...b.party.flatMap(p=>['u'+p.i,'a'+p.i,'r'+p.i,'g'+p.i]),...new Set(b.waves.flat().map(f=>'u'+f.e)),...(b.e==9?['u7']:[])]
return Stage.preload([...new Set(need)]).then(()=>el.classList.remove('loading'))}
function draw(){
if(!root.querySelector('.battle')){let me=b;me.ready=buildBattle();return me.ready.then(async()=>{if(b!==me)return;await travel(true);if(b===me)draw()})}
let p=b.actor,enemy=p.foe,q=x=>root.querySelector(x);syncUnits()
q('.timeline').innerHTML=order().slice(0,7).map(x=>'<div class="'+(x.foe?'enemy':'')+'">'+pic(x.foe?x.e:x.i)+'</div>').join('')
q('.plates').innerHTML=[...b.party,...b.foes].filter(x=>x.h>0).map(plateHtml).join('')
q('.turnline').innerHTML='<b>'+(enemy?foeName(p):names[p.i])+'</b> &nbsp; '+b.msg+(b.guard?' · Shield '+b.guard+' ×'+b.gt:'')
q('.skills').innerHTML=enemy?'<div class="enemyturn">'+(isHeavy(p)?heavy[p.e]+' · hits everyone':'Enemy turn')+'</div>':skills[p.i].map((k,j)=>btn('<b>'+k+'</b><span class="desc">'+skillText(p,j)+'</span>','act('+j+')',j==2&&p.charge>=2?'ready':'',auto||j==2&&p.charge<2||j==1&&p.cd>0)).join('')
let waited=b.banner&&b.waves.length>1;if(waited)banner(b.wave==b.waves.length-1?'Final wave':'Wave '+(b.wave+1))
paint();turnRing?.kill();turnRing=Stage.sprite({tex:'magic',layer:'ground',w:1.15,h:1.15,sq:.33,col:enemy?[1,.35,.25]:[1,.85,.45],a:0});plates()
let wait=waited?950:b.banner?600:enemy?380:260;b.banner=false;if(enemy||auto)timer=setTimeout(()=>act(enemy?0:choose()),wait/fast)}
// The party runs on to the next group. The ground scrolls, the enemies come into view.
async function travel(first){
if(!Stage.gl)return;let me=b,el=root.querySelector('.battle'),W=Stage.world,from=W.scroll,D=first?4.4:7.2,hs,fs
b.moving=true;el.classList.add('moving');syncUnits();b.party.forEach(p=>{let u=Stage.units.get(p.id);if(u){Stage.halt(u.pose);Moves.rest(u,150)}})
hs=alive().map(p=>Stage.units.get(p.id)).filter(Boolean);fs=foes().map(p=>Stage.units.get(p.id)).filter(Boolean)
let back=first?view0()*.62:0,// feet turn over by the ground they really cover, so they never slide
go={q:0,get v(){return this.q},set v(q){const ds=Math.max(0,D*(q-this.q));this.q=q;W.scroll=from+D*q;fs.forEach(u=>{u.x=u.hx+D*(1-q);u.px=u.x});hs.forEach(u=>{let x0=u.x;if(first)u.x=u.hx-back*(1-Math.min(1,q*1.35));u.gait+=(ds+Math.max(0,u.x-x0))/([1.42,1.02,1.42,1.02,1.34,1.38][u.kind]*u.s)*Math.PI*2})}};go.v=0
if(!first){hs.forEach(u=>Stage.tw(u.pose,{hy:-.05,sp:.16},150));await Stage.wait(150);if(b!==me)return}
hs.forEach((u,k)=>{Stage.halt(u.pose);Object.assign(u.pose,Stage.zero());u.gait=k*1.7;u.run=true;u.walk=1})
let steps=true;(async()=>{let n=0;while(steps&&b===me){await Stage.wait(200);if(!steps||b!==me)return;let u=hs[n++%hs.length];Moves.dust(u.x-.25,u.z,2,.6);Moves.sfx('step')}})()
await Stage.tw(go,{v:1},first?1650:2700,t=>1-Math.pow(1-t,1.45));steps=false;if(b!==me)return
hs.forEach(u=>{u.run=false;u.walk=0;Moves.dust(u.x+.2,u.z,3);Object.assign(u.pose,{hy:-.06,sp:-.13,hx:-.04,arm:.12});Moves.rest(u,340)});fs.forEach((u,k)=>Stage.wait(k*90).then(()=>Moves.fidget(u)));await Stage.wait(300);if(b!==me)return;b.moving=false;el.classList.remove('moving')}
const view0=()=>Stage.view.w
let nextHabit=0
function habits(){if(busy||!b||b.moving||Stage.time<nextHabit)return;nextHabit=Stage.time+2.2+Math.random()*2.6;let L=[...alive(),...foes()].map(p=>Stage.units.get(p.id)).filter(u=>u&&!u.fid&&!u.dead&&u.fps==0);if(L.length)Moves.fidget(L[Math.floor(Math.random()*L.length)])}
function banner(text,cls=''){let box=root.querySelector('.titles');if(box)box.innerHTML='<div class="wavebanner '+cls+'">'+text+'</div>'}
function tapStage(e){if(e.target.closest('button'))return;let el=root.querySelector('.battle');if(el.classList.contains('cine')){Stage.skip=true;return}
let r=el.getBoundingClientRect(),best=null,d0=.17*Math.min(r.width,r.height)+20;for(let f of foes()){let u=Stage.units.get(f.id);if(!u)continue;let [x,y]=Stage.project(u.x,u.z,.5*u.s),d=Math.hypot(x*r.width-e.clientX+r.left,y*r.height-e.clientY+r.top);if(d<d0){d0=d;best=f}}if(best)pickFoe(best.id)}
Moves.ui.cine=on=>root.querySelector('.battle')?.classList.toggle('cine',on)
Moves.ui.title=(t,i,foe)=>{let box=root.querySelector('.titles');if(box&&!Stage.skip)box.innerHTML='<div class="skilltitle '+(foe?'foe':'')+'"><small>'+(foe?foeNames[i][0]:names[i])+'</small><strong>'+t+'</strong></div>'}
function number(id,text,kind){let box=root.querySelector('.numbers'),u=Stage.units.get(id);if(!box||!u)return;let [x,y]=Stage.project(u.x,u.z,(.62+Math.random()*.25)*u.s),el=document.createElement('div');el.className='num '+kind;el.innerHTML='<span>'+text+'</span>'
el.style.cssText='left:'+(Math.min(.93,Math.max(.07,x+(Math.random()-.5)*(kind.includes('small')?.13:.03)))*100)+'%;top:'+(Math.min(.8,Math.max(.14,y))*100)+'%;--pace:'+1/fast;box.append(el);setTimeout(()=>el.remove(),1100/fast)}
// The damage book: rules resolve first, then the animation lands each share of the result on its own beat.
function book(out){
let rows=out.map(([id,val])=>{let m=/^(Crit! )?[−]?(\d+)$/.exec(val);return {id,kind:/^\+/.test(val)?'heal':/^Shield/.test(val)?'buff':'hit',text:val,crit:!!m?.[1],total:m?+m[2]:/^\+(\d+)/.test(val)?+val.slice(1):0,done:0,held:0}}),hits=rows.filter(r=>r.kind=='hit')
let land=(r,n)=>{let p=fighter(r.id);if(p){p.shown=Math.max(p.h>0?1:0,Math.min(p.max,p.shown-n));showHp(p)}}
return {hit(part,o={}){let last=part==1;if(last&&Stage.skip)Stage.skip=false
for(let r of hits){let n=last?r.total-r.done:Math.min(r.total-r.done,Math.round(r.total*part)),u=Stage.units.get(r.id),p=fighter(r.id);r.done+=n;land(r,n);if(Stage.skip){r.held+=n;continue}let big=last&&(o.big||part==1&&r.total>0&&o.pow>1.2)
if(n||r.text=='Blocked'&&last)number(r.id,r.text=='Blocked'?'Blocked':n+r.held,(r.crit?'crit ':'')+(r.text=='Blocked'?'restore':last?big?'big':'':'small')+(p?.foe?'':' taken'));r.held=0
if(!u)continue;if(r.text=='Blocked'){Moves.ring(...Moves.mid(u),[.6,.85,1],1.5,300);Moves.sfx('guard');continue}
if(o.still)u.flash=[1,1,1,.5];else Moves.flinch(u,Math.min(1.6,o.pow||1)*(p?.boss?.6:1)*(r==hits[0]||o.big?1:.6),o.up&&!p?.boss?o.up:0)
if(!o.quiet){let lead=(r==hits[0]?1:.55)*(hits.length>2?.62:1),c=o.col||(p?.foe?Moves.col[b.actor?.i??0]:Moves.foeCol[b.actor?.e]||Moves.col[0])[0];Moves.boom(...Moves.mid(u),c,[1,.95,.8],(.5+.4*(o.pow||1))*lead,o.dir)}
if(last&&p&&!p.h&&!u.dead)Moves.fall(u)}
if(!o.quiet&&!Stage.skip){Moves.sfx((o.pow||1)>1.25?'heavy':'hit');Stage.kick(.03+.035*(o.pow||1))}
if(o.stop!==0)Stage.hitstop(o.stop??.05+.03*(o.pow||1))
if(last&&!b.actor?.foe&&!foes().length&&b.wave==b.waves.length-1){Stage.slow=.28;setTimeout(()=>{Stage.slow=1},900/fast)}},
heal(){rows.filter(r=>r.kind=='heal'&&r.total).forEach(r=>{let p=fighter(r.id);if(p){p.shown=Math.min(p.max,p.shown+r.total);showHp(p)}number(r.id,r.text,'restore')})},
buff(){rows.filter(r=>r.kind=='buff').forEach(r=>number(r.id,r.text,'shield'))}}}
async function act(j){
if(busy||!b)return;let p=b.actor;if(!p.foe&&(j==2&&p.charge<2||j==1&&p.cd))return
busy=true;clearTimeout(timer);let me=b;await me.ready;if(b!==me)return
for(let u of Stage.units.values())if(u.fid){Stage.halt(u.pose);Stage.halt(u);Object.assign(u.pose,Stage.zero());u.h=0;u.wt=null;u.fid=false}
root.querySelectorAll('.skills button').forEach(el=>el.disabled=true);turnRing?.kill();turnRing=null
let aimed=p.foe?null:aim(),out=resolve(j),H=book(out),U=id=>Stage.units.get(id),hitIds=out.filter(o=>o[0][0]==(p.foe?'h':'f')).map(o=>o[0]),T=[...new Set(hitIds)].map(U).filter(Boolean),u=U(p.id)
root.querySelector('.turnline').innerHTML='<b>'+(p.foe?foeName(p):names[p.i])+'</b> &nbsp; '+(p.foe?b.wasHeavy?heavy[p.e]:'Attack':skills[p.i][j])
if(Stage.gl&&u&&(T.length||!p.foe)){
if(!p.foe&&j==2||p.foe&&b.wasHeavy){if(s.cine===false)Stage.skip=true}
if(p.foe)await(b.wasHeavy?Moves.foe.heavy(u,T,H,heavy[p.e]):Moves.foe.basic(u,T[0],H));else await Moves.hero[p.i][j](u,U(aimed.id),T.length?T:[U(aimed.id)],H,b.party.filter(x=>x.h>0||x.shown>0).map(x=>U(x.id)))}
else{let art=q=>root.querySelector('#art-'+q),me1=art(p.id);if(me1){if(!p.foe)me1.innerHTML='<img alt="" src="a'+p.i+'.webp">'+(Stage.rigs['a'+p.i].w?'<img alt="" src="a'+p.i+'w.webp">':'');me1.classList.add(p.foe?'goL':'goR')}await new Promise(ok=>setTimeout(ok,260/fast));if(b!==me)return;H.hit(1);H.heal();H.buff();T.forEach(v=>art(v.id)?.classList.add('struck'));await new Promise(ok=>setTimeout(ok,560/fast))}
if(b!==me)return;Stage.settle();Moves.ui.cine(false)
for(let x of [...b.party,...b.foes]){x.shown=x.h;let v=U(x.id);if(v&&!x.h&&!v.dead)Moves.fall(v)}
b.foes=b.foes.filter(x=>x.h>0)
if(!alive().length||!foes().length){await Stage.wait(520);if(b!==me)return
if(!foes().length&&b.wave==b.waves.length-1){banner('Victory','win');Moves.sfx('heal');for(let x of alive()){let v=U(x.id);Stage.tw(v,{h:.22},170).then(()=>Stage.tw(v,{h:0},170,Stage.ease.in));Moves.embers(v.x,v.z+.2,[1,.85,.4],10)}await Stage.wait(1150);if(b!==me)return}
for(let [id,v] of Stage.units)if(v.foe)Stage.units.delete(id)
if(alive().length&&b.wave<b.waves.length-1){b.wave++;spawn();b.msg='Another wave approaches';await travel();if(b!==me)return}}
advance()}
(globalThis.Lobby?.title||home)()
for(let i=0;i<6;i++)new Image().src='a'+i+'.webp'
if(globalThis.navigator?.serviceWorker&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})
