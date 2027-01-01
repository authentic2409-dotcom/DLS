/* DLS v9 本体。データは content/*.js、同期は sync.js */
(()=>{
'use strict';
const VER='9.4.3',KEY='license_at_study_v3';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,(_,t)=>t.length<13?`<b class="n">${t}</b>`:`<b>${t}</b>`);
const nowS=()=>Math.floor(Date.now()/1000);
const dayNo=(t=Date.now())=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/864e5);
const clone=x=>JSON.parse(JSON.stringify(x??null));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- データ ---------- */
const BANK=window.DLS_BANK,LES=window.DLS_LESSONS,SIGNS=window.DLS_SIGNS,MARKS=window.DLS_MARKS,SK=window.DLS_SKILL;
const NUMS=window.DLS_NUMS.map((n,i)=>Array.isArray(n)?{id:'n'+String(i+1).padStart(2,'0'),u:n[0],x:n[1],q:n[2],a:n[3],s:n[4]||''}:{...n,x:n.x||n.ex});
const SKQ=window.DLS_SKILLQ.map(([id,x,q,o,a,e])=>({id,x,q,opts:o,a,e,mc:1}));
const Q=new Map(BANK.map(q=>[q.id,q]));const L=new Map(LES.map(l=>[l.id,l]));
SKQ.forEach(q=>Q.set(q.id,q));
[...SIGNS.map(s=>({...s,k:'sg-'+s.id})),...MARKS.map(s=>({...s,k:'mk-'+s.id}))].forEach(s=>Q.set(s.k,{id:s.k,sign:s,mc:1,u:s.k[0]==='m'?'u05':s.cat==='規制'?'u03':'u04'}));
const canon=id=>{const q=Q.get(id);return q&&q.k||id};
const UNIQ=BANK.filter(q=>!q.k);
const byUnit={};UNIQ.forEach(q=>(byUnit[q.u]=byUnit[q.u]||[]).push(q));
const CHN={1:'信号・標識・標示',4:'運転前の心得・車の知識',5:'運転の方法',6:'危険な場所・天候',7:'高速道路',8:'二輪車',10:'事故・故障・災害',11:'所有者の義務'};
const QUOTA={p:{1:12,4:4,5:33,6:1},m:{1:12,4:11,5:35,6:10,7:7,8:11,10:3,11:1}};
const SETS=[...Array(12)].map((_,i)=>'p'+String(i+1).padStart(2,'0')).concat([...Array(8)].map((_,i)=>'m'+String(i+1).padStart(2,'0')));
const setQs=s=>BANK.filter(q=>q.s===s);
const setName=s=>s==='s'?'標識・標示 52問':(s[0]==='p'?'仮免':'本免')+' SET '+s.slice(1);

/* ---------- 保存 ---------- */
let S;
const GROUPS=['checks','roadDates','roadDone','konosuPlanChecks','konosuPlanDates','rmsProgress'];
const IV_W=[1,3,7,14,30],IV_C=[10,30];
/* qp[id]=[回答数,正解数,連続正解,最後が正解か,時刻(秒),次の復習日,自信なし] */
function grade(p,ok,unsure,t){const o=p?p.slice():[0,0,0,0,0,0,0];o[0]++;if(ok)o[1]++;o[2]=ok&&!unsure?o[2]+1:0;o[3]=ok?1:0;o[4]=t;o[6]=unsure?1:0;
 const d=dayNo(t*1000);if(!ok||unsure)o[5]=d+1;else{const hard=o[1]<o[0]||(p&&p[6]);const iv=hard?IV_W:IV_C;o[5]=o[2]>iv.length?0:d+iv[o[2]-1]}return o}
function migrate(st){ // v8までの記録 → v9.qp
 if(st.v9&&st.v9.mig)return st;const v={mig:1,qp:{},les:{},log:[],sess:null};
 const ev=[];const oid=id=>{id=String(id||'');const m=id.match(/^skill-([pm])-(\d+)$/);return m?'s'+m[1]+m[2]:id};
 (Array.isArray(st.quizHistory)?st.quizHistory:[]).forEach(h=>{const t=Math.floor(Date.parse(h.at)/1000)||0;(h.items||[]).forEach(i=>{if(i&&i.answered!==false)ev.push([t,oid(i.id),!!i.ok])});
  const k={'p-mock':'mock-p','m-mock':'mock-m'}[h.mode]||'old';if(h.max)v.log.push({id:h.id||uid(),k,t:{'p-mock':'仮免 本番模試','m-mock':'本免 本番模試'}[h.mode]||'学科の演習（v8まで）',at:t,c:h.points,n:h.max,pts:h.points,max:h.max})});
 Object.entries(st.rmsProgress||{}).forEach(([id,r])=>{const n=+r.attempts||0,w=+r.wrong||0;if(!n)return;const t=Math.floor(Date.parse(r.updatedAt)/1000)||0;for(let i=0;i<Math.min(n,8);i++)ev.push([t-(n-i)*60,id,r.status==='review'?i<n-w&&i!==n-1:i>=w])});
 (Array.isArray(st.rmsHistory)?st.rmsHistory:[]).forEach(h=>{if(h.total)v.log.push({id:'rms-'+(h.id||h.endedAt),k:'old',t:h.title||'RMS演習',at:Math.floor(Date.parse(h.endedAt)/1000)||0,c:h.correct,n:h.total,pts:h.correct,max:h.total})});
 ev.sort((a,b)=>a[0]-b[0]).forEach(([t,id,ok])=>{if(!Q.has(id))return;id=canon(id);v.qp[id]=grade(v.qp[id],ok,false,t)});
 const wm=st.wrongMarks||{};(Array.isArray(st.wrongs)?st.wrongs:[]).forEach(w=>{const id=canon(oid(w));if(!Q.has(id)||(wm[w]&&wm[w].w===false))return;const p=v.qp[id];if(!p||p[3])v.qp[id]=grade(p,false,false,Math.max(p?p[4]:0,Math.floor(Date.parse(wm[w]&&wm[w].at)/1000)||1))});
 st.v9=v;return st}
function fill(st){st=st&&typeof st==='object'?st:{};GROUPS.forEach(g=>{if(!st[g]||typeof st[g]!=='object')st[g]={}});st._versions=st._versions||{};migrate(st);const v=st.v9;v.qp=v.qp||{};v.les=v.les||{};v.log=v.log||[];v.ps=v.ps||{};if(!(v.mig>=2)){oldSes(st,v);v.mig=2}return st}
/* v8で中断したままの演習を「途中の学習」へ移す（30日以内・1問以上解いたもの） */
function oldSes(st,v){const add=(id,title,ids,ans,at)=>{const t=Date.parse(at)||0;if(!id||Date.now()-t>30*864e5||v.ps[id])return;const x={id,t,kind:'old',title,ids:[],a:{},g:{},f:{},i:0,sec:0};
  ids.forEach((k,j)=>{const q=Q.get(k);if(!q||q.o||q.mc)return;const r=ans(k,j,q),n=x.ids.push(k)-1;if(r===0||r===1){x.a[n]=r?q.a:1-q.a;x.g[n]=r}});const n=Object.keys(x.g).length;if(!n||n===x.ids.length)return;x.i=x.ids.findIndex((_,j)=>x.g[j]==null);v.ps[id]=x};
 const r=st.rmsSession;if(r&&Array.isArray(r.queue))add(r.id,r.title||'RMS演習',r.queue,k=>{const z=(r.answers||{})[k];return z?(z.correct===z.total?1:0):null},r.updatedAt);
 const o=st.activeAttempt;if(o&&Array.isArray(o.items)&&!/mock/.test(o.mode||''))add('v8-'+o.updatedAt,o.title||'学科の演習',o.items.map(z=>z.id),(k,j,q)=>{const z=(o.answers||{})[j];return typeof z==='boolean'?(z===!!q.a?1:0):null},o.updatedAt)}
function load(){let r=null;try{r=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}S=fill(r)}
let saveErr=false;
function save(quiet){S._updatedAt=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(S));saveErr=false}catch(e){if(!saveErr)toast('この端末に保存できませんでした。空き容量を確認してください');saveErr=true}if(!quiet&&window.DLS_SYNC)window.DLS_SYNC.push()}
function setF(g,k,v){S[g][k]=v;(S._versions[g]=S._versions[g]||{})[k]=new Date().toISOString();save()}
function merge(local,rows){ // 端末ごとの記録を、項目単位で新しいほうへ統合
 const src=[clone(local),...rows.map(r=>{const p=r.payload||{};const st=fill(clone(p.store&&typeof p.store==='object'?p.store:p));st.__u=r.updated_at;return st})];
 const out=clone(local),E='1970';
 for(const st of src.slice(1))for(const k of Object.keys(st))if(!(k in out)&&k!=='__u')out[k]=st[k];
 for(const g of GROUPS){const val={},ver={};for(const st of src)for(const[k,v]of Object.entries(st[g]||{})){const t=String((g==='rmsProgress'&&v&&v.updatedAt)||st._versions?.[g]?.[k]||st._updatedAt||st.__u||E);if(!(k in ver)||t>ver[k]){ver[k]=t;val[k]=v}}out[g]=val;out._versions[g]=ver}
 const v={mig:2,qp:{},les:{},log:[],sess:null,ps:{},rd:null},lg=new Map();let cs=null;const put=x=>{if(x&&x.id&&(!v.ps[x.id]||x.t>v.ps[x.id].t||(x.t===v.ps[x.id].t&&x.end)))v.ps[x.id]=x};
 for(const st of src){const w=st.v9||{};for(const[k,p]of Object.entries(w.qp||{})){const o=v.qp[k];if(!o||p[4]>o[4]||(p[4]===o[4]&&p[0]>o[0]))v.qp[k]=p}
  for(const[k,p]of Object.entries(w.les||{})){const o=v.les[k];if(!o)v.les[k]={...p};else v.les[k]={r:Math.max(o.r||0,p.r||0),b:Math.max(o.b||0,p.b||0)}}
  (w.log||[]).forEach(l=>lg.set(l.id,l));Object.values(w.ps||{}).forEach(put);if(w.sess&&!w.sess.end&&hasAns(w.sess))put(w.sess);if(w.sess&&(!cs||w.sess.t>cs.t))cs=w.sess;if(w.rd&&(!v.rd||w.rd.t>v.rd.t))v.rd=w.rd}
 if(cs&&!cs.end){const l=v.ps[cs.id];if(l&&l.end)cs={t:l.t,end:1};else delete v.ps[cs.id]}v.sess=cs;trimPs(v);
 v.log=[...lg.values()].sort((a,b)=>a.at-b.at).slice(-300);out.v9=v;return out}
load();
/* 途中の学習：いま開いているもの(sess)＋中断して別の学習を始めたもの(ps) */
function hasAns(x){return Object.keys(x.a||{}).length>0}
function trimPs(v){const d=Date.now()-30*864e5;for(const[k,x]of Object.entries(v.ps))if(x.end&&x.t<d)delete v.ps[k];Object.values(v.ps).filter(x=>!x.end).sort((a,b)=>b.t-a.t).slice(6).forEach(x=>{v.ps[x.id]={id:x.id,t:Date.now(),end:1}})}
function park(){const x=S.v9.sess;if(x&&!x.end&&hasAns(x)){S.v9.ps[x.id]=x;trimPs(S.v9)}}
const paused=()=>[S.v9.sess,...Object.values(S.v9.ps)].filter(x=>x&&!x.end&&x.ids&&x.ids.length).sort((a,b)=>b.t-a.t);
function resume(id){const c=S.v9.sess;if(!(c&&c.id===id)){const x=S.v9.ps[id];if(!x||x.end)return toast('この学習は、ほかの端末で終わっています');park();delete S.v9.ps[id];S.v9.sess=x}S.v9.sess.t=Date.now();save();location.hash==='#q'?render():location.hash='#q'}
function discard(id){const c=S.v9.sess,t=Date.now();if(c&&c.id===id)S.v9.sess={t,end:1};S.v9.ps[id]={id,t,end:1};save()}
const dates=()=>({...window.DLS_ROAD_DATES,...S.konosuPlanDates});
const stage=()=>S.konosuPlanChecks.pPass?'m':'p';
const qp=id=>S.v9.qp[canon(id)];
function record(id,ok,unsure){id=canon(id);S.v9.qp[id]=grade(S.v9.qp[id],ok,unsure,nowS())}

