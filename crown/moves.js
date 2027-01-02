// Choreography. Each move is an async script on the Stage clock: wind-up, dash, contact, hit-stop, recovery.
const Moves=(()=>{
const S=Stage,{tw,wait,ease:E,rnd,cam,post,world,view,part,burst,slash,sprite,TAU,lerp,hex}=S
const col=[['#ff3b30','#ff9a4a'],['#ffd873','#fff3c4'],['#5dffa0','#d6ffe4'],['#b25cff','#f0b8ff'],['#ffc94a','#9fd0ff'],['#ff9d3c','#ffe27a']].map(a=>a.map(hex))
const foeCol={6:['#ff2b46','#ff8a7a'],7:['#58b8ff','#d8f2ff'],8:['#a23dff','#f0b0ff'],9:['#ff6a1f','#ffd66a']};for(const k in foeCol)foeCol[k]=foeCol[k].map(hex)
const white=[1,1,1]
const pose=(u,p,ms,e)=>tw(u.pose,p,ms,e),rest=(u,ms=260)=>pose(u,S.zero(),ms,E.io)
const mid=u=>[u.x+(u.foe?0:.02),u.z+u.h+.5*u.s]
// Centre the camera on a world point. hold below 1 keeps some of the wide framing.
function look(x,y,z,ms,hold=.8,e=E.io){return tw(cam,{x:x*hold,y:(y-view.h*(.5-view.base))*hold,z:view.portrait?1+(z-1)*.85:z},ms,e)}
const wide=(ms=380)=>tw(cam,{x:0,y:0,z:1,r:0},ms,E.io)
const dim=(v,ms=180,c)=>{if(c)world.dimC=c;return tw(world,{dim:v},ms,E.out)}

/* ---------- effect kit ---------- */
function dust(x,z,n=6,pow=1,c=[.75,.68,.62]){burst(n,i=>({tex:'smoke',add:false,col:c,a:.5,x:x+rnd(-.1,.1),y:z+.03,vx:rnd(-1,1)*pow,vy:rnd(.1,.5)*pow,drag:3,life:rnd(.35,.7),s0:.15,s1:.55*pow,rot:rnd(6),fo:.1,layer:'ground'}))}
function sparks(x,y,c,n=14,pow=1,dir=null){burst(n,()=>{const a=dir==null?rnd(TAU):dir+rnd(-.7,.7),v=rnd(1.5,5.5)*pow;return {tex:'streak',col:c,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ay:-3,drag:3.2,life:rnd(.2,.5),s0:.11*pow,s1:.03,stretch:.55,wy:.32,fo:.4}})}
function embers(x,y,c,n=14,w=1,h=.6){burst(n,()=>({tex:rnd()<.3?'star':'glow',col:c,x:x+rnd(-w,w)/2,y:y+rnd(h),vx:rnd(-.3,.3),vy:rnd(.3,1.3),drag:.6,life:rnd(.5,1.2),s0:rnd(.03,.1),s1:0,fi:.15,fo:.4}))}
function ring(x,y,c,s=1.6,ms=380,sq=1,tex='ring',layer='world'){part({tex,x,y,col:c,life:ms/1000,s0:s*.15,s1:s,se:'out',sq,fo:.1,a:sq<1?.95:.55,layer,rot:rnd(6)})}
function boom(x,y,c,c2,pow=1,dir=null){
part({tex:'glow',x,y,col:c,life:.28,s0:1.15*pow,s1:.4*pow,a:.6});part({tex:'burst',x,y,col:white,life:.15,s0:.5*pow,s1:1.05*pow,rot:rnd(6),se:'out',fo:.2,a:.85,layer:'top'})
part({tex:'star',x,y,col:c2,life:.24,s0:1.4*pow,s1:.25*pow,rot:rnd(-.4,.4),layer:'top',wx:1.25});part({tex:'ring',x,y,col:c,life:.24,s0:.3*pow,s1:1.25*pow,se:'out',a:.55,fo:.05});sparks(x,y,c2,Math.round(13*pow),pow,dir)}
function blast(x,z,c,c2,pow=1){ // ground explosion
boom(x,z+.45,c,c2,1.7*pow);ring(x,z+.03,c2,3.6*pow,520,.3,'shock','ground');ring(x,z+.03,c,4.6*pow,700,.3,'ring','ground')
burst(12,()=>({tex:'smoke',add:true,col:c,a:.55,x:x+rnd(-.4,.4)*pow,y:z+rnd(.1,.5),vx:rnd(-1.4,1.4)*pow,vy:rnd(.3,1.9)*pow,drag:2.4,life:rnd(.45,.95),s0:.5*pow,s1:1.3*pow,rot:rnd(6),vr:rnd(-1,1),fo:.1}))
burst(9,()=>({tex:'shard',add:false,col:[.28,.24,.27],x:x+rnd(-.3,.3),y:z+.1,vx:rnd(-2.4,2.4)*pow,vy:rnd(2,4.6)*pow,ay:-10,life:rnd(.6,1),s0:rnd(.07,.16),s1:.06,rot:rnd(6),vr:rnd(-12,12),floor:z,fo:.8}))}
function crack(x,z,c,s=1.8){part({tex:'crack',x,y:z+.02,col:c,life:1.5,s0:s,s1:s,sq:.32,fo:.35,layer:'ground',rot:rnd(6)})}
function circle(x,z,c,s=1.3,ms=900){const o=sprite({tex:'magic',x,y:z+.03,col:c,w:s,h:s,sq:.33,a:0,s:.3,layer:'ground'});tw(o,{a:.95,s:1},ms*.3);tw(o,{rot:2.2},ms,E.lin).then(()=>{tw(o,{a:0,s:1.15},200).then(o.kill)});return o}
function gather(x,y,c,n=22,r=1.1){burst(n,()=>{const a=rnd(TAU),d=r*rnd(.6,1.1),t=rnd(.25,.45);return {tex:'streak',col:c,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.cos(a)*d/t,vy:-Math.sin(a)*d/t,life:t,t:-rnd(.25),s0:.07,s1:.03,stretch:.55,wy:.35,fi:.3,fo:.8}})}
function aura(u,c,ms=500){tw(u,{rim:1},ms*.4);u.rimC=c;burst(Math.round(ms/26),i=>({tex:'streak',col:c,x:u.x+rnd(-.5,.5)*u.s,y:u.z+rnd(.1),vx:0,vy:rnd(1.4,3.2),life:rnd(.3,.6),t:-rnd(ms/1000),s0:.12,s1:.05,stretch:.35,wy:.3,fi:.3,a:.8}));ring(u.x,u.z+.02,c,2,ms,.32,'ring','ground')}
function after(u,c){u.trail=1;u.trailC=c}
function calmDown(u){u.cels=u.ready=null;u.relax=S.time;u.flip=false;u.air=0;u.pace=false;u.hot=null;u.mirror=0;u.walk=0;u.run=false;u.trail=0;u.fps=0;u.smear=0;u.fill=null;u.bare=false;u.rim=0;u.front=0;u.lit=false}

// Painted effect sheets on ordinary skills: one cell sequence, then gone.
function fire(sheet,keys,o){const p=S.picture(sheet,{add:true,layer:'top',cell:keys[0][0],...o});p.play(keys).then(p.kill);return p}
// A blade landing: a thin directional flash, sparks thrown along the cut, warm light on the enemy instead of a white-out.
function cutHit(u,c,c2,pow=1,dir=0,push=0,i=0){const [x,y]=mid(u);sfx(pow>1?'heavy':'hit');S.kick(.03+.05*pow);part({tex:'star',x,y,col:white,life:.13,s0:.9*pow,s1:.2,rot:dir,wx:2.1,wy:.5,layer:'top'});part({tex:'glow',x,y,col:c,life:.3,s0:1.5*pow,s1:.5,a:.4});sparks(x,y,c2,Math.round(16*pow),1.25*pow,dir);embers(x,y-.2,c2,Math.round(9*pow),.9,.6)
u.flash=i?[c[0]*.5+.5,c[1]*.5+.5,c[2]*.5+.5,.34]:[1,.55,.28,.42];if(push&&!u.dead){S.halt(u);u.x=u.hx+push;tw(u,{x:u.hx+push*.6},300,E.out).then(()=>wait(90)).then(()=>{if(!u.dead)tw(u,{x:u.hx},300,E.io)})}}

// The painted landing of each hero's magic or weapon on an ordinary skill, sized to the target. big is 1 for a basic hit.
const landing=[null,
(u,big)=>fire('fx1',[[1,45],[2,55],[3,70],[5,80],[6,100],[7,120]],{x:u.x,y:u.z+.55*u.s,w:1.5*u.s*big,a:.85}),
(u,big)=>fire('fx2',[[4,45],[5,65],[6,85],[7,120]],{flip:true,x:u.x-.34*u.s*big,y:u.z+.55*u.s+.42*u.s*big,w:1.8*u.s*big}),
(u,big)=>fire('fx3',[[6,70],[7,90],[12,100],[13,120]],{add:false,x:u.x,y:u.z+.55*u.s,w:1.85*u.s*big,rot:rnd(6)}),
(u,big)=>fire('fx4',[[5,70],[6,90],[7,120],[12,110],[13,90]],{add:false,x:u.x-.05,y:u.z+.34*u.s*big,w:1.6*u.s*big}),
(u,big)=>fire('fx5',[[1,45],[2,60],[3,100],[4,80],[5,90],[6,100],[7,130]],{add:false,x:u.x,y:u.z+.55*u.s,w:1.65*u.s*big,rot:rnd(-.5,.5)})]
function land(u,i,big=1,pow=1,push=0,dir=0){const k=landing[i](u,big);cutHit(u,col[i][0],col[i][1],pow,dir,push,i);return k}
// Enemies: red claw marks, blue soul fire, violet fire, dragon fire. They strike to the left, so the painting isn't flipped.
const foeSheet=u=>u.kind===9?'fx0':'fx'+u.kind
function foeHit(u,t,pow=1,big=1,rot=0){const [c,c2]=foeCol[u.kind];fire(foeSheet(u),[[1,34],[2,50],[3,70],[4,70],[5,80],[6,95],[7,110]],{x:t.x+.05,y:t.z+.5*t.s,w:1.75*t.s*big,rot});cutHit(t,c,c2,pow,Math.PI,0,u.kind)
if(!t.dead){S.halt(t);t.x=t.hx-.13*pow;tw(t,{x:t.hx},360,E.back)}t.flash=[c[0]*.4+.6,c[1]*.4+.6,c[2]*.4+.6,.3]}
// Frame two fighters from the waist up to the top of the taller one.
const duel=(u,t,ms=300,z=1.34)=>look((u.x+t.x)/2+.12,.62,z,ms,1)

/* ---------- body language ---------- */
async function windup(u,ms=150){return pose(u,{hx:-.06,hy:-.07,sp:-.2,hd:.12,arm:-.35,wp:-.3,cp:.15},ms,E.out)}
// Run in on real legs. Afterwards the feet stay planted and the knees take the weight.
async function dash(u,x,z,ms=240,c){ms=Math.max(520,ms);dust(u.x,u.z,5);sfx('whoosh');u.front=1;after(u,c);u.cels=null;u.run=u.pace=true;u.gait=u.kind?.6:S.runGait(3);tw(u,{walk:1},70,E.lin);pose(u,{hx:.04,hy:-.02,sp:.12,hd:-.06,arm:.1,wp:.1,sw:-.35},ms*.5);await tw(u,{x,z},ms,E.ioS);u.air=.001;tw(u,{walk:0},90,E.out).then(()=>{u.run=u.pace=false});dust(x,z,4)}
// Jump to a spot: crouch, push off, legs tucked, land in the knees.
async function leap(u,x,z,ms=300,top=.3,lean=.12){const legs=!u.foe;if(legs)u.air=.001;await pose(u,{hy:-.085,sp:lean*.6,tk:0},85,E.out);sfx('whoosh');dust(u.x,u.z,5);tw(u,{h:top},ms*.5,E.out).then(()=>tw(u,{h:0},ms*.5,E.inS));if(legs)tw(u,{air:1},ms*.45,E.out).then(()=>tw(u,{air:.001},ms*.5,E.io));else tw(u.pose,{tk:1},ms*.45,E.out).then(()=>tw(u.pose,{tk:0},ms*.5,E.io));pose(u,{hy:.02,sp:lean,cp:-.25,arm:-.12},ms*.5,E.out);await tw(u,{x,z},ms,E.io);dust(x,z,6);await pose(u,{hy:-.085,sp:.1,cp:.15,arm:.05},70,E.out)}
function strikePose(u,i){if(i)u.img='a'+i;Object.assign(u.pose,S.zero(),{sp:-.14,arm:-.3,wp:-.2,sx:1.12,sy:.92,hx:-.06});pose(u,{sp:.07,arm:.06,wp:.04,sx:1,sy:1,hx:.04},150,E.back)}
async function leapHome(u,idle,ms=330){await wait(40)
 if(u.kind===0){
  // Crouch, spring back behind the blade, land low. Then flick it clean, turn it and slide it home.
  S.playCels(u,[[134,85],[138,ms*.75],[134,ms*.25+70],[140,75],[141,75],[142,75],[143,210]])
  wait(ms+290).then(()=>sfx('sheathe'));wait(ms+380).then(()=>sfx('click'))
 }
 u.img=idle;if(u.kind===4)S.playCels(u,[[17,126],[18,171],[16,151],[17,108],[52,103],[48,155]]);u.air=.001;pose(u,{sp:-.06,sw:-.3,arm:0,hx:0},80,E.io);u.trail=0;await leap(u,u.hx,u.hz,ms,.3,-.16);await rest(u,u.kind?240:480);calmDown(u)}
// Swing the separate weapon through an arc. Angles are relative to its resting pose; negative is up and back.
// how far back each blade may go before it would cut across its owner's face
const most={u7:-1.9,u8:-2.1}
async function swing(u,a,b,c,ms=110,o={}){const lim=most[u.img]??-9;a=Math.max(a,lim);b=Math.max(b,lim);u.wt={p:[],life:o.life||.17,col:c,seed:rnd(50)};const w=u.wt,back={sw:a,arm:a<b?-.3:.3,sp:a<b?-.22:.2,hx:0};if(Math.abs(u.pose.sw-a)>.5){u.wt=null;await pose(u,back,70,E.out);await wait(25);u.wt=w}else pose(u,back,25);sfx('slash');await pose(u,{sw:b,arm:a<b?.4:-.5,sp:a<b?.24:-.16,hx:.05},ms,E.in);wait(200).then(()=>{if(u.wt==w)u.wt=null})}
// The victim's side of a hit. Direction follows the blow, strength follows the damage.
function flinch(u,pow=1,up=0){if(!u||u.a<.1)return;if(!u.dead)S.playCels(u,u.foe?[[69,134],[64,130]]:[[53,128],[52,74],[48,121]]);const d=u.foe?1:-1;u.flash=u.foe?[1,1,1,.3+.38*Math.min(1,pow)]:[1,.42,.34,.25+.25*Math.min(1,pow)];u.fade=8;Object.assign(u.pose,{sp:-.3*pow,hd:-.25*pow,arm:-.25,off:-.2,hx:-.05*pow,sx:.94,sy:1.05});u.x=u.hx+d*.13*pow
tw(u,{x:u.hx},340,E.back);if(up){tw(u,{h:up},130).then(()=>tw(u,{h:0},210,E.in).then(()=>dust(u.x,u.z,5)))}rest(u,400)}
function fall(u){const c=u.foe?foeCol[u.kind][0]:[.55,.7,1];u.dead=true;u.ready=null;u.burnC=c;pose(u,{sp:-.5,hy:-.16,hd:-.4,arm:.5},500);tw(u,{burn:1.05},820,E.lin).then(()=>{u.a=0});burst(26,()=>({tex:rnd()<.4?'star':'glow',col:c,x:u.x+rnd(-.5,.5)*u.s,y:u.z+rnd(.1,.9)*u.s,vx:rnd(-.3,.5),vy:rnd(.4,1.5),t:-rnd(.6),life:rnd(.5,1.1),s0:rnd(.05,.13),s1:0,fi:.2}))}

/* ---------- sound: small synth ---------- */
function sfx(k){if(!s.sound||S.skip)return;try{ctx??=new AudioContext();if(ctx.state=='suspended')ctx.resume();const t=ctx.currentTime,out=ctx.createGain();out.gain.value=.55;out.connect(ctx.destination)
const noise=(len,f0,f1,g,type='lowpass',q=1,at=0)=>{const n=ctx.createBufferSource();if(!sfx.buf){sfx.buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=sfx.buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}n.buffer=sfx.buf;const f=ctx.createBiquadFilter(),a=ctx.createGain();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t+at);f.frequency.exponentialRampToValueAtTime(f1,t+at+len);a.gain.setValueAtTime(.0001,t+at);a.gain.linearRampToValueAtTime(g,t+at+.008);a.gain.exponentialRampToValueAtTime(.0008,t+at+len);n.connect(f);f.connect(a);a.connect(out);n.start(t+at,rnd(1));n.stop(t+at+len)}
const osc=(f0,f1,len,g,type='sine',at=0)=>{const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+at);o.frequency.exponentialRampToValueAtTime(f1,t+at+len);a.gain.setValueAtTime(.0001,t+at);a.gain.linearRampToValueAtTime(g,t+at+.01);a.gain.exponentialRampToValueAtTime(.0008,t+at+len);o.connect(a);a.connect(out);o.start(t+at);o.stop(t+at+len)}
;({whoosh(){noise(.24,500,3200,.16,'bandpass',1.2)},slash(){noise(.2,7000,900,.3,'bandpass',.8);osc(1900,500,.12,.05,'triangle')},hit(){noise(.16,2600,160,.5);osc(190,48,.2,.5)},heavy(){noise(.5,1900,70,.7);osc(120,30,.6,.8);osc(70,24,.8,.5)},
boom(){noise(1.1,1500,40,.85);osc(95,22,1.1,.9);noise(.1,8000,2000,.3,'highpass')},shot(){noise(.12,5000,1200,.24,'bandpass',2);osc(820,160,.14,.14,'triangle')},magic(){[620,930,1240].forEach((f,i)=>osc(f,f*1.5,.4,.06,'sine',i*.05));noise(.4,900,4200,.06,'bandpass',3)},
heal(){[523,659,784,1047].forEach((f,i)=>osc(f,f,.55,.09,'sine',i*.07))},charge(){osc(90,640,.75,.12,'sawtooth');noise(.75,200,5200,.16,'bandpass',2.5)},cut(){noise(.4,300,6500,.34,'bandpass',.7);osc(1400,1400,.5,.05,'triangle',.06)},
roar(){osc(150,55,.9,.35,'sawtooth');osc(97,40,.9,.3,'square');noise(.9,900,180,.4)},guard(){osc(1250,1180,.5,.13,'triangle');osc(1870,1800,.4,.07);noise(.08,6000,3000,.2,'highpass')},step(){noise(.06,420,120,.1)},
// Kael's sword: steel leaving the sheath, sliding back, and the guard meeting the throat.
draw(){noise(.17,2400,7600,.2,'bandpass',3);osc(1700,2900,.3,.045,'triangle',.07)},sheathe(){noise(.12,5600,2100,.13,'bandpass',3)},click(){noise(.03,5200,2600,.28,'highpass');osc(2300,1500,.05,.08,'triangle');osc(420,260,.06,.1)},tick(){osc(1500,900,.05,.07,'triangle')},
// Pip: two fingers in the mouth, and a rubber stamp on paper.
whistle(){osc(1500,2500,.13,.1);osc(2600,1750,.22,.11,'sine',.14)},stamp(){noise(.07,900,140,.5);osc(210,70,.1,.4)}})[k]?.()}catch{}}

