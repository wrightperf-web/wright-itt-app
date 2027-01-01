// Combat. Heroes live in b.party, the current wave in b.foes. Each foe has its own id, HP, break and turn meter.
const foeNames={6:['Duskfang','Ridge wolf'],7:['Boneguard','Bonewalker'],8:['Fallen Prince','Oathless'],9:['The Crownless','Wyrm']},heavy={6:'Red Moon Howl',7:'Grave Sweep',8:'Soul Drain',9:'Crownfire'}
// Share of the hit that also lands on the other enemies, by hero and skill.
const splash=[[.35,0,.6],[0,0,.4],[0,0,.8],[0,0,1],[0,0,.5],[0,0,.6]]
const shape={h0:445/420,h1:347/420,h2:384/420,h3:372/420,h4:376/420,h5:389/420,f6:648/420,f7:551/420,f8:481/420,f9:459/420}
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
function setAuto(on){auto=s.auto=on;save();let el=root.querySelector('#auto');if(busy){if(el){el.textContent=on?'Stop':'Auto';el.className=on?'action':'ghost'}}else{clearTimeout(timer);draw()}}
function toggle(){setAuto(!auto)}
function speedToggle(el){fast=s.fast=3-fast;save();el.textContent=fast+'×'}

// [landscape left, bottom, portrait left, bottom] as a share of the stage
const heroSpots=[[25,27,27,31],[3,31,1,45],[12,4,3,14],[33,3,31,3]],bossSpot=[67,15,55,33],foeSpots=[[62,31,58,46],[58,3,53,18],[80,6,73,3]]
function place(p,k){return p.foe?p.boss?bossSpot:b.foes.some(x=>x.boss)?[[56,2,54,12],[82,0,75,1],[54,38,76,62]][b.foes.filter(x=>!x.boss).indexOf(p)%3]:foeSpots[k%3]:heroSpots[k]}
function unit(p,k){
let [x,y,px,py]=place(p,k),pic=p.foe?'f'+p.e:'h'+p.i,art=p.foe?p.e:p.i,pos='--x:'+x+'%;--y:'+y+'%;--px:'+px+'%;--py:'+py+'%;--ar:'+shape[pic]
return '<div class="sprite '+(p.foe?'monster '+(p.boss?'boss ':'minion '):'')+(p==b.actor?'acting':'')+'" id="'+p.id+'" style="'+pos+';z-index:'+Math.round(60-y)+';--delay:-'+k*.39+'s" '+(p.foe?'onclick="pickFoe(\''+p.id+'\')"':'')+'><div class="body"><img alt="" src="u'+art+'.webp">'+(p.foe?'':'<img alt="" class="strike" src="a'+art+'.webp">')+'</div></div>'}
function plate(p,k){
let [x,y,px,py]=place(p,k),pic=p.foe?'f'+p.e:'h'+p.i,pos='--x:'+x+'%;--y:'+y+'%;--px:'+px+'%;--py:'+py+'%;--ar:'+shape[pic]
if(!p.foe)return '<div class="slot" style="'+pos+'"><div class="hp" id="p-'+p.id+'">'+names[p.i]+' · '+p.h+meter(p.h,p.max)+'</div></div>'
return '<div class="slot monster '+(p.boss?'boss':'minion')+'" style="'+pos+'"><button class="hp foehp" id="p-'+p.id+'" aria-label="Target '+foeName(p)+'" onclick="pickFoe(\''+p.id+'\')">'+p.h+meter(p.h,p.max)+'<span class="pips">'+Array.from({length:p.need},(_,n)=>'<i class="'+(n<p.brk?'on':'')+'"></i>').join('')+'</span></button></div>'}
const foeName=f=>foeNames[f.e][f.boss?0:1]
const skillText=(p,j)=>{let i=p.i,cut=splash[i][j]?' · splash':'';return j==2?(p.charge<2?'Ultimate · '+p.charge+'/2':i==1?'Heal + 3.5×':i==3?'3.5× all':'3.5×'+cut):j==1?(p.cd?'Wait '+p.cd+(p.cd>1?' turns':' turn'):['Hit + shield 14','Heal party 35%','1.6× + 2 break','2× attack','Shield 40','Hit + 3 break'][i]):p.ATK+' ATK'+(cut||' · +1 break')}
function bossBar(){let f=aim();if(!f)return '';let n=foes().find(isHeavy);return '<b>'+foeName(f)+' · '+f.h+' / '+f.max+'</b>'+meter(f.h,f.max)+'<small>Wave '+(b.wave+1)+'/'+b.waves.length+' &nbsp; '+(f.brk>=f.need?'Broken +50%':'Break '+f.brk+'/'+f.need)+(n?' &nbsp; <em>'+heavy[n.e]+' next</em>':'')+'</small>'}
function paint(){ // light refresh after picking a target
let f=aim();root.querySelectorAll('.foehp').forEach(el=>el.classList.toggle('aimed',!!f&&el.id=='p-'+f.id));let bar=root.querySelector('.bossinfo');if(bar)bar.innerHTML=bossBar()
let next=order().find(x=>x.foe),mark=next&&target();root.querySelectorAll('.hp:not(.foehp)').forEach(el=>el.classList.toggle('marked',!!next&&(isHeavy(next)||el.id=='p-'+mark.id)))}
function draw(){
let p=b.actor,enemy=p.foe
root.innerHTML=`<section class="battle"><div class="hud row spread">${btn('Retreat','home()')}<div class="bossinfo"></div><div class="row hudright">${btn(fast+'×','speedToggle(this)')}<button id="auto" class="${auto?'action':'ghost'}" onclick="toggle()">${auto?'Stop':'Auto'}</button></div></div>
<div class="timeline">${order().slice(0,7).map(x=>'<div class="'+(x.foe?'enemy':'')+'">'+pic(x.foe?x.e:x.i)+'</div>').join('')}</div>
<div class="stage">${b.party.map((x,k)=>x.h?unit(x,k):'').join('')+b.foes.map((x,k)=>x.h?unit(x,k):'').join('')}<div class="plates">${b.party.map((x,k)=>x.h?plate(x,k):'').join('')+b.foes.map((x,k)=>x.h?plate(x,k):'').join('')}</div></div>
${b.banner&&b.waves.length>1?'<div class="wavebanner">'+(b.wave==b.waves.length-1?'Final wave':'Wave '+(b.wave+1))+'</div>':''}
<div class="console"><div class="turnline"><b>${enemy?foeName(p):names[p.i]}</b> &nbsp; ${b.msg}${b.guard?' · Shield '+b.guard+' ×'+b.gt:''}</div>
<div class="skills">${enemy?'<div class="enemyturn">'+(isHeavy(p)?heavy[p.e]+' · hits everyone':'Enemy turn')+'</div>':skills[p.i].map((k,j)=>btn('<b>'+k+'</b><span class="desc">'+skillText(p,j)+'</span>','act('+j+')',j==2&&p.charge>=2?'ready':'',auto||j==2&&p.charge<2||j==1&&p.cd>0)).join('')}</div></div></section>`
paint();let wait=b.banner&&b.waves.length>1?900:520;b.banner=false
if(enemy||auto)timer=setTimeout(()=>act(enemy?0:choose()),wait/fast)}
function strike(f,d,out,crit){ // damage one foe; a broken foe takes 50% more once, then recovers
let broken=f.brk>=f.need;if(broken){d=Math.round(d*1.5);f.brk=0}
f.h=Math.max(0,f.h-d);out.push([f.id,(crit?'Crit! ':'')+d]);return broken}
function resolve(j){
let p=b.actor,out=[];p.cr=0
if(p.foe){
let all=isHeavy(p),dealt=0;p.turn++
for(let a of all?alive():[target()]){let dmg=Math.max(0,Math.round(p.d*(all?.76:1)*80/(80+a.DEF))-b.guard);a.h=Math.max(0,a.h-dmg);dealt+=dmg;out.push([a.id,dmg?'−'+dmg:'Blocked'])}
b.msg=all?heavy[p.e]:'Enemy strike'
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
b.foes=b.foes.filter(x=>x.h>0||out.some(o=>o[0]==x.id))
return out}

// Each ultimate has its own full-stage effect.
function ultFx(i){
let n=[3,16,18,1,5,9][i],bits=Array.from({length:n},(_,k)=>{let r=Math.random();return '<i style="--k:'+k+';--r:'+r.toFixed(2)+';--l:'+Math.round(k/n*100)+'%"></i>'}).join('')
return '<div class="fx fx'+i+'">'+bits+'</div>'}
function sfx(kind){
if(!s.sound)return
if(kind=='heal'){[520,660,790].forEach((f,k)=>setTimeout(()=>tone(f),k*70));return}
try{ctx??=new AudioContext();let t=ctx.currentTime,len=kind=='ult'?.6:.18,buf=ctx.createBuffer(1,ctx.sampleRate*len,ctx.sampleRate),a=buf.getChannelData(0);for(let k=0;k<a.length;k++)a[k]=(Math.random()*2-1)*(1-k/a.length)**2
let src=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;fl.type='lowpass';fl.frequency.setValueAtTime(kind=='ult'?2600:kind=='foe'?700:1900,t);fl.frequency.exponentialRampToValueAtTime(120,t+len);g.gain.value=kind=='ult'?.3:.16;src.connect(fl);fl.connect(g);g.connect(ctx.destination);src.start()}catch{}}
function act(j){
if(busy||!b)return;let p=b.actor;if(!p.foe&&(j==2&&p.charge<2||j==1&&p.cd))return
busy=true;clearTimeout(timer)
let battle=root.querySelector('.battle'),actor=root.querySelector('#'+p.id),ult=!p.foe&&j==2
battle.style.setProperty('--pace',1/fast)
battle.querySelectorAll('.skills button').forEach(el=>el.disabled=true)
if(ult){battle.insertAdjacentHTML('beforeend','<div class="finisher">'+pic(p.i)+'<strong>'+skills[p.i][2]+'</strong></div>');tone(330)}
timer=setTimeout(()=>{
let aimed=p.foe?null:aim(),big=p.foe&&isHeavy(p),out=resolve(j),ranged=p.foe?big:[1,2,3,5].includes(p.i)||!out.some(o=>o[0][0]=='f')
let victim=root.querySelector('#'+(p.foe?out[0][0]:aimed.id)),src=actor.getBoundingClientRect(),dst=victim.getBoundingClientRect()
actor.style.setProperty('--dx',(dst.left+dst.width/2-src.left-src.width/2+(p.foe?1:-1)*(dst.width*.3+src.width*.3))+'px')
actor.style.setProperty('--dy',(dst.bottom-src.bottom)+'px')
actor.classList.add(ranged?'casting':'rush')
if(ranged&&!ult&&!p.foe&&out.some(o=>o[0][0]=='f')){let from=battle.getBoundingClientRect();battle.insertAdjacentHTML('beforeend','<div class="bolt b'+p.i+'" style="left:'+(src.left+src.width/2-from.left)+'px;top:'+(src.top+src.height*.45-from.top)+'px;--bx:'+(dst.left+dst.width/2-src.left-src.width/2)+'px;--by:'+(dst.top+dst.height*.5-src.top-src.height*.45)+'px"></div>')}
if(ult)battle.insertAdjacentHTML('beforeend',ultFx(p.i))
if(big)battle.insertAdjacentHTML('beforeend','<div class="fx heavy h'+p.e+'"></div>')
timer=setTimeout(()=>{
if(ult||big)battle.classList.add('quake')
sfx(out.every(o=>/^[+S]/.test(o[1]))?'heal':ult||big?'ult':p.foe?'foe':'hit')
for(let [id,val] of out){let el=root.querySelector('#'+id);if(!el)continue;let heal=/^[+SB]/.test(val)
el.insertAdjacentHTML('beforeend','<div class="number '+(heal?'restore':'')+'">'+val+'</div><div class="spark '+(heal?'green':ult?'nova':'')+'"></div>')
if(!heal)el.classList.add('hurt')
let who=[...b.party,...b.foes].find(x=>x.id==id),bar=root.querySelector('#p-'+id+' .meter i');if(bar)bar.style.width=100*who.h/who.max+'%';if(!who.h)el.classList.add('dying')}
timer=setTimeout(advance,(ult||big?1000:650)/fast)
},(ult?520:320)/fast)
},ult?740/fast:0)}
home()
for(let i=0;i<6;i++)new Image().src='a'+i+'.webp'
if(globalThis.navigator?.serviceWorker&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})