/* ---------- 集計 ---------- */
const inStage=x=>stage()==='m'||x==='p';
const unitsFor=x=>LES.filter(l=>x==='m'||l.ex==='p');
const isNum=id=>/^n\d/.test(id);
function dueIds(){const d=dayNo();return Object.entries(S.v9.qp).filter(([id,p])=>p[5]&&p[5]<=d&&Q.has(id)).sort((a,b)=>a[1][3]-b[1][3]||a[1][5]-b[1][5]).map(e=>e[0])}
const wrongIds=()=>Object.entries(S.v9.qp).filter(([id,p])=>!p[3]&&Q.has(id)).sort((a,b)=>b[1][4]-a[1][4]).map(e=>e[0]);
const unsureIds=()=>Object.entries(S.v9.qp).filter(([id,p])=>p[3]&&p[6]&&Q.has(id)).map(e=>e[0]);
function stat(qs){let n=0,ok=0,a=0,c=0;qs.forEach(q=>{const p=qp(q.id);if(p){n++;a+=p[0];c+=p[1];if(p[3]&&!p[6])ok++}});return{all:qs.length,n,ok,acc:a?Math.round(c/a*100):null}}
const unitQs=(u,x)=>(byUnit[u]||[]).filter(q=>x==='m'||q.x==='p');
const lesDone=u=>{const l=S.v9.les[u];return l&&l.r?(l.b>=80?2:1):0};
const isToday=t=>t&&dayNo(t*1000)===dayNo();
const todayCount=()=>Object.values(S.v9.qp).filter(p=>isToday(p[4])).length;
/* 目標日を過ぎているときだけ、その日数を文で返す */
const late=s=>{const d=daysTo(s);return d<0?`${-d}日過ぎています`:''};
const daysTo=s=>{const d=new Date(s+'T00:00:00');return dayNo(d.getTime())-dayNo()};
/* 受験してよいかの判定。30日以内の本番形式のうち、7割以上が初めて解く問題だった回だけを数え、目標点以上が3回続いたら「受験してよい」 */
const FRESH=.7,isMock=(l,x)=>(l.k==='mock-'+x||(l.k==='set'&&l.s&&l.s[0]===x&&l.exam))&&l.max>=(x==='p'?50:95);
const isFresh=l=>l.nw!=null?l.nw/l.n>=FRESH:!!l.s&&S.v9.log.filter(z=>z.s===l.s).every(z=>z.at>=l.at);
function ready(x){const v=S.v9.log.filter(l=>isMock(l,x)&&l.at>nowS()-30*86400&&isFresh(l)).sort((p,q)=>p.at-q.at);let k=0;while(k<3&&k<v.length&&v[v.length-1-k].pts>=GOAL[x])k++;return{k,ok:k===3}}
const judgeText=(x,j)=>j.ok?['受験してよい',`本番形式で${GOAL[x]}点以上を3回続けた`]:j.k?[`受験まであと${3-j.k}回`,`本番形式で${GOAL[x]}点以上を続ける。予約は先に取ってよい`]:['受験はまだ早い',`本番形式で${GOAL[x]}点以上を3回続けたら受ける（合格は${LINE[x]}点）`];
const judgeCard=(x,link)=>{const j=ready(x),[t,s]=judgeText(x,j);return`<${link?'a href="#solve/exam"':'div'} class="jd ${j.ok?'ok':''}"><span class="pips" role="img" aria-label="3回中${j.k}回">${[0,1,2].map(i=>`<i class="${i<j.k?'on':''}"></i>`).join('')}</span><span><b>${t}</b><small>${s}</small></span>${link?ic('chev').replace('<svg','<svg class="chev"'):''}</${link?'a':'div'}>`};
const GOAL={p:47,m:95},LINE={p:45,m:90};