/* ---------- cinematics ---------- */
// Take the caster to another space: everyone else leaves the frame.
function arena(u,sc,o={}){world.scene={amt:1,t0:0,...sc};for(const v of S.units.values())if(v!=u)v.hide=v.hide??v.a,v.a=0;Object.assign(u,{x:o.x??-.1,z:0,h:(view.h*(.5-view.base))-(o.s??(view.portrait?1.55:1.75))*.5+(o.y||0),s:o.s??(view.portrait?1.55:1.75),shadow:0,lit:true,a:1});Object.assign(cam,{x:0,y:0,z:1,r:0})}
function field(u,show=true){world.scene=null;for(const v of S.units.values())if(v.hide!=null){v.a=v.dead?0:v.hide;v.hide=null}Object.assign(u,{fill:null,smear:0,hot:null,mirror:0,s:u.hs,h:0,x:u.hx,z:u.hz,shadow:1,rim:0,a:show?1:0})}
// A held silhouette frame: flat page, flat figures.
async function still(ms,page,figure){if(S.skip)return;world.sil=[page,figure];await wait(ms);world.sil=null}
async function ink(ms=120,a=[0,0,0],b=white){post.inkA=a;post.inkB=b;post.inv=1;await wait(ms);post.inv=0}
async function outro(u,idle){await wait(520);u.img=idle;Object.assign(u.pose,S.zero());u.s=u.hs;calmDown(u);if(Math.hypot(u.x-u.hx,u.z-u.hz)>.004||u.a<.9){u.px=u.x=u.hx;u.z=u.hz;u.h=.55;u.a=0;u.mix=null;u.air=.9;if(u.kind===0)S.playCels(u,[[117,190],[124,110],[119,60],[118,60],[117,60],[112,100]]) // absorb the landing and rise back to idle
 if(u.kind===5)S.playCels(u,[[18,216],[21,93],[16,76]])
 tw(u,{a:1},90);tw(u,{air:.001},230,E.io);tw(u,{h:0},230,E.inS).then(async()=>{dust(u.x,u.z,5);await pose(u,{hy:-.085,sp:.1},70);await rest(u,210);if(!u.run)u.air=0})}world.scene&&tw(world.scene,{amt:0},260);dim(0,300);await wide(380);ui.cine(false)}
