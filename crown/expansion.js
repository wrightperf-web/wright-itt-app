paths.Gear='M2 6l6-4 4 4 4-4 6 4-3 5-2-1v12H7V10l-2 1z M7 16h10'
paths.Hunts='M2 4l6 3 4-4 4 4 6-3-3 12-7 6-7-6z M7 11l3 2m7-2-3 2m-4 3h4'
const zones=[['Briar Pass',2,6,355,37,['Gale','Keen']],['Starless Keep',5,8,1320,88,['Valor','Ward']],['Ember Vault',8,9,3650,158,['Gale','Valor','Keen','Ward']],['Drowned Dock',26,7,6400,300,['Gale','Keen']],['Frost Hollow',62,6,10800,520,['Valor','Ward']],['The Quiet Floor',93,8,15500,760,['Gale','Valor','Keen','Ward']]]
const slots=['Sword','Helm','Armor','Necklace','Ring','Boots'],sets={Gale:[4,'SPD',25],Keen:[2,'Crit',12],Valor:[4,'ATK',40],Ward:[2,'HP',20]},multi={ATK:1,HP:6,DEF:1,SPD:1,Crit:1}
const pick=a=>a[Math.floor(Math.random()*a.length)],quality=['Rare','Heroic','Epic']
function roll(t){
let slot=pick([0,1,2,3,4,5]),q=Math.random(),rar=q<Math.min(.4,.08+.08*t)?2:q<.4+.12*t?1:0
let main=['ATK','HP','DEF',pick(['Crit','ATK','HP']),pick(['DEF','ATK','HP']),pick(['SPD','ATK','HP'])][slot]
let item={id:++s.serial,t,rar,main,slot,set:pick(zones[t][5]),lv:0,sub:{},owner:-1}
for(let k=0;k<2+rar;k++)subRoll(item)
s.items.push(item);return item}
function subRoll(a){let pool=Object.keys(multi).filter(k=>k!=a.main&&!(k in a.sub)),k=pick(pool.length?pool:Object.keys(a.sub));a.sub[k]=(a.sub[k]||0)+multi[k]*pick([1,1,2])}
const value=a=>multi[a.main]*(3+a.t*3+a.rar+Math.floor(a.lv*.8)),desc=a=>a.set+' '+slots[a.slot]+' +'+a.lv
function stats(i){
let x={ATK:[21,14,24,25,18,20][i]+s.w*4+s.n*2,DEF:0,HP:[120,93,102,90,150,108][i]+s.n*9+s.k*15,SPD:[108,98,125,113,90,118][i],Crit:10},counts={},bonus=[]
for(let a of s.items.filter(a=>a.owner==i)){
x[a.main]+=value(a);for(let k in a.sub)x[k]+=a.sub[k];counts[a.set]=(counts[a.set]||0)+1}
for(let k in counts){let [n,stat,v]=sets[k],times=Math.floor(counts[k]/n);if(times){x[stat]+=stat=='Crit'?v*times:Math.floor(x[stat]*v*times/100);bonus.push(k+' ×'+times)}}
if(i&&s.rank[i]>=2){x.ATK=Math.round(x.ATK*1.02);x.HP=Math.round(x.HP*1.02);if(s.rank[i]>=5)x.Crit+=3}
x.Crit=Math.min(100,x.Crit);return {...x,bonus}}
let hero=0,slotFilter=-1,gearPage=0
function gear(i=hero,f=slotFilter,page=0){gearPage=page;
hero=i;slotFilter=f;let x=stats(i),list=s.items.filter(a=>f<0||a.slot==f).reverse().sort((a,b)=>(b.owner==i)-(a.owner==i))
modal('Equipment','<div class="row spread">'+roles.map((r,j)=>btn(pic(j),'gear('+j+')','pick '+(i==j?'lit':''),s.n<unlock[j])).join('')+'</div><h3>'+names[i]+' · '+s.items.filter(a=>a.owner==i).length+'/6</h3><p>'+Object.keys(multi).map(k=>k+' '+x[k]).join(' · ')+'<br>Sets · '+(x.bonus.join(', ')||'None active')+' · '+s.g+' gold</p><div class="filters">'+btn('Quick equip','quickEquip()')+btn('Sell spare Rare · '+junk().length,'askSell()','ghost',!junk().length)+'</div><p class="desc">Quick equip picks the strongest free pieces and ignores set bonuses.</p><div class="filters">'+['All',...slots].map((v,j)=>btn(v,'gear('+i+','+(j-1)+')',f==j-1?'action':'ghost')).join('')+'</div><div class="stack">'+(list.length?(list.length>24?'<div class="row spread">'+btn('Prev','gear(hero,slotFilter,gearPage-1)','ghost',page==0)+'<small>Page '+(page+1)+' / '+Math.ceil(list.length/24)+'</small>'+btn('Next','gear(hero,slotFilter,gearPage+1)','ghost',(page+1)*24>=list.length)+'</div>':'')+list.slice(page*24,page*24+24).map(a=>btn('<small>'+quality[a.rar]+' · Tier '+(a.t+1)+' · '+(a.owner<0?'Bag':names[a.owner])+'</small><h3>'+desc(a)+'</h3><p>'+a.main+' +'+value(a)+' · '+Object.entries(a.sub).map(([k,v])=>k+' +'+v).join(' · ')+'</p>','detail('+a.id+')','card '+(a.owner==i?'selected':''))).join(''):'<p>Find equipment in Hunts after stage 2. Two Keen or Ward pieces, or four Gale or Valor pieces, grant a bonus.</p>')+btn('Gear hunts','hunts()')+'</div>')}
function detail(id){
let a=s.items.find(a=>a.id==id),[n,k,v]=sets[a.set],cost=15+5*a.lv,old=s.items.find(o=>o.slot==a.slot&&o.owner==hero)
modal(desc(a),'<div class="stack"><small>'+quality[a.rar]+' · Tier '+(a.t+1)+' · '+(a.owner<0?'Bag':names[a.owner])+'</small><h3>'+a.main+' +'+value(a)+'</h3><p>'+Object.entries(a.sub).map(([k,v])=>k+' +'+v).join(' · ')+'</p><p>'+n+' pieces · +'+v+'% '+k+'<br>Bonus stat roll every 3 levels. '+s.g+' gold.</p>'+(old&&old!=a?'<p>Replaces '+desc(old)+' on '+names[hero]+'.</p>':'')+btn(a.owner==hero?'Unequip':'Equip on '+names[hero],'change('+id+',0)','action')+btn(a.lv==15?'Max +15':'Enhance · '+cost+' gold','change('+id+',1)','ghost',a.lv==15||s.g<cost)+(a.owner<0&&a.lv==0?btn('Sell for 15 gold','sellItem('+a.id+')'):'')+btn('Equipment','gear(hero,slotFilter,gearPage)')+'</div>')}
function change(id,mode){let a=s.items.find(o=>o.id==id)
if(mode){let cost=15+5*a.lv;if(a.lv>=15||s.g<cost)return;s.g-=cost;if(++a.lv%3==0)subRoll(a);save();detail(id)}
else{let on=a.owner==hero;for(let o of s.items)if(o.slot==a.slot&&o.owner==hero)o.owner=-1;a.owner=on?-1:hero;save();gear()}}
function runs(){return s.job?Math.min(s.job.count,Math.max(0,Math.floor((Date.now()-s.job.start)/60000))):0}
function hunts(){
let j=s.job
modal('Gear hunts','<div class="stack">'+(j?'<div class="card"><h3>'+zones[j.t][0]+'</h3><p id="elapsed"></p>'+btn('End & collect','collect()','action')+'</div>':'<p>Clear a hunt once to send your party back automatically. One item per win. Away runs take one minute each, even with the browser closed.</p>')+zones.map(([name,n,e,h,d,pool],t)=>n>TOTAL||t>2&&s.n<n-12?'':'<div class="card"><div class="row">'+pic(e)+'<div><small>Tier '+(t+1)+' · '+pool.join(' / ')+'</small><h3>'+name+'</h3><p>'+names[e]+' · '+h+' HP</p></div></div><div class="filters">'+btn(s.n<n?'Clear stage '+n:'Battle','hunt('+t+')','action',s.n<n)+(s.clears.includes(t)&&!j?[5,30,120].map(v=>btn('Auto ×'+v,'queueHunt('+t+','+v+')')).join(''):'')+'</div></div>').join('')+btn('Equipment · '+s.items.length,'gear()')+'</div>');tick()}
function tick(){let el=root.querySelector('#elapsed'),j=s.job;if(el&&j)el.textContent=runs()+' / '+j.count+' ready · '+(runs()==j.count?'Complete':'Next in '+(60-Math.floor((Date.now()-j.start)/1000)%60)+'s · Ending stops remaining runs')}
setInterval(tick,1000)
function queueHunt(t,count){if(s.job||!s.clears.includes(t)||s.n<zones[t][1])return;s.job={t,count,start:Date.now()};save();hunts()}
function collect(){if(!s.job)return;let n=runs(),t=s.job.t,items=Array.from({length:n},()=>roll(t));s.g+=n*25;s.job=null;home();modal('Hunt report','<p>'+n+' items · '+n*25+' gold</p><div class="stack">'+btn('Equipment','gear(0,-1)','action')+items.map(a=>btn(quality[a.rar]+' · '+desc(a),'detail('+a.id+')','card')).join('')+'</div>')}
function hunt(t){let [title,n,e,h,d]=zones[t];if(n>s.n)return;b={hunt:t,title,e,h,d,tier:'h'+t};start()}
function endHunt(win){let t=b.hunt,a;if(win){a=roll(t);s.g+=25;s.wins++;if(!s.clears.includes(t))s.clears.push(t)}home();modal(win?'Hunt complete':'Hunt failed','<div class="stack">'+(win?'<p>+25 gold · Away runs unlocked</p>'+btn(quality[a.rar]+' · '+desc(a),'detail('+a.id+')','action'):'<p>Improve your party or gear and try again.</p>')+btn('Repeat battle','hunt('+t+')')+btn('Gear hunts','hunts()')+'</div>')}