/* ---------- 画面の部品 ---------- */
const I={home:'<path d="M4 11.5 12 4.5l8 7V20h-5.5v-5h-5v5H4z"/>',learn:'<path d="M4 5.5c3-1 5.500-.6 8 1.300 2.500-1.900 5-2.300 8-1.300V19c-3-1-5.500-.6-8 1.200C9.500 18.400 7 18 4 19zM12 6.800V20"/>',solve:'<circle cx="8" cy="12" r="4.500"/><path d="m15 8 6 8m0-8-6 8"/>',skill:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.200"/><path d="M3.700 11h6.200M14.100 11h6.200M12 14.200v6.200"/>',proc:'<path d="M6 3.500h9l3.500 3.500v13.500H6zM9 11h6.500M9 15h6.500M9 7.500h3"/>',gear:'<circle cx="12" cy="12" r="3.200"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',sun:'<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M18.700 5.300l-1.600 1.600M6.900 17.100l-1.600 1.600"/>',moon:'<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4 8.300 8.300 0 1 0 20 14.500z"/>',back:'<path d="M14.500 5 8 12l6.500 7"/>',chev:'<path d="m9.500 5.500 6 6.500-6 6.500"/>',o:'<circle cx="12" cy="12" r="8"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>',check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',redo:'<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4.500v4h4"/>',flag:'<path d="M6 21V4h11l-2.500 4L17 12H6"/>',tel:'<path d="M6 4h3.500l1.500 4.500-2 1.500a11 11 0 0 0 5 5l1.500-2L20 14.500V18c0 1-1 2-2 2C10.500 20 4 13.500 4 6c0-1 1-2 2-2z"/>',cloud:'<path d="M7 18.500a4 4 0 0 1-.5-8 6 6 0 0 1 11.300 1.200 3.500 3.500 0 0 1-.3 6.800z"/>'};
const ic=(n,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const pct=(a,b)=>b?Math.round(a/b*100):0;
const road=(p,l)=>`<div class="road" role="img" aria-label="${esc(l)} ${p}%"><i style="width:${p}%"></i></div>`;
const bar=(p,c='')=>`<div class="bar ${c}"><i style="width:${p}%"></i></div>`;
let tT;function toast(m){const e=$('#toast');e.textContent=m;e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,2600)}
const seg=(name,items,cur,href)=>`<div class="seg" role="group" aria-label="${esc(name)}">${items.map(([v,t])=>href?`<a href="${href}${v}" ${v===cur?'aria-current="true"':''}>${t}</a>`:`<button data-a="${name}" data-v="${v}" aria-pressed="${v===cur}">${t}</button>`).join('')}</div>`;
const signPic=s=>s.svg?s.svg:`<img src="${esc(s.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
const signCard=(s,hide)=>`<div class="sg"><div class="pic">${signPic(s)}</div>${hide?'':`<b>${esc(s.n)}</b><small>${md(s.m)}</small>${s.t?`<em>${md(s.t)}</em>`:''}`}</div>`;
/* 本文の部品。**太字** は暗記する語で、色が付き、赤シートで隠せる */
function blocks(b){return b.map(([k,a,c])=>{switch(k){
 case'key':return`<p class="key">${md(a)}</p>`;case'h':return`<h2>${md(a)}</h2>`;case'p':return`<p>${md(a)}</p>`;
 case'ul':return`<ul class="b">${a.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`;
 case'tbl':{const hd=a.length>2;return`<div class="tw"><table class="${hd?'c3':'c2'}"><thead><tr>${a.map(x=>`<th>${md(x)}</th>`).join('')}</tr></thead><tbody>${c.map(r=>`<tr>${r.map((x,i)=>`<td ${i&&hd&&a[i]?`data-h="${esc(a[i])}"`:''}${x[0]==='　'?' class="sb"':''}>${i&&hd?'<span>':''}${md(i&&!/\*\*|、/.test(x)&&/[^\s—–\-]/.test(x)&&x.length<(/\d/.test(x)?22:13)?`**${x}**`:x.replace(/^　/,''))}${i&&hd?'</span>':''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
 case'num':return`<div class="nums${a.every(x=>/^\d$/.test(x[0]))?' stp':''}">${a.map(([v,l,n])=>`<div><b>${md(v)}</b><p><span>${md(l)}</span>${n?`<small>${md(n)}</small>`:''}</p></div>`).join('')}</div>`;
 case'fig':return window.DLS_FIGM(a);
 case'signs':return`<div class="signs">${a.map(id=>signCard(SIGNS.find(s=>s.id===id))).join('')}</div>`;
 case'marks':return`<div class="signs">${a.map(id=>signCard(MARKS.find(s=>s.id===id))).join('')}</div>`;
 case'trap':return`<h2>間違えやすいところ</h2><p class="th">どれも誤りの文。どこが違うかを考えてから押す。</p><div class="trap">${a.map(([x,o])=>`<button type="button" data-a="tp" aria-expanded="false"><span class="q">${esc(x.replace(/\*\*/g,''))}</span><span class="a">${md(o)}</span></button>`).join('')}</div>`}return''}).join('')}

/* ---------- 今日の学習 ---------- */
function plan(){const st=stage(),us=LES.filter(l=>st==='m'?true:l.ex==='p');const rest=us.filter(l=>!lesDone(l.id));
 const target=dates()[st==='p'?'stage1':'stage5'];const days=Math.max(1,daysTo(target));const lesDays=Math.max(1,Math.floor(days*.7));
 const readToday=us.filter(l=>isToday(S.v9.les[l.id]?.r)).length;const perDay=Math.min(6,Math.ceil((rest.length+readToday)/lesDays));
 const due=dueIds();const rv=Math.min(due.length,20);
 const nextL=rest[0];const chk=us.find(l=>lesDone(l.id)===1);
 const steps=[];
 steps.push({k:'rev',t:due.length?`復習 ${rv}問`:'復習',s:due.length?`間違えた問題と、忘れるころの問題（残り${due.length}問）`:Object.keys(S.v9.qp).length?'今日の分は終わり':'問題を解くと、翌日からここに出る',done:!due.length&&!!Object.keys(S.v9.qp).length,wait:!due.length});
 if(nextL||readToday)steps.push({k:'les',t:`教科書 ${perDay}単元`,s:nextL?`次は「${nextL.t}」 ${nextL.min}分`:'全単元を読み終えた',done:readToday>=perDay||!nextL,n:`${readToday}/${perDay}`});
 if(nextL||chk){steps.push({k:'chk',t:'確認テスト',s:chk?`「${chk.t}」の10問`:'読んだ単元の問題を10問',done:!chk&&readToday>0,wait:!chk})}
 else{const u=nextSet(st);const did=S.v9.log.some(l=>isToday(l.at)&&(l.k==='set'||/^mock/.test(l.k)));steps.push({k:'set',t:u?setName(u):'本番模試',s:st==='p'?'本番形式 50問・30分':'本番形式 95問・50分',done:did,set:u})}
 const order=steps.find(s=>!s.done&&!s.wait);return{st,steps,next:order,rest:rest.length,all:us.length,target,days,nextL,chk,perDay}}
const nextSet=x=>SETS.find(s=>s[0]===x&&!S.v9.log.some(l=>l.s===s&&l.exam));
function startNext(k){const p=plan(),s=k?p.steps.find(z=>z.k===k):p.next;
 if(!s){const u=nextSet(p.st);return u?startSet(u,true):startMock(p.st)}
 if(s.k==='rev')return dueIds().length?start({kind:'rev',title:'今日の復習',ids:dueIds().slice(0,20)}):toast('今日の復習は終わっています');
 if(s.k==='les')return p.nextL?go('#learn/'+p.nextL.id):go('#learn');if(s.k==='chk')return p.chk?startUnit(p.chk.id,10,true):toast('先に教科書を1単元読んでください');
 if(s.k==='set')return s.set?startSet(s.set,true):startMock(p.st)}

/* ---------- ルーター ---------- */
const TABS=[['home','ホーム'],['learn','学ぶ'],['solve','解く'],['skill','技能'],['proc','手続き']];
let cur='',ui={scope:null,cnt:10,exam:true,lv:'all',cat:'すべて',word:'',card:0,flip:false,deck:null};
const scope=()=>ui.scope||stage();
function go(h){if(location.hash===h)render();else location.hash=h}
function top(title,back){$('#top').innerHTML=(back?`<a class="ib" href="${back}" aria-label="戻る">${ic('back')}</a>`:'')+`<h1>${esc(title)}</h1><button class="ib" data-a="theme" aria-label="ライト・ダークを切り替える">${ic(isDark()?'sun':'moon')}</button><a class="ib" href="#settings" aria-label="設定と同期">${ic('gear')}<span class="dot ${syncCls}" id="dot"></span></a>`}
let syncCls='';
function nav(id){$('#nav').innerHTML=`<div class="brand"><img src="./dls-study-icon.svg?v=${VER}" alt="" width="40" height="40"><span>DLS<small>普通免許マスター</small></span></div>`+TABS.map(([k,t])=>`<a href="#${k}" ${k===id?'aria-current="page"':''}><span class="pi">${ic(k)}</span>${t}</a>`).join('')}
function show(tab,title,html,back){document.body.classList.remove('quiz-on','read-on','aka');$('#dock').hidden=true;nav(tab);top(title,back);$('#main').innerHTML=html;/* 横に長いタブは、選択中のものが見える位置まで送る */$$('#main .seg').forEach(g=>{const x=g.querySelector('[aria-current="true"],[aria-pressed="true"]');if(x&&g.scrollWidth>g.clientWidth)g.scrollLeft=x.offsetLeft-g.offsetLeft-(g.clientWidth-x.offsetWidth)/2});document.title=title+'｜DLS 普通免許マスター'}
const R={};
function render(keep){const h=location.hash.slice(1)||'home';const[a,b]=h.split('/');const same=h===cur;cur=h;if(a!=='q')stopTimer();(R[a]||R.home)(b);if(!same&&!keep){scrollTo(0,0);if(document.activeElement===document.body||!document.contains(document.activeElement))$('#main').focus({preventScroll:true})}}

/* ホーム */
R.home=()=>{const p=plan(),st=p.st,us=LES.filter(l=>st==='m'||l.ex==='p');const read=us.filter(l=>lesDone(l.id)).length;
 const pool=UNIQ.filter(q=>st==='m'||q.x==='p'),sA=stat(pool);const okM=ready(st).k;
 const pz=paused(),ses=pz[0]||null,rd=S.v9.rd&&S.v9.rd.h>0&&!lesDone(S.v9.rd.u)&&L.has(S.v9.rd.u)?S.v9.rd:null;const total=Math.round((read/us.length*.35+sA.ok/sA.all*.45+okM/3*.2)*100);
 const rs=window.DLS_ROAD.find(r=>r.items.some(([k])=>!S.konosuPlanChecks[k]));const it=rs&&rs.items.find(([k])=>!S.konosuPlanChecks[k]);
 const d=daysTo(p.target);const nm=st==='p'?'仮免学科':'本免学科';
 const nx=p.next,hero=ses?{a:'resume',v:ses.id,k:'前回の続き',t:ses.title,s:`${ses.i+1} / ${ses.ids.length}問目から`}:!nx?{a:'today',k:'今日の分は終わり',t:'もう1セット解く',s:nextSet(st)?setName(nextSet(st)):'本番模試'}:{a:'today',...({rev:{k:'まず復習',t:nx.t.replace('復習 ',''),s:'間違えた問題と、忘れるころの問題'},les:{k:'教科書',t:p.nextL&&p.nextL.t,s:p.nextL&&`${p.nextL.min}分で読める`},chk:{k:'確認テスト',t:p.chk&&p.chk.t,s:'10問'},set:{k:'本番形式',t:nx.t,s:nx.s}}[nx.k])};
 const others=pz.slice(1);const row=(href,t,s,v)=>`<a class="li" href="${href}"><span><span class="t">${t}</span>${s?`<br><span class="s">${s}</span>`:''}</span>${v!=null?`<b class="num v">${v}</b>`:'<span></span>'}${ic('chev').replace('<svg','<svg class="chev"')}</a>`;
 show('home','ホーム',`<div class="home"><div class="stack l">
 <section class="hero"><p class="until"><b>${nm}</b>${d>=0?`<span>目標日まで <strong class="num">${d}</strong>日</span>`:`<span class="over">目標日を<strong class="num">${-d}</strong>日過ぎています</span>`}</p>
 ${judgeCard(st,true)}
 <button class="go" data-a="${hero.a}" ${hero.v?`data-v="${hero.v}"`:''}><span class="gt"><small>${esc(hero.k)}</small><strong>${esc(hero.t)}</strong><span>${esc(hero.s)}</span></span><i>${ic('play')}</i></button>
 ${ses?`<button class="lk ct" data-a="drop" data-v="${ses.id}">この続きはやめて、記録だけ残す</button>`:''}
 <h2 class="sec-h">今日の分</h2><ul class="plan">${p.steps.map((s,i)=>{const on=!s.done&&!s.wait;return`<li class="${s.done?'done':''}"><${on?`button data-a="step" data-v="${s.k}"`:'div'} class="pr"><span class="c">${s.done?ic('check',3):i+1}</span><span><span class="t">${esc(s.t)}</span><br><span class="s">${esc(s.s)}</span></span>${on?ic('chev').replace('<svg','<svg class="chev"'):''}</${on?'button':'div'}></li>`}).join('')}</ul></section>
 ${others.length||rd?`<section class="stack" style="gap:10px"><h2 class="sec-h">途中の学習</h2><div class="card slim">${rd?`<div class="pz"><span><span class="t">教科書「${esc(L.get(rd.u).t)}」</span><br><span class="s">「${esc(heads(rd.u)[rd.h-1]||'')}」まで読んだ・${fmtT(Math.floor(rd.t/1000))}</span></span><button class="btn sml" data-a="readon">続きを読む</button></div>`:''}${others.map(x=>`<div class="pz"><span><span class="t">${esc(x.title)}</span><br><span class="s">${prog(x)}・${fmtT(Math.floor(x.t/1000))}</span></span><button class="ib sm2" data-a="drop" data-v="${x.id}" aria-label="${esc(x.title)}の途中の記録を消す">${ic('close')}</button><button class="btn sml" data-a="resume" data-v="${x.id}">再開</button></div>`).join('')}</div></section>`:''}
 </div><div class="stack l">
 <section class="card"><h2>${nm}の仕上がり<span class="num">${total}%</span></h2>${road(total,nm+'の仕上がり')}
 <div class="kpis"><div class="kpi"><span>教科書</span><b>${read}<small> / ${us.length}単元</small></b>${bar(pct(read,us.length))}</div><div class="kpi"><span>解けた問題</span><b>${sA.ok}<small> / ${sA.all}</small></b>${bar(pct(sA.ok,sA.all))}</div><div class="kpi"><span>模試${GOAL[st]}点以上</span><b>${okM}<small> / 3回</small></b>${bar(pct(okM,3))}</div></div></section>
 <div class="list v2">${row('#solve','間違えた問題','正解するまで残る',wrongIds().length)}${row('#solve/log','今日解いた問題','',todayCount())}${it?row('#proc',esc(it[1]),'次の手続き・'+(late(dates()[rs.due])?`<b class="over">目標日を${late(dates()[rs.due])}</b>`:`目標 ${fmtD(dates()[rs.due])}`),null):''}</div>
 <section class="card"><h2>この7日間</h2>${week()}</section>
 </div></div>`)};
const prog=x=>{const n=x.mock?Object.keys(x.a).length:Object.keys(x.g||{}).length;return`${n} / ${x.ids.length}問に解答${x.limit?`・残り${Math.max(0,Math.ceil((x.limit-x.sec)/60))}分`:''}`};
const heads=u=>L.get(u).b.filter(b=>b[0]==='h').map(b=>b[1].replace(/\*\*/g,''));
function week(){const t=dayNo(),c=Array(7).fill(0);Object.values(S.v9.qp).forEach(p=>{const d=t-dayNo(p[4]*1000);if(d>=0&&d<7)c[6-d]++});const m=Math.max(10,...c);return`<div class="wk">${c.map((n,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return`<div><b class="num">${n||''}</b><i style="height:${Math.max(3,Math.round(n/m*64))}px" class="${i===6?'td':''}"></i><span>${i===6?'今日':'日月火水木金土'[d.getDay()]}</span></div>`}).join('')}</div>`}
const fmtD=s=>{const d=new Date(s+'T00:00:00');return isNaN(d)?'未定':`${d.getMonth()+1}月${d.getDate()}日（${'日月火水木金土'[d.getDay()]}）`};
const fmtT=t=>{const d=new Date(t*1000);return`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};

/* 学ぶ */
R.learn=b=>{if(L.has(b))return lesson(b);const tab=['signs','nums'].includes(b)?b:'';const sg=seg('学ぶ',[['learn','教科書'],['learn/signs','標識図鑑'],['learn/nums','数字カード']],tab?'learn/'+tab:'learn','#');
 if(tab==='signs')return signs(sg);if(tab==='nums')return nums(sg);
 const st=stage(),nxt=LES.find(l=>!lesDone(l.id))?.id;const rows=x=>LES.filter(l=>l.ex===x).map(l=>{const d=lesDone(l.id),s=stat(unitQs(l.id,x)),b=S.v9.les[l.id]?.b;return`<a class="li" href="#learn/${l.id}"><span class="plate ${d===2?'done':d?'half':l.id===nxt?'':'off'}">${+l.id.slice(1)}</span><span><span class="t">${esc(l.t)}</span><br><span class="s">${l.min}分・問題${s.all}問${b!=null?`・確認 ${b}%`:''}</span></span>${ic('chev').replace('<svg','<svg class="chev"')}</a>`}).join('');
 const rd=LES.filter(l=>lesDone(l.id)).length;
 show('learn','学ぶ',`<div class="stack l">${sg}<div><p class="until"><b>読み終えた単元</b><span><strong class="num">${rd}</strong> / ${LES.length}</span></p>${road(pct(rd,LES.length),'教科書')}<p class="sm mut">黄は読了、緑は確認テスト8問以上。</p></div>
 <section class="stack"><h2 class="sec-h">仮免学科の範囲<small>${LES.filter(l=>l.ex==='p').length}単元・${LES.filter(l=>l.ex==='p').reduce((a,l)=>a+l.min,0)}分</small></h2><div class="list g2">${rows('p')}</div></section>
 <section class="stack"><h2 class="sec-h">本免学科で加わる範囲<small>${LES.filter(l=>l.ex==='m').length}単元・${LES.filter(l=>l.ex==='m').reduce((a,l)=>a+l.min,0)}分</small></h2>${st==='p'?'<p class="sm mut">仮免に合格してから進めば間に合う。</p>':''}<div class="list g2">${rows('m')}</div></section></div>`)};
/* 教科書：1画面に1項目。見出しごとに区切り、下のボタン・横スワイプ・矢印キーで進む */
const pagesOf=l=>{const P=[];let c=null,h=0;l.b.forEach(b=>{if(b[0]==='h'){c={t:b[1].replace(/\*\*/g,''),b:[],h:++h};P.push(c)}else if(b[0]==='trap')P.push({t:'間違えやすいところ',b:[b],h,trap:1});else{if(!c){c={t:'要点',b:[],h:0};P.push(c)}c.b.push(b)}});return P};
let pg=0,lesId='',rdGo=0,aka=false;const rdAll=()=>{try{return localStorage.getItem('dls_read')==='a'}catch(e){return false}};
function lesson(id){const l=L.get(id),i=LES.indexOf(l),nx=LES[i+1],P=pagesOf(l),qs=unitQs(id,'m'),d=lesDone(id),b=S.v9.les[id]?.b,all=rdAll();
 if(lesId!==id){lesId=id;pg=0}if(rdGo){pg=Math.max(0,P.findIndex(p=>p.h===rdGo));rdGo=0}pg=Math.min(pg,P.length-1);const last=all||pg===P.length-1;
 const goal=`<p class="goal"><span>この単元でできるようになること</span>${md(l.goal)}</p>`;
 const body=p=>p.trap?blocks(p.b):`${p.t==='要点'?'':`<h2>${esc(p.t)}</h2>`}${blocks(p.b)}`;
 show('learn',l.t,`<div class="cols rd"><article class="les ${all?'all':'one'}" id="les">${all?'':`<div class="pbar" role="group" aria-label="項目">${P.map((p,k)=>`<button data-a="pgto" data-v="${k}" class="${k<pg?'pd':k===pg?'cu':''}" aria-label="${k+1}. ${esc(p.t)}" ${k===pg?'aria-current="step"':''}></button>`).join('')}</div>`}
 ${all?goal+P.map((p,k)=>`<section class="pg" id="pg${k}">${body(p)}</section>`).join(''):`<section class="pg" id="pg${pg}">${pg?'':goal}${body(P[pg])}</section>`}<div class="dk in" id="rdin"></div></article>
 <aside class="side wide"><div class="card toc"><h2>この単元</h2>${P.map((p,k)=>`<button data-a="pgto" data-v="${k}" class="${!all&&k===pg?'on':''}">${esc(p.t)}</button>`).join('')}<button class="lk" data-a="rdmode">${all?'1項目ずつ読む':'全部を続けて表示する'}</button></div>
 <div class="card"><p class="row">${d?'<span class="tag ok">読了</span>':`<span class="tag">${l.min}分</span>`}${b!=null?`<span class="tag ${b>=80?'ok':'warn'}">確認テスト ${b}%</span>`:''}</p><div class="stack" style="gap:10px;margin-top:14px"><button class="btn pri" data-a="lescheck" data-v="${id}">確認テスト ${Math.min(10,qs.length)}問</button>${nx?`<a class="btn" href="#learn/${nx.id}">次の単元</a>`:''}</div><p class="sm mut" style="margin-top:14px"><kbd>←</kbd> <kbd>→</kbd> 移動　<kbd>R</kbd> 赤シート</p></div></aside></div>`,'#learn');
 document.body.classList.add('read-on');document.body.classList.toggle('aka',aka);
 $('#top').innerHTML=`<a class="ib" href="#learn" aria-label="教科書の一覧へ">${ic('back')}</a><h1>${esc(l.t)}</h1>${all?'':`<span class="pn num">${pg+1}<small> / ${P.length}</small></span>`}<button class="btn sml rm" data-a="rdmode">${all?'1項目ずつ':'全部表示'}</button><button class="ib wide" data-a="theme" aria-label="ライト・ダークを切り替える">${ic(isDark()?'sun':'moon')}</button>`;
 const D=`<div class="rdock">${all?'':`<button class="btn sq" data-a="pg" data-v="-1" ${pg?'':'disabled'} aria-label="前の項目">${ic('back')}</button>`}<button class="btn akb" data-a="aka" aria-pressed="${aka}"><i></i>赤シート</button>${last?`<button class="btn pri" data-a="lescheck" data-v="${id}">テスト ${Math.min(10,qs.length)}問</button>`:`<button class="btn pri" data-a="pg" data-v="1">次へ</button>`}</div>${last&&nx?`<button class="lk ct" data-a="lesnext" data-v="${nx.id}">テストはあとで。次の単元へ</button>`:''}`;
 const wd=wide.matches;$('#dock').hidden=wd;$('#dock').innerHTML=wd?'':`<div>${D}</div>`;$('#rdin').innerHTML=wd?D:'';
 if(!all&&(pg||S.v9.rd?.u===id)){const h=P[pg].h||(pg?1:0),r0=S.v9.rd;if(!r0||r0.u!==id||r0.h!==h){S.v9.rd={u:id,h,t:Date.now()};save()}}}
function pageTo(k){const P=pagesOf(L.get(lesId));if(rdAll()){const e=$('#pg'+k);if(e)scrollTo({top:e.getBoundingClientRect().top+scrollY-76,behavior:'smooth'});return}if(k<0||k>=P.length)return;pg=k;render(true);scrollTo(0,0);$('#pg'+pg).classList.add('inn')}
const reading=()=>/^learn\/u/.test(cur);
let tx=null;document.addEventListener('touchstart',e=>{tx=reading()&&!rdAll()&&e.touches.length===1&&!$('#sheet').open&&e.target.closest('#les')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!tx)return;const t=e.changedTouches[0],dx=t.clientX-tx[0],dy=t.clientY-tx[1];tx=null;if(Math.abs(dx)>64&&Math.abs(dy)<Math.abs(dx)*.5)pageTo(pg+(dx<0?1:-1))},{passive:true});
document.addEventListener('keydown',e=>{if(!reading()||e.metaKey||e.ctrlKey||e.altKey||$('#sheet').open)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pageTo(pg+(e.key==='ArrowRight'?1:-1))}else if(e.key==='r'||e.key==='R')A.aka()});
const markRead=id=>{const o=S.v9.les[id]||{};S.v9.les[id]={...o,r:nowS()};save()};
function signs(sg){const cats=['すべて','規制','指示','警戒','補助','標示'];const all=[...SIGNS,...MARKS];
 show('learn','学ぶ',`<div class="stack">${sg}<div class="card"><h2>標識クイズ</h2><p class="sm mut" style="margin-bottom:14px">図を見て意味を選ぶ。間違えたものは復習に入る。</p><div class="row"><button class="btn pri" data-a="signquiz" data-v="10">10問</button><button class="btn" data-a="signquiz" data-v="20">20問</button><button class="btn" data-a="signquiz" data-v="999">全${all.length}枚</button></div></div>
 ${seg('cat',cats.map(c=>[c,c]),ui.cat)}<label class="f"><span class="mut">名前で探す</span><input type="search" id="sq" value="${esc(ui.word)}" placeholder="例：追越し" autocomplete="off"></label><div class="signs" id="sgrid"></div><p class="sm mut">標識の図：Wikimedia Commons（パブリックドメイン）。標示の図：自作。</p></div>`);signGrid()}
function signGrid(){const w=ui.word.trim();const a=[...SIGNS,...MARKS].filter(s=>(ui.cat==='すべて'||s.cat===ui.cat)&&(!w||(s.n+s.m).includes(w)));$('#sgrid').innerHTML=a.map(s=>signCard(s)).join('')||'<p class="mut">見つかりません。言葉を短くしてみてください。</p>'}
function nums(sg){const x=stage();if(!ui.deck){const d=dayNo();const pool=NUMS.filter(n=>x==='m'||n.x==='p');const rank=n=>{const p=S.v9.qp[n.id];return!p?1:!p[3]?0:p[5]&&p[5]<=d?0.5:3};ui.deck=pool.map(n=>[rank(n)+Math.random()*.4,n]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);ui.card=0;ui.flip=false}
 const n=ui.deck[ui.card],known=ui.deck.filter(n=>S.v9.qp[n.id]?.[3]).length;
 show('learn','学ぶ',`<div class="stack">${sg}<div class="qh"><div class="p">${bar(pct(known,ui.deck.length),'ok')}</div><span class="num sm">覚えた ${known} / ${ui.deck.length}</span></div><div class="cols"><div class="stack">
 ${n?`<button class="flip" data-a="flip" aria-live="polite"><span class="h">${esc(L.get(n.u).t)}</span><span class="q">${esc(n.q)}</span>${ui.flip?`<span class="a">${esc(n.a)}</span>${n.s?`<span class="h">${esc(n.s)}</span>`:''}`:'<span class="h">答えを思い浮かべてからタップ</span>'}</button>
 ${ui.flip?`<div class="nx"><button class="btn big" data-a="card" data-v="0">まだ</button><button class="btn pri big" data-a="card" data-v="1">覚えた</button></div>`:`<button class="btn pri big" data-a="flip">答えを見る</button>`}<p class="sm mut">${ui.card+1}枚目 / ${ui.deck.length}枚</p>`:`<div class="card"><h2>ひと回り終わりました</h2><p style="margin-bottom:14px">「まだ」にした数字は、次に開いたとき先頭に出る。</p><button class="btn pri" data-a="redeck">もう一度回す</button></div>`}</div><aside class="side wide"><div class="card"><h2>覚えた数字</h2>${(k=>k.length?k.map(n=>`<div class="nl"><span>${esc(n.q)}</span><b>${esc(n.a)}</b></div>`).join(''):'<p class="mut sm">「覚えた」にした数字がここに並ぶ。</p>')(ui.deck.filter(n=>S.v9.qp[n.id]?.[3]).slice(0,14))}</div></aside></div></div>`)}

const weakUnits=x=>unitsFor(x).map(l=>[l,stat(unitQs(l.id,x))]).filter(a=>a[1].n>=5&&a[1].acc<90).sort((a,b)=>a[1].acc-b[1].acc).slice(0,6);
const weakCard=weak=>`<div class="card"><h2>弱い分野</h2>${weak.length?weak.map(([l,s])=>`<div style="margin:12px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><a href="#learn/${l.id}" style="font-weight:700;min-width:0">${esc(l.t)}</a><span class="num sm">${s.acc}%</span></div>${bar(s.acc)}</div>`).join('')+`<button class="btn pri" data-a="weak" style="margin-top:8px">弱い分野から20問</button>`:'<p class="mut">1分野で5問以上解くと、正答率の低い順に出る。</p>'}</div>`;
const logRow=l=>`<div class="li"><span class="plate ${l.pass?'done':l.pass===false?'half':'off'}" style="font-size:.84rem">${pct(l.pts,l.max)}</span><span><span class="t">${esc(l.t)}</span><br><span class="s">${fmtT(l.at)}・${l.pts} / ${l.max}${l.sec?`・${Math.floor(l.sec/60)}分${l.sec%60}秒`:''}</span></span>${l.pass!=null?`<span class="tag ${l.pass?'ok':'bad'}">${l.pass?'合格':'不合格'}</span>`:'<span></span>'}</div>`;
/* 解く */
R.solve=b=>{const x=scope(),tab=['unit','exam','log'].includes(b)?b:'';const sg=seg('解く',[['solve','おすすめ'],['solve/unit','分野別'],['solve/exam','模試・セット'],['solve/log','記録']],tab?'solve/'+tab:'solve','#');
 const sc=`<div class="scp"><span>範囲</span>${seg('scope',[['p','仮免'],['m','本免']],x)}</div>`;let h='';
 if(tab==='unit'){h=`${sc}<div class="card"><div class="stack" style="gap:12px">${seg('cnt',[['10','10問'],['20','20問'],['999','全部']],String(ui.cnt))}${seg('lv',[['all','すべての問題'],['2','実戦レベルだけ']],ui.lv)}</div></div>`;
  const chs=[...new Set(unitsFor(x).map(l=>l.ch))].sort((a,b)=>a-b);
  h+=chs.map(c=>`<section class="stack" style="gap:10px"><h2 class="sec-h">${CHN[c]}</h2><div class="list g2">${unitsFor(x).filter(l=>l.ch===c).map(l=>{const s=stat(unitQs(l.id,x));const p=pct(s.ok,s.all);return`<button class="li" data-a="unit" data-v="${l.id}"><span class="plate ${p>=90?'done':s.n?'half':'off'}">${+l.id.slice(1)}</span><span><span class="t">${esc(l.t)}</span><br><span class="s">${s.n?`${s.ok} / ${s.all}問が定着・正答率${s.acc}%`:`${s.all}問・まだ解いていない`}</span></span>${ic('chev').replace('<svg','<svg class="chev"')}</button>`}).join('')}</div></section>`).join('')}
 else if(tab==='exam'){const best=s=>{const a=S.v9.log.filter(l=>l.s===s);return a.length?{n:a.length,b:Math.max(...a.map(l=>pct(l.pts,l.max))),p:a.some(l=>l.exam&&l.pass)}:null};
  h=`${sc}${judgeCard(x)}<div class="card"><h2>${x==='p'?'仮免 本番模試':'本免 本番模試'}</h2><p class="sm mut" style="margin-bottom:14px">${x==='p'?'50問・30分・45点以上で合格':'文章90問＋危険予測5問・50分・90点以上で合格'}。出題割合は警察庁の基準どおり。解いた回数が少ない問題から出る。先に下のセットを使い切るほうが、実力を正しく測れる。</p><button class="btn pri big" data-a="mock" data-v="${x}">模試を始める</button></div>
  <h2 class="sec-h">RMSセット<small>${x==='p'?'12回分':'8回分'}</small></h2>${seg('exam',[['1','本番形式（時間制限）'],['0','1問ずつ解説']],ui.exam?'1':'0')}<div class="list g2">${SETS.filter(s=>s[0]===x).map(s=>{const b=best(s),qs=setQs(s),nq=qs.filter(q=>!qp(q.id)).length;return`<button class="li" data-a="set" data-v="${s}"><span class="plate ${b?b.p?'done':'half':'off'}">${+s.slice(1)}</span><span><span class="t">${setName(s)}</span><br><span class="s">${b?`最高 ${b.b}%・${b.n}回`:`${qs.length}問・初めて解く問題 ${nq}問`}</span></span>${ic('chev').replace('<svg','<svg class="chev"')}</button>`}).join('')}
  ${x==='p'?`<button class="li" data-a="set" data-v="s"><span class="plate off">標</span><span><span class="t">標識・標示 52問</span><br><span class="s">1問ずつ解説</span></span>${ic('chev').replace('<svg','<svg class="chev"')}</button>`:''}</div>`}
 else if(tab==='log'){const lg=S.v9.log.slice().reverse(),weak=weakUnits(x);
  h=`<div class="cols rev">${weakCard(weak)}<div class="stack">
  <h2 class="sec-h">解いた記録<small>最新${Math.min(lg.length,40)}件</small></h2>${lg.length?`<div class="list">${lg.slice(0,40).map(logRow).join('')}</div>`:'<p class="mut">まだ記録がありません。</p>'}</div></div>`}
 else{const due=dueIds().length,w=wrongIds().length,u=unsureIds().length;const pool=UNIQ.filter(q=>x==='m'||q.x==='p');const un=pool.filter(q=>!qp(q.id)).length;
  const it=(a,ti,s,n,c)=>`<button class="li" data-a="${a}" ${n?'':'disabled'}><span class="plate ${n?c||'':'off'}" style="font-size:${n>999?'.7':'.86'}rem">${n>999?'999+':n}</span><span><span class="t">${ti}</span><br><span class="s">${s}</span></span>${ic('chev').replace('<svg','<svg class="chev"')}</button>`;
  const rows=[[due,it('due','今日の復習','間違えた問題は翌日・3日・7日・14日・30日後に戻ってくる',due,'half')],[w,it('wrong','間違えた問題','最後の解答が不正解のもの。正解すると外れる',w)],[u,it('unsure','自信がなかった問題','正解でも「自信なし」を付けたもの',u)],[un,it('new','まだ解いていない問題','範囲の全分野から20問',un)],[1,it('signquiz" data-v="10','標識クイズ','図を見て意味を選ぶ。10問','標')],[1,it('cards','数字カード','距離・時間・重さを1枚ずつ','数')],[x==='m'?1:0,it('haz','危険予測','イラストを見て3つの判断。5場面ずつ',x==='m'?byUnit.u34.filter(q=>q.o).length:0)]];
  h=`${sc}<div class="cols"><div class="list">${rows.filter(r=>r[0]).map(r=>r[1]).join('')}</div>
  <div class="stack">${weakCard(weakUnits(x).slice(0,3))}<div class="note"><b>答える前に、1秒だけ条件を見る。</b><br>「必ず」「すべて」「〜なら」・数字・だれが だれに。間違いの多くは、知識より読み落とし。</div>${x==='p'?'<p class="sm mut">危険予測は本免だけに出る。</p>':''}</div></div>${S.v9.log.length?`<h2 class="sec-h">直近の結果<small><a href="#solve/log">すべて見る</a></small></h2><div class="list g2">${S.v9.log.slice(-4).reverse().map(logRow).join('')}</div>`:''}`}
 show('solve','解く',`<div class="stack">${sg}${h}</div>`)};

/* 技能 */
R.skill=b=>{const t=['p','m','score','road','plan'].includes(b)?b:stage();const s=SK[t];const sg=seg('技能',[['p','仮免'],['m','本免'],['score','減点表'],['road','路上5日'],['plan','進め方']],t,'#skill/');
 let ex='';if(s.check){const n=s.check.filter(c=>S.checks[c[0]]).length;ex=`<div class="card"><h2>判断ドリル</h2><p class="sm mut" style="margin-bottom:14px">場面ごとに、どう動くかを3択で選ぶ。</p><button class="btn pri" data-a="skq" data-v="${t}">${SKQ.filter(q=>q.x===t).length}問から10問</button></div><div class="card"><h2>できるようになったこと（${n} / ${s.check.length}）</h2>${bar(pct(n,s.check.length),'ok')}<p class="sm mut" style="margin:8px 0">実車で指導者に見てもらってから付ける。</p>${s.check.map(c=>chk('checks',c[0],c[1])).join('')}</div>`}
 if(s.days){const n=[0,1,2,3,4].filter(i=>S.roadDone[i]).length;ex=`<div class="card"><h2>練習の記録（${n} / 5日）</h2>${road(n*20,'路上練習')}${s.days.map(([a,c],i)=>`<div style="border-top:1px solid var(--line);padding:14px 0">${chk('roadDone',i,`<b>${i+1}日目：${esc(a)}</b><br><span class="sm mut">${esc(c)}</span>`,true)}<label class="f" style="padding-left:40px">練習した日<input type="date" data-d="roadDates" data-k="${i}" value="${esc(S.roadDates[i]||'')}"></label></div>`).join('')}</div>`}
 show('skill','技能',`<div class="stack">${sg}<div class="${ex?'cols':''}"><div class="les skl"><div><h1 style="font-size:1.5rem">${esc(s.t)}</h1>${s.sub?`<p class="sm mut">${esc(s.sub)}</p>`:''}</div>${blocks(s.b)}</div>${ex?`<aside class="side stack">${ex}</aside>`:''}</div><p class="sm mut">画面で身につくのは手順と判断まで。車両感覚は実車で練習する。</p></div>`)};
const chk=(g,k,label,html)=>`<label class="ck"><input type="checkbox" data-c="${g}" data-k="${k}" ${S[g][k]?'checked':''}><span>${html?label:esc(label)}</span></label>`;

/* 手続き */
R.proc=b=>{const P=window.DLS_PROC,i=+b;const sg=seg('手続き',[['','道のり'],...P.map((p,j)=>['/'+j,['持ち物','費用','即日交付','講習','連絡先'][j]])],P[i]&&b!==undefined?'/'+i:'','#proc');
 let h;if(P[i]&&b!==undefined){const p=P[i];h=`<div class="les skl"><h1 style="font-size:1.5rem">${esc(p.t)}</h1>${blocks(p.b)}</div>${(p.tels||[]).map(tel).join('')}${p.tel?tel(p.tel):''}${p.link?`<a class="btn" href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>`:''}${p.checks?`<div class="card"><h2>申し込む前に確認</h2>${p.checks.map(c=>chk('checks',c[0],c[1])).join('')}</div>`:''}`}
 else{const D=dates(),all=window.DLS_ROAD.flatMap(r=>r.items),n=all.filter(([k])=>S.konosuPlanChecks[k]).length;const now=window.DLS_ROAD.find(r=>r.items.some(([k])=>!S.konosuPlanChecks[k]));
  h=`<div class="cols rev"><div class="side stack"><div class="card"><h2>免許取得の目標　${fmtD(D.targetDate)}</h2>${road(pct(n,all.length),'取得まで')}<p class="sm mut" style="margin:8px 0 12px">${n} / ${all.length}項目・${late(D.targetDate)?`<b class="over">目標日を${late(D.targetDate)}</b>`:`あと${daysTo(D.targetDate)}日`}</p><label class="f">目標日を変える<input type="date" data-d="konosuPlanDates" data-k="targetDate" value="${D.targetDate}"></label></div>
  <div class="note">${(m=>m===11||(m===0&&new Date().getDate()<4))(new Date().getMonth())?'<b>12月29日〜1月3日は試験場が休み。</b>':''}仮免学科の予約は混み合うと案内されている。学科の仕上がりが見えたら、先に枠を取る。</div>
  </div><div>${window.DLS_ROAD.map((r,j)=>{const dn=r.items.every(([k])=>S.konosuPlanChecks[k]);return`<div class="st ${r===now?'now':''}"><span class="plate ${dn?'done':r===now?'':'off'}">${dn?ic('check',3):j+1}</span><div><h2>${esc(r.t)}</h2><div class="due"><label>目標 <input type="date" data-d="konosuPlanDates" data-k="${r.due}" value="${D[r.due]}" aria-label="${esc(r.t)}の目標日"></label>${!dn&&late(D[r.due])?`<b class="over">${late(D[r.due])}</b>`:''}${r.fee?`<span class="tag">${r.fee}</span>`:''}</div>${r.items.map(([k,t])=>chk('konosuPlanChecks',k,t)).join('')}${r===now?`<ul class="stack sm" style="gap:8px;margin:6px 0 12px;color:var(--ink2)">${r.b.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:`<details><summary class="sm mut" style="min-height:40px;cursor:pointer;padding:8px 0">内容を見る</summary><ul class="stack sm" style="gap:8px;color:var(--ink2)">${r.b.map(x=>`<li>${md(x)}</li>`).join('')}</ul></details>`}<div class="row">${r.link?`<a class="btn sml pri" href="${r.link[0]}" target="_blank" rel="noopener">${esc(r.link[1])}</a>`:''}${r.go?`<a class="btn sml" href="${r.go[0]}">${esc(r.go[1])}</a>`:''}${r.tel?`<a class="btn sml" href="tel:${r.tel[0].replace(/-/g,'')}">${ic('tel')}${r.tel[0]}</a>`:''}</div></div></div>`}).join('')}</div></div>`}
 show('proc','手続き',`<div class="stack">${sg}${h}<details class="d"><summary>出典</summary><div><ul class="stack sm" style="gap:10px">${window.DLS_SRC.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></div></details></div>`)};
const tel=([n,t])=>`<a class="btn" style="justify-content:flex-start" href="tel:${n.replace(/-/g,'')}">${ic('tel')}<span style="text-align:left">${esc(t)}<br><span class="num">${n}</span></span></a>`;

/* 設定 */
R.settings=()=>{const t=localStorage.getItem('dls_theme')||'system',z=localStorage.getItem('dls_size')||'m';
 show('','設定',`<div class="setg"><div class="card"><h2>表示</h2><div class="stack" style="gap:14px"><div><p class="sm mut" style="margin-bottom:6px">明るさ</p>${seg('thm',[['system','端末に合わせる'],['light','ライト'],['dark','ダーク']],t)}</div><div><p class="sm mut" style="margin-bottom:6px">文字の大きさ</p>${seg('size',[['s','小さい'],['m','標準'],['l','大きい']],z)}</div></div></div>
 <div class="card" id="syncbox"></div>
 <div class="card"><h2>コントローラー・キーボード</h2><p class="sm mut" style="margin-bottom:10px" id="padst">${padName?'接続中：'+esc(padName):'コントローラーは、ボタンを1回押すと認識する。'}</p><div class="tw pad"><table><thead><tr><th>操作</th><th>コントローラー</th><th>キーボード</th></tr></thead><tbody><tr><td>○ / ×</td><td data-h="コントローラー"><span>十字キー 左 / 右</span></td><td data-h="キーボード"><span>← / →</span></td></tr><tr><td>決定・次の問題</td><td data-h="コントローラー"><span>A</span></td><td data-h="キーボード"><span>Enter</span></td></tr><tr><td>自信なし</td><td data-h="コントローラー"><span>Y</span></td><td data-h="キーボード"><span>U</span></td></tr><tr><td>戻る・中断</td><td data-h="コントローラー"><span>B</span></td><td data-h="キーボード"><span>Esc</span></td></tr><tr><td>前 / 次（問題・タブ）</td><td data-h="コントローラー"><span>LB / RB</span></td><td data-h="キーボード"><span>[ / ]</span></td></tr><tr><td>項目を移動</td><td data-h="コントローラー"><span>十字キー 上 / 下</span></td><td data-h="キーボード"><span>Tab</span></td></tr><tr><td>スクロール</td><td data-h="コントローラー"><span>右スティック・LT / RT</span></td><td data-h="キーボード"><span>↑ / ↓</span></td></tr></tbody></table></div></div>
 <div class="card"><h2>記録のバックアップ</h2><p class="sm mut" style="margin-bottom:14px">学習記録をファイルに書き出す。読み込むと、いまの記録と統合する（消えない）。</p><div class="row"><button class="btn sml" data-a="export">書き出す</button><button class="btn sml" data-a="import">読み込む</button><input type="file" id="impf" accept=".json,application/json" hidden></div></div>
 <div class="card"><h2>この教材について</h2><p class="sm" style="color:var(--ink2)">バージョン ${VER}。教科書は警察庁「交通の方法に関する教則」2026年11月版と、2026年9月の速度改正に対応。問題は${BANK.length.toLocaleString()}問（同じ文を除くと${UNIQ.length.toLocaleString()}問）。RMSセットは提供資料の演習問題で、本試験の過去問ではない。</p></div></div>`,'#home');if(window.DLS_SYNC)window.DLS_SYNC.box($('#syncbox'))};
const isDark=()=>{const t=document.documentElement.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
function setTheme(t){try{t==='system'?localStorage.removeItem('dls_theme'):localStorage.setItem('dls_theme',t)}catch(e){}const r=document.documentElement;t==='system'?r.removeAttribute('data-theme'):r.setAttribute('data-theme',t);tcol()}
function tcol(){$('meta[name=theme-color]').content=isDark()?'#0f1215':'#f4f5f7'}

/* ---------- 出題 ---------- */
const rnd=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function seeded(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}}
/* save：模試セットのまだ解いていない問題を後回しにする重み。セットを初見のまま残し、模試の点を実力どおりに測るため */
const inSet=q=>/^[pm]\d\d$/.test(q.s||'');
function pickQ(pool,n,save=0){const d=dayNo();const sc=q=>{const p=qp(q.id);return(!p?(q.l===2?1:1.35)+(inSet(q)?save:0):!p[3]||p[6]?.6:p[5]&&p[5]<=d?1.2:3+p[2])+Math.random()*.9};return pool.map(q=>[sc(q),q]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1].id)}
function start(o){if(!o.ids.length)return toast('この条件の問題がありません');park();S.v9.sess={id:uid(),t:Date.now(),i:0,a:{},f:{},sec:0,...o};save();if(location.hash==='#q')render();else location.hash='#q'}
function startUnit(u,n,check){const x=check&&L.get(u).ex==='m'?'m':check?'p':scope();let pool=unitQs(u,x);if(!check&&ui.lv==='2')pool=pool.filter(q=>q.l===2);if(!pool.length)return toast('この条件の問題がありません');if(check)markRead(u);start({kind:check?'check':'unit',unit:u,title:L.get(u).t,ids:pickQ(pool,n,check?6:1.2)})}
function startSet(s,exam){const e=exam&&s!=='s';start({kind:'set',s,exam:e?1:0,mock:e?1:0,limit:e?(s[0]==='p'?1800:3000):0,title:setName(s),ids:setQs(s).map(q=>q.id)})}
function startMock(x){const low=(pool,n)=>pool.map(q=>{const p=qp(q.id);return[(p?2*p[0]-(p[3]?0:.5):inSet(q)?1:0)+Math.random()*.9,q.id]}).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1]);let ids=[];for(const[c,n]of Object.entries(QUOTA[x]))ids.push(...low(UNIQ.filter(q=>!q.o&&q.c===+c&&(x==='m'||q.x==='p')&&(q.l===2||+c===6||+c===11)),n));ids=rnd(ids);if(x==='m')ids.push(...low(byUnit.u34.filter(q=>q.o),5));start({kind:'mock',x,exam:1,mock:1,limit:x==='p'?1800:3000,title:(x==='p'?'仮免':'本免')+' 本番模試',ids})}
const startSigns=n=>{const a=[...SIGNS.map(s=>'sg-'+s.id),...MARKS.map(s=>'mk-'+s.id)].filter(id=>{const s=Q.get(id).sign;return ui.cat==='すべて'||s.cat===ui.cat});start({kind:'sign',title:'標識クイズ',ids:pickQ(a.map(id=>Q.get(id)),n)})};
function optsOf(ses,q){ // 標識クイズの4択 / 技能の3択を、同じ並びで再現できるように作る
 const r=seeded(ses.id+q.id),sh=a=>a.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
 if(q.sign){const same=(q.id[0]==='m'?MARKS:SIGNS).filter(s=>s.id!==q.sign.id&&s.n!==q.sign.n);const near=sh(same.filter(s=>s.cat===q.sign.cat)),oth=sh(same.filter(s=>s.cat!==q.sign.cat));return sh([[q.sign.n,1],...[...near,...oth].slice(0,3).map(s=>[s.n,0])])}
 return sh(q.opts.map((t,i)=>[t,i===q.a?1:0]))}
