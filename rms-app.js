/* RMS native study center. Data is extracted from user-supplied RMS home-study PDFs. */
(function(){
'use strict';
const data=window.RMS_DATA;
if(!data||!Array.isArray(data.questions)){console.error('[RMS] question data not loaded');return;}
const all=data.questions;
const qById=new Map(all.map(q=>[q.id,q]));
// Do not score legacy RMS statements whose blanket speed-limit wording no longer maps cleanly to the 2026-09-01 road-category rules. The original records and answer keys remain untouched.
const CURRENT_LAW_REVIEW_IDS=new Set(['rms-m02-72','rms-m06-39']);
const el=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeAsset=p=>{if(typeof p==='string'&&/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/[A-Za-z0-9_.%()-]+\.svg$/.test(p))return p;if(typeof p!=='string'||!/^assets\/rms\/[A-Za-z0-9_.-]+$/.test(p))return null;const m=window.DLS_ASSETS;return m&&typeof m[p]==='string'?m[p]:'./'+p;};
let state={tab:'p',screen:'home',session:null,feedback:null};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>dateKey(new Date());
const addDays=(n)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return dateKey(d)};
function progress(){store.rmsProgress=store.rmsProgress&&typeof store.rmsProgress==='object'?store.rmsProgress:{};return store.rmsProgress;}
function updateMainResume(){if(typeof window.renderStudyDashboard==='function')window.renderStudyDashboard();}
function sessionSave(){if(state.session){state.session.updatedAt=new Date().toISOString();store.rmsSession=state.session;}saveStore();updateMainResume();}
function countProgress(){const p=progress(),vals=Object.values(p);return {attempted:vals.filter(x=>(x.attempts||0)>0).length,wrong:vals.filter(x=>(x.wrong||0)>0).length,due:vals.filter(x=>x.nextAt&&x.nextAt<=today()&&x.status!=='mastered').length,mastered:vals.filter(x=>x.status==='mastered').length};}
function isQuestionScorable(q){return q&&'correct'in q&&typeof q.correct==='boolean'&&!q.referenceOnly&&!q.figureMissing&&!CURRENT_LAW_REVIEW_IDS.has(q.id);}
const FIGURE_MISSING_COUNT=all.filter(q=>q.figureMissing).length;
function hasUsefulSourceExplanation(q){const x=String(q?.explanation||'').trim();return !!x&&!['項目','配布','解説','説明','答え'].includes(x);}
function currentSpeedNote(q){
 if(!q)return '';
 if(['rms-p08-10','rms-p10-47'].includes(q.id))return 'この設問の「60km/hを超えてはならない」は上限についての表現です。一般道路の法定最高速度が全て60km/hという意味ではありません。2026年9月1日以降、中央線・車両通行帯がなく、構造や柵等による往復方向の分離もない一般道路は原則30km/hです。例外道路は原則60km/hで、標識・標示による指定があれば指定速度に従います。';
 if(CURRENT_LAW_REVIEW_IDS.has(q.id))return 'この設問は2026年9月1日の法定速度改正後の道路区分との関係で、元の一般化された正答を現行法の学習にそのまま使えません。問題文・元の解答キーは保存していますが、現在の採点演習からは除外しています。現行法では自動車専用道路は原則60km/h、一般道路は中央線・車両通行帯または往復方向の物理的分離の有無により原則30km/hまたは60km/hです。';
 if(q.id==='rms-p01-35')return '元解説の「大型貨物の場合も60km/h」は現在の道路条件を省略しています。2026年9月1日以降、一般道路の法定最高速度は、中央線・車両通行帯または構造・柵等による往復方向の分離の有無で原則30km/hと60km/hに分かれます。車種だけで一律に決まるものではなく、標識・標示による指定があれば指定速度に従います。';
 if(['rms-p05-11','rms-p11-36'].includes(q.id))return '元解説の「貨物自動車も60km/h」は道路条件を省略しています。2026年9月1日以降、一般道路の法定最高速度は車種だけで一律に分けず、中央線・車両通行帯または構造・柵等による往復方向の分離がある道路は原則60km/h、いずれもない道路は原則30km/hです。標識・標示による指定があれば指定速度に従います。';
 return '';
}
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
 const sess={id:'rms-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),title:meta.title,mode:meta.mode,group:meta.group||'',set:meta.set||0,roundNo:meta.roundNo||0,reference:!!meta.reference,queue:qs.map(q=>q.id),index:0,pending:null,answers:{},startedAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
 state.session=sess;state.screen='active';state.feedback=null;store.rmsSession=sess;saveStore();updateMainResume();render();document.getElementById('rms-player').scrollIntoView({behavior:'smooth',block:'start'});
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
function startFiveRound(){
 const group=state.tab;const qs=group==='p'?getQuestionsFor('p'):group==='m'?getQuestionsFor('m'):getQuestionsFor('s');
 const key=group==='p'?'p':group==='m'?'m':'s';store.rmsRounds=store.rmsRounds||{};const roundNo=Number(store.rmsRounds[key]||0)+1;
 if(!qs.length){alert('このカテゴリに周回対象の問題がありません。');return;}
 startSession(shuffle(qs),{title:(group==='p'?'仮免':group==='m'?'本免':'標識・標示')+' 5周回マスター・第'+roundNo+'周',mode:'round',group:key,roundNo});
}
function roundStatus(){store.rmsRounds=store.rmsRounds||{};const key=state.tab;const n=Number(store.rmsRounds[key]||0);const label=key==='p'?'仮免':key==='m'?'本免':'標識・標示';const s=el('rms-round-status'),b=el('rms-round-btn');if(s)s.textContent=label+'：'+n+' / 5 周回完了'+(n>=5?'・最低周回達成':'');if(b)b.textContent='第'+(n+1)+'周を開始';}
function startHazardAll(){
 const qs=all.filter(q=>q.group==='本免'&&q.type==='hazard').sort((a,b)=>(Number(a.set)-Number(b.set))||(Number(a.no)-Number(b.no)));
 if(qs.length!==40){alert('本免危険予測の収録数が想定と異なります：'+qs.length+'場面');return;}
 startSession(qs,{title:'本免・危険予測40場面（RMS教材）',mode:'hazard-all',group:'m'});
}
function startRoundabout(){const qs=all.filter(q=>q.group==='環状交差点'&&q.source==='RMS 仮免学科'&&isQuestionScorable(q));startSession(shuffle(qs),{title:'仮免・環状交差点 追加10問',mode:'roundabout',group:'p'});}
function startFullReference(){referenceScreen();}
function getCurrent(){const id=state.session?.queue?.[state.session.index];return id?qById.get(id):null;}
function activeImages(q){const paths=q.group==='標識・標示'?(q.figureAssets||[]):(q.imageAssets||[]);return paths.map(safeAsset).filter(Boolean);}
function renderHome(){
 roundStatus();
 const p=countProgress();
 const cat=state.tab;
 const total=cat==='p'?getQuestionsFor('p').reduce((n,q)=>n+itemProgressIds(q).length,0):cat==='m'?getQuestionsFor('m').reduce((n,q)=>n+itemProgressIds(q).length,0):getQuestionsFor('s').length;
 const scorable=cat==='p'?getQuestionsFor('p').length:cat==='m'?getQuestionsFor('m').length:getQuestionsFor('s').length;
 const learned=getQuestionsFor(cat).reduce((sum,q)=>sum+itemProgressIds(q).filter(id=>(progress()[id]?.attempts||0)>0).length,0);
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
 if(el('rms-category-note'))el('rms-category-note').textContent=cat==='p'?'仮免：全12セット。正誤問題に加え、環状交差点の追加10問を別メニューで練習できます。':cat==='m'?'本免：全8セット。文章問題と危険予測40場面を収録。法改正後の条件に当てはめにくい旧教材2問は採点演習から除外しています。原本で図版が欠けていた71問は、同一設問の図版または標準の標識図で補っています。危険予測は3判断をまとめて解きます。':'標識・標示：52問。原本の図版を設問に合わせて表示します。';
 if(el('rms-category-count')){const qs=getQuestionsFor(cat);const tf=qs.filter(q=>q.type!=='hazard').length,hz=qs.filter(q=>q.type==='hazard').length;el('rms-category-count').textContent=cat==='m'?`${tf}採点文章問題＋${hz}場面／${hz*3}判断`:`${qs.length.toLocaleString('ja-JP')}採点問題`;}
 const resume=store.rmsSession;
 const resumeBox=el('rms-resume');
 if(resumeBox){if(resume&&Array.isArray(resume.queue)&&resume.queue.length){resumeBox.hidden=false;const idx=Math.min(resume.index||0,resume.queue.length-1);el('rms-resume-title').textContent=resume.title||'保存した演習';el('rms-resume-sub').textContent=`${idx+1} / ${resume.queue.length} 問目から再開`; }else resumeBox.hidden=true;}
 const hasEligibleReview=all.some(q=>(isQuestionScorable(q)||q.type==='hazard')&&needsReview(q));
 if(el('rms-weak-btn'))el('rms-weak-btn').disabled=!hasEligibleReview;
 if(el('rms-weak-sub'))el('rms-weak-sub').textContent=hasEligibleReview?'間違い・迷った・復習期限の問題を優先':'まだ復習対象はありません';
 if(el('rms-learning-state'))el('rms-learning-state').textContent=`${learned} / ${total} 単位に学習記録あり`;
}
function setTab(tab){state.tab=tab;renderHome();}
function renderQuestionBody(q){
 const imgPaths=activeImages(q);
 const images=imgPaths.length?`<div class="rms-visuals ${q.group==='標識・標示'?'sign':''}">${imgPaths.map((src,i)=>`<img src="${src}" alt="${q.group==='標識・標示'?'標識・標示の図版':'問題に付属する図・状況イラスト '+(i+1)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}${q.figureSource?`<p class="rms-figure-note">${q.figureSource==='rms-twin'?'図版：原本欠落のため、同一設問のRMS図版を表示':'図版：原本欠落のため、標準の標識図（Wikimedia Commons・パブリックドメイン）で代替'}</p>`:''}</div>`:'';
 const hazard=q.type==='hazard';
 const head=`<div class="rms-qmeta"><span class="rms-chip">${esc(q.displaySet||q.group)}</span><span class="rms-subtle">${hazard?'危険予測・3つの判断':q.group==='標識・標示'?'標識・標示':'正誤問題'}　／　問題 ${esc(q.no)}</span></div>`;
 if(state.session.reference){return `${head}<h3 class="rms-qtitle">${esc(q.text)}</h3>${images}<div class="rms-inline-note">この10問は本免PDFに掲載されていますが、対応する解答キーを確認できないため採点対象にしていません。参考資料として本文と図版を閲覧できます。</div><div class="rms-next-actions"><button class="btn secondary" onclick="rmsReturnHome()">一覧に戻る</button><button class="btn" onclick="rmsReferenceNext()">次の参考問題</button></div>`;}
 if(CURRENT_LAW_REVIEW_IDS.has(q.id)){return `${head}<h3 class="rms-qtitle">${esc(q.text)}</h3>${images}<div class="rms-inline-note"><strong>現行法の再照合中のため採点対象外</strong><br>${esc(currentSpeedNote(q))}<p class="rms-subtle">原本の問題文と正答キーを残したまま、この設問では回答・採点・学習進捗の記録を行いません。</p></div><div class="rms-next-actions"><button class="btn" onclick="rmsSkipLegacyLaw()">この設問を飛ばして次へ</button><button class="btn secondary" onclick="rmsReturnHome()">一覧に戻る</button></div>`;}
 if(!hazard){const answered=!!state.session.pending?.submitted;return `${head}${images}<h3 class="rms-qtitle">${esc(q.text)}</h3>${answered?'':`<div class="rms-answer-row"><button class="rms-answer-btn true" onclick="rmsAnswer(true)"><span class="symbol">○</span> 正しい</button><button class="rms-answer-btn false" onclick="rmsAnswer(false)"><span class="symbol">×</span> 誤り</button></div>`}<div id="rms-feedback-slot"></div>`;}
 const pending=state.session.pending?.answers||{};
 const opts=q.options||[];
 const rows=opts.map(o=>{const chosen=Object.prototype.hasOwnProperty.call(pending,o.no);return `<div class="rms-hazard-row"><p><strong>判断 ${esc(o.no)}</strong>　${esc(o.text)}</p><div class="rms-hazard-choices"><button class="${pending[o.no]===true?'selected true':''}" onclick="rmsHazardChoice('${o.no}',true)">○ 正しい</button><button class="${pending[o.no]===false?'selected false':''}" onclick="rmsHazardChoice('${o.no}',false)">× 誤り</button></div></div>`;}).join('');
 return `${head}${images}<h3 class="rms-qtitle">${esc(q.prompt||q.text)}</h3><div class="rms-hazard-list">${rows}</div><div id="rms-feedback-slot"></div>${state.session.pending?.submitted?'':`<div class="rms-next-actions"><button class="btn" onclick="rmsSubmitHazard()" ${Object.keys(pending).length!==3?'disabled':''}>3つの判断を採点する</button></div>`}`;
}

function rmsReasoningGuide(text){
 const t=String(text||'');
 const rules=[
  [/シートベルト|腰ベルト|肩ベルト|エアバッグ|エアバック/, '腰ベルトは骨盤をしっかり押さえ、肩ベルトは首にかからず胸部を通るように着用する。たるみやねじれをなくし、エアバッグ装着車でもシートベルトを着用する。', '第4章第1節（安全な乗車）'],
  [/チャイルドシート|幼児用補助装置|幼児用座席/, '子供の年齢・体格に合ったチャイルドシートを選び、車両への固定と子供の拘束を正しく行う。大人用シートベルトだけで代用できるかを体格に照らして判断する。', '第4章第1節（子供の安全）'],
  [/飲酒|酒気|酒類|アルコール/, '運転者本人の酒気帯びの有無だけでなく、車両提供・酒類提供など周囲の関与も確認する。飲酒した人は運転せず、運転する人に酒類を提供しない。', '第4章第1節'],
  [/信号|灯火|点滅|青色|黄色|赤色|矢印/, '信号の種類ごとに「進行できるか」「一時停止が必要か」「安全確認が必要か」を分けて確認する。警察官等の交通整理がある場合は、その指示も優先関係に含める。','第1章第2・3節'],
  [/標識|標示|中央線|車両通行帯|通行区分/, '標識・標示の意味、規制区間、対象車両、例外条件を確認する。線の色だけでなく、何を禁止・指定しているかを正確に読む。','第1章第2節・第5章'],
  [/歩行者|横断歩道|自転車横断帯|子供|高齢者/, '歩行者等の有無が明らかでないときは停止できる速度で接近する。横断中または横断しようとする歩行者がいるときは、横断を妨げない。死角や停止車両の陰も予測する。','第5章第3節'],
  [/自転車等|追抜|側方通過|自転車.*右側/, '自転車・特定小型原動機付自転車の側方を通るときは、「追越し」と「追抜きのための右側通過」を区別する。追越しでは安全な間隔を空けるか徐行する。追抜きのため右側を通過するときに十分な間隔がない場合は、間隔に応じた安全な速度で進行する。','第5章第3節7'],
  [/交差点|右折|左折|環状交差点|優先/, '進行方向、優先関係、徐行・一時停止義務、横断歩行者、自転車の巻き込みを別々に確認する。合図や先に進入したことだけで優先権は生じない。','第5章第4節'],
  [/追越|追い越|進路変更|合図|車線|車両通行帯/, '追越し・進路変更の可否は、禁止場所、道路標示、前方・対向・後続車、側方間隔をセットで確認する。合図を出しても安全確認は省略できない。','第5章第5・6節'],
  [/二輪|バイク|ヘルメット|オートバイ/, '二輪車は車体が小さく、四輪車から見えにくいことや、路面・風の影響を受けやすいことを考慮する。十分な側方間隔を確保し、急な進路変更や速度の判断を決めつけない。','第8章'],
  [/雨|雪|霧|凍結|悪天候|夜間|視界/, '視界と路面状態の悪化を想定し、速度を落とし、車間距離を長めに確保する。灯火は自車の視認性と他者への眩惑の両方を考える。','第6章'],
  [/自転車|自転者|特定小型原動機付自転車/, '自転車等は進路が変わったり、ふらついたり、車道を横断したりする可能性がある。相手の視線だけで安全を判断せず、十分な間隔と停止できる速度を確保して動きを予測する。','第5章第3節'],
  [/ブレーキ|制動|急停止|急ブレーキ/, '急な制動は車両の安定を損ない、後続車の追突を招くことがある。前方と後方の状況を確認し、必要な減速・停止を早めに、滑らかに行う。緊急時は安全確保を最優先する。','第5章第7節'],
  [/速度|最高速度|時速|km\/h|停止距離|車間距離/, '法定速度・標識等による指定速度・道路状況に応じた安全速度を区別する。最高速度以下でも、天候・視界・路面に応じて減速し、停止距離を見込む。','第5章第7節'],
  [/踏切|鉄道|遮断機|警報機/, '踏切直前での一時停止と安全確認、警報機作動中の進入禁止、出口側の混雑による踏切内停止の回避を確認する。','第5章・第6章'],
  [/睡眠不足|眠気|病気|薬|疲労運転|疲労が激しい|過労/, '睡眠不足・疲労・病気・薬の影響で安全運転が難しい状態では運転しない。運転中に眠気や体調不良を感じた場合は、安全な場所で休憩する。','第4章第1節'],
  [/高速|本線車道|加速車線|減速車線|停止表示器材|後退/, '高速道路では進入・退出、車間距離、故障時の停止位置、後続車への警告、退避を整理する。本線上での後退・転回はしない。','第7章'],
  [/事故|負傷|救護|故障|災害|地震|火災/, '事故時は停止、負傷者救護、道路上の危険防止、警察への報告を順に確認する。二次事故を防ぐ行動も重要。','第10章'],
  [/点検|整備|タイヤ|積載|荷物|定員|車両の使用者|所有者/, '日常点検と定期検査は別の役割を持つ。車両状態、積載・乗車定員、使用者等の管理責任を区別して確認する。','第4章・第11章']
 ];
 for(const [re,guide,chapter] of rules){if(re.test(t))return {guide,chapter};}
 return {guide:'文の中の条件語（必ず・いつでも・だけ・場合を除き等）を拾い、原則と例外、対象となる道路・車両・人、必要な行動を教則の該当項目で照合する。原本に訂正文がない場合は、断定的な理由を補わず、該当条項を確認する。',chapter:'教則の該当項目を確認'};
}
function explainHtml(q){const src=hasUsefulSourceExplanation(q)?`<p><span class="rms-chip">原本の訂正文</span> ${esc(q.explanation)}</p>`:'';const g=q.guideExplanation?`<p class="rms-guide-explain"><span class="rms-chip">解説</span> ${esc(q.guideExplanation)}</p>`:'';return (src||g)?src+g:rmsExplainHtml(q.text);}
function rmsExplainHtml(text){const x=rmsReasoningGuide(text);return `<div class="rms-inline-note"><strong>理解補助 / ${esc(x.chapter)}</strong><br>${esc(x.guide)}<p class="rms-subtle">これはRMS原本に記載された訂正文ではなく、設問テーマに沿った確認ガイドです。正答キーは提供された原本の解答表に基づきます。</p></div>`;}

function renderFeedback(q){
 const pending=state.session.pending;if(!pending||!pending.submitted)return '';
 const hazard=q.type==='hazard';
 let html='';
 if(hazard){
  const correctCount=(q.options||[]).filter(o=>pending.answers?.[o.no]===o.correct).length;
  html+=`<div class="rms-feedback ${correctCount===3?'good':'bad'}"><h4>${correctCount===3?'3つとも正解':'正解 '+correctCount+' / 3'}</h4><p>正答と照合しました。各判断の正誤を確認し、理由が説明できるかチェックしてください。</p><div class="rms-answer-explain">${(q.options||[]).map(o=>`<p><strong>判断${o.no}：${o.correct?'○ 正しい':'× 誤り'}${Object.prototype.hasOwnProperty.call(pending.answers||{},o.no)?(pending.answers[o.no]===o.correct?'（あなた：正解）':'（あなた：不正解）'):''}</strong><br>${esc(o.text)}</p>${o.guideExplanation?`<p class="rms-guide-explain"><span class="rms-chip">解説</span> ${esc(o.guideExplanation)}</p>`:rmsExplainHtml(o.text)}`).join('')}</div></div>`;
 }else{
  const ok=!!pending.correct;
  html+=`<div class="rms-feedback ${ok?'good':'bad'}"><h4>${ok?'正解です':'不正解です'}</h4><p>正答：<strong>${q.correct?'○ 正しい':'× 誤り'}</strong></p><div class="rms-answer-explain">${currentSpeedNote(q)?`<div class="rms-inline-note"><strong>2026年法改正に関する補足</strong><br>${esc(currentSpeedNote(q))}</div>`:explainHtml(q)}${q.lesson?`<p><strong>${q.source==='RMS 本免学科'?'履修番号':'教習項目'}：${esc(q.lesson)}</strong></p>`:''}</div></div>`;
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
 el('rms-player-body').querySelectorAll('.rms-visuals img').forEach(img=>{img.addEventListener('error',()=>{if(!img.dataset.retry){img.dataset.retry='1';const u=new URL(img.getAttribute('src'),document.baseURI);u.searchParams.set('dlsRetry',String(Date.now()));img.src=u.href;return;}const fallback=document.createElement('div');fallback.className='rms-image-fallback';fallback.setAttribute('role','img');fallback.setAttribute('aria-label',img.alt+'を読み込めません');fallback.textContent=(img.alt||'標識図版')+'：画像を読み込めません。教材一覧に戻り、再度開いてください。';img.replaceWith(fallback);},{once:false});});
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
 el('rms-player-body').innerHTML=`<div class="rms-qmeta"><span class="rms-chip">${esc(session.title)}</span><span class="rms-subtle">今回の結果</span></div><div class="rms-summary"><div class="rms-summary-score">${correct} / ${total}</div><h3>${pct}% 正答率</h3><p class="rms-subtle">危険予測は3つの判断をそれぞれ1判断として集計しています。国家試験の配点とは異なる練習記録です。</p></div><div class="rms-actions">${session.mode==='round'?`<div class="rms-inline-note">${Number(store.rmsRounds?.[session.group]||0)} / 5 周回完了。5周を最低ラインとして、必要なら6周目以降も続けられます。</div><button class="btn" onclick="rmsStartFiveRound()">次の周回へ</button>`:''}<button class="btn secondary" onclick="rmsReviewWrongFromLast()">今回の間違いを復習</button><button class="btn secondary" onclick="rmsReturnHome()">教材一覧へ戻る</button></div>`;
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
 const sess=state.session;if(sess){if(sess.mode==='round'){store.rmsRounds=store.rmsRounds||{};const key=sess.group||'p';store.rmsRounds[key]=Number(store.rmsRounds[key]||0)+1;}const entries=Object.entries(sess.answers||{});let total=0,correct=0;for(const [,v] of entries){total+=v.total||1;correct+=v.correct||0;}store.rmsHistory=Array.isArray(store.rmsHistory)?store.rmsHistory:[];store.rmsHistory.push({id:sess.id,title:sess.title,mode:sess.mode,startedAt:sess.startedAt,endedAt:new Date().toISOString(),questions:entries.length,correct,total,percent:total?Math.round(correct/total*100):0});store.rmsHistory=store.rmsHistory.slice(-60);}
 state.screen='results';state.session=state.session||sess;store.rmsSession=null;saveStore();updateMainResume();render();
}
function skipLegacyLaw(){if(!state.session)return;state.session.pending=null;state.session.index++;if(state.session.index>=state.session.queue.length){finishSession();return;}sessionSave();renderActive();}
function reviewWrongFromLast(){
 const sess=state.session;if(!sess)return;
 const ids=Object.keys(sess.answers||{}).filter(id=>{if(id.includes('#'))return false;const q=qById.get(id);if(!q)return false;if(q.type==='hazard')return (q.options||[]).some(o=>sess.answers[id]?.correct<3);return sess.answers[id]?.correct===0;});
 let qs=ids.map(id=>qById.get(id)).filter(q=>q&&isQuestionScorable(q)||q&&q.type==='hazard');
 // For hazard scenes keep all three judgements together for a coherent second attempt.
 if(!qs.length){alert('今回の演習に間違いはありません。');return;}
 startSession(qs,{title:'今回の間違いを復習',mode:'review-last',group:'mix'});
}
function returnHome(){state.screen='home';state.session=null;store.rmsSession=null;saveStore();updateMainResume();render();el('rms-study').scrollIntoView({behavior:'smooth',block:'start'});}
function resumeSession(){const s=store.rmsSession;if(!s||!Array.isArray(s.queue)||!s.queue.length)return;const section=el('rms-study');if(section?._dlsFold)section._dlsFold.set(true,true);state.session=s;state.screen='active';updateMainResume();render();el('rms-player').scrollIntoView({behavior:'smooth',block:'start'});}
function exitSession(){if(!confirm('演習を中断して保存します。あとで続きから再開できます。'))return;store.rmsSession=state.session;saveStore();state.screen='home';state.session=null;updateMainResume();render();el('rms-study').scrollIntoView({behavior:'smooth',block:'start'});}
function referenceScreen(){const qs=all.filter(q=>q.source==='RMS 本免学科'&&q.type==='roundabout-extra'&&isQuestionScorable(q));startSession(shuffle(qs),{title:'本免・環状交差点 10問',mode:'roundabout',group:'m'});}
function refresh(){if(el('rms-study'))render();}
window.rmsSetTab=setTab;
window.rmsStartDaily=startDaily;
window.rmsStartWeak=startWeak;
window.rmsStartSet=startSet;
window.rmsStartSetNo=startSet;
window.rmsStartSign=startSign;
window.rmsStartFiveRound=startFiveRound;
window.rmsStartHazardAll=startHazardAll;
window.rmsStartRoundabout=startRoundabout;
window.rmsStartReference=referenceScreen;
window.rmsReferenceNext=()=>{if(!state.session?.reference)return;state.session.index++;if(state.session.index>=state.session.queue.length){state.screen='home';state.session=null;store.rmsSession=null;saveStore();render();return;}sessionSave();renderActive();};
window.rmsResume=resumeSession;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&state.session)sessionSave();});
window.addEventListener('pagehide',()=>{if(state.session)sessionSave();});
window.rmsAnswer=answer;
window.rmsHazardChoice=hazardChoice;
window.rmsSubmitHazard=submitHazard;
window.rmsAdvance=advance;
window.rmsReturnHome=returnHome;
window.rmsExit=exitSession;
window.rmsReviewWrongFromLast=reviewWrongFromLast;
window.rmsSkipLegacyLaw=skipLegacyLaw;
window.rmsRefresh=refresh;
window.rmsRender=render;
// Restore no active question view automatically. The learner can explicitly resume.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