const zone=T=>{const x=T.reduce((a,u)=>a+u.x,0)/T.length,z=T.reduce((a,u)=>a+u.z,0)/T.length;return [x,z]}

/* ---------- heroes ---------- */
// t is the main target, T every enemy hit, H the damage book. H.hit(part, options) lands that share of the damage.
const hero=[
[async(u,t,T,H)=>{const [c,c2]=col[0],home=t.hx;dim(.12);u.lit=t.lit=true;u.fps=15;look(u.x+.2,.5,1.5,200,.9);S.playCels(u,[[121,190]]);pose(u,{arm:-.35,hy:-.07,sp:-.2,hx:-.05},150);await wait(150)
const at=t.x-.5*t.s-.3,cy=t.z+.52*t.s;look(at+.62,.68,1.5,480,1);tw(cam,{r:-.025},480);await dash(u,at,t.z-.02,240,c);u.trail=0
// He runs with the sword sheathed. The draw is the first cut, then an overhead, then a thrust that throws the enemy back.
sfx('draw');S.playCels(u,[[144,34],[145,34],[146,34],[147,50],[130,230]]);await wait(85);const w1=swing(u,-2.3,.95,c,105);await wait(75);fire('fx0',[[1,34],[2,50],[4,60],[5,60],[6,70],[7,70]],{x:t.x-.12,y:cy-.05,w:2.1*t.s,rot:-.5,flip:true});await w1
H.hit(.3,{pow:.6,quiet:true});cutHit(t,c,c2,.7,.35,.1);await wait(70);u.x+=.1;S.playCels(u,[[131,60],[132,32],[133,90],[134,150]]);const w2=swing(u,.95,-2.1,c,100);await wait(65);fire('fx0',[[1,30],[2,45],[4,60],[5,60],[6,70],[7,70]],{x:t.x-.05,y:cy+.05,w:2.3*t.s,rot:.75,flip:true});await w2
H.hit(.3,{pow:.7,quiet:true});cutHit(t,c,c2,.85,-.5,.14);await wait(70);look(u.x+.55,.66,1.66,210,1);tw(cam,{r:.02},210);S.playCels(u,[[134,210],[137,520]]);pose(u,{sp:-.25,hx:-.1,sw:-.4},120);gather(u.x+.15,u.z+.5,c2,14,.7);sfx('guard');await wait(210)
u.smear=.35;u.x+=.2;strikePose(u,0);sfx('slash');sfx('heavy');tw(u,{smear:0},130);look(home+.05,.68,1.34,170,1,E.out);tw(cam,{r:0},170);part({tex:'streak',x:t.x+.5,y:cy,col:c2,life:.2,s0:.45,s1:.1,wx:6,wy:.4,layer:'top'});await wait(30)
fire('fx0',[[2,34],[3,80],[4,70],[5,80],[6,100],[7,120]],{x:t.x-.15,y:cy,w:2.5*t.s,rot:.12,flip:true});H.hit(.4,{pow:1.3,quiet:true,stop:.11});cutHit(t,c,c2,1.15,0,0);post.rad=.07;tw(post,{rad:0},200)
if(!t.dead){S.halt(t);t.x=home+.16;dust(t.x-.1,t.z,8,1.3);tw(t,{x:home+.62},260,E.out).then(()=>wait(170)).then(()=>t.dead||tw(t,{x:home},380,E.io));for(const k of [60,120,180])wait(k).then(()=>dust(t.x-.25,t.z,4))}crack(home,t.z,c,1.5)
await wait(430);wide(340);dim(0,260);u.fps=0;await leapHome(u,'u0',300);if(!t.dead)t.x=home},
async(u,t,T,H)=>{const [c,c2]=col[0];dim(.25);u.lit=t.lit=true;look(u.x,.5,1.5,240,.85);pose(u,{hy:-.06,sp:-.1},200);sfx('draw');S.playCels(u,[[144,75],[145,50],[146,50],[147,75],[138,330]]);await wait(250);sfx('guard');const g=S.paintedTip(u,138);part({tex:'star',x:g[0]-.1,y:g[1]-.1,col:white,life:.4,s0:0,s1:1.5,se:'sin',rot:.4,layer:'top'});H.buff();await wait(230)
look(t.x-.35,.68,1.5,300,1)
// The sword is already out, so he leaps in behind it instead of running. 520 ms, like the run it replaces.
u.front=1;S.playCels(u,[[134,85],[138,150],[131,370]]);await leap(u,t.x-.5*t.s-.25,t.z,365,.34,.2);u.fps=15;for(const k of [0,1]){S.playCels(u,k?[[134,46],[135,38],[136,500]]:[[131,112],[132,38],[133,230]]);await swing(u,k?1:-2.4,k?-2.4:1,k?c2:c,100);slash({x:t.x,y:t.z+.5*t.s,r:1,w:.3,a0:k?-2.6:2.6,sweep:k?3.2:-3.2,tilt:k?.75:-.75,sq:.28,col:k?c2:c,life:.3});fire('fx0',k?[[2,34],[3,80],[4,70],[5,80],[6,100],[7,110]]:[[1,30],[2,45],[4,60],[5,60],[6,70]],{x:t.x-.1,y:t.z+.52*t.s,w:(k?2.5:2.1)*t.s,rot:k?.6:-.5,flip:true});H.hit(k?.6:.4,{pow:.7+k*.7,quiet:true});cutHit(t,c,c2,.8+k*.4,k?-.5:.4,k?.34:.1);await wait(90)}u.fps=0;await wait(260);wide();dim(0,300);await leapHome(u,'u0')},
null],

[async(u,t,T,H)=>{const [c,c2]=col[1];S.playCels(u,[[52,72],[16,62],[18,145],[19,142],[20,155],[21,115],[16,170]]);dim(.15);u.lit=t.lit=true;duel(u,t);pose(u,{hy:-.05,sp:-.1},160);sfx('magic');await wait(140);u.img='a1';Object.assign(u.pose,S.zero(),{sy:.92});pose(u,{sy:1,sp:-.04},200,E.back);const p=S.anchor(u,'tip');part({tex:'star',x:p[0],y:p[1],col:c2,life:.4,s0:.2,s1:1.3,se:'sin',layer:'top'});gather(p[0],p[1],c2,14,.6)
circle(t.x,t.z,c,1.3*t.s,500);const o=sprite({tex:'glow',x:t.x,y:t.z+2.2,w:.8,h:.8,col:c,layer:'top',s:.2});sprite.o=o;await tw(o,{s:1.1},240);tw(o,{y:t.z+.5*t.s},130,E.in);await wait(125);o.kill();part({tex:'beam',x:t.x,y:t.z+1.5,col:c,life:.2,s0:.7,s1:.1,wx:.6,wy:3.4,fo:.3,a:.7,se:'in',layer:'top'});H.hit(1,{pow:1.1,quiet:true,stop:.08});land(t,1,1,1,.16);burst(10,()=>({tex:'petal',add:false,col:c2,x:t.x+rnd(-.6,.6),y:t.z+rnd(.3,1.1),vx:rnd(-.5,.5),vy:rnd(.1,.9),life:rnd(.7,1.2),s0:.09,s1:.03,rot:rnd(6),vr:rnd(-4,4),layer:'top'}));ring(t.x,t.z,c,2.2,420,.32,'shock','ground');await wait(470);u.img='u1';wide();dim(0,300);rest(u);calmDown(u);await wait(200)},
async(u,t,T,H,A)=>{const [c,c2]=col[1],g=hex('#8dffb0');S.playCels(u,[[52,87],[17,152],[16,90],[18,90],[19,191],[20,127],[21,222],[16,250]]);dim(.28,200,[.02,.06,.05]);A.forEach(v=>v.lit=true);const [x,z]=zone(A);look(x+.2,z+.5,1.25,300,.85);sfx('magic');pose(u,{hy:-.06,sp:-.12},160);await wait(160);u.img='a1';Object.assign(u.pose,S.zero(),{sy:.9});pose(u,{sy:1},240,E.back);circle(x,z,g,view.portrait?2.7:3.2,1000);gather(...S.anchor(u,'tip'),g,20,.9);await wait(360)
S.flash(g,.3);sfx('heal');A.forEach((v,k)=>{wait(k*70).then(()=>fire('fx1',[[8,60],[9,70],[10,130],[11,120],[12,140],[13,140]],{x:v.x,y:v.z+.62*v.s,w:2.1*v.s,a:.9}));v.rimC=g;tw(v,{rim:.9},150).then(()=>tw(v,{rim:0},600));part({tex:'beam',x:v.x,y:v.z+.9,col:g,life:.75,s0:.9,s1:.9,wy:2.4,fo:.3,fi:.15,a:.55});burst(9,()=>({tex:rnd()<.5?'petal':'star',col:rnd()<.5?g:c2,x:v.x+rnd(-.45,.45),y:v.z+rnd(.5),vy:rnd(.5,1.3),vx:rnd(-.2,.2),t:-rnd(.3),life:rnd(.6,1),s0:.1,s1:.02,rot:rnd(6),vr:rnd(-3,3),fi:.2}));pose(v,{sp:-.06,hd:-.08},200).then(()=>rest(v,500))});H.heal();await wait(620);u.img='u1';wide();dim(0,300);rest(u);A.forEach(calmDown);await wait(180)},
null],

[async(u,t,T,H)=>{const [c,c2]=col[2];dim(.12);u.lit=t.lit=true;S.playCels(u,[[17,85],[18,84],[19,150]])
 duel(u,t,260);pose(u,{sp:-.1,hx:-.03,hy:-.03,off:-.2},200);await wait(190);u.img='u2';Object.assign(u.pose,S.zero(),{hx:-.03});await wait(60);for(const k of [0,1]){await arrow(u,t,c2,.45-k*.1);H.hit(k?.55:.45,{pow:.6+k*.5,quiet:true});land(t,2,k?1.1:.75,.7+k*.4,k?.2:.08);await wait(90)
 if(!k){S.playCels(u,[[17,76],[18,71],[19,120]]);await wait(220)}
 }await wait(220);u.img='u2';wide();dim(0,300);rest(u);calmDown(u);await wait(160)},
async(u,t,T,H)=>{const [c,c2]=col[2];dim(.35,200,[.01,.06,.05]);u.lit=t.lit=true;u.img='u2';Object.assign(u.pose,S.zero(),{sy:.94});rest(u,200);look(u.x+.25,u.z+.5,1.7,260,.9);sfx('charge');S.playCels(u,[[52,48],[17,44],[18,108],[19,390]])
 const p=S.paintedTip(u,19)||S.anchor(u,'tip');gather(...p,c2,30,1);u.rimC=c;tw(u,{rim:.9},300);const g=sprite({tex:'glow',x:p[0],y:p[1],w:1,h:1,col:c,s:.1,layer:'top'});tw(g,{s:1},430);tw(u.pose,{hx:-.05,sp:-.05},430);await wait(300);duel(u,t,170,1.25);await wait(170);g.kill();S.playCels(u,[[21,216],[16,181]])
const q=mid(t),a=Math.atan2(q[1]-p[1],q[0]-p[0]);sfx('shot');S.flash(c2,.35);S.kick(.06);pose(u,{hx:-.12,sp:-.2},50).then(()=>rest(u,400));const L=view.w*1.6,o=sprite({tex:'beam',x:p[0]+Math.cos(a)*L/2,y:p[1]+Math.sin(a)*L/2,w:.34,h:L,rot:a-Math.PI/2,col:c,layer:'top'}),w=sprite({...o,tex:'beam',w:.12,col:white});tw(o,{w:0},330,E.in).then(o.kill);tw(w,{w:0},260,E.in).then(w.kill)
for(let k=0;k<5;k++)part({tex:'ring',x:lerp(p[0],q[0],.15+k*.18),y:lerp(p[1],q[1],.15+k*.18),col:c2,life:.35,t:-k*.02,s0:.15,s1:.75,se:'out',rot:0,wx:.35,fo:.2,layer:'top'});H.hit(1,{pow:1.5,stop:.12,quiet:true});land(t,2,1.5,1.35,.34,a);dust(t.x,t.z,7,1.2);await wait(470);u.img='u2';wide();dim(0,300);rest(u);calmDown(u);await wait(160)},
null],

[async(u,t,T,H)=>{const [c,c2]=col[3];S.playCels(u,[[52,75],[17,100],[18,75],[20,63],[21,372],[20,94],[16,152]]);dim(.2,180,[.05,.01,.09]);u.lit=t.lit=true;duel(u,t);sfx('magic');circle(u.x,u.z,c,1.1,600);pose(u,{arm:-.4,sp:-.1,off:-.2},180);await wait(190);u.img='a3';Object.assign(u.pose,S.zero(),{arm:-.25});pose(u,{arm:0},160,E.back);const p=S.anchor(u,'tip');for(let k=0;k<3;k++){orb(p,t,c,c2,(k-1)*.9,330).then(()=>{H.hit(k==2?.4:.3,{pow:.5+k*.25,quiet:true});land(t,3,.7+k*.2,.5+k*.3,k==2?.2:.07)});sfx('shot');await wait(130)}await wait(560);u.img='u3';wide();dim(0,300);rest(u);calmDown(u);await wait(160)},
async(u,t,T,H)=>{const [c,c2]=col[3];S.playCels(u,[[17,135],[18,128],[19,210],[20,78],[21,615],[20,132],[18,81],[16,220]]);dim(.42,200,[.05,.01,.09]);u.lit=t.lit=true;look(u.x,u.z+.5,1.5,220,.85);sfx('charge');aura(u,c,400);u.img='a3';pose(u,{arm:-.5,sp:-.14,off:-.4},260);await wait(300);pose(u,{arm:.1,sp:.08,off:0},120,E.back);look(t.x-.25,.66,1.45,220,1);circle(t.x,t.z,c,1.7*t.s,900);await wait(300)
for(let k=0;k<9;k++){const a=k/9*TAU,x=t.x+Math.cos(a)*.55*t.s,z=t.z+Math.sin(a)*.17*t.s;const o=sprite({tex:'thorn',add:false,col:[.3,.07,.42],layer:Math.sin(a)>0?'ground':'top',x,y:z-.05,w:.2,h:0,rot:Math.cos(a)*.5});tw(o,{h:.95*t.s,y:z+.4*t.s},130,E.outQ).then(()=>wait(330)).then(()=>tw(o,{a:0},200).then(o.kill));part({tex:'glow',x,y:z,col:c,life:.35,s0:.5,s1:.1});if(k%3==0){sfx('slash');H.hit(.15,{pow:.4,quiet:true});cutHit(t,c,c2,.45,1.57,0,3)}await wait(24)}
await wait(90);gather(...mid(t),c2,24,1.2);await wait(200);sfx('heavy');H.hit(1,{pow:1.4,quiet:true,stop:.12});land(t,3,1.45,1.3,.1);await wait(520);u.img='u3';wide();dim(0,300);rest(u);calmDown(u);await wait(160)},
null],

[async(u,t,T,H)=>{const [c,c2]=col[4];S.playCels(u,[[52,87],[17,130],[18,134],[19,164],[20,75],[21,224],[17,184]]);duel(u,t,300,1.3);dim(.12);u.lit=t.lit=true;await pose(u,{hy:-.1,sp:-.16,arm:-.4},190);sfx('whoosh');look(t.x-.3,.66,1.5,330,1);u.img='a4';Object.assign(u.pose,S.zero(),{sp:-.1,arm:-.5});u.front=1;after(u,c2);dust(u.x,u.z,7);tw(u,{h:.48},200,E.out).then(()=>tw(u,{h:0},150,E.in));await tw(u,{x:t.x-.55*t.s-.3,z:t.z},340,E.lin);pose(u,{sp:.25,arm:.7,hy:-.08},60);sfx('heavy');slash({x:t.x-.25,y:t.z+.55,r:.95,w:.55,a0:2.2,sweep:-3,tilt:-.1,sq:.9,col:c,life:.34});H.hit(1,{pow:1.5,stop:.13,quiet:true});land(t,4,1.1,1.2,.3);S.kick(.13);crack(t.x-.1,t.z,c,1.7);ring(t.x,t.z,c,2.8,450,.32,'shock','ground');dust(t.x,t.z,10,1.6);await wait(460);wide();dim(0,300);await leapHome(u,'u4',380)},
async(u,t,T,H,A)=>{const [c,c2]=col[4];S.playCels(u,[[52,89],[17,201],[16,230],[17,134],[16,196],[48,133]]);dim(.3,200,[.03,.05,.12]);A.forEach(v=>v.lit=true);const [x,z]=zone(A);look(u.x+.2,u.z+.5,1.55,260,.9);sfx('charge');pose(u,{off:-.35,hy:-.03,sp:-.12},240);aura(u,c,400);await wait(300);u.img='a4';Object.assign(u.pose,S.zero(),{off:-.3,hx:-.08});pose(u,{off:.05,hx:.06},120,E.back);S.kick(.06);S.hitstop(.07);S.flash(c2,.35);sfx('guard');crack(u.x+.2,u.z,c,1.6);look(x+.2,z+.5,1.15,260,.8)
const r=view.portrait?2.6:3.1,d=sprite({tex:'hexes',x:x+.1,y:z+.55,w:r,h:r*.82,col:c2,a:.9,s:.1,layer:'top'}),g=sprite({tex:'hexes',x:x+.1,y:z+.55,w:r*1.02,h:r*.84,col:c,a:.5,s:.1,layer:'top'});tw(d,{s:1},260,E.back);tw(g,{s:1},320,E.back);H.buff();fire('fx4',[[5,70],[6,90],[7,120],[12,110],[13,100]],{add:false,x:u.x+.25,y:u.z+.38*u.s,w:1.7*u.s});A.forEach(v=>{v.rimC=c2;tw(v,{rim:.9},200).then(()=>tw(v,{rim:0},600))});sfx('magic');await wait(560);for(const o of [d,g])tw(o,{a:0,s:1.08},260).then(o.kill);u.img='u4';wide();dim(0,300);rest(u);A.forEach(calmDown);await wait(240)},
null],

[async(u,t,T,H)=>{const [c,c2]=col[5];dim(.12);u.lit=t.lit=true;duel(u,t,240);for(const k of [0,1,2]){S.playCels(u,[[57,48],[58,54],[59,48],[60,95]]);await wait(197);const p=S.anchor(u,'tip');S.playCels(u,[[61,144],[57,86]]);sfx('shot');pose(u,{sp:.08,hx:.02},50).then(()=>rest(u,120));part({tex:'star',x:p[0],y:p[1],col:white,life:.15,s0:.5,s1:0});const q=mid(t),f=.13,o={x:p[0],y:p[1],vx:(q[0]-p[0])/f,vy:(q[1]-p[1]+(k-1)*.2)/f,life:f,fo:.97};part({...o,tex:'glow',col:c,s0:.35,s1:.35,layer:'top'});part({...o,tex:'streak',col:c2,s0:.18,s1:.18,stretch:.3,wy:.5,layer:'top'});await wait(130);H.hit(k==2?.4:.3,{pow:.5+k*.2,quiet:true});if(k==2)land(t,5,.95,.95,.2);else{fire('fx5',[[8,40],[9,55],[10,80],[11,100]],{add:false,x:t.x,y:t.z+.5*t.s,w:1.6*t.s,rot:rnd(-.8,.8)});cutHit(t,c,c2,.55,0,.07,5)}await wait(40)}S.playCels(u,[[57,96],[56,90],[48,111]]);await wait(380);wide();dim(0,300);rest(u);calmDown(u);await wait(140)},
async(u,t,T,H)=>{const [c,c2]=col[5];S.playCels(u,[[52,85],[16,89],[17,123],[18,135],[17,101],[21,112],[52,78],[48,240]]);dim(.15);u.lit=t.lit=true;look((u.x+t.x)/2+.1,.8,1.18,260,1);await windup(u,170);sfx('whoosh');u.img='a5';Object.assign(u.pose,S.zero(),{rot:.2});tw(u,{h:.4},170).then(()=>tw(u,{h:0},200,E.in));const o=S.picture('fx-parcel',{cell:5,x:u.x+.4,y:u.z+.8,w:.82,layer:'top'}),q=mid(t);o.play([[5,110],[6,110]],true);tw(o,{x:q[0],rot:-9},420,E.lin);await tw(o,{y:u.z+2},210,E.out);u.img='u5';await tw(o,{y:q[1]+.1},210,E.in);for(let k=0;k<3;k++){o.s=k%2?1:1.35;sfx('tick');await wait(70)}o.kill();sfx('heavy');H.hit(1,{pow:1.3,stop:.1,quiet:true});look(t.x-.35,.7,1.4,160,1,E.out);land(t,5,1.5,1.25,.24);confetti(q[0],q[1],22);await wait(400);wide();dim(0,300);rest(u);calmDown(u);await wait(160)},
null]]