const okOf=(ses,q,v)=>v==null?false:q.o?q.o.every((o,j)=>v[j]===o[1]):q.mc?!!optsOf(ses,q)[v]?.[1]:v===q.a;
const answered=(q,v)=>q.o?Array.isArray(v)&&q.o.every((_,j)=>v[j]===0||v[j]===1):v!=null;

const wide=matchMedia('(min-width:1100px)');wide.addEventListener('change',()=>{if(cur==='q')R.q();else if(reading())render(true)});
let tick=null,last=0;
function stopTimer(){if(tick){clearInterval(tick);tick=null;const s=S.v9.sess;if(s&&!s.end)save()}}
function runTimer(){if(tick)return;last=Date.now();tick=setInterval(()=>{const s=S.v9.sess;if(!s||s.end)return stopTimer();const n=Date.now();if(!document.hidden||s.mock)s.sec+=(n-last)/1000;last=n;const e=$('#tm');if(e){const r=s.limit?Math.max(0,s.limit-s.sec):s.sec;e.textContent=`${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')}`;e.classList.toggle('low',!!s.limit&&r<300)}if(s.limit&&s.sec>=s.limit){toast('時間になりました');finish()}},500)}

/* 答えたあと、正誤を分ける語（必ず・だけ・数字など）に黄色の印を付ける */
const KEYW=/必ず|常に|すべて|全て|だけ|のみ|いつでも|どんな|いかなる|一切|絶対に|どちらも|(?:[0-9０-９.．,，]+|[一二三四五六七八九十]+)\s?(?:メートル|ｍ|m(?![a-z])|km\/[hｈ]|Km\/h|キロメートル(?:毎時)?|キログラム|kg|時間|分|秒|歳|年|か月|人|cc|ｃｃ|回|つ)(?:以上|以下|以内|未満|超)?|以上|以下|以内|未満|超える/g;
const mk=t=>esc(t).replace(KEYW,'<mark>$&</mark>');
R.q=()=>{const s=S.v9.sess;if(!s||s.end||!s.ids?.length)return go('#home');s.ids=s.ids.filter(id=>Q.has(id));s.i=Math.min(s.i,s.ids.length-1);
 const id=s.ids[s.i],q=Q.get(id),v=s.a[s.i],done=!s.mock&&s.g&&s.g[s.i]!=null;
 document.body.classList.add('quiz-on');nav('solve');
 $('#top').innerHTML=`<button class="ib" data-a="pause" aria-label="中断する">${ic('close')}</button><h1>${esc(s.title)}</h1>${s.mock?`<button class="ib" data-a="flag" aria-pressed="${!!s.f[s.i]}" aria-label="あとで見直す" style="${s.f[s.i]?'background:var(--yel);color:#1a1400;border-color:transparent':''}">${ic('flag')}</button><button class="btn sml" data-a="map">一覧</button>`:`<button class="ib" data-a="theme" aria-label="ライト・ダークを切り替える">${ic(isDark()?'sun':'moon')}</button>`}`;
 const n=s.ids.length,cnt=s.mock?Object.keys(s.a).filter(k=>answered(Q.get(s.ids[k]),s.a[k])).length:Object.keys(s.g||{}).length;
 const wd=wide.matches;let h=`<div class="qh"><span class="num">${s.i+1} / ${n}</span><div class="p">${bar(pct(cnt,n))}</div><span class="num tm" id="tm">${s.limit?'':''}</span></div><div class="${wd?'cols q':''}"><div class="qbox">`;
 const u=L.get(q.u);let fb='';if(!s.mock)h+=`<div class="qmeta">${u?`<span class="tag">${esc(u.t)}</span>`:''}${q.s&&/^[pm]/.test(q.s)&&s.kind!=='set'?`<span class="tag">${setName(q.s)}・${q.n}</span>`:''}${(()=>{const p=qp(id);return p&&!done?`<span class="tag ${p[3]?'ok':'bad'}">前回 ${p[3]?'正解':'不正解'}</span>`:''})()}</div>`;
 h+=figOf(q);
 if(q.o)h+=`<p class="qt">${esc(q.q)}</p>`+q.o.map((o,j)=>`<div class="hz"><p><b>(${j+1})</b> ${esc(o[0])}</p><div class="mini">${[1,0].map(w=>`<button data-a="hz" data-j="${j}" data-v="${w}" aria-pressed="${!!v&&v[j]===w}" aria-label="(${j+1}) ${w?'正しい':'誤り'}" ${done?'disabled':''}>${ic(w?'o':'x',3)}</button>`).join('')}</div>${done?`<p class="ex"><b style="color:var(--${v[j]===o[1]?'ok':'bad'})">${v[j]===o[1]?'正解':'不正解'}（答えは${o[1]?'○':'×'}）</b>　${esc(o[2])}</p>`:''}</div>`).join('');
 else if(q.mc){h+=`<p class="qt">${q.sign?(q.id[0]==='m'?'この標示の名前はどれか。':'この標識の名前はどれか。'):esc(q.q)}</p><div class="opts">${optsOf(s,q).map((o,j)=>`<button class="op ${done?(o[1]?'ok':v===j?'ng':''):''}" data-a="opt" data-v="${j}" ${done?'disabled':''}><i>${done&&o[1]?'○':done&&v===j?'×':j+1}</i><span>${esc(o[0])}</span></button>`).join('')}</div>`}
 else{const m=done?mk(q.q):esc(q.q);h+=`<p class="qt">${m}</p>${done&&m.includes('<mark>')?'<p class="mkn"><mark>黄色</mark>は、数字や「必ず」など見落としやすい語</p>':''}`}
 if(done){const ok=s.g[s.i]===1;fb=`<div class="fb ${ok?'ok':'ng'}" id="fb"><p class="r">${ic(ok?'o':'x',3)}${ok?'正解':'不正解'}${!q.o&&!q.mc?`<span class="an">答えは ${q.a?'○':'×'}</span>`:''}</p>${q.o?'':q.sign?`<p><b>${esc(q.sign.n)}</b>：${md(q.sign.m)}${q.sign.t?'　'+md(q.sign.t):''}</p>`:`<p>${esc(q.e.replace(/^(正しい|誤り)。/,''))}</p>`}${u?`<button class="lk" data-a="peek" data-v="${u.id}">教科書「${esc(u.t)}」を見る</button>`:''}</div>`}
 const D=`<div>${dock(s,q,v,done)}</div>`,dk=$('#dock');
 $('#main').innerHTML=wd?h+`<div class="dk in">${D}</div></div><aside class="side stack">${fb}<div class="card"><h2>この回の問題</h2>${qmap(s)}${s.mock?'<p class="sm mut" style="margin-top:10px">黄色の線は見直しの印</p>':''}</div></aside></div>`:h+fb+'</div></div>';
 dk.hidden=wd;dk.innerHTML=wd?'':D;runTimer();document.title=`${s.i+1}/${n} ${s.title}`};
