const $=s=>document.querySelector(s),K='mcg.seen.v1';
const I=DATA.items,B=Object.fromEntries(I.map(i=>[i.id,i]));
const td=(()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()})();
I.forEach(i=>i.up=i.k>td);
let seen=new Set();try{seen=new Set(JSON.parse(localStorage.getItem(K)||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify([...seen]))}catch(e){}};
const ui={tab:'all',ord:'rel',flt:'all',q:''},openC=new Set();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const TABS={
all:{n:'Sab',h:'MCU aur Netflix, ek saath',p:'Marvel Studios ki films, Disney+ series aur Netflix seasons.',img:'red',pos:'top',f:i=>i.c==='mcu'},
film:{n:'Movies',h:'MCU movies',p:'Marvel Studios ki saari films.',img:'comic',pos:'center',f:i=>i.c==='mcu'&&i.g==='film'},
ser:{n:'Series',h:'MCU series',p:'Disney+ series, animated, specials, One-Shots aur Netflix seasons.',img:'dd',pos:'center',f:i=>i.c==='mcu'&&i.g!=='film'},
char:{n:'Characters',h:'Character-wise',p:'Har character ke major titles. Ek jagah tick karoge to har jagah ho jayega.',img:'bw',pos:'bottom',f:()=>true},
non:{n:'Non-MCU',h:'Fox, Sony, ABC aur baaki',p:'Marvel characters par bane woh titles jo MCU ka hissa nahi hain.',img:'bw',pos:'top',f:i=>i.c==='non'}};
const lbl=i=>i.up?'Jaldi aa rahi':i.ty.replace(/\s\((non-MCU|upcoming)\)/,'');
const meta=i=>[i.d,i.s&&'Story #'+i.s,i.f].filter(Boolean).join(', ');
const has=i=>seen.has(i.id);
const fl=i=>ui.flt==='all'||(ui.flt==='seen')===has(i);
const vis=i=>fl(i)&&(!ui.q||(i.t+' '+i.d+' '+(i.f||'')).toLowerCase().includes(ui.q));
const cnt=f=>{const a=I.filter(i=>!i.up&&f(i));return[a.filter(has).length,a.length]};
const row=i=>{const on=has(i);return `<label class="it${on?' on':''}"><input type="checkbox" data-id="${i.id}"${on?' checked':''}${i.up?' disabled':''}><span class="bx"></span><span class="tx"><b>${esc(i.t)}</b><em>${esc(meta(i))}</em></span><span class="tg ${i.g}${i.up?' up':''}">${esc(lbl(i))}</span></label>`};
function stats(){$('#stats').innerHTML=[['Total dekhe',()=>true],['Movies dekhi',i=>i.g==='film'],['Series dekhi',i=>i.g!=='film']].map(([n,f])=>{const[s,t]=cnt(f);return `<div class="st"><div class="nm">${s}<small>/${t}</small></div><div class="lb">${n}</div><div class="pb"><i style="width:${t?s/t*100:0}%"></i></div></div>`}).join('')}
function tabs(){$('#tabs').innerHTML=Object.entries(TABS).map(([k,t])=>{const c=k==='char'?DATA.chars.length:cnt(t.f).join('/');return `<button role="tab" class="${k===ui.tab?'on':''}" data-t="${k}">${t.n}<small>${c}</small></button>`}).join('')}
function grp(title,a,by){if(!a.length)return'';const m=new Map();a.forEach(i=>{const g=by==='era'?i.e:String(Math.floor(i.k/10000));if(!m.has(g))m.set(g,[]);m.get(g).push(i)});
let h=title?`<h2 class="sec">${title}</h2>`:'';
m.forEach((v,g)=>{h+=`<section><h3>${esc(g)}<small>${v.filter(has).length}/${v.length}</small></h3>${v.map(row).join('')}</section>`});return h}
function list(a){if(!a.length)return'<p class="em">Is filter mein kuch nahi mila.</p>';
const st=ui.ord==='story'&&ui.tab!=='non';
a=[...a].sort(st?(x,y)=>x.s-y.s:(x,y)=>x.k-y.k||x.o-y.o);
if(ui.tab==='non')return grp('Movies',a.filter(i=>i.g==='film'),'year')+grp('Series',a.filter(i=>i.g!=='film'),'year');
return grp(null,a,st?'era':'year')}
function chars(){let h='';DATA.chars.forEach(c=>{const all=c.t.map(x=>B[x]),qn=ui.q&&c.n.toLowerCase().includes(ui.q);
const v=all.filter(i=>fl(i)&&(!ui.q||qn||i.t.toLowerCase().includes(ui.q)));if(!v.length)return;
const s=all.filter(has).length;
h+=`<details class="ch" data-n="${esc(c.n)}"${openC.has(c.n)||ui.q?' open':''}><summary><span class="cn">${esc(c.n)}</span><span class="cp"><i style="width:${s/all.length*100}%"></i></span><small>${s}/${all.length}</small></summary>${v.map(row).join('')}</details>`});
return h||'<p class="em">Kuch nahi mila.</p>'}
function render(){const t=TABS[ui.tab];
$('#main').innerHTML=`<div class="ban" style="background-image:linear-gradient(90deg,rgba(18,18,18,.93),rgba(18,18,18,.45)),url(assets/${t.img}.jpg);background-position:center ${t.pos}"><h2>${t.h}</h2><p>${t.p}</p></div>`+(ui.tab==='char'?chars():list(I.filter(t.f).filter(vis)));
$('#ord').hidden=ui.tab==='char'||ui.tab==='non';stats();tabs()}
$('#main').addEventListener('change',e=>{const c=e.target;if(!c.dataset.id)return;c.checked?seen.add(c.dataset.id):seen.delete(c.dataset.id);save();const y=scrollY;render();scrollTo(0,y)});
$('#main').addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.n)d.open?openC.add(d.dataset.n):openC.delete(d.dataset.n)},true);
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;ui.tab=b.dataset.t;render();scrollTo(0,Math.min(scrollY,$('.hero').offsetHeight))};
const seg=(id,k)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;ui[k]=b.dataset.v;[...$(id).children].forEach(x=>x.classList.toggle('on',x===b));render()};
seg('#flt','flt');seg('#ord','ord');
$('#q').oninput=e=>{ui.q=e.target.value.trim().toLowerCase();render()};
/* export */
const sorted=()=>[...I].sort(ui.ord==='story'?(x,y)=>(x.s||999)-(y.s||999)||x.k-y.k:(x,y)=>x.k-y.k||x.o-y.o);
const rep=()=>{const a=sorted();return{d:a.filter(has),b:a.filter(i=>!has(i))}};
const L=a=>a.map(i=>`- ${i.t} (${i.d}${i.s?', story #'+i.s:''})`).join('\n')||'- (kuch nahi)';
const dl=(n,t,m)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('#xbtn').onclick=()=>$('#dlg').showModal();$('#cls').onclick=()=>$('#dlg').close();
$('#txt').onclick=()=>{const{d,b}=rep(),[s,t]=cnt(()=>true);dl('marvel-watchlist-'+today()+'.txt',`MARVEL WATCH REPORT - ${today()}\nDekhe: ${s} / ${t}\n\nDEKH LIYA (${d.length})\n${L(d)}\n\nBAAKI (${b.length})\n${L(b)}\n`,'text/plain')};
$('#csv').onclick=()=>{const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';dl('marvel-watchlist-'+today()+'.csv','\ufeffTitle,Type,Released,Story,Era,Status\n'+sorted().map(i=>[i.t,i.ty,i.d,i.s||'',i.e,has(i)?'Dekh liya':'Baaki'].map(q).join(',')).join('\n'),'text/csv')};
$('#rst').onclick=()=>{if(confirm('Saare tick hata dein?')){seen.clear();save();render();$('#dlg').close()}};
function prt(){const{d,b}=rep(),[s,t]=cnt(()=>true),[fs,ft]=cnt(i=>i.g==='film'),[ss,st]=cnt(i=>i.g!=='film');
const tb=a=>a.length?`<table><thead><tr><th>#</th><th>Title</th><th>Type</th><th>Released</th><th>Story</th></tr></thead><tbody>${a.map((i,n)=>`<tr><td>${n+1}</td><td>${esc(i.t)}</td><td>${esc(lbl(i))}</td><td>${i.d}</td><td>${i.s||'-'}</td></tr>`).join('')}</tbody></table>`:'<p class="em">Kuch nahi.</p>';
const pt=(h,a)=>`<h2>${h}<small>${a.length} titles</small></h2><h3>Movies</h3>${tb(a.filter(i=>i.g==='film'))}<h3>Series</h3>${tb(a.filter(i=>i.g!=='film'))}`;
$('#prt').innerHTML=`<header class="ph"><h1>Marvel Watch Report</h1><p>${today()}, ${s}/${t} dekhe, Movies ${fs}/${ft}, Series ${ss}/${st}</p></header>${pt('Dekh liya',d)}${pt('Baaki',b)}`}
$('#pdf').onclick=()=>{$('#dlg').close();prt();const o=document.title;document.title='Marvel-Watch-Report-'+today();setTimeout(()=>{print();document.title=o},100)};
/* pwa */
let dp;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#inst').hidden=false;$('#ibtn').hidden=false});
const ins=async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;$('#inst').hidden=true;$('#ibtn').hidden=true};
$('#ibtn').onclick=ins;$('#iok').onclick=ins;$('#ino').onclick=()=>$('#inst').hidden=true;
addEventListener('appinstalled',()=>{$('#inst').hidden=true;$('#ibtn').hidden=true});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'));
render();
