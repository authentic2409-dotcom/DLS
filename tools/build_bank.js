/* 学科の全設問を1ファイル(content/bank.js)へ統合する。node tools/build_bank.js */
const fs=require('fs'),path=require('path');const {rms,own,R,O,z}=require('./classify.js');
require('../content/questions-new.js');const N=window.DLS_NEWQ;
const PU=new Set(Array.from({length:23},(_,i)=>'u'+String(i+1).padStart(2,'0')));
const CH={u01:1,u02:1,u03:1,u04:1,u05:1,u06:1,u07:4,u08:4,u09:5,u10:5,u11:5,u12:5,u13:5,u14:5,u15:5,u16:5,u17:5,u18:5,u19:5,u20:6,u21:6,u22:5,u23:6,u24:5,u25:6,u26:6,u27:7,u28:7,u29:4,u30:4,u31:4,u32:8,u33:10,u34:5};
const clean=s=>String(s||'').replace(/環状交差点に関係する追加問題/g,'').replace(/([ぁ-んァ-ヶ一-龠、。]) +(?=[ぁ-んァ-ヶ一-龠])/g,'$1').replace(/Kｍ|ｋｍ|ＫＭ/g,'km').trim();
const norm=s=>z(s).toLowerCase().replace(/[\s、。，．・「」『』｢｣()（）,.]/g,'').replace(/時/g,'とき').replace(/そば|側/g,'側').replace(/もっとも/g,'最も');
const FIX={ // 解説の上書き（元の注記が短すぎる・条件が足りないもの）
'rms-p03-10':'誤り。後退の合図は、後退しようとするときに出す。「3秒前」は進路変更の合図。',
'rms-p07-21':'誤り。第二種免許を受けている人が同乗指導するには、21歳以上であることが必要。',
'rms-p10-28':'誤り。第二種免許の人は経験年数を問われないが、21歳以上であることが必要。第一種免許の人は通算3年以上の経験が必要。',
'rms-p10-41':'誤り。第一種免許の人は通算3年以上（1年では足りない）、第二種免許の人は21歳以上であることが必要。',
'rms-p07-22':'誤り。貨物自動車でも、普通自動車なら初心者マークが必要。',
'rms-p09-32':'誤り。「→」は規制区間の始まり、「←」は終わりを示す。',
'rms-p01-50':'誤り。「前方優先道路」の標示。この標示がある側ではなく、交差する前方の道路が優先道路。',
'rms-p03-24':'誤り。「安全地帯」の標示。車は入ってはならない。',
'rms-p01-35':'誤り。一般道路の法定最高速度は車種では変わらず、中央線・車両通行帯や中央分離帯のある道路は60km/h、どれもない道路は30km/h（2026年9月から）。50km/hという区分はない。',
'rms-p05-11':'誤り。普通乗用車と貨物自動車で法定最高速度は同じ。中央線などのある道路は60km/h、ない道路は30km/h（2026年9月から）。',
'rms-p11-36':'誤り。普通乗用車と普通貨物車で法定最高速度は同じ。中央線などのある道路は60km/h、ない道路は30km/h（2026年9月から）。',
};
const QX={'rms-s-48':'左の標識と右の標示は、同じ意味を表している。'};
const ADD={'rms-p08-10':'※2026年9月から、中央線も車両通行帯も中央分離帯もない一般道路は30km/hが上限。','rms-p10-47':'※2026年9月から、中央線も車両通行帯も中央分離帯もない一般道路は30km/hが上限。'};
const DROP=new Set(['rms-m02-72','rms-m06-39']); // 2026-09の速度改正で正答が一般化できない
const EXCL=new Set(['p67','P4106T','P4106F','p79']);
const bad=x=>!x||['項目','配布','解説','説明','答え'].includes(x);
const dot=s=>/[。）)」]$/.test(s)?s:s+'。';
const out=[],byN=new Map();const push=q=>{if(!q.f&&!q.o){const k=norm(q.q)+'|'+q.a;if(byN.has(k))q.k=byN.get(k);else byN.set(k,q.id)}out.push(q)};
// RMSを先に（同文はRMS側を代表にする）
R.forEach(q=>{if(DROP.has(q.id))return;const s=q.group==='標識・標示'?'s':(q.id.startsWith('rms-p')?'p':'m')+String(q.set).padStart(2,'0');
 const num=/^\d+$/.test(q.no);const u=rms(q),f=(s==='s'?q.figureAssets:q.imageAssets)||[];
 const r={id:q.id,x:s[0]==='p'?'p':s==='s'?'p':(q.type==='roundabout-extra'?'p':'m'),u,c:CH[u],s,n:q.no,l:2};
 if(!num)r.s='r';
 if(f.length)r.f=f.map(p=>p.replace('assets/rms/',''));
 if(q.type==='hazard'){r.q=clean(q.prompt);r.o=q.options.map(o=>[clean(o.text),o.correct?1:0,clean(o.guideExplanation)]);out.push(r);return}
 let e=FIX[q.id];if(!e){let x=clean(q.explanation).replace(/(項目|配布)$/,'');e=q.guideExplanation?clean(q.guideExplanation):bad(x)?(q.correct?'正しい。':'誤り。'):(q.correct?'正しい。':'誤り。')+dot(z(x).replace(/km\/h/g,'km/h'))}
 if(ADD[q.id])e+=ADD[q.id];
 r.a=q.correct?1:0;r.q=clean(q.text);if((r.q.match(/\d+図/g)||[]).length===1)r.q=r.q.replace(/^\d+図の?|(\d+)図の/,'図の');r.q=r.q.replace('図の二つ','図の2つ');r.e=e;if(QX[q.id])r.q=QX[q.id];if(u==='u30'&&/保険|検査証|登録|番号標|保管場所|所有者|使用者|車検|車庫/.test(r.q))r.c=11;
 push(r)});
