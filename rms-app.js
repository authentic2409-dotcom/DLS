/* RMS native study center. Data is extracted from user-supplied RMS home-study PDFs. */
(function(){
'use strict';
const data=window.RMS_DATA;
if(!data||!Array.isArray(data.questions)){console.error('[RMS] question data not loaded');return;}
const all=data.questions;
const qById=new Map(all.map(q=>[q.id,q]));
const el=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeAsset=p=>typeof p==='string'&&/^assets\/rms\/[A-Za-z0-9_.-]+$/.test(p)?'./'+p:null;
let state={tab:'p',screen:'home',session:null,feedback:null};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>dateKey(new Date());
const addDays=(n)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return dateKey(d)};
function progress(){store.rmsProgress=store.rmsProgress&&typeof store.rmsProgress==='object'?store.rmsProgress:{};return store.rmsProgress;}
function sessionSave(){if(state.session){state.session.updatedAt=new Date().toISOString();store.rmsSession=state.session;}saveStore();}
function countProgress(){const p=progress(),vals=Object.values(p);return {attempted:vals.filter(x=>(x.attempts||0)>0).length,wrong:vals.filter(x=>(x.wrong||0)>0).length,due:vals.filter(x=>x.nextAt&&x.nextAt<=today()&&x.status!=='mastered').length,mastered:vals.filter(x=>x.status==='mastered').length};}
function isQuestionScorable(q){return q&&'correct'in q&&!q.referenceOnly;}
function sourceGroup(group){return group==='p'?'仮免':group==='m'?'本免':'標識・標示';}
function getQuestionsFor(group,setNo){
 let qs=all.filter(q=>group==='p'?q.group==='仮免':group==='m'?q.group==='本免':q.group==='標識・標示');
 if(group==='p')qs=qs.filter(q=>q.no.match(/^\d+$/)&&Number(q.no)>=1&&Number(q.no)<=50);
 if(group==='m')qs=qs.filter(q=>!q.referenceOnly&&(q.type==='hazard'||(q.no.match(/^\d+$/)&&Number(q.no)>=1&&Number(q.no)<=90)));
 if(group==='s')return qs.filter(isQuestionScorable);
 if(setNo)qs=qs.filter(q=>Number(q.set)===Number(setNo));
 return qs.filter(q=>isQuestionScorable(q)||q.type==='hazard');
}
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function itemProgressIds(q){return q.type==='hazard'?[1,2,3].map(n=>q.id+'#'+n):[q.id];}
function needsReview(q){const p=progress();return itemProgressIds(q).some(id=>{const r=p[id];return r&&(r.status==='review'||(r.nextAt&&r.nextAt<=today()&&r.status!=='mastered'));});}
function sortByPriority(qs){const p=progress();return qs.map(q=>{let score=0;for(const id of itemProgressIds(q)){const r=p[id];if(!r){score+=1;continue;}if(r.status==='review')score+=14;if(r.nextAt&&r.nextAt<=today()&&r.status!=='mastered')score+=10;if(r.status==='learning')score+=3;if(r.status==='mastered')score-=8;}return {q,score,rand:Math.random()};}).sort((a,b)=>b.score-a.score||a.rand-b.rand).map(x=>x.q);}
function startSession(qs,meta){
 if(!qs.length){alert('この条件に該当する問題がありません。');return;}
 if(store.rmsSession&&Array.isArray(store.rmsSession.queue)&&store.rmsSession.queue.length&&!confirm('前の演習は中断保存されています。新しい演習を始めると、保存した途中位置は置き換わります。続けますか？'))return;
 const sess={id:'rms-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),title:meta.title,mode:meta.mode,group:meta.group||'',set:meta.set||0,reference:!!meta.reference,queue:qs.map(q=>q.id),index:0,pending:null,answers:{},startedAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
 state.session=sess;state.screen='active';state.feedback=null;store.rmsSession=sess;saveStore();render();document.getElementById('rms-player').scrollIntoView({behavior:'smooth',block:'start'});
}
function startDaily(){
 const p=sortByPriority(getQuestionsFor('p').filter(q=>!q.referenceOnly)).slice(0,7);
 const s=sortByPriority(getQuestionsFor('s')).slice(0,3);
 startSession(shuffle([...p,...s]),{title:'今日の10問・仮免優先',mode:'daily',group:'mix'});
}
function startWeak(){
 const qs=all.filter(q=>isQuestionScorable(q)||q.type==='hazard');
 const filtered=sortByPriority(qs.filter(needsReview));
 startSession(filtered.slice(0,20),{title:'弱点・復習問題',mode:'weak',group:'mix'});
}
function startSet(setOverride){
 const group=state.tab,setNo=group==='s'?0:Number(setOverride||1);
 let qs=getQuestionsFor(group,setNo);
 const count=el('rms-count-select')?.value||'20';
 qs=count==='all'?shuffle(qs):shuffle(qs).slice(0,Number(count));
 const title=group==='s'?'標識・標示トレーニング':sourceGroup(group)+' SET '+String(setNo).padStart(2,'0');
 startSession(qs,{title,mode:'set',group,set:setNo});
}
function startSign(){startSession(shuffle(getQuestionsFor('s')),{title:'標識・標示 52問',mode:'sign',group:'s'});}
function startHazardAll(){
 const qs=all.filter(q=>q.group==='本免'&&q.type==='hazard').sort((a,b)=>(Number(a.set)-Number(b.set))||(Number(a.no)-Number(b.no)));
 if(qs.length!==40){alert('本免危険予測の収録数が想定と異なります：'+qs.length+'場面');return;}
 startSession(qs,{title:'本免・危険予測40場面（RMS教材）',mode:'hazard-all',group:'m'});
}
function startRoundabout(){const qs=all.filter(q=>q.group==='環状交差点'&&q.source==='RMS 仮免学科'&&isQuestionScorable(q));startSession(shuffle(qs),{title:'仮免・環状交差点 追加10問',mode:'roundabout',group:'p'});}
function startFullReference(){const qs=all.filter(q=>q.referenceOnly&&q.source==='RMS 本免学科').sort((a,b)=>String(a.no).localeCompare(String(b.no),'ja'));startSession(qs,{title:'本免・環状交差点 参考問題',mode:'reference',group:'m',reference:true});}
function getCurrent(){const id=state.session?.queue?.[state.session.index];return id?qById.get(id):null;}
function activeImages(q){const paths=q.group==='標識・標示'?(q.figureAssets||[]):(q.imageAssets||[]);return paths.map(safeAsset).filter(Boolean);}
function renderHome(){
 const p=countProgress();
 const cat=state.tab;
 const total=cat==='p'?600:cat==='m'?840:52;
 const scorable=cat==='p'?getQuestionsFor('p').length:cat==='m'?getQuestionsFor('m').length:getQuestionsFor('s').length;
 const learned=all.filter(q=>cat==='p'?(q.group==='仮免'&&q.type!=='roundabout-extra'&&/^([1-9]|[1-4][0-9]|50)$/.test(q.no)):cat==='m'?q.group==='本免':q.group==='標識・標示').reduce((sum,q)=>sum+itemProgressIds(q).filter(id=>(progress()[id]?.attempts||0)>0).length,0);
 const setCount=cat==='p'?12:cat==='m'?8:1;
 const countSelect=el('rms-count-select');if(countSelect){countSelect.innerHTML='<option value="10">10問・短時間</option><option value="20" selected>20問・標準</option><option value="all">セット全問</option>';}
 const setList=el('rms-set-list');
 if(setList){
  const cards=cat==='s'?[{no:0,title:'標識・標示 52問',qs:getQuestionsFor('s')}]:Array.from({length:setCount},(_,i)=>{const no=i+1;return {no,title:'SET '+String(no).padStart(2,'0'),qs:getQuestionsFor(cat,no)};});
  setList.innerHTML=cards.map(card=>{
   const done=card.qs.filter(q=>itemProgressIds(q).every(id=>(progress()[id]?.attempts||0)>0)).length;
   const pct=card.qs.length?Math.round(done/card.qs.length*100):0;
   return `<button class="rms-set-button" type="button" onclick="rmsStartSetNo(${card.no})"><strong>${esc(card.title)}</strong><span>${done} / ${card.qs.length}問・学習記録済み</span><span class="rms-set-progress"><i style="width:${pct}%"></i></span><span>${pct===100?'全問に学習記録あり':'押して演習を開始 →'}</span></button>`;
  }).join('');
  setList.style.gridTemplateColumns=cat==='s'?'1fr':'';
 }
 if(el('rms-tab-p'))el('rms-tab-p').classList.toggle('active',cat==='p');
 if(el('rms-tab-m'))el('rms-tab-m').classList.toggle('active',cat==='m');
 if(el('rms-tab-s'))el('rms-tab-s').classList.toggle('active',cat==='s');
 if(el('rms-metric-attempted'))el('rms-metric-attempted').textContent=p.attempted;
 if(el('rms-metric-wrong'))el('rms-metric-wrong').textContent=p.wrong;
 if(el('rms-metric-due'))el('rms-metric-due').textContent=p.due;
 if(el('rms-metric-mastered'))el('rms-metric-mastered').textContent=p.mastered;
 if(el('rms-category-title'))el('rms-category-title').textContent=cat==='p'?'仮免学科':cat==='m'?'本免学科':'標識・標示';
 if(el('rms-category-note'))el('rms-category-note').textContent=cat==='p'?'仮免：全12セット。各50問の正誤問題に加え、環状交差点の追加10問を別メニューで練習できます。':cat==='m'?'本免：全8セット。文章90問と危険予測5場面を収録。危険予測は3判断をまとめて解きます。':'標識・標示：52問。原本の図版を設問に合わせて表示します。';
 if(el('rms-category-count'))el('rms-category-count').textContent=cat==='m'?'720文章問題＋40場面／120判断':`${scorable.toLocaleString('ja-JP')}問`;
 const resume=store.rmsSession;
 const resumeBox=el('rms-resume');
 if(resumeBox){if(resume&&Array.isArray(resume.queue)&&resume.queue.length){resumeBox.hidden=false;const idx=Math.min(resume.index||0,resume.queue.length-1);el('rms-resume-title').textContent=resume.title||'保存した演習';el('rms-resume-sub').textContent=`${idx+1} / ${resume.queue.length} 問目から再開`; }else resumeBox.hidden=true;}
 if(el('rms-weak-btn'))el('rms-weak-btn').disabled=!all.some(q=>needsReview(q));
 if(el('rms-weak-sub'))el('rms-weak-sub').textContent=all.some(q=>needsReview(q))?'間違い・迷った・復習期限の問題を優先':'まだ復習対象はありません';
 if(el('rms-learning-state'))el('rms-learning-state').textContent=`${learned} / ${total} 単位に学習記録あり`;
}
function setTab(tab){state.tab=tab;renderHome();}
function renderQuestionBody(q){
 const imgPaths=activeImages(q);
 const images=imgPaths.length?`<div class="rms-visuals ${q.group==='標識・標示'?'sign':''}">${imgPaths.map((src,i)=>`<img src="${src}" alt="${q.group==='標識・標示'?'標識・標示の図版':'問題に付属する図・状況イラスト '+(i+1)}" loading="lazy">`).join('')}</div>`:'';
 const hazard=q.type==='hazard';
 const head=`<div class="rms-qmeta"><span class="rms-chip">${esc(q.displaySet||q.group)}</span><span class="rms-subtle">${hazard?'危険予測・3つの判断':q.group==='標識・標示'?'標識・標示':'正誤問題'}　／　問題 ${esc(q.no)}</span></div>`;
 if(state.session.reference){return `${head}<h3 class="rms-qtitle">${esc(q.text)}</h3>${images}<div class="rms-inline-note">この10問は本免PDFに掲載されていますが、対応する解答キーを確認できないため採点対象にしていません。参考資料として本文と図版を閲覧できます。</div><div class="rms-next-actions"><button class="btn secondary" onclick="rmsReturnHome()">一覧に戻る</button><button class="btn" onclick="rmsReferenceNext()">次の参考問題</button></div>`;}
 if(!hazard){const answered=!!state.session.pending?.submitted;return `${head}${images}<h3 class="rms-qtitle">${esc(q.text)}</h3>${answered?'':`<div class="rms-answer-row"><button class="rms-answer-btn true" onclick="rmsAnswer(true)"><span class="symbol">○</span> 正しい</button><button class="rms-answer-btn false" onclick="rmsAnswer(false)"><span class="symbol">×</span> 誤り</button></div>`}<div id="rms-feedback-slot"></div>`;}
 const pending=state.session.pending?.answers||{};
 const opts=q.options||[];
 const rows=opts.map(o=>{const chosen=Object.prototype.hasOwnProperty.call(pending,o.no);return `<div class="rms-hazard-row"><p><strong>判断 ${esc(o.no)}</strong>　${esc(o.text)}</p><div class="rms-hazard-choices"><button class="${pending[o.no]===true?'selected true':''}" onclick="rmsHazardChoice('${o.no}',true)">○ 正しい</button><button class="${pending[o.no]===false?'selected false':''}" onclick="rmsHazardChoice('${o.no}',false)">× 誤り</button></div></div>`;}).join('');
 return `${head}${images}<h3 class="rms-qtitle">${esc(q.prompt||q.text)}</h3><div class="rms-hazard-list">${rows}</div><div id="rms-feedback-slot"></div>${state.session.pending?.submitted?'':`<div class="rms-next-actions"><button class="btn" onclick="rmsSubmitHazard()" ${Object.keys(pending).length!==3?'disabled':''}>3つの判断を採点する</button></div>`}`;
}
function renderFeedback(q){
 const pending=state.session.pending;if(!pending||!pending.submitted)return '';
 const hazard=q.type==='hazard';
 let html='';
 if(hazard){
  const correctCount=(q.options||[]).filter(o=>pending.answers?.[o.no]===o.correct).length;
  html+=`<div class="rms-feedback ${correctCount===3?'good':'bad'}"><h4>${correctCount===3?'3つとも正解':'正解 '+correctCount+' / 3'}</h4><p>正答と照合しました。各判断の正誤を確認し、理由が説明できるかチェックしてください。</p><div class="rms-answer-explain">${(q.options||[]).map(o=>`<p><strong>判断${o.no}：${o.correct?'○ 正しい':'× 誤り'}</strong><br>${esc(o.text)}</p>`).join('')}<p>このPDFの解答表には正誤キーが掲載されていますが、詳しい訂正文はありません。状況判断の理由は教本で確認してください。</p></div></div>`;
 }else{
  const ok=!!pending.correct;
  html+=`<div class="rms-feedback ${ok?'good':'bad'}"><h4>${ok?'正解です':'不正解です'}</h4><p>正答：<strong>${q.correct?'○ 正しい':'× 誤り'}</strong></p><div class="rms-answer-explain">${q.explanation?`<p>${esc(q.explanation)}</p>`:`<p>この解答欄には追加の訂正文がありません。正誤の理由を教本で確認してください。</p>`}${q.lesson?`<p><strong>${q.source==='RMS 本免学科'?'履修番号':'教習項目'}：${esc(q.lesson)}</strong></p>`:''}</div></div>`;
 }
 html+=`<div class="rms-next-actions"><button class="btn secondary" onclick="rmsAdvance(false)">まだ不安・復習に回す</button><button class="btn" onclick="rmsAdvance(true)">理解した・次へ</button></div>`;
 return html;
}
function renderActive(){
 const q=getCurrent();if(!q){finishSession();return;}
 const box=el('rms-player');box.hidden=false;
 const session=state.session,idx=session.index,total=session.queue.length;
 el('rms-player-title').textContent=session.title;
 el('rms-player-count').textContent=`${idx+1} / ${total}`;
 el('rms-player-bar').style.width=((idx+1)/total*100)+'%';
 el('rms-player-body').innerHTML=renderQuestionBody(q);
 const feedback=renderFeedback(q);
 if(feedback){const slot=el('rms-feedback-slot');if(slot)slot.innerHTML=feedback;}
 el('rms-home').hidden=true;
}
function renderResults(){
 const box=el('rms-player');box.hidden=false;
 const session=state.session;
 const entries=Object.entries(session.answers||{});
 let total=0,correct=0;
 for(const [,v] of entries){total+=v.total||1;correct+=v.correct||0;}
 const pct=total?Math.round(correct/total*100):0;
 el('rms-player-title').textContent='演習結果';el('rms-player-count').textContent=`${entries.length} 問`;el('rms-player-bar').style.width='100%';
 el('rms-player-body').innerHTML=`<div class="rms-qmeta"><span class="rms-chip">${esc(session.title)}</span><span class="rms-subtle">今回の結果</span></div><div class="rms-summary"><div class="rms-summary-score">${correct} / ${total}</div><h3>${pct}% 正答率</h3><p class="rms-subtle">危険予測は3つの判断をそれぞれ1判断として集計しています。国家試験の配点とは異なる練習記録です。</p></div><div class="rms-actions"><button class="btn" onclick="rmsReviewWrongFromLast()">今回の間違いを復習</button><button class="btn secondary" onclick="rmsReturnHome()">教材一覧へ戻る</button></div>`;
}
function render(){
 const home=el('rms-home'),player=el('rms-player');if(!home||!player)return;
 if(state.screen==='home'){home.hidden=false;player.hidden=true;renderHome();}
 else if(state.screen==='active'){renderActive();}
 else if(state.screen==='results'){home.hidden=true;renderResults();}
}
function answer(isTrue){
 const q=getCurrent();if(!q||q.type==='hazard'||state.session.reference||state.session.pending)return;
 state.session.pending={answer:isTrue,correct:isTrue===q.correct,submitted:true};state.session.answers[q.id]={correct:state.session.pending.correct?1:0,total:1};sessionSave();renderActive();
}
function hazardChoice(no,isTrue){
 const q=getCurrent();if(!q||q.type!=='hazard'||state.session.pending?.submitted)return;
 state.session.pending=state.session.pending||{answers:{}};state.session.pending.answers=state.session.pending.answers||{};state.session.pending.answers[String(no)]=isTrue;sessionSave();renderActive();
}
function submitHazard(){
 const q=getCurrent();if(!q||q.type!=='hazard'||state.session.pending?.submitted)return;
 const a=state.session.pending?.answers||{};if(Object.keys(a).length!==3)return;
 const good=(q.options||[]).filter(o=>a[o.no]===o.correct).length;
 state.session.pending.submitted=true;state.session.pending.correctCount=good;state.session.answers[q.id]={correct:good,total:3};sessionSave();renderActive();
}
function writeProgress(id,isCorrect,confident){
 const p=progress(),old=p[id]||{attempts:0,correct:0,wrong:0,unsure:0,streak:0,status:'new'};
 const r={...old,attempts:(old.attempts||0)+1,lastAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
 if(isCorrect){r.correct=(r.correct||0)+1;if(confident){r.streak=(r.streak||0)+1;r.unsure=r.unsure||0;r.status=r.streak>=3?'mastered':'learning';r.nextAt=addDays(r.streak>=3?7:r.streak===2?3:1);}else{r.unsure=(r.unsure||0)+1;r.streak=0;r.status='review';r.nextAt=addDays(1);}}
 else{r.wrong=(r.wrong||0)+1;r.streak=0;r.status='review';r.nextAt=addDays(1);}
 p[id]=r;
}
function advance(confident){
 const q=getCurrent(),pending=state.session.pending;if(!q||!pending)return;
 if(q.type==='hazard'){
  for(const o of q.options||[]){const id=q.id+'#'+o.no;writeProgress(id,pending.answers?.[o.no]===o.correct,confident&&pending.answers?.[o.no]===o.correct);}
 }else writeProgress(q.id,!!pending.correct,confident);
 state.session.index++;state.session.pending=null;
 if(state.session.index>=state.session.queue.length){finishSession();return;}
 sessionSave();renderActive();
}
function finishSession(){
 const sess=state.session;if(sess){const entries=Object.entries(sess.answers||{});let total=0,correct=0;for(const [,v] of entries){total+=v.total||1;correct+=v.correct||0;}store.rmsHistory=Array.isArray(store.rmsHistory)?store.rmsHistory:[];store.rmsHistory.push({id:sess.id,title:sess.title,mode:sess.mode,startedAt:sess.startedAt,endedAt:new Date().toISOString(),questions:entries.length,correct,total,percent:total?Math.round(correct/total*100):0});store.rmsHistory=store.rmsHistory.slice(-60);}
 state.screen='results';state.session=state.session||sess;store.rmsSession=null;saveStore();render();
}
function reviewWrongFromLast(){
 const sess=state.session;if(!sess)return;
 const ids=Object.keys(sess.answers||{}).filter(id=>{if(id.includes('#'))return false;const q=qById.get(id);if(!q)return false;if(q.type==='hazard')return (q.options||[]).some(o=>sess.answers[id]?.correct<3);return sess.answers[id]?.correct===0;});
 let qs=ids.map(id=>qById.get(id)).filter(Boolean);
 // For hazard scenes keep all three judgements together for a coherent second attempt.
 if(!qs.length){alert('今回の演習に間違いはありません。');return;}
 startSession(qs,{title:'今回の間違いを復習',mode:'review-last',group:'mix'});
}
function returnHome(){state.screen='home';state.session=null;store.rmsSession=null;saveStore();render();el('rms-study').scrollIntoView({behavior:'smooth',block:'start'});}
function resumeSession(){const s=store.rmsSession;if(!s||!Array.isArray(s.queue)||!s.queue.length)return;state.session=s;state.screen=s.reference?'active':'active';render();el('rms-player').scrollIntoView({behavior:'smooth',block:'start'});}
function exitSession(){if(!confirm('演習を中断して保存します。あとで続きから再開できます。'))return;store.rmsSession=state.session;saveStore();state.screen='home';state.session=null;render();el('rms-study').scrollIntoView({behavior:'smooth',block:'start'});}
function referenceScreen(){const qs=all.filter(q=>q.referenceOnly&&q.source==='RMS 本免学科');startSession(qs.sort((a,b)=>Number(a.no.replace(/[^0-9]/g,''))-Number(b.no.replace(/[^0-9]/g,''))),{title:'本免・環状交差点 参考問題（採点対象外）',mode:'reference',group:'m',reference:true});}
function refresh(){if(el('rms-study'))render();}
window.rmsSetTab=setTab;
window.rmsStartDaily=startDaily;
window.rmsStartWeak=startWeak;
window.rmsStartSet=startSet;
window.rmsStartSetNo=startSet;
window.rmsStartSign=startSign;
window.rmsStartHazardAll=startHazardAll;
window.rmsStartRoundabout=startRoundabout;
window.rmsStartReference=referenceScreen;
window.rmsReferenceNext=()=>{if(!state.session?.reference)return;state.session.index++;if(state.session.index>=state.session.queue.length){state.screen='home';state.session=null;store.rmsSession=null;saveStore();render();return;}sessionSave();renderActive();};
window.rmsResume=resumeSession;
window.rmsAnswer=answer;
window.rmsHazardChoice=hazardChoice;
window.rmsSubmitHazard=submitHazard;
window.rmsAdvance=advance;
window.rmsReturnHome=returnHome;
window.rmsExit=exitSession;
window.rmsReviewWrongFromLast=reviewWrongFromLast;
window.rmsRefresh=refresh;
window.rmsRender=render;
// Restore no active question view automatically. The learner can explicitly resume.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