async function arrow(u,t,c,sz=.42){const p=S.anchor(u,'tip')
 S.playCels(u,[[21,265]])
 const q=mid(t),a=Math.atan2(q[1]-p[1],q[0]-p[0]),f=.1;sfx('shot');pose(u,{hx:-.07,sp:-.1},35).then(()=>rest(u,200));part({tex:'star',x:p[0],y:p[1],col:white,life:.14,s0:.8,s1:.1});const o={x:p[0],y:p[1],vx:(q[0]-p[0])/f,vy:(q[1]-p[1])/f,life:f,rot:a,fo:.97,layer:'top'};part({...o,tex:'arrow',col:white,s0:sz*1.3,s1:sz*1.3,wy:.25});part({...o,tex:'streak',col:c,s0:.2,s1:.2,stretch:.35,wy:.5});await wait(100)}
async function orb(p,t,c,c2,arc,ms){const q=mid(t),o=sprite({tex:'glow',x:p[0],y:p[1],w:.55,h:.55,col:c,layer:'top'}),k={v:0};const go=tw(k,{v:1},ms,E.in);let n=0;while(k.v<.999&&n++<60){const v=k.v;o.x=lerp(p[0],q[0],v);o.y=lerp(p[1],q[1],v)+Math.sin(v*Math.PI)*arc*.7;part({tex:'glow',x:o.x,y:o.y,col:n%2?c:c2,life:.28,s0:.3,s1:0,layer:'top'});await wait(14)}await go;o.kill()}
function confetti(x,y,n,pow=1){burst(n,()=>({tex:rnd()<.2?'note':'white',add:false,col:[[1,.35,.3],[1,.85,.3],[.4,.85,1],[.6,1,.5],[1,1,1]][Math.floor(rnd(5))],x,y,vx:rnd(-2.6,2.6)*pow,vy:rnd(.6,3.6)*pow,ay:-3.4,drag:1.3,life:rnd(.8,1.6),s0:rnd(.05,.12),s1:.05,wy:.6,rot:rnd(6),vr:rnd(-10,10),layer:'top',fo:.7}))}