const figOf=q=>q.sign?`<div class="qfig">${q.sign.svg?q.sign.svg:`<img class="zoom" src="${esc(q.sign.img)}" alt="標識" referrerpolicy="no-referrer">`}</div>`:q.svg?`<div class="qfig">${q.svg}</div>`:q.f?`<div class="qfig">${q.f.map(f=>`<img class="zoom" src="${/^https?:/.test(f)?f:'./assets/rms/'+esc(f)}" alt="問題の図" referrerpolicy="no-referrer">`).join('')}</div>`:'';
function dock(s,q,v,done){const lastQ=s.i===s.ids.length-1;
 if(done){const ok=s.g[s.i]===1,un=s.uq&&s.uq[s.i];return`<div class="nx">${ok?`<button class="btn" data-a="uns" aria-pressed="${!!un}" style="${un?'background:var(--warn-sf);color:var(--warn);border-color:transparent':''}">${un?'自信なし ✓':'自信なし'}</button>`:''}<button class="btn pri" data-a="next">${lastQ?'結果を見る':'次の問題'}</button></div>`}
 const mv=s.mock?`<div class="nx" style="margin-top:10px"><button class="btn sml" data-a="prev" ${s.i?'':'disabled'}>前へ</button><button class="btn sml ${lastQ?'pri':''}" data-a="next" style="min-height:44px;flex:1">${lastQ?'採点へ':'次へ'}</button></div>`:'';
 if(q.o)return s.mock?mv:`<button class="btn pri big" data-a="judge" ${answered(q,v)?'':'disabled'}>答え合わせ</button>`;
 if(q.mc)return mv||'<p class="sm mut" style="text-align:center;padding:8px">選ぶとすぐに答えが出る</p>';
 return`<div class="ox">${[1,0].map(w=>`<button data-a="ans" data-v="${w}" aria-pressed="${v===w}">${ic(w?'o':'x',2.600)}<span>${w?'正しい':'誤り'}</span></button>`).join('')}</div>${mv}`}