function sellItem(id){let a=s.items.find(o=>o.id==id);if(a&&a.owner<0&&!a.lv){s.items=s.items.filter(o=>o!=a);s.g+=15;save();gear()}}
const weight={ATK:1,HP:.2,DEF:.7,SPD:1,Crit:.9},score=a=>weight[a.main]*value(a)+Object.entries(a.sub).reduce((n,[k,v])=>n+weight[k]*v,0)
function quickEquip(){for(let slot=0;slot<6;slot++){let pool=s.items.filter(a=>a.slot==slot&&(a.owner<0||a.owner==hero)).sort((x,y)=>score(y)-score(x));pool.forEach((a,k)=>a.owner=k?-1:hero)}save();gear()}
const junk=()=>s.items.filter(a=>a.owner<0&&!a.lv&&!a.rar)
function askSell(){let n=junk().length;modal('Sell spare Rare gear?','<div class="stack"><p>'+n+' unequipped, unenhanced Rare pieces for '+n*15+' gold. Heroic and Epic gear is kept.</p>'+btn('Sell '+n+' pieces','sellJunk()','action',!n)+btn('Keep them','gear()')+'</div>')}
function sellJunk(){let j=junk();s.items=s.items.filter(a=>!j.includes(a));s.g+=j.length*15;save();gear()}