/* ---------- enemies ---------- */
const foe={
async basic(u,t,H){const [c,c2]=foeCol[u.kind],dx=t.x+.45+.35*u.s;u.lit=t.lit=true;
 S.playCels(u,u.kind===9?[[65,131],[67,223],[66,204],[68,369],[65,196],[64,165]]:u.kind===6?[[66,214],[67,191],[68,243],[66,127],[67,295],[66,125],[64,203]]:[[65,133],[66,198],[67,353],[65,48],[68,236],[65,166],[66,219],[64,261]]);dim(.14);look((u.x+t.x)/2-.12,.62,u.s>1.2?1.2:1.32,300,1)
if(u.kind==9){await pose(u,{sp:-.25,hd:-.3,cp:-.25},300);const p=S.anchor(u,'head');gather(p[0]-.25*u.s,p[1]+.1,c2,22,.8);sfx('charge');await wait(260);pose(u,{sp:.3,hd:.25,cp:.3},110);sfx('roar');await orb([p[0]-.4*u.s,p[1]],t,c,c2,.3,300);H.hit(1,{pow:1.3,quiet:true});foeHit(u,t,1.15,1.35,-.2);ring(t.x,t.z+.03,c2,2,420,.3,'shock','ground');dust(t.x,t.z,7,1.2);await wait(420);rest(u)}
else{if(u.kind==6){await pose(u,{hx:-.1,hy:-.1,sp:-.08,hd:-.12,jaw:.1,cp:.3},210);pose(u,{hx:.06,hy:.05,sp:.06,hd:-.15,jaw:.5,lean:.1,sx:1.12,sy:.94},110);tw(u,{h:.4},110).then(()=>tw(u,{h:0},100,E.in))}else{u.fps=15;await pose(u,{hx:-.05,hy:-.06,sp:-.22,arm:-.4,sw:-2.2,cp:.2},230);}
sfx('whoosh');dust(u.x,u.z,6);u.front=1;after(u,c);if(u.kind==6)await tw(u,{x:dx,z:t.z},210,E.in);else await leap(u,dx,t.z,260,.26,.24)
if(u.kind==6){pose(u,{jaw:-.25,hd:.25},50);sfx('slash')}
else{u.trail=0;const w=swing(u,-2.3,.9,c,110);await wait(70);await w}
H.hit(1,{pow:1,quiet:true,stop:.07});foeHit(u,t,1,u.kind==6?1.1:1.2,u.kind==6?.15:-.35);await wait(330);u.trail=0;u.fps=0;pose(u,{sw:0,hd:0,jaw:0,lean:0,sx:1,sy:1,wp:0},200);await leap(u,u.hx,u.hz,340,.28,-.12);await rest(u,240)}
calmDown(u);t.lit=false;wide();dim(0,260);await wait(200)},
async heavy(u,T,H,title){const [c,c2]=foeCol[u.kind],[x,z]=zone(T);ui.cine(true);S.playCels(u,u.kind===9?[[65,186],[67,295]]:[[66,178],[65,297]]);u.lit=true;dim(.8,200,c.map(v=>v*.09));look(u.x,u.z+.5*u.s,1.6,300,.9);aura(u,c,500);sfx('charge');pose(u,{hy:-.05,sp:-.25,hd:-.3,arm:-.4,jaw:.45,cp:-.2},320);await wait(430);await Moves.kit.roar(u,title);
 S.playCels(u,u.kind===9?[[67,141],[66,95],[68,824],[65,205],[64,385]]:u.kind===6?[[65,341],[66,111],[67,136],[68,244],[66,137],[64,323]]:[[67,u.kind===7?82:273],[65,47],[68,248],[65,195],[64,428]]);T.forEach(v=>v.lit=true);Object.assign(cam,{x:0,y:.05,z:1.06});S.kick(.04)
if(u.kind==6){world.scene={mode:3,amt:.75,a:[.1,0,.02],b:[.5,.02,.06],d:[1,.25,.25],cx:.3,cy:.35,t0:0};pose(u,{sp:-.3,hd:-.5,jaw:.6},150);sfx('roar');for(let k=0;k<3;k++){ring(u.x-.3*u.s,u.z+.5*u.s,k%2?c2:c,5,600);S.kick(.05);await wait(120)}const jump=leap(u,x+.5,z,170,.5,.25);await wait(225);S.halt(u);S.halt(u.pose);u.a=0;for(let k=0;k<5;k++){const v=T[k%T.length];part({tex:'claw',x:v.x+rnd(-.1,.1),y:v.z+.5,col:k%2?c:white,life:.32,s0:1.3,s1:1.7,wx:k%2?1:-1,rot:rnd(-.3,.3),fo:.3,layer:'top'});sfx('slash');H.hit(.12,{pow:.6,stop:.02});await wait(75)}Object.assign(u,{a:1,x:u.hx,z:u.hz,h:.45,px:u.hx});Object.assign(u.pose,S.zero(),{tk:1,sp:-.1});tw(u.pose,{tk:0},200);tw(u,{h:0},210,E.inS).then(()=>{dust(u.x,u.z,7);pose(u,{hy:-.08},70)});S.flash(c,.8);S.kick(.12);H.hit(1,{pow:1.4,stop:.13,big:true,quiet:true});T.forEach((v,k)=>foeHit(u,v,1.25,1.5,k%2?.3:-.1));sfx('boom')}
else if(u.kind==7){u.fps=15;swing(u,-2.5,1,c,120);slash({x:u.x-.2,y:u.z+.5*u.s,r:1.5,w:.8,a0:.5,sweep:3.3,tilt:.2,sq:.5,col:c,life:.4});await wait(80);const w0=u.x-.5;for(let k=0;k<9;k++){const q=lerp(w0,x-.6,k/8);part({tex:'thorn',x:q,y:lerp(u.z,z,k/8)+.45,col:c,life:.42,s0:.4,s1:1.2,wx:.55,wy:1.1,se:'out',rot:.25,fo:.3,layer:'top'});part({tex:'smoke',x:q,y:lerp(u.z,z,k/8)+.2,col:c,life:.6,s0:.5,s1:1.3,a:.7,rot:rnd(6)});S.kick(.04);if(k==5)H.hit(.35,{pow:.7,stop:.03});await wait(34)}sfx('boom');S.flash(c2,.35);S.kick(.12);H.hit(1,{pow:1.4,stop:.13,big:true,quiet:true});T.forEach((v,k)=>foeHit(u,v,1.2,1.45,k%2?-.6:-.25));fire('fx7',[[2,40],[3,110],[4,80],[5,90],[6,110],[7,130]],{x:x-.1,y:z+.7,w:3.4,rot:-.5,a:.75});ring(x,z+.03,c,4.2,560,.3,'shock','ground')}
else if(u.kind==8){world.scene={mode:2,amt:.7,a:[.03,0,.07],b:[.25,.03,.42],d:[.8,.3,1],cx:.2,cy:.1,t0:0};tw(u,{h:.8},260);await wait(240);u.fps=15;swing(u,-2.6,1.1,c,110);tw(u,{h:0},90,E.in);for(const k of [0,1]){slash({x:x+.4-k*.3,y:z+.6,r:1.5,w:.85,a0:k?-.7:.7,sweep:k?-3.5:3.5,tilt:k?-.5:.5,sq:.35,col:c,life:.42});sfx('slash');S.kick(.06);H.hit(.3,{pow:.9,stop:.05});await wait(120)}S.flash(c2,.4);sfx('boom');S.kick(.13);H.hit(1,{pow:1.5,stop:.14,big:true,quiet:true});T.forEach((v,k)=>foeHit(u,v,1.25,1.5,k%2?.8:-.4));ring(x,z+.03,c,4.4,600,.3,'shock','ground');await wait(200);const q=mid(u);T.forEach(v=>{for(let k=0;k<7;k++){const f=rnd(.4,.6),p=mid(v);part({tex:'glow',x:p[0],y:p[1]+rnd(-.3,.3),vx:(q[0]-p[0])/f,vy:(q[1]-p[1])/f,t:-k*.04,life:f,col:k%2?c:c2,s0:.3,s1:.1,stretch:.08,fo:.8,layer:'top'})}});await wait(430);u.rimC=c2;u.rim=1;tw(u,{rim:0},500);H.heal()}
else{pose(u,{sp:-.3,hd:-.35,cp:-.35},220);const p0=S.anchor(u,'head');gather(p0[0]-.3*u.s,p0[1]+.1,c2,40,1.4);await wait(240);pose(u,{sp:.32,hd:.3,cp:.35},100);sfx('roar');sfx('boom');const p=S.anchor(u,'head');p[0]-=.38*u.s;world.scene={mode:5,amt:.6,a:[.12,.01,0],b:[.5,.1,.01],d:[1,.5,.1],t0:0}
for(let k=0;k<20;k++){burst(7,()=>{const tx=x+rnd(-.9,.9),ty=z+rnd(-.1,.9),f=rnd(.26,.4);return {tex:rnd()<.6?'smoke':'glow',col:rnd()<.3?[1,.62,.18]:rnd()<.5?c:[.75,.13,.04],a:.42,x:p[0],y:p[1]-.1,vx:(tx-p[0])/f,vy:(ty-p[1])/f,life:f+.2,s0:.18,s1:1.5,rot:rnd(6),vr:rnd(-4,4),fo:.45,layer:'top'}});S.kick(.045);if(k>6&&k%3==0)H.hit(.1,{pow:.5,stop:0,quiet:true});await wait(36)}S.flash(c2,.45);H.hit(1,{pow:1.5,stop:.15,big:true,quiet:true});T.forEach((v,k)=>foeHit(u,v,1.3,1.6,k*.5-.5));ring(x,z+.03,c,4.8,640,.3,'shock','ground');crack(x,z,c,2.4)}
await wait(420);world.scene&&tw(world.scene,{amt:0},240);rest(u);T.concat(u).forEach(calmDown);u.a=1;dim(0,300);await wide(360);ui.cine(false)}}
const kit={S,tw,wait,E,rnd,cam,post,world,view,part,burst,slash,sprite,TAU,lerp,hex,col,foeCol,white,pose,rest,mid,look,wide,dim,dust,sparks,embers,ring,boom,blast,crack,circle,gather,aura,after,calmDown,dash,leap,strikePose,leapHome,windup,swing,flinch,sfx,still,ink,outro,zone,confetti,orb,field}
// Small habits while waiting.
const fidgets=[async u=>{await pose(u,{hd:.07,sp:-.03},320);await wait(480);await rest(u,320)},
async u=>{await pose(u,{hy:.02,arm:-.14},260);await pose(u,{hy:-.015,arm:.05},110,E.in);const q=S.tipOf(u);ring(u.x+.25,u.z+.03,col[1][0],1.3,420,.32,'ring','ground');embers(q[0],q[1]-.2,col[1][1],8,.3,.3);await rest(u,300)},
async u=>{await pose(u,{off:-.16,sp:-.08,arm:-.1,hd:.08},420);await wait(260);await rest(u,380)},
async u=>{for(let k=0;k<10;k++){const q=S.tipOf(u);part({tex:'star',x:q[0],y:q[1],col:col[3][k%2],vy:.3,life:.5,s0:.16,s1:0,rot:rnd(3)});u.pose.wp=Math.sin(k*.9)*.5;u.pose.arm=Math.cos(k*.9)*.12-.1;await wait(55)}await rest(u,260)},
async u=>{await pose(u,{off:-.3,sp:-.07},240);await pose(u,{off:.08,hy:-.03},90,E.in);dust(u.x+.3,u.z,4);S.kick(.012);await rest(u,320)},
async u=>{await pose(u,{hy:-.1,sy:.93},110);tw(u,{h:.24},150,E.out).then(()=>tw(u,{h:0},150,E.in).then(()=>dust(u.x,u.z,3)));await rest(u,300)},
async u=>{await pose(u,{hy:-.06,hd:.14,jaw:-.1},320);await pose(u,{hy:.03,hd:-.3,jaw:.5},150,E.back);for(let k=0;k<3;k++){u.pose.hd=-.3+(k%2)*.07;await wait(70)}await rest(u,320)},
async u=>{for(let k=0;k<7;k++){u.pose.hd=(k%2?1:-1)*.1;u.pose.sp=(k%2?1:-1)*.03;await wait(45)}await rest(u,200)},
async u=>{u.wt={p:[],life:.2,col:foeCol[8][0],seed:5};await pose(u,{sw:-1.1,arm:-.2},420);await pose(u,{sw:0,arm:0},260,E.in);u.wt=null;dust(u.x-.5*u.s,u.z,4)},
async u=>{await pose(u,{sp:-.16,cp:-.4,hd:-.2},420);await pose(u,{sp:.08,cp:.35,hd:.12},240,E.in);const q=S.anchor(u,'head');for(let k=0;k<7;k++)part({tex:'smoke',col:foeCol[9][k%2],x:q[0]-.35*u.s,y:q[1]+.08,vx:-rnd(.4,1.3),vy:rnd(-.1,.5),life:rnd(.4,.8),s0:.12,s1:.5,a:.5,rot:rnd(6)});await rest(u,420)}]
// Small actions lead back through the same stance used at rest.
const habits=[
 [[113,130],[114,140],[115,320],[114,150],[113,140],[112,130]], // Kael takes a deep breath
 [[16,96],[18,201],[21,150],[16,154],[48,144]],
 [[52,158],[17,210],[18,174],[17,202],[16,142],[48,123]],
 [[17,136],[18,220],[20,172],[18,132],[16,165],[48,156]],
 [[52,90],[17,191],[16,169],[49,98],[48,131]],
 [[52,107],[17,91],[18,112],[21,104],[52,110],[48,120]],
 [[66,247],[64,103],[65,264],[64,232]],
 [[65,275],[64,230]],[[65,361],[66,143],[64,265]],
 [[65,297],[64,151],[66,278],[64,234]]
]
async function fidget(u){if(u.dead||u.fid||u.ready)return;u.fid=true;S.playCels(u,habits[u.kind]);await fidgets[u.kind]?.(u);u.fid=false}
const ui={title(){},cine(){}}
return {leap,fidget,hero,foe,ui,kit,col,foeCol,sfx,flinch,fall,boom,sparks,rest,pose,look,wide,dust,embers,ring,calmDown,mid}
})()