function answer(v){const s=S.v9.sess,q=Q.get(s.ids[s.i]);if(!s||s.end||(!s.mock&&s.g&&s.g[s.i]!=null))return;s.a[s.i]=v;s.t=Date.now();
 if(s.mock){save();if(!q.o&&s.i<s.ids.length-1){s.i++;render(true);scrollTo(0,0)}else render(true);return}
 judge(q)}
function judge(q){const s=S.v9.sess;const ok=okOf(s,q,s.a[s.i]);s.g=s.g||{};s.g[s.i]=ok?1:0;record(q.id,ok,false);save();render(true);const f=$('#fb');if(f&&!wide.matches&&f.getBoundingClientRect().bottom>innerHeight-150)f.scrollIntoView({block:'center',behavior:'smooth'})}
function step(d){const s=S.v9.sess;if(!s)return;if(s.i+d>=s.ids.length){if(s.mock||s.ids.some((id,i)=>!s.g||s.g[i]==null))return confirmEnd();return finish()}s.i=Math.max(0,s.i+d);s.t=Date.now();save();render(true);scrollTo(0,0)}
function confirmEnd(){const s=S.v9.sess,un=s.ids.map((id,i)=>i).filter(i=>!answered(Q.get(s.ids[i]),s.a[i])),fl=Object.keys(s.f).filter(k=>s.f[k]);sheet('採点しますか',`<p style="margin-bottom:14px">${un.length?`まだ答えていない問題が<b>${un.length}問</b>あります。`:'すべて答えました。'}${fl.length?`見直しの印が${fl.length}問。`:''}</p>${qmap(s)}<div class="nx" style="margin-top:20px"><button class="btn" data-a="closesheet">戻る</button><button class="btn pri" data-a="finish">採点する</button></div>`)}
const qmap=s=>`<div class="qmap">${s.ids.map((id,i)=>`<button data-a="jump" data-v="${i}" class="${s.mock?(answered(Q.get(id),s.a[i])?'an':''):s.g&&s.g[i]!=null?(s.g[i]?'gok':'gng'):''} ${s.f[i]?'fl':''} ${i===s.i?'cu':''}">${i+1}</button>`).join('')}</div>`;
function finish(){const s=S.v9.sess;if(!s||s.end)return;closeSheet();stopTimer();let pts=0,max=0,c=0;const w=[],nw=s.mock?s.ids.filter(id=>!qp(id)).length:0;
 s.ids.forEach((id,i)=>{const q=Q.get(id);const ok=s.mock?okOf(s,q,s.a[i]):s.g&&s.g[i]===1;if(s.mock)record(id,ok,!!(ok&&s.f[i]));const p=s.exam&&q.o?2:1;max+=p;if(ok){pts+=p;c++}else w.push(i)});
 const need=s.exam?Math.ceil(max*.9):null;const r={id:s.id,k:s.kind==='mock'?'mock-'+s.x:s.kind,t:s.title,at:nowS(),c,n:s.ids.length,pts,max,sec:Math.round(s.sec)};if(s.s)r.s=s.s;if(s.exam){r.exam=1;r.pass=pts>=need;r.nw=nw}
 if(s.kind==='check'){const o=S.v9.les[s.unit]||{r:nowS()};S.v9.les[s.unit]={...o,b:Math.max(o.b||0,pct(c,s.ids.length))}}
 S.v9.log.push(r);S.v9.log=S.v9.log.slice(-300);res={s:clone(s),r,w,need};S.v9.sess={t:Date.now(),end:1};S.v9.ps[s.id]={id:s.id,t:Date.now(),end:1};save();location.replace('#result')}
