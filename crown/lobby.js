// Title screen and the living city. Both use the battle Stage, so the same models breathe, wave and swing here.
var Lobby=(()=>{
const S=Stage,{cam,post,world,view,part,tw,wait,ease:E,rnd,hex,lerp}=S,K=Moves.kit
let mode='',token=0,who=-1,aimX=0,aimY=0,sayT,lineN=0
const lines=[['The road is quiet today. I don’t trust it.','One more contract, then we eat.','My sister says the scarf suits me. She’s always right.'],['Did you sleep? You look pale. Sit a moment.','I kept the softest bread for you.','The sun always comes back. I have checked.'],['Wolves moved west in the night. Three of them.','No, I will not sing.','Wind’s good. Let’s go.'],['The prince used to talk less when I glared.','Hush. The moon is listening.','I had a hundred years to think of comebacks.'],['Up before dawn again. Good.','A shield is a promise with a handle.','Stand straight. The gate is watching.'],['Letter for you! It’s from me. It says hi!','I know a shortcut. It has one small cliff.','Zero late deliveries. Ask anyone!']]
const P=i=>[['#6e0c1a','#ff4326','#ffe79a'],['#a85f18','#ffcb4d','#fffbe2'],['#0a5246','#38eb9b','#ecffe2'],['#25094f','#9c36ff','#f4d4ff'],['#183a94','#5cb4ff','#ffffff'],['#9a2f0c','#ff9426','#fff1ac']][i].map(hex)
addEventListener('pointermove',e=>{aimX=e.clientX/innerWidth-.5;aimY=e.clientY/innerHeight-.5},{passive:true})
function petals(c,add){part({tex:add?'glow':'petal',add,col:c,x:-view.w*rnd(.1,.7),y:rnd(0,.8)*view.h,vx:rnd(.25,.8),vy:rnd(-.35,.05),life:rnd(4,8),s0:rnd(.04,.11),s1:.05,rot:rnd(6),vr:rnd(-2,2),fi:.1,fo:.8,layer:'top',a:add?.7:.9})}
// Light follows the real clock.
function hour(){const h=new Date().getHours();return h<5||h>=21?'night':h<8?'dawn':h<17?'day':h<20?'dusk':'night'}
const tints={day:[1,1,1],dawn:[1,.9,.84],dusk:[1,.8,.68],night:[.5,.58,.9]}

/* ---------- title ---------- */
const logo='<svg class="crest" viewBox="0 0 300 120" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8dc"/><stop offset=".5" stop-color="#ffd373"/><stop offset="1" stop-color="#b9702a"/></linearGradient></defs><g fill="url(#lg)" stroke="#4a210c" stroke-width="2" stroke-linejoin="round"><path d="M92 96 78 38l34 26 38-50 38 50 34-26-14 58c-36-10-80-10-116 0z"/><path d="M96 102c34-9 74-9 108 0l-3 10c-32-8-70-8-102 0z"/><circle cx="150" cy="12" r="7"/><circle cx="76" cy="34" r="6"/><circle cx="224" cy="34" r="6"/></g><path d="M150 50l13 18-13 20-13-20z" fill="#e8344a" stroke="#4a210c" stroke-width="2"/><path d="M150 50l5 18-5 20-5-20z" fill="#ff8a8f"/><g stroke="#ffd98c" stroke-width="2" fill="none"><path d="M70 104H8m222 0h62"/><path d="M8 104l10-5v10zM292 104l-10-5v10z" fill="#ffd98c"/></g></svg>'
function title(){
mode='title';token++;const me=token;clearTimeout(timer)
root.innerHTML='<section class="title" onclick="Lobby.start()"><div class="logo">'+logo+'<h1><span>Crown</span><em>of the</em><span>Abyss</span></h1></div><button class="tap">Tap to start</button><p class="ver">v0.14.2 · Plays offline · No ads, no gacha</p></section>'
const el=root.querySelector('.title');el.classList.add('loading');if(!S.mount(el)){el.classList.add('flatlobby');el.classList.remove('loading');return}
S.reset();S.cap=30;S.speed=1;S.onFrame=null;layoutTitle();S.preload(['u0','u1','u2','u3','u4','u5'],true).then(()=>{if(token==me)el.classList.remove('loading')});S.preload(['city','k3-city'])
S.onFrame=()=>{if(key!=view.portrait+view.w.toFixed(1))layoutTitle();cam.x+=(aimX*.12-cam.x)*.04;if(Math.random()<.35)part({tex:Math.random()<.3?'star':'glow',col:hex(Math.random()<.5?'#ffb35c':'#fff0b0'),x:rnd(-.6,.6)*view.w,y:-view.h*view.base+rnd(0,.3)*view.h,vx:rnd(.1,.5),vy:rnd(.2,.8),life:rnd(1.5,3.5),s0:rnd(.03,.09),s1:0,fi:.2,layer:'top'})}
;(async()=>{while(token==me){await wait(3200);if(token!=me)return;for(const u of S.units.values()){u.c1v-=rnd(5,9);u.c2v-=rnd(3,7)}// a gust
}})()}
let key=''
function layoutTitle(){key=view.portrait+view.w.toFixed(1);S.units.clear();const pu=Math.max(view.w,view.h)/2,cy=view.h*(.5-view.base),hy=view.portrait?-.34:-.235
post.bloom=.5;world.scene={mode:6,amt:1,t0:0,a:hex('#1b1038'),b:hex('#f0703a'),d:hex('#fff0bc'),cx:0,cy:hy,e:[0,view.portrait?.3:.16,view.portrait?.3:.26]}
const g=cy+hy*pu,rows=view.portrait?[[3,-1.02,.16,.92],[4,.05,.2,1.02],[2,1.0,.16,.92],[1,-.72,-.5,1],[5,.82,-.5,.95],[0,.0,-.78,1.22]]:[[4,-1.5,.03,1.12],[3,-2.35,.0,1],[2,1.3,.03,1.05],[5,2.2,-.02,.95],[1,-.75,-.1,1.05],[0,.28,-.2,1.3]]
const m=view.portrait?1:Math.min(1.1,view.w/5.6);rows.forEach(([i,x,dz,s],k)=>S.unit('t'+i,{img:'u'+i,kind:i,x:x*m,z:g+dz-.1,px:x*m,s:s/(1-.1*(g+dz-.1)),shadow:0,mirror:.4,tint:[.62+k*.05,.48+k*.055,.52+k*.05],rim:.55,rimC:hex('#ffb45e'),rate:.9}));tw(cam,{z:1.05},6000,E.out)}
let busyStart=false
async function start(){if(busyStart||mode!='title')return;busyStart=true;Moves.sfx('guard');Moves.sfx('magic');const el=root.querySelector('.title');el.classList.add('leaving');if(S.gl){for(const u of S.units.values()){u.c1v-=10;u.c2v-=8}tw(cam,{z:1.5,y:.1},520,E.in);S.flash([1,.95,.8],.5)}await Promise.race([S.preload(['city',s.lobby?'u'+s.lobby:'k3-city']),new Promise(r=>setTimeout(r,4000))]);setTimeout(()=>{busyStart=false;mode='';who=-1;home();root.querySelector('.veil')?.classList.add('arrive')},560)}

/* ---------- city ---------- */
function enter(){const art=root.querySelector('.lobbyart');if(!art)return
const fresh=mode!='city'||who!=s.lobby;if(!S.mount(art)){art.classList.add('flatlobby');art.innerHTML=s.lobby?model(s.lobby):'<img alt="" src="'+pict('k3-city')+'">';return}
S.speed=1;S.cap=30;if(!fresh)return;mode='city';who=s.lobby;token++;const me=token;S.reset();S.cap=30;S.speed=1;art.classList.add('loading');layoutCity()
S.preload(['city',...(who?['u'+who,'a'+who]:['k3-city'])]).then(()=>{if(token==me)root.querySelector('.lobbyart')?.classList.remove('loading')})
let t0=S.time;S.onFrame=()=>{if(mode!='city')return;if(key!=view.portrait+view.w.toFixed(1))layoutCity();cam.x+=(aimX*.1+Math.sin(S.time*.22)*.035-cam.x)*.05;cam.y+=(-aimY*.05+Math.sin(S.time*.3)*.015-cam.y)*.05;const n=hour()=='night';if(Math.random()<(n?.2:.09))petals(n?hex('#ffe28a'):[1,.97,.97],n)}
if(who)(async()=>{while(token==me){await wait(rnd(6500,9500));if(token==me&&!root.querySelector('.overlay'))flourish()}})()}
function layoutCity(){key=view.portrait+view.w.toFixed(1);const t=tints[hour()],kael=!who;S.units.clear()
post.bloom=.26;post.vig=.2;world.art={img:'city',span:kael?1.08:1.86,fx:kael?(view.portrait?.265:.5):(view.portrait?.74:.72),fy:kael?(view.portrait?.5:.86):.62,par:.9,tint:t}
// eyes: centre and half size of each eye on the painting, as fractions. Measured on k3-city.webp (1185x1411).
world.live=kael?{img:'k3-city',w:790/1672,par:1,nod:0,tint:t.map(v=>Math.min(1,v*1.06)),eyes:[[.641,.1712,.0275,.0135],[.7165,.1878,.017,.0125]],skin:hex('#f6c69c').map((v,i)=>v*t[i])}:null
if(!kael){const b=-view.h*view.base,z=view.portrait?2.55:2.35;S.unit('city',{img:'u'+who,kind:who,x:view.portrait?-.3:-view.w*.17,z:0,h:b+(view.portrait?view.h*.17:-.22),s:z,hs:z,shadow:0,tint:t,rim:.35,rimC:hex('#fff0c8'),rate:.85});const u=S.units.get('city');u.px=u.x;u.ph=u.h;u.hx=u.x}}
async function flourish(){const u=S.units.get('city');if(!u||u.busy)return;u.busy=true
 const greetings=[null,
  [[49,96],[18,285],[19,319],[21,378],[16,191],[48,183]],
  [[52,120],[17,220],[18,180],[19,278],[18,156],[17,136],[16,133],[48,194]],
  [[17,160],[18,289],[19,192],[20,215],[18,152],[16,206],[48,158]],
  [[52,190],[16,189],[18,293],[16,238],[17,161],[16,164],[48,187]],
  [[52,99],[57,173],[58,162],[59,230],[58,147],[57,160],[56,194],[48,196]]]
 S.playCels(u,greetings[who]);const p=P(who);u.fps=14;await tw(u.pose,{hy:-.06,sp:-.14,arm:-.3},190);u.img='a'+who;Object.assign(u.pose,S.zero(),{sy:.95,sp:-.08});tw(u.pose,{sy:1,sp:0},240,E.back);const q=S.tipOf(u),c=S.cel(4,{follow:u,at:'tip',w:1.5,h:1.5,c:p,layer:'top',k:0});tw(c,{k:.9},260);for(let i=0;i<16;i++)part({tex:i%2?'star':'petal',add:!!(i%2),col:p[1],x:q[0],y:q[1],vx:rnd(-1.6,1.6),vy:rnd(-.4,2),ay:-1.2,life:rnd(.7,1.4),s0:rnd(.06,.15),s1:0,rot:rnd(6),vr:rnd(-5,5),layer:'top'});await wait(1000);tw(c,{k:-1.2},200).then(c.kill);u.img='u'+who;u.fps=0;Object.assign(u.pose,S.zero(),{sp:-.08});await tw(u.pose,S.zero(),300);u.busy=false}
function tap(){const L=globalThis.Story?.lines(s.lobby,lines[s.lobby])||lines[s.lobby],b=root.querySelector('.say');if(!b)return;Moves.sfx('tick');b.innerHTML='<small>'+names[s.lobby]+'</small>'+L[lineN++%L.length];b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>b.classList.remove('on'),3600);if(s.lobby)flourish();else if(world.live){tw(world.live,{nod:1},180).then(()=>world.live&&tw(world.live,{nod:0},420,E.back))}}
return {title,start,enter,tap,leave(){mode='';token++}}
})()
