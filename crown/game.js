// Forge and Keep levels. Early costs are unchanged, later ones stop asking for more crystals.
const MAXUP=30,gems=v=>Math.min(12,2+v)
const root=document.querySelector('main'),key='crown-v1',names=['Kael','Eira','Tarin','Vesper','Aldric','Pip','Duskfang','Boneguard','Fallen Prince','The Crownless'],roles=['Swordsman','Cleric','Ranger','Witch','Paladin','Courier'],paths={
Heroes:'M5 21v-3a7 5 0 0114 0v3z M16 7a4 4 0 11-8 0 4 4 0 018 0',
Forge:'M3 10h18l-3 5h-4v3l4 3H6l4-3v-3H7z M7 4h10v3H7z M12 7v3',
Kingdom:'M3 21V7h3v3h3V5l3-3 3 3v5h3V7h3v14H3 M10 21v-5a2 2 0 014 0v5 M12 7v3',
Guild:'M4 22V3h15l-4 6 4 6H4 M10 6l2 3-2 3-2-3z',
Abyss:'M12 2l9 8-9 12L3 10z M12 7l4 4-4 5-4-5z',
Quests:'M5 6a3 3 0 016 0v11a3 3 0 01-6 0h11 M8 3h10a3 3 0 013 3v11a3 3 0 01-3 3H8 M14 8h4m-4 4h3',
Map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15m6-12v15',
coin:'M22 12a10 10 0 11-20 0 10 10 0 0120 0 M12 6l4 6-4 6-4-6z',
gem:'M2 9l5-6h10l5 6-10 12z M2 9h20M12 3l-5 6 5 12 5-12z',
gear:'M9 4l1-2h4l1 2 3 2 3 .5 1 4-2 2 1 4-3 3-3-.5-1 3h-4l-1-3-4 .5-2-3 1-4-2-2 1-4L6 6z M16 12a4 4 0 11-8 0 4 4 0 018 0',
sword:'M3 21l6-6 M5 11l8 8 M8 14L17 3l5-1-1 5-11 9 M4 18l2 2'}
// pict is the only place that turns a picture name into a file. Kael's stance drawing stands in for u0.
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>',pic=i=>'<span class="portrait" style="--x:'+i%5*25+'%;--y:'+Math.floor(i/5)*100+'%"></span>',look0={u0:'k3-stance'},pict=n=>(look0[n]||n)+'.webp',model=i=>'<span class="model"><img alt="" src="'+pict('u'+i)+'">'+([1,2,3,7,8].includes(i)?'<img alt="" src="'+pict('u'+i+'w')+'">':'')+'</span>',btn=(t,f,c='ghost',d=false)=>'<button class="'+c+'" onclick="'+f+'" '+(d?'disabled':'')+'>'+t+'</button>',meter=(v,m)=>'<div class="meter"><i style="width:'+100*v/m+'%"></i></div>'
const story=[
['The Wolf Road',5,82,16,'Your first guild job pays twelve gold. Escort a healer through the pass. Halfway up, the horses bolt. Eira draws a blade from her medicine bag. “They forgot to mention the wolves.”'],
['The Sunken Toll',6,185,30,'A dead soldier demands a coin stamped with a crown that vanished a century ago. Behind him, a ranger hangs in a rusted cage.'],
['Red Moon Ridge',5,340,43,'Tarin points to the iron collars on the pack. Someone is driving the wolves toward the city. A courier named Pip has a letter for the lord of the abandoned keep. She knows a shortcut.'],
['The Hollow Keep',7,490,50,'A prince in scorched armor guards an empty throne. “The crown ate my father. I will let no one else sit here.” Break his oath and free the witch bound to the gate.'],
['City of Bells',6,820,67,'The keep is yours. At midnight every bell rings below ground. Vesper knows why. “A king can still command an army after he dies.”'],
['The Last Sentinel',7,1000,78,'The prince returns, holding the soul of the last royal guard. Defeat him before Aldric becomes another soldier in the bone legion.'],
['A Debt of Blood',7,1260,88,'Aldric kneels before the sealed vault. “The first king traded our lives for his. Today we collect.” The prince draws his sword one last time.'],
['Crown of the Abyss',8,1960,110,'Beneath the throne sleeps a dragon wearing a crown of human bones. It offers you a thousand years of rule. Eira grips your shoulder. “We only need tomorrow.”']]
// Books Two to Ten come from campaign.js. TOTAL is the number of story stages in this build.
const BOOK=[0,8,20,32,44,56,68,80,92,104,120],bookNames=['The Empty Throne','The Quiet Villages','The Salt Court','The Book of Names','The Iron Duchy','Two Bows','The Seventh Bell','The Long Stair','The Asking Price','A Crown for the Living'],bookOf=i=>Math.max(1,BOOK.findIndex(v=>v>i)<0?10:BOOK.findIndex(v=>v>i)),KIND={w:5,s:6,p:7,d:8}
for(const t of globalThis.Campaign?.stages||[]){const i=story.length,g=i-7;story.push([t.title,KIND[t.boss[1]],Math.round(4400*(1+g*.046)),Math.round(320*(1+g*.08)),t.brief,t])}
const TOTAL=story.length,ABYSS=-3
const unlock=[0,1,2,4,6,3],skills=[['Cleave','Riposte','Scarlet Dawn'],['Smite','Mend','Second Sun'],['Arrow','Pierce','Starfall'],['Hex','Wither','Eclipse'],['Bash','Bastion','Judgment'],['Slingshot','Quick parcel','Special Delivery']]
// Every save, loaded or imported, passes through clean() so old saves migrate and bad codes can't break the game.
function clean(o){
if(!o||typeof o!='object'||Array.isArray(o))o={}
const int=(v,lo,hi,d)=>typeof v=='number'&&isFinite(v)?Math.min(hi,Math.max(lo,Math.floor(v))):d,list=v=>Array.isArray(v)?v:[],uniq=(v,hi)=>[...new Set(list(v).filter(x=>Number.isInteger(x)&&x>=0&&x<=hi))]
const kinds=['ATK','HP','DEF','SPD','Crit'],ids=new Set(),worn=new Set(),n=int(o.n,0,TOTAL,0)
const items=list(o.items).filter(a=>a&&Number.isInteger(a.id)&&!ids.has(a.id)&&ids.add(a.id)&&kinds.includes(a.main)&&['Gale','Keen','Valor','Ward'].includes(a.set)).map(a=>{
let owner=int(a.owner,-1,5,-1),slot=int(a.slot,0,5,0),sub={};if(owner>=0&&worn.has(owner+'-'+slot))owner=-1;if(owner>=0)worn.add(owner+'-'+slot)
for(let k of kinds)if(a.sub&&typeof a.sub[k]=='number')sub[k]=int(a.sub[k],0,999,0)
return {id:a.id,t:int(a.t,0,5,0),rar:int(a.rar,0,2,0),main:a.main,slot,set:a.set,lv:int(a.lv,0,15,0),sub,owner}})
let team=uniq(o.team,5).filter(i=>unlock[i]<=n).slice(0,4),j=o.job
return {items,serial:Math.max(int(o.serial,0,1e9,0),0,...ids),clears:uniq(o.clears,5),n,g:int(o.g,0,1e9,120),c:int(o.c,0,1e9,5),w:int(o.w,0,MAXUP,0),k:int(o.k,0,MAXUP,0),f:int(o.f,0,1e6,0),team:team.length?team:[0],claimed:uniq(o.claimed,13),wins:int(o.wins,0,1e9,0),sound:o.sound!==false,fast:o.fast==2?2:1,auto:o.auto===true,cine:o.cine!==false,p:n<TOTAL?int(o.p,0,2,0):0,side:uniq(o.side,5),chests:uniq(o.chests,3),taken:int(o.taken,0,5,0),ending:['120x','120y','120z'].includes(o.ending)?o.ending:'',rank:[0,1,2,3,4,5].map(i=>int(list(o.rank)[i],1,10,1)),pts:[0,1,2,3,4,5].map(i=>int(list(o.pts)[i],0,9999,0)),seen:[...new Set(list(o.seen).filter(x=>typeof x=='string'&&/^(\d{1,3}[acmbxyz]|[ETVAP]([2-9]|10)|Q[1-6][ab])$/.test(x)))],lobby:unlock[int(o.lobby,0,5,0)]<=n?int(o.lobby,0,5,0):0,
job:j&&[5,30,120].includes(j.count)&&[0,1,2,3,4,5].includes(j.t)&&typeof j.start=='number'?{t:j.t,count:j.count,start:j.start}:null}}
let s,b=null,auto=false,timer,ctx,storageOK=true,stale=false
try{s=clean(JSON.parse(localStorage.getItem(key)))}catch{s=clean()}
globalThis.addEventListener?.('storage',e=>{if(e.key==key&&!stale){stale=true;clearTimeout(timer);root.innerHTML='<section class="overlay"><article class="panel"><h2>Open in another tab</h2><p>The game was played in another tab. Reload to continue from the newest save.</p><button class="action" onclick="location.reload()">Reload</button></article></section>'}})
function save(){if(stale)return;try{localStorage.setItem(key,JSON.stringify(s))}catch{storageOK=false}}
function tone(f){try{if(!s.sound)return;ctx??=new AudioContext();let o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=f;g.gain.value=.05;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16);o.start();o.stop(ctx.currentTime+.17)}catch{}}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone(450)})
function home(){
if(stale)return
clearTimeout(timer);auto=false;b=null;save()
root.innerHTML=`<div class="lobbyart" onclick="Lobby.tap()"></div><div class="veil"></div><header><button class="rank" onclick="openTab('Heroes')">${pic(0)}<div><b>Kael</b><small>${s.n>=8?'Sovereign':s.n>=4?'Warden':'Adventurer'}</small><span class="exp"><i style="width:${s.n>=TOTAL?100:(s.n-BOOK[bookOf(s.n)-1])/(BOOK[bookOf(s.n)]-BOOK[bookOf(s.n)-1])*100}%"></i></span></div><em>${1+s.n}</em></button><div class="row"><div class="stat">${icon('coin')}${s.g.toLocaleString()}</div><div class="stat blue">${icon('gem')}${s.c}</div><button class="round" aria-label="Settings" onclick="openTab('Settings')">${icon('gear')}</button></div></header>
<div class="say" aria-live="polite"></div>
<aside>${["Map","Quests","Hunts","Gear"].map((x,k)=>'<button style="--i:'+k+'" onclick="openTab(\''+x+'\')"><span>'+icon(x)+'</span>'+x+dot(x)+'</button>').join('')}</aside>
<footer><nav>${['Heroes','Forge','Kingdom','Guild','Abyss'].map((x,k)=>'<button style="--i:'+k+'" onclick="openTab(\''+x+'\')"><span>'+icon(x)+'</span>'+x+dot(x)+'</button>').join('')}</nav><button class="go" onclick="brief(${s.n<TOTAL?s.n:ABYSS})">${pic(s.n<TOTAL?story[s.n][1]+1:6+s.f%4)}<span><small>${s.n<TOTAL?'Stage '+(s.n+1)+' · Fight '+(s.p+1)+' of 3':'Endless Abyss'}</small><strong>${s.n<TOTAL?story[s.n][0]:'Depth '+(s.f+1)}</strong><b>${icon('sword')}Adventure</b></span></button></footer>`
globalThis.Lobby?.enter()}
// A red dot means something is ready right now.
function dot(x){let up=k=>s[k]<MAXUP&&s.g>=75+s[k]*45&&s.c>=gems(s[k]),on={Heroes:!!globalThis.Story?.any(),Quests:quests.some((q,i)=>s.n>=q[1]&&!s.claimed.includes(i)),Map:!!globalThis.Road?.any(),Hunts:!!s.job&&runs()>=s.job.count,Forge:up('w'),Kingdom:s.n>=4&&up('k')}[x];return on?'<i class="dot" title="Ready"></i>':''}
function modal(t,html,back='home()'){root.querySelector('.overlay')?.remove();root.insertAdjacentHTML('beforeend','<section class="overlay"><article class="panel"><div class="row spread"><div><small>Crown of the Abyss</small><h2 style="margin-bottom:0">'+t+'</h2></div>'+btn('✕',back,'round')+'</div>'+html+'</article></section>')}
function upgrade(k,cost,cr){if(s.g>=cost&&s.c>=cr){s.g-=cost;s.c-=cr;s[k]++;home();openTab(k=='w'?'Forge':'Kingdom')}}
function swap(i){if(s.team.includes(i)){if(s.team.length>1)s.team=s.team.filter(j=>j!=i)}else if(s.team.length<4)s.team.push(i);save();openTab('Heroes')}
const quests=[['First contract',1,60],['Gather three heroes',2,80],['Reclaim the keep',4,130],['Rally the guard',6,180],['Slay the dragon',8,250],['Finish Book Two',20,400],['Finish Book Three',32,500],['Finish Book Four',44,600],['Finish Book Five',56,700],['Finish Book Six',68,800],['Finish Book Seven',80,900],['Finish Book Eight',92,1000],['Finish Book Nine',104,1100],['Finish Book Ten',120,2000]]
function claim(i){if(!s.claimed.includes(i)&&s.n>=quests[i][1]){s.claimed.push(i);s.g+=quests[i][2];s.c+=3;home();openTab('Quests')}}
function openTab(t){
if(t=="Gear")return gear();if(t=='Map'&&globalThis.Road)return Road.map();if(t=="Hunts")return hunts();let a=""
if(t=='Map')a=(globalThis.Story?btn('Story journal','Story.journal()'):'')+story.map(([name,e],i)=>btn('0'+(i+1)+' &nbsp; '+name+'<small>'+(i<s.n?'Cleared · Replay':i==s.n?'Current contract':'Locked')+'</small>','brief('+i+')','card '+(i==s.n?'selected':''),i>s.n)).join('')
if(t=="Heroes")a=btn("Equipment","gear()")+'<p>Party '+s.team.length+'/4 · Select a hero to see their skills and change your party.</p><div class="gallery">'+roles.map((r,i)=>btn(model(i)+'<div><small>'+(s.n<unlock[i]?'Stage '+unlock[i]:s.team.includes(i)?'In party':'Reserve')+(globalThis.Story?.open(i)?' · Talk':'')+'</small><h3>'+names[i]+'</h3></div>','profile('+i+')','tile h'+i+' '+(typeof gone=='function'&&gone(i)?'gone ':'')+(s.n<unlock[i]?'locked ':'')+(s.team.includes(i)?'selected':''),typeof gone=='function'&&gone(i))).join('')+'</div>'
if(t=='Forge'||t=='Kingdom'){
let k=t=='Forge'?'w':'k',v=s[k],cost=75+v*45,cr=gems(v),locked=k=='k'&&s.n<4
a='<h3>'+(k=='w'?'Guild steel':'Hollow Keep')+' · Lv. '+v+'</h3><p>'+(k=='w'?'Temper the party’s weapons. Each level adds 4 attack to every hero.':'Fortify your kingdom. Each level adds 15 health to every hero and 10 gold to every victory.')+'</p><p>Owned · '+s.g+' gold and '+s.c+' crystals</p>'+btn(locked?'Clear stage 4 to claim the keep':v>=MAXUP?'Maximum level':'Upgrade · '+cost+' gold + '+cr+' crystals',"upgrade('"+k+"',"+cost+","+cr+")",'action',locked||v>=MAXUP||s.g<cost||s.c<cr)+'<p>Replay contracts from the map for materials.</p>'}
if(t=="Guild")a=btn("Gear hunts","hunts()","action")+'<h3>Hunters’ Guild · '+s.wins+' victories</h3><p>Take a repeatable bounty for 55 gold and 2 crystals. Your party recovers fully after every battle.</p>'+btn('Hunt Duskfang','brief(-1)','action')+btn('Story contracts',"openTab('Map')")
if(t=='Quests')a=quests.map(([q,n,g],i)=>n>TOTAL||n>BOOK[bookOf(Math.min(s.n,TOTAL-1))]?'':'<div class="card row spread"><div>'+q+'<small>'+g+' gold · 3 crystals</small></div>'+btn(s.claimed.includes(i)?'Claimed':s.n>=n?'Claim':'Stage '+n,'claim('+i+')','ghost',s.n<n||s.claimed.includes(i))+'</div>').join('')
if(t=='Abyss')a='<h3>Deepest floor · '+s.f+'</h3><p>Defeat the dragon in stage 8 to open the vault. Each floor brings a stronger foe.</p>'+btn('Enter floor '+(s.f+1),'brief(ABYSS)','action',s.n<8)
if(t=='Settings')a='<p>Tap an enemy to target it. The bar on the left shows who acts next. Faster fighters climb it sooner, and some skills push allies forward or enemies back. Hold a skill to read it. Fill an enemy’s break pips to push it back 35% and deal 50% more on the next hit. Bosses hit the whole party every third turn, so shield first. Shields last for two enemy hits.</p><p>'+(storageOK?'Progress saves in this browser after battles and upgrades. Leaving a battle restarts it.':'Storage unavailable. Progress lasts for this session.')+'</p>'+btn('Sound effects · '+(s.sound?'On':'Off'),"s.sound=!s.sound;save();openTab('Settings')")+(typeof Stage=='object'&&Stage.reason?'<p>Simple graphics · '+Stage.reason.replace(/[<&]/g,'')+'</p>':'')+btn('Ultimate scenes · '+(s.cine?'On':'Skip to the hit'),"s.cine=!s.cine;save();openTab('Settings')")+'<h3>Move your save</h3><p>Copy this code, then paste it into the game on another device or browser. Importing replaces the save there.</p><textarea id="code" rows="3" spellcheck="false" aria-label="Save code">'+exportCode()+'</textarea><div class="filters">'+btn('Copy code','copyCode(this)')+btn('Clear box',"root.querySelector('#code').value=''")+btn('Import code','importCode(this)')+'</div>'+btn('Reset progress',"modal('Erase all progress?',btn('Erase save','resetGame()','action'))")
modal(t,'<div class="stack">'+a+'</div>')}
function exportCode(){return 'CROWN1.'+btoa(JSON.stringify(s))}
async function copyCode(el){let box=root.querySelector('#code');box.value=exportCode();box.select();try{await navigator.clipboard.writeText(box.value);el.textContent='Copied'}catch{el.textContent='Select the code and copy it'}}
function parseCode(t){t=t.replace(/\s/g,'');if(!t.startsWith('CROWN1.'))throw 0;let o=JSON.parse(atob(t.slice(7)));if(!o||!Number.isInteger(o.n))throw 0;return clean(o)}
let pending
function importCode(el){try{pending=parseCode(root.querySelector('#code').value)}catch{el.textContent='Code not recognized';return}
modal('Replace this save?','<div class="stack"><p>The imported save is level '+(1+pending.n)+' with '+pending.items.length+' items. Your current level '+(1+s.n)+' save will be overwritten.</p>'+btn('Import','s=pending;save();home()','action')+btn('Cancel',"openTab('Settings')")+'</div>')}
function resetGame(){localStorage.removeItem(key);location.reload()}
function brief(i,leg=i==s.n&&i<TOTAL?s.p:2){
const mini=i>=0&&leg<2&&globalThis.Road?Road.leg(i,leg):null,onMap=!!root.querySelector?.('.mapview')||b?.onMap&&!!root.querySelector?.('.overlay')
let [title,e,h,d,txt,page]=story[i]||(i<0?['Guild bounty',5,100+s.n*62,17+s.n*4,'Track the red-eyed pack leader through the pass.']:['Depth '+(s.f+1),5+s.f%4,2010+s.f*75,111+s.f*4,'The vault shifts. A forgotten guardian wakes.'])
e++;let r=unlock.indexOf(i+1),fresh=i==s.n&&i<TOTAL&&leg==s.p,deep=i==ABYSS,late=i>7?bookOf(i)*15:0,g=(deep?160:i<0?55:mini?fresh?30+late:20:fresh?100+late*2:40)+10*s.k,c=deep?5:i<0?2:mini?1:fresh?5:1
if(mini){txt=mini[1];e=mini[2]}
b={i,leg,onMap,plan:mini?mini[3]:page?Road.boss(page):null,mini:!!mini,rule:page&&!mini&&page.twist?Road.twists[page.twist]:null,title,e,h,d,g,c,fresh,r:fresh&&!mini?r:-1,tier:deep?2+s.f%2:i<0?1:[0,1,1,2,2,2,3,2][i]}
let wv=waves(b),boss=wv.at(-1).find(x=>x.boss)||wv.at(-1)[0]
modal(title,(i>=0&&globalThis.Road?Road.steps(i,leg):'')+'<p>'+txt+'</p>'+(b.rule?'<p class="twist">'+b.rule.tag+'</p>':'')+'<div class="card row">'+pic(e)+'<div><h3>'+(boss.name||names[e])+'</h3><p>'+wv.length+(wv.length>1?' waves · ':' wave · ')+wv.flat().length+(wv.flat().length>1?' enemies':' enemy')+'</p><p class="desc">'+(boss.boss?'Leader':'Toughest')+' · '+boss.h+' HP · '+boss.d+' attack · '+recruit(boss).SPD+' speed</p></div></div><p>'+g+' gold · '+c+(c==1?' crystal':' crystals')+(b.r>0?' · Recruit '+names[r]:'')+'</p>'+btn('Begin battle','globalThis.Story?Story.before():start()','action'),onMap?"openTab('Map')":'home()')}
function finish(win){if(win)globalThis.Story?.gain(b.fresh?6:3);if(b.hunt!=null)return endHunt(win);if(b.side!=null)return Road.finish(win);
let {g,c,r,fresh,i,title,leg,mini:plan}=b;auto=false
if(win){s.g+=g;s.c+=c;s.wins++;if(fresh){if(plan)s.p=leg+1;else{s.n++;s.p=0}}if(i==ABYSS)s.f++;if(r>0&&s.team.length<4)s.team.push(r)}
const show=()=>{home();tone(win?790:120)
modal(win?fresh&&!plan&&i==TOTAL-1&&TOTAL==120?'The end, for now':fresh&&!plan&&i>7&&BOOK.includes(i+1)?'Book '+bookOf(i)+' complete':fresh&&plan?'Fight '+(leg+1)+' won':fresh&&i==7?'A crown for the living':'Victory':'Party defeated',win?
'<p>'+(plan?Road.leg(i,leg)[0]:title)+' cleared · +'+g+' gold · +'+c+(c==1?' crystal':' crystals')+(fresh&&!plan?' · Level '+(1+s.n):'')+'</p>'+
(r>0?'<div class="card row">'+pic(r)+'<div><h3>'+names[r]+' joined '+(s.team.includes(r)?'the party':'the reserves')+'</h3><p>'+roles[r]+' · '+skills[r][2]+'</p></div></div>':'')+
(fresh&&!plan&&zones.some(z=>z[1]==i+1)?'<p>New gear hunt unlocked. Open Hunts from the city to earn equipment.</p>':'')+(fresh&&!plan&&i==3?'<p>The townsfolk raise your banner. Fortify Hollow Keep in Kingdom.</p>':fresh&&!plan&&i==7?'<p>Kael melts the crown into bells for every village along the Wolf Road. At dawn they ring together for the first time. Far below, the vault opens.</p><small>Chapter complete · Endless Abyss unlocked</small>':'')+
(fresh&&s.n<TOTAL?btn(plan?'Next fight':'Next stage','brief('+s.n+')','action')+' '+btn('Map',"openTab('Map')"):btn('Return to city','home()','action')):'<p>No resources lost. Upgrade your weapons at the forge or change your party. Shield before the boss’s heavy attack and break its guard to delay it.</p>'+btn('Retry','brief('+i+','+leg+')','action')+' '+btn('Forge',"openTab('Forge')"))}
if(win&&fresh&&!plan&&globalThis.Story)Story.after(i,show);else show()}
const statline=i=>{let x=stats(i);return '<div class="stats">'+[['Attack',x.ATK],['Health',x.HP],['Defense',x.DEF],['Speed',x.SPD],['Crit',x.Crit+'%']].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'}
function profile(i){
const bio=['A road guard who mends his own cloak. His little sister insists the red scarf makes him look important.','A village healer who braids a flower into her hair for every patient she brings home.','He can track a wolf through a rainstorm. Ask him to sing and he suddenly has somewhere else to be.','Once bound to the gates of Hollow Keep. The prince still flinches when she opens a book.','The last royal guard kept his post for a hundred years. He still expects everyone up at dawn.','She carries letters through the monster passes for the price of a warm bun. Her sling has never missed a toll bell.']
let locked=s.n<unlock[i],inTeam=s.team.includes(i)
modal(names[i],'<div class="profile"><div class="tile big h'+i+'">'+model(i)+'</div>'+'<div class="stack"><small>'+roles[i]+' · Lv. '+(s.n+1)+'</small>'+statline(i)+'<p>'+(i==0&&s.seen.includes('8b')?'A road guard who became a king. He can’t remember where the red scarf came from.':bio[i])+'</p>'+(globalThis.Story?.panel(i)||'')+'<div class="desc">'+skills[i].join(' · ')+'</div><p>'+['Riposte shields the party and moves Kael up the action bar. Cleave and Scarlet Dawn also hit nearby enemies.','Mend heals the party. Second Sun heals them and speeds them up.','Pierce adds two breaks and pushes its target back.','Wither hits hard and slows. Eclipse strikes every enemy and pushes them all back.','Bastion shields the party and moves them up the action bar. Judgment pushes its target back.','Quick parcel moves the whole party up the action bar. Special Delivery speeds them up.'][i]+'</p>'+btn(locked?'Clear stage '+unlock[i]:inTeam?s.team.length==1?'Last party member':'Move to reserve':s.team.length==4?'Party full':'Join party','swap('+i+')','action',locked||(inTeam?s.team.length==1:s.team.length==4))+btn(s.lobby==i?'Shown in the city':'Show in the city','s.lobby='+i+';home()','ghost',locked||s.lobby==i)+btn('All heroes',"openTab(\'Heroes\')")+'</div></div>')
}