let res=null;
R.result=()=>{if(!res)return go('#home');const{s,r,w,need}=res;const by={};s.ids.forEach((id,i)=>{const q=Q.get(id),u=L.get(q.u);if(!u)return;const k=q.u;by[k]=by[k]||[0,0];by[k][1]++;if(!w.includes(i))by[k][0]++});const wk=Object.entries(by).filter(e=>e[1][0]<e[1][1]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,5);const p=pct(r.pts,r.max);const nl=s.kind==='check'?LES[LES.indexOf(L.get(s.unit))+1]:null;
 const gl=s.exam&&r.max>=50?GOAL[r.max>=95||s.x==='m'?'m':'p']:0;
 const jx=r.max>=95||s.x==='m'?'m':'p',j=gl?ready(jx):null;
 const msg=s.exam?(r.pass?(r.pts>=gl?`目標の${gl}点を超えた。${!isFresh(r)?'':j.ok?'3回続いたので、受験してよい。':`あと${3-j.k}回続けば、受験してよい。`}`:`合格ライン${need}点は超えた。本番は緊張で数点落ちるので、${gl}点を目標にする。`):`合格まであと${need-r.pts}点。下の弱い単元を読み直してから、間違えた問題を解く。`):p===100?'全問正解。':p>=80?'間違えた問題は、明日の復習に出る。':'教科書に戻ってから、間違えた問題をもう一度。';
 show('solve','結果',`<div class="stack l"><section class="card"><div class="row"><span class="tag">${esc(r.t)}</span>${s.exam?`<span class="tag ${r.pass?'ok':'bad'}">${r.pass?'合格':'不合格'}</span>`:''}<span class="tag">${Math.floor(r.sec/60)}分${r.sec%60}秒</span></div><p class="score">${r.pts}<small> / ${r.max}${s.exam?'点':'問'}</small></p><p style="margin:8px 0 ${gl&&!isFresh(r)?6:18}px;font-weight:700">${msg}</p>${gl&&!isFresh(r)?`<p class="sm mut" style="margin-bottom:18px">この回は、解いたことのある問題が${r.n-r.nw}問あったので、受験の判定には数えない。</p>`:''}<div class="stack" style="gap:10px">${w.length?`<button class="btn pri big" data-a="retry">${ic('redo')}間違えた${w.length}問を解き直す</button>`:''}${nl?`<a class="btn ${w.length?'':'pri'} big" href="#learn/${nl.id}">次の単元へ：${esc(nl.t)}</a>`:''}<a class="btn" href="#home">ホームへ</a></div></section>
 ${wk.length&&s.kind!=='check'&&s.kind!=='sign'?`<section class="card"><h2>落とした単元</h2>${wk.map(([u,[a,b]])=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);min-height:48px"><a href="#learn/${u}" style="font-weight:700;min-width:0">${esc(L.get(u).t)}</a><span class="num" style="white-space:nowrap">${a} / ${b}</span></div>`).join('')}</section>`:''}
 ${w.length?`<section class="card"><h2>間違えた問題</h2>${w.map(i=>{const q=Q.get(s.ids[i]),v=s.a[i];return`<div class="wr"><span class="sm mut">${i+1}問目</span>${figOf(q)}${q.o?`<p>${esc(q.q)}</p>${q.o.map((o,j)=>`<p class="sm"><b style="color:var(--${v&&v[j]===o[1]?'ok':'bad'})">${o[1]?'○':'×'}</b> ${esc(o[0])}<br><span class="mut">${esc(o[2])}</span></p>`).join('')}`:q.sign?`<p><b>${esc(q.sign.n)}</b>：${md(q.sign.m)}</p>`:`<p>${esc(q.q)}</p><p class="sm" style="color:var(--ink2)"><b>答え ${q.mc?esc(q.opts[q.a]):q.a?'○':'×'}</b>${v==null?'（未解答）':''}　${esc(q.e)}</p>`}${L.has(q.u)?`<button class="lk" data-a="peek" data-v="${q.u}">教科書を見る</button>`:''}</div>`}).join('')}</section>`:''}</div>`)};

/* シート */
function sheet(t,h){const d=$('#sheet');d.innerHTML=`<div class="sh"><span>${esc(t)}</span><button class="ib" data-a="closesheet" aria-label="閉じる">${ic('close')}</button></div><div class="sb">${h}</div>`;if(!d.open)d.showModal();d.scrollTop=0}
function closeSheet(){const d=$('#sheet');if(d.open)d.close()}

/* ---------- 操作 ---------- */
const A={
 theme(){setTheme(isDark()?'light':'dark');if(cur==='q')R.q();else render(true)},thm(v){setTheme(v);render(true)},size(v){try{localStorage.setItem('dls_size',v)}catch(e){}v==='m'?document.documentElement.removeAttribute('data-size'):document.documentElement.setAttribute('data-size',v);render(true)},
 pg(v){pageTo(pg+ +v)},pgto(v){pageTo(+v)},rdmode(){try{localStorage.setItem('dls_read',rdAll()?'p':'a')}catch(e){}render(true);scrollTo(0,0)},aka(){aka=!aka;document.body.classList.toggle('aka',aka);$$('.les b.see').forEach(b=>b.classList.remove('see'));$$('[data-a=aka]').forEach(b=>b.setAttribute('aria-pressed',aka))},tp(v,b){const o=b.classList.toggle('see');b.setAttribute('aria-expanded',o)},lesnext(v){markRead(lesId);go('#learn/'+v)},today(){startNext()},step(v){startNext(v)},resume(v){resume(v)},drop(v){const x=paused().find(y=>y.id===v);sheet('途中の学習を消しますか',`<p style="margin-bottom:16px">「${esc(x?x.title:'')}」の途中の答えが消えます。答え合わせ済みの記録は残ります。</p><div class="nx"><button class="btn" data-a="closesheet">やめる</button><button class="btn bad" data-a="dropok" data-v="${v}">消す</button></div>`)},dropok(v){discard(v);closeSheet();render(true)},readon(){const r=S.v9.rd;rdGo=r.h;go('#learn/'+r.u)},
 lescheck(v){startUnit(v,10,true)},lesread(v){markRead(v);toast('読了を記録しました');render(true)},
 cards(){go('#learn/nums')},cat(v){ui.cat=v;render(true)},signquiz(v){startSigns(+v)},flip(){ui.flip=!ui.flip;render(true)},card(v){const n=ui.deck[ui.card];const id=n.id;S.v9.qp[id]=grade(S.v9.qp[id],v==='1',false,nowS());save();ui.card++;ui.flip=false;render(true)},redeck(){ui.deck=null;render(true)},
 scope(v){ui.scope=v;render(true)},cnt(v){ui.cnt=+v;render(true)},lv(v){ui.lv=v;render(true)},exam(v){ui.exam=v==='1';render(true)},
 unit(v){startUnit(v,ui.cnt)},mock(v){startMock(v)},set(v){startSet(v,ui.exam)},
 due(){start({kind:'rev',title:'今日の復習',ids:dueIds().slice(0,20)})},wrong(){start({kind:'wrong',title:'間違えた問題',ids:wrongIds().slice(0,20)})},unsure(){start({kind:'unsure',title:'自信がなかった問題',ids:unsureIds().slice(0,20)})},
 new(){const x=scope();start({kind:'new',title:'まだ解いていない問題',ids:pickQ(UNIQ.filter(q=>!q.o&&!qp(q.id)&&(x==='m'||q.x==='p')),20,6)})},
 haz(){start({kind:'haz',title:'危険予測',ids:pickQ(byUnit.u34.filter(q=>q.o),5)})},
 weak(){const x=scope();const us=unitsFor(x).map(l=>[l,stat(unitQs(l.id,x))]).filter(a=>a[1].n>=5&&a[1].acc<90).sort((a,b)=>a[1].acc-b[1].acc).slice(0,4);start({kind:'weak',title:'弱い分野',ids:rnd(us.flatMap(([l])=>pickQ(unitQs(l.id,x).filter(q=>!q.o),Math.ceil(20/us.length)))).slice(0,20)})},
 skq(v){start({kind:'skill',title:SK[v].t+' 判断ドリル',ids:pickQ(SKQ.filter(q=>q.x===v),10)})},
 ans(v){answer(+v)},opt(v){answer(+v)},hz(v,e){const s=S.v9.sess;const a=(s.a[s.i]||[]).slice();a[+e.dataset.j]=+v;s.a[s.i]=a;save(true);const y=scrollY;render(true);scrollTo(0,y)},judge(){judge(Q.get(S.v9.sess.ids[S.v9.sess.i]))},
 next(){step(1)},prev(){step(-1)},pause(){stopTimer();S.v9.sess.t=Date.now();save();toast('ここまで保存しました。ホームから再開できます');go('#home')},flag(){const s=S.v9.sess;s.f[s.i]=s.f[s.i]?0:1;save(true);render(true)},map(){confirmEnd()},jump(v){S.v9.sess.i=+v;closeSheet();save();render(true);scrollTo(0,0)},finish(){finish()},
 uns(){const s=S.v9.sess,id=canon(s.ids[s.i]);s.uq=s.uq||{};const on=!s.uq[s.i];s.uq[s.i]=on?1:0;const p=S.v9.qp[id];if(p){p[6]=on?1:0;p[4]=nowS();if(on){p[2]=0;p[5]=dayNo()+1}else{p[2]=1;p[5]=dayNo()+(p[1]<p[0]?1:10)}}save();render(true)},
 retry(){start({kind:'wrong',title:'解き直し',ids:res.w.map(i=>res.s.ids[i])})},peek(v){const l=L.get(v);sheet(l.t,`<div class="les skl">${blocks(l.b)}</div>`)},closesheet(){closeSheet()},
 export(){const b=new Blob([JSON.stringify({app:'DLS',version:VER,at:new Date().toISOString(),store:S})],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`DLS_backup_${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},import(){$('#impf').click()}
};
document.addEventListener('click',e=>{if(document.body.classList.contains('aka')&&!e.target.closest('[data-a=aka]')){const k=e.target.closest('.les b');if(k){k.classList.toggle('see');return}}const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a]){e.preventDefault();A[b.dataset.a](b.dataset.v,b);return}if(e.target.id==='sheet')closeSheet()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.c){setF(t.dataset.c,t.dataset.k,t.checked);const y=scrollY;render(true);$(`[data-c="${t.dataset.c}"][data-k="${t.dataset.k}"]`)?.focus({preventScroll:true});scrollTo(0,y)}else if(t.dataset.d){if(t.value||t.dataset.d==='roadDates')setF(t.dataset.d,t.dataset.k,t.value);const y=scrollY;render(true);scrollTo(0,y)}
 else if(t.id==='impf'&&t.files[0])t.files[0].text().then(x=>{const o=JSON.parse(x);const st=o.store||o;if(typeof st!=='object'||(!st.v9&&!st.quizHistory&&!st.konosuPlanChecks))throw 0;S=fill(merge(S,[{payload:{store:st},updated_at:o.at}]));save();toast('記録を統合しました');render(true)}).catch(()=>toast('DLSのバックアップファイルではないようです'))});