const seen=new Set();
const TX={m61:{q:'環状交差点から出るときは、出ようとする地点の直前の出口の側方を通過したときに左の合図を出す。'},m93:{q:'自家用の普通乗用車では、走行距離や運行時の状態から判断した適切な時期に、タイヤの空気圧や損傷、灯火類などの日常点検を行う。',e:'正しい。自家用の普通乗用車などは適切な時期に行う。1日1回、運行前の点検が必要なのは事業用の自動車など。'}};
[[O.P,'p'],[O.M,'m']].forEach(([A,x])=>A.forEach(q=>{if(seen.has(q.id)||x==='p'&&EXCL.has(q.id))return;seen.add(q.id);const u=own(q);const t=TX[q.id]||{};const inP=x==='p';push({id:q.id,x:inP?'p':'m',u,c:+q.c,l:1,a:q.a?1:0,q:clean(t.q||q.q),e:clean(t.e||q.e)})}));
[[O.UNSEEN_P,'p'],[O.UNSEEN_M,'m']].forEach(([A,x])=>A.forEach(q=>{const u=require('./classify.js').byRule(z(q.q))||'u06';push({id:q.id,x,u,c:+q.c,l:2,a:q.a?1:0,q:clean(q.q),e:clean(q.e)})}));
N.forEach((q,i)=>{const[u,x,a,t,e]=Array.isArray(q)?q:[q.u,q.ex,q.a,q.q,q.e];const r={id:'k'+String(i+1).padStart(3,'0'),x,u,c:CH[u],l:2,a:a?1:0,q:t,e:/^(正しい|誤り)/.test(e)?e:(a?'正しい。':'誤り。')+e};if(u==='u30'&&/保険|検査証|登録|番号標|保管場所|所有者|使用者|車検|車庫/.test(t))r.c=11;push(r)});
O.HAZARDS.forEach(h=>out.push({id:h.id,x:'m',u:'u34',c:5,l:2,svg:h.svg,q:h.title+'。'+h.desc+'どのように運転しますか？',o:h.qs.map(o=>[o[0],o[1]?1:0,o[2]])}));
const js='/* DLS v9 学科問題バンク（1行1問）\n id:設問ID k:同文の代表ID x:p=仮免範囲/m=本免範囲 u:単元 c:出題基準の章 l:1=基礎/2=実戦 s:RMSセット n:番号\n f:図版(assets/rms/) a:1=○/0=× q:問題 e:解説 o:危険予測の判断[文,正誤,解説] */\nwindow.DLS_BANK=[\n'+out.map(q=>JSON.stringify(q)).join(',\n')+'\n];\n';
fs.writeFileSync(path.join(__dirname,'../content/bank.js'),js);
const cnt=(f)=>out.reduce((m,q)=>{const k=f(q);m[k]=(m[k]||0)+1;return m},{});
console.log(out.length,'dup',out.filter(q=>q.k).length,'KB',js.length/1024|0,cnt(q=>q.x+q.c),cnt(q=>q.u+(q.k?'':'')),cnt(q=>q.s||'-'));
const bad2=out.filter(q=>!q.o&&(!q.e||q.e.length<8));console.log('short e',bad2.length,bad2.slice(0,10).map(q=>q.id));
module.exports=out;