document.addEventListener('input',e=>{if(e.target.id==='sq'){ui.word=e.target.value;signGrid()}});
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.closest('.pic,.qfig')){const n=document.createElement('span');n.className='noimg';n.textContent='図を読み込めません。通信を確認してください';t.replaceWith(n)}},true);
addEventListener('scroll',()=>$('#top').classList.toggle('lift',scrollY>6),{passive:true});
addEventListener('hashchange',()=>{closeSheet();if(!location.hash.startsWith('#learn/nums'))ui.deck=null;render()});
addEventListener('pagehide',()=>{const s=S.v9.sess;if(s&&!s.end)save(true)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{tcol();if(cur!=='settings'||!$('#syncbox input'))render(true)});

/* キーボード */
const press=sel=>{const b=$(sel);if(b&&!b.disabled){b.click();return true}};
function key(k){const inQ=cur==='q'&&!$('#sheet').open;
 if(k==='back'){if($('#sheet').open)return closeSheet();if(inQ)return A.pause();if($('#top a[aria-label="戻る"]'))return press('#top a[aria-label="戻る"]');return go('#home')}
 if(inQ){const s=S.v9.sess,q=Q.get(s.ids[s.i]);if(k==='O'||k==='X')return press(`.dk [data-a=ans][data-v="${k==='O'?1:0}"]`);if(k==='ok')return press('.dk [data-a=judge]')||press('.dk .btn.pri')||press('.dk [data-a=next]');if(k==='uns')return press('.dk [data-a=uns]')||(s.mock&&press('#top [data-a=flag]'));if(k==='L')return s.mock&&press('.dk [data-a=prev]');if(k==='R')return press('.dk [data-a=next]');if(/^\d$/.test(k)&&q.mc)return press(`.op[data-v="${k-1}"]`);return}
 if(k==='L'||k==='R'){const i=TABS.findIndex(t=>cur.startsWith(t[0]));go('#'+TABS[(Math.max(0,i)+(k==='R'?1:TABS.length-1))%TABS.length][0])}}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const inQ=cur==='q'&&!$('#sheet').open;const onB=/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName);
 const m={ArrowLeft:inQ&&'O',ArrowRight:inQ&&'X',o:inQ&&'O',x:inQ&&'X',u:'uns','[':'L',']':'R',Escape:!$('#sheet').open&&(inQ||/^learn\/u/.test(cur))&&'back',Enter:inQ&&!onB&&'ok'}[e.key]||(/^[1-4]$/.test(e.key)&&inQ&&e.key);if(m){e.preventDefault();key(m)}});

/* ゲームパッド（GameSir X5 Lite など、標準配列） */
let padName='',prev={},raf=0;
function focusables(){const r=$('#sheet').open?$('#sheet'):document;return $$('a[href],button:not(:disabled),input:not([type=file]),summary',r).filter(e=>e.offsetParent!==null&&!e.classList.contains('skip'))}
function moveFocus(d){const f=focusables();if(!f.length)return;let i=f.indexOf(document.activeElement);if(i<0){const m=f.findIndex(e=>$('#main').contains(e));i=m<0?0:m-(d>0?1:0)}const n=f[(i+d+f.length)%f.length];n.focus();n.scrollIntoView({block:'nearest'})}
function poll(){const p=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean);if(!p){raf=0;return}const b=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5)),ax=p.axes||[];
 const n={A:b(0),B:b(1),X:b(2),Y:b(3),L:b(4),R:b(5),up:b(12)||ax[1]<-.6,dn:b(13)||ax[1]>.6,lf:b(14)||ax[0]<-.6,rt:b(15)||ax[0]>.6};const h=k=>n[k]&&!prev[k];const inQ=cur==='q'&&!$('#sheet').open;
 if(document.hasFocus()){
 if(h('A')){const a=document.activeElement;if(a&&a!==document.body&&a.id!=='main'&&a.matches('a,button,input,summary')&&!(inQ&&$('.dk [data-a=next]')&&!a.closest('.dk')&&!a.closest('.hz,.op')))a.click();else inQ?key('ok'):press('#main .btn.pri')}
 if(h('B'))key('back');if(h('Y'))key('uns');if(h('L'))key('L');if(h('R'))key('R');
 const tf=inQ&&$('.dk [data-a=ans]');if(h('lf'))tf?key('O'):moveFocus(-1);if(h('rt'))tf?key('X'):moveFocus(1);if(h('up'))moveFocus(-1);if(h('dn'))moveFocus(1);
 const y=(Math.abs(ax[3]||0)>.2?ax[3]*16:0)+(b(7)?14:0)-(b(6)?14:0);if(y)($('#sheet').open?$('#sheet'):window).scrollBy(0,y)}
 prev=n;raf=requestAnimationFrame(poll)}
addEventListener('gamepadconnected',e=>{padName=e.gamepad.id;const s=$('#padst');if(s)s.textContent='接続中：'+padName;if(!raf)raf=requestAnimationFrame(poll)});
addEventListener('gamepaddisconnected',()=>{padName='';toast('コントローラーが外れました')});

/* 同期モジュールへの窓口 */
window.DLS={get store(){return S},apply(rows){const inQ=cur==='q',b=S.v9.sess;S=fill(merge(S,rows));let re=false;if(inQ&&b&&!b.end){const c=S.v9.sess,e=S.v9.ps[b.id];if(e&&e.end){re=true;toast('この学習は、ほかの端末で終わりました')}else if(!c||c.end||c.id!==b.id){if(c&&!c.end&&hasAns(c))S.v9.ps[c.id]=c;S.v9.sess=b;delete S.v9.ps[b.id]}else if(c.t!==b.t)re=true}S._updatedAt=S._updatedAt||new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}const a=document.activeElement;if(re)render(true);else if(!inQ&&!$('#sheet').open&&!(a&&/INPUT/.test(a.tagName)))render(true)},merge,fill,setSync(c){syncCls=c;const d=$('#dot');if(d)d.className='dot '+c},toast,esc,ic,VER,_t:{grade,plan,finish,startMock,startSet,Q,UNIQ,okOf,dueIds}};
tcol();save(true);render();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(r=>{if(navigator.connection&&navigator.connection.saveData)return;setTimeout(()=>{const u=[...new Set([...BANK.flatMap(q=>(q.f||[]).map(f=>'./assets/rms/'+f)),...SIGNS.map(s=>s.img)])];r.active&&r.active.postMessage({warm:u})},6000)}).catch(()=>{}))}
})();
