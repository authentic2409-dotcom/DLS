/* DLS v9 図版（自作SVG）。背景を自分で持つので、ライト/ダークどちらでも同じ見え方になる */
(()=>{
const C={road:'#56646f',road2:'#6a7883',grass:'#dbe7da',walk:'#cfd6d9',line:'#ffffff',yel:'#f2c230',me:'#1f86c9',ot:'#e2803a',gr:'#8a98a3',bad:'#d8402f',ok:'#1f9d63',ink:'#17242d',paper:'#f4f7f8',blue:'#0b62a8',red:'#d5281e'};
const svg=(w,h,b,alt)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" rx="14" fill="${C.paper}"/>${b}</svg>`;
const T=(x,y,t,o={})=>bare&&o.n?'':`<text x="${x}" y="${y}" font-size="${o.s||15}" font-weight="${o.w||700}" fill="${o.c||C.ink}" text-anchor="${o.a||'middle'}">${t}</text>`;
let bare=false;const tag=(x,y,t,c=C.ink,f='#fff')=>{if(bare)return '';const w=t.length*14+18;return `<g><rect x="${x-w/2}" y="${y-15}" width="${w}" height="24" rx="12" fill="${f}" stroke="${c}" stroke-width="1.5"/>${T(x,y+2.5,t,{s:13,c})}</g>`};
const car=(x,y,r,c,l,z=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})"><rect x="-26" y="-14" width="52" height="28" rx="8" fill="${c}" stroke="#1b2a33" stroke-width="1.5"/><path d="M8 -11h7q5 11 0 22h-7z" fill="#dcecf3"/><path d="M-16 -10h-4q-4 10 0 20h4z" fill="#dcecf3"/><circle cx="23" cy="-9" r="2.6" fill="#fff6c9"/><circle cx="23" cy="9" r="2.6" fill="#fff6c9"/>${l?`<g transform="rotate(${-r})">${T(0,5,l,{s:14,c:'#fff'})}</g>`:''}</g>`;
const man=(x,y,c='#31596c')=>`<g transform="translate(${x} ${y})"><circle r="6" cy="-15" fill="#e0ab83"/><path d="M0 -9v14m-7-9h14M0 5l-6 11M0 5l6 11" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
const zeb=(x,y,w,h,v)=>{let s='';if(v)for(let i=0;i<w/14;i++)s+=`<rect x="${x+i*14}" y="${y}" width="8" height="${h}" fill="#fff"/>`;else for(let i=0;i<h/14;i++)s+=`<rect x="${x}" y="${y+i*14}" width="${w}" height="8" fill="#fff"/>`;return s};
let k=0;const arr=(d,c=C.ok,w=4)=>{const id='a'+(++k);return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker></defs><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" marker-end="url(#${id})"/>`};
const road=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.road}"/>`;
const dash=(d,c='#fff',a='16 12',w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${a}" fill="none"/>`;
const solid=(d,c='#fff',w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const cross=(x,y,s,wide,wy)=>{const a=wide||60,b=wy||60;return road(x,y+s/2-b/2,s,b)+road(x+s/2-a/2,y,a,s)};
const F={};
F.sasetsuka=()=>svg(640,190,
 `<rect x="60" y="45" width="150" height="100" rx="8" fill="#fff" stroke="${C.blue}" stroke-width="5"/><path d="M180 95H100M126 68L98 95l28 27" stroke="${C.blue}" stroke-width="15" fill="none"/>`+T(135,172,'左折可（標示板）')+
 `<rect x="400" y="60" width="180" height="70" rx="8" fill="${C.blue}" stroke="#fff" stroke-width="4"/><path d="M555 95H430M454 74L428 95l26 21" stroke="#fff" stroke-width="13" fill="none"/>`+T(490,172,'一方通行（標識）')+
 tag(305,95,'色が逆',C.bad),'左折可の標示板は白地に青矢印、一方通行の標識は青地に白矢印');
F.handsignal=()=>{const cop=(x,up)=>`<g transform="translate(${x} 150)"><rect x="-90" y="-88" width="180" height="176" fill="${C.road}"/><rect x="-90" y="-26" width="180" height="52" fill="${C.road2}"/><rect x="-26" y="-88" width="52" height="176" fill="${C.road2}"/><circle cy="-20" r="10" fill="#e0ab83"/><path d="M-10 -30h20" stroke="#1d3a5c" stroke-width="6"/><path d="M0 -10v26" stroke="#1d3a5c" stroke-width="16" stroke-linecap="round"/>${up?'<path d="M6 -8L10 -44" stroke="#1d3a5c" stroke-width="7" stroke-linecap="round"/>':'<path d="M-36 -8H36" stroke="#1d3a5c" stroke-width="7" stroke-linecap="round"/>'}</g>`;
 return svg(640,300,cop(160,false)+cop(480,true)+T(160,40,'腕を水平に')+T(480,40,'腕を垂直に')+
 tag(160,262,'正面・背面＝赤',C.red)+tag(480,262,'正面・背面＝赤',C.red)+tag(44,150,'青',C.ok)+tag(276,150,'青',C.ok)+tag(364,150,'黄','#9a6b00')+tag(596,150,'黄','#9a6b00')+
 T(320,290,'体と平行に進む車：水平なら青、垂直なら黄。体の正面・背中に向かう車：どちらも赤',{s:13,w:600}),'警察官の手信号の意味')};
F.lanes=()=>svg(640,260,
 road(40,40,220,180)+dash('M150 40V220')+car(95,150,-90,C.me,'')+tag(95,70,'ふつうは左',C.ok)+tag(205,70,'追越し用','#9a6b00')+T(150,246,'2車線')+
 road(340,40,270,180)+dash('M430 40V220')+dash('M520 40V220')+car(385,165,-90,C.me,'')+car(475,130,-90,C.gr,'')+tag(385,70,'遅い車',C.ok)+tag(475,70,'速い車',C.ok)+tag(565,70,'空ける',C.bad)+T(475,246,'3車線以上'),'車両通行帯の使い分け');
F.crosswalk=()=>{const row=(y,l,a,col,extra)=>road(20,y,360,56)+zeb(250,y,56,56,true)+car(90,y+28,0,C.me,'')+extra+T(400,y+24,l,{a:'start',s:14})+T(400,y+45,a,{a:'start',s:15,w:800,c:col});
 return svg(640,300,row(16,'人がいないのが明らか','そのまま進める',C.ok,'')+row(86,'いるか分からない','止まれる速度に落とす','#9a6b00',T(280,122,'？',{s:28,c:C.bad}))+row(156,'渡っている・渡ろうとしている','手前で一時停止',C.bad,man(280,180)+solid('M236 160V208','#fff',5))+row(226,'手前に止まっている車がある','前に出る前に一時停止',C.bad,car(205,238,0,C.gr,'')+man(284,244)+''),'横断歩道に近づいたときの3段階と、止まっている車があるとき')};
F.drivermarks=()=>{const m=(x,t,g)=>g+T(x,168,t,{s:13});return svg(640,190,
 m(80,'初心者',`<g transform="translate(80 88)"><path d="M0 48L-38 12V-46L0 -14z" fill="${C.yel}"/><path d="M0 48L38 12V-46L0 -14z" fill="#1e9b57"/><path d="M0 48L-38 12V-46L0 -14L38 -46V12z" fill="none" stroke="#fff" stroke-width="3"/></g>`)+
 m(240,'高齢者（70歳以上）',`<g transform="translate(240 88)"><path d="M0 0C-14 -48 -48 -40 -44 -12C-42 0 -20 4 0 0z" fill="#8bc34a"/><path d="M0 0C14 -48 48 -40 44 -12C42 0 20 4 0 0z" fill="#f2a53a"/><path d="M0 0C-14 46 -46 40 -42 14C-40 2 -18 0 0 0z" fill="${C.yel}"/><path d="M0 0C14 46 46 40 42 14C40 2 18 0 0 0z" fill="#1e9b57"/></g>`)+
 m(400,'身体障害者',`<g transform="translate(400 88)"><circle r="46" fill="${C.blue}"/><g fill="#fff"><circle cx="-13" cy="-13" r="12"/><circle cx="13" cy="-13" r="12"/><circle cx="-13" cy="13" r="12"/><circle cx="13" cy="13" r="12"/></g></g>`)+
 m(560,'聴覚障害者',`<g transform="translate(560 88)"><circle r="46" fill="#1e9b57"/><path d="M0 -4C-10 -30 -36 -28 -32 -6C-30 6 -10 6 0 0C10 6 30 6 32 -6C36 -28 10 -30 0 -4zM0 2C-8 8 -22 14 -16 26C-10 32 -2 18 0 8C2 18 10 32 16 26C22 14 8 8 0 2z" fill="${C.yel}"/></g>`),'保護すべき車のマークの模式図')};
F.speed30=()=>svg(640,280,
 road(30,50,130,170)+car(95,150,-90,C.me,'')+T(95,36,'線も分離帯もない',{s:13})+T(95,252,'30km/h',{s:22,w:800,c:C.bad})+
 road(190,50,130,170)+dash('M255 50V220')+car(222,150,-90,C.me,'')+T(255,36,'中央線あり',{s:13})+T(255,252,'60km/h',{s:22,w:800,c:C.ok})+
 road(350,50,130,170)+`<rect x="407" y="50" width="16" height="170" fill="#9bbf9a"/>`+car(378,150,-90,C.me,'')+T(415,36,'中央分離帯・柵',{s:13})+T(415,252,'60km/h',{s:22,w:800,c:C.ok})+
 road(510,50,110,170)+`<circle cx="565" cy="100" r="30" fill="#fff" stroke="${C.red}" stroke-width="8"/>`+T(565,109,'40',{s:26,w:800,c:C.blue})+T(565,36,'標識がある',{s:13})+T(565,252,'標識どおり',{s:18,w:800,c:C.blue}),'2026年9月1日からの法定速度');
F.stopdist=()=>{const d=[[20,6,3],[30,8,6],[40,11,11],[50,14,18],[60,17,27],[80,22,54],[100,28,84]];let b='';d.forEach(([v,a,c],i)=>{const y=44+i*32,s=4.1;b+=T(74,y+16,v+'km/h',{a:'end',s:14})+`<rect x="86" y="${y}" width="${a*s}" height="22" rx="4" fill="#5aa7d6"/><rect x="${86+a*s}" y="${y}" width="${c*s}" height="22" rx="4" fill="#e2803a"/>`+T(86+(a+c)*s+8,y+16,'約'+(a+c)+'m',{a:'start',s:14,w:800})});
 return svg(640,300,`<rect x="86" y="14" width="14" height="14" rx="3" fill="#5aa7d6"/>`+T(106,26,'空走距離',{a:'start',s:13})+`<rect x="186" y="14" width="14" height="14" rx="3" fill="#e2803a"/>`+T(206,26,'制動距離',{a:'start',s:13})+T(620,26,'乾いた路面・普通乗用車の目安',{a:'end',s:12,w:600})+b+T(320,288,'20→40→80と速度が2倍になるたび、制動距離は約4倍',{s:13}),'速度別の停止距離')};
F.armsignals=()=>{const p=(x,a,b,t,u)=>`<g transform="translate(${x} 120)"><rect x="-44" y="-52" width="88" height="86" rx="16" fill="${C.me}" stroke="#1b2a33" stroke-width="2"/><rect x="-32" y="-42" width="64" height="34" rx="6" fill="#dcecf3"/><rect x="-38" y="30" width="16" height="14" rx="4" fill="#1b2a33"/><rect x="22" y="30" width="16" height="14" rx="4" fill="#1b2a33"/><circle cx="16" cy="-24" r="9" fill="#e0ab83"/><path d="${a}" stroke="#e0ab83" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`+T(x,196,t)+T(x,216,u,{s:12,w:600});
 return svg(640,232,p(90,'M36 -10H82','','右折・転回・右へ','腕を水平に')+p(250,'M36 -10H66V-46','','左折・左へ','ひじを垂直に上')+p(410,'M36 -6L70 26','','徐行・停止','斜め下にのばす')+p(560,'M36 -6L64 24','','後退','斜め下で前後に動かす')+T(320,28,'後ろから見た図。右の窓から出した右腕',{s:13,w:600}),'手による合図')};
F.overtake=()=>svg(640,250,
 road(20,40,290,80)+dash('M20 80H310')+car(70,60,0,C.me,'自')+car(170,60,0,C.ot,'')+arr('M100 66C130 104 200 112 280 68')+T(165,28,'追越し＝進路を変える')+
 road(330,40,290,80)+dash('M330 80H620')+car(380,100,0,C.me,'自')+car(470,60,0,C.ot,'')+arr('M410 100H590')+T(475,28,'追抜き＝進路はそのまま')+
 road(20,150,600,60)+dash('M20 180H260')+dash('M556 180H620')+zeb(500,150,56,60,true)+`<rect x="260" y="150" width="240" height="60" fill="${C.bad}" opacity=".45"/>`+car(110,165,0,C.me,'')+T(380,186,'手前30m以内は禁止',{c:'#fff',s:16})+T(320,238,'交差点・踏切・横断歩道・自転車横断帯の手前30m',{s:13}),'追越しと追抜きの違い、30m以内の禁止');
F.turns=()=>{const x=(ox,t,b)=>`<g transform="translate(${ox} 0)">`+cross(0,40,190,76,76)+dash('M95 40V97','#fff','10 8')+dash('M95 173V230','#fff','10 8')+dash('M0 135H57','#fff','10 8')+dash('M133 135H190','#fff','10 8')+b+'</g>'+T(ox+95,252,t.split('：')[0],{w:800})+T(ox+95,272,t.split('：')[1],{s:13,w:600});
 return svg(640,286,x(20,'左折：左端に寄せて曲がる',car(68,205,-90,C.me,'')+arr('M66 178C66 162 56 154 20 154'))+x(226,'右折：中央に寄せ、中心の内側',car(82,205,-90,C.me,'')+`<circle cx="95" cy="135" r="4" fill="${C.yel}"/>`+arr('M82 178C82 140 100 118 170 118'))+x(432,'一方通行からの右折：右端に寄せる',`<rect x="57" y="173" width="76" height="57" fill="${C.road}"/>`+car(120,205,-90,C.me,'')+arr('M120 178C120 140 130 118 176 118')),'左折・右折・一方通行からの右折の寄せ方')};
F.roundabout=()=>svg(640,290,road(200,115,240,60)+road(290,30,60,230)+`<circle cx="320" cy="145" r="88" fill="${C.road}"/><circle cx="320" cy="145" r="34" fill="#9bbf9a" stroke="#fff" stroke-width="4"/>`+dash('M255 175A72 72 0 0 0 268 195','#fff','6 5')+car(304,248,-90,C.me,'自')+car(258,128,-80,C.ot,'')+arr('M296 214C250 190 244 120 292 86',C.ok)+arr('M340 84C392 96 400 150 372 188',C.gr)+tag(150,90,'中の車が優先',C.ok)+tag(515,70,'右回り（時計回り）',C.blue)+tag(140,245,'入る：徐行・合図なし',C.ink)+tag(510,215,'出る：左の合図',C.bad),'環状交差点の通り方');
F.priority=()=>{const box=(ox,oy,t,b,ans)=>`<g transform="translate(${ox} ${oy})">`+b+'</g>'+T(ox+70,oy+162,t,{s:13})+T(ox+70,oy+182,ans,{s:14,w:800,c:C.ok});
 const base=(a,b)=>cross(0,0,140,a,b),mid=(a,b)=>dash(`M70 0V${70-b/2}M70 ${70+b/2}V140`,'#fff','7 6',2)+dash(`M0 70H${70-a/2}M${70+a/2} 70H140`,'#fff','7 6',2);
 return svg(640,210,
 box(12,14,'止まれの標識がある',base(52,52)+mid(52,52)+car(57,122,-90,C.me,'',.78)+car(22,57,0,C.ot,'',.78)+solid('M44 98H70','#fff',4)+`<path d="M22 104l20 0l-10 17z" fill="${C.red}"/>`,'標識のない側が先')+
 box(170,14,'道幅が違う',base(48,84)+mid(48,84)+car(58,126,-90,C.me,'',.78)+car(22,49,0,C.ot,'',.78),'広い道路が先')+
 box(328,14,'同じ幅・路面電車',base(52,52)+solid('M0 64H140','#cfd6d9',2)+solid('M0 76H140','#cfd6d9',2)+car(57,122,-90,C.me,'',.78)+`<rect x="98" y="57" width="42" height="26" rx="4" fill="#2f8f5b" stroke="#1b2a33"/>`+T(119,75,'電車',{s:12,c:'#fff'}),'路面電車が先')+
 box(486,14,'同じ幅の車どうし',base(52,52)+mid(52,52)+car(57,122,-90,C.me,'',.78)+car(22,57,0,C.ot,'左',.78),'左から来る車が先'),'信号のない交差点の優先順位')};
F.noparking=()=>{const r=(y,l,m,c)=>`<rect x="20" y="${y}" width="80" height="40" rx="10" fill="${c}"/>`+T(60,y+27,m,{s:19,w:800,c:'#fff'})+T(114,y+26,l,{a:'start',s:14});
 return svg(640,300,T(160,26,'駐停車禁止（止まるのも×）',{c:C.red,s:16})+r(38,'交差点とその端','5m',C.red)+r(84,'曲がり角','5m',C.red)+r(130,'横断歩道・自転車横断帯 前後','5m',C.red)+r(176,'踏切 前後','10m','#8e1d15')+r(222,'安全地帯の左側と前後／バス停','10m','#8e1d15')+
 `<g transform="translate(330 0)">`+T(150,26,'駐車禁止（停車は○）',{c:C.blue,s:16})+r(38,'火災報知機','1m',C.blue)+r(84,'車庫などの出入口','3m',C.blue)+r(130,'道路工事の区域の端','5m',C.blue)+r(176,'消防用機械器具の置場など','5m',C.blue)+r(222,'消火栓・消防水利','5m',C.blue)+`</g>`+T(320,288,'バス停の10mは運行時間中だけ',{s:13,w:600}),'駐停車禁止と駐車禁止の距離')};
F.sideparking=()=>{const b=(ox,w,t,s,car1,note)=>`<g transform="translate(${ox} 0)"><rect y="40" width="140" height="170" fill="${C.road}"/><rect x="-6" y="40" width="8" height="170" fill="#9aa5ac"/>${s}${car1}</g>`+T(ox+70,28,t,{s:13})+T(ox+70,236,note,{s:13,w:800,c:C.ink});
 return svg(640,256,
 b(16,0,'路側帯 0.75m以下',solid('M22 40V210'),car(38+4,125,-90,C.me,''),'線の右に沿う')+
 b(174,0,'路側帯 0.75m超',solid('M70 40V210'),car(44,125,-90,C.me,'')+arr('M4 170H28',C.yel,3)+T(16,192,'0.75m以上',{s:11,c:'#fff',a:'start'}),'中に入り左をあける')+
 b(332,0,'破線＋実線',dash('M46 40V210')+solid('M54 40V210'),car(74,125,-90,C.me,''),'入れない（駐停車禁止）')+
 b(490,0,'実線2本',solid('M46 40V210')+solid('M54 40V210'),car(74,125,-90,C.me,''),'入れない（歩行者用）'),'路側帯のある道路での駐停車')};
F.loading=()=>svg(640,230,`<rect x="20" y="180" width="600" height="8" fill="${C.road}"/>`+`<g transform="translate(120 0)"><rect x="60" y="120" width="250" height="46" rx="8" fill="${C.me}" stroke="#1b2a33" stroke-width="2"/><rect x="236" y="84" width="74" height="50" rx="10" fill="${C.me}" stroke="#1b2a33" stroke-width="2"/><rect x="262" y="92" width="42" height="26" rx="5" fill="#dcecf3"/><circle cx="110" cy="170" r="17" fill="#1b2a33"/><circle cx="264" cy="170" r="17" fill="#1b2a33"/><rect x="36" y="58" width="298" height="24" rx="4" fill="#d9a35a" stroke="#1b2a33"/><path d="M60 206H310" stroke="${C.ink}" stroke-width="2"/></g>`+T(305,222,'車の長さ＝1',{s:13})+T(305,46,'荷物の長さ 1.2倍まで（前後のはみ出しは各1/10まで）',{s:14,w:800,c:C.bad})+arr('M520 180V62',C.blue,3)+arr('M520 66V178',C.blue,3)+T(532,126,'地上から',{n:1,a:'start',s:13})+T(532,146,'3.8m以下',{n:1,a:'start',s:15,w:800,c:C.blue}),'普通自動車の積載の限度');
/* 技能の図 */
F.scurve=()=>svg(640,220,`<path d="M20 170C170 170 170 60 320 60S470 170 620 170" stroke="${C.road}" stroke-width="66" fill="none"/>`+dash('M20 170C170 170 170 60 320 60S470 170 620 170','#fff','4 10',2)+car(150,132,-38,C.me,'')+tag(150,40,'左カーブは右前に寄せて',C.ok)+tag(480,40,'右カーブは左前に寄せて',C.ok)+T(320,208,'視線は出口。後輪は前輪より内側を通るので、外側の前を使って回る',{s:13,n:1}),'S字の通り方');
F.crank=()=>svg(640,246,`<path d="M20 175H250V60H620" stroke="${C.road}" stroke-width="66" fill="none" stroke-linejoin="miter"/>`+car(150,184,0,C.me,'')+arr('M186 186C230 186 244 170 244 130')+arr('M256 118C262 76 300 54 380 52')+tag(110,120,'①外側いっぱいに寄せる',C.ok)+tag(420,125,'②角を過ぎてからハンドルを一気に',C.ok)+T(320,234,'歩く速さ。接触しそうなら止まって切り返す（脱輪・接触のまま進まない）',{s:13}),'クランクの通り方');
F.houkou=()=>svg(640,250,road(20,150,600,70)+road(280,40,74,110)+car(470,185,180,C.me,'①')+car(200,185,180,C.gr,'②')+car(317,85,90,C.ok,'③')+arr('M438 186H240',C.me)+arr('M230 180C300 180 316 160 317 122',C.ok)+tag(140,60,'②止まって周りを直接見る',C.ink)+tag(490,60,'③後輪を角に合わせて入れる',C.ok)+T(320,242,'①通り過ぎる → ②停止・確認 → ③バックで凹部へ → 前進で出る',{s:13}),'方向変換の流れ');
F.juretsu=()=>svg(640,240,road(20,80,600,120)+`<rect x="20" y="196" width="600" height="8" fill="#9aa5ac"/>`+car(420,172,180,C.gr,'')+car(170,172,180,C.gr,'')+car(176,112,180,C.me,'①')+`<rect x="236" y="150" width="122" height="44" fill="none" stroke="${C.yel}" stroke-width="3" stroke-dasharray="8 6"/>`+car(296,172,180,C.ok,'③')+arr('M208 116C240 122 252 146 270 162',C.me)+tag(140,50,'①前の車と平行に止まる',C.ink)+tag(450,50,'③枠に車体全部を入れて平行に',C.ok)+T(320,230,'①停止 → ②左後ろを確認しながらバック → ③枠の中でまっすぐに',{s:13}),'縦列駐車の流れ');
F.roban=()=>svg(640,200,road(20,50,600,100)+dash('M20 100H620')+car(80,76,0,C.me,'')+arr('M115 76C200 76 240 66 340 66')+car(384,66,0,C.ok,'')+arr('M420 66C480 66 520 76 596 76')+tag(150,30,'左の合図・左後方を目視',C.ink)+tag(384,30,'左端に平行・Pと駐車ブレーキ',C.ok)+tag(520,172,'右の合図→右後方を目視→発進',C.ink),'路端停車と発進の流れ');

/* 教科書の図。元の図を部品ごとに切り出し、説明は本文と同じ大きさの文字で添える（スマホで横に動かさなくてよい）。[切り出す範囲, 見出し, 答え] */
const CELL={
 sasetsuka:[150,[[50,35,170,120],'左折可（標示板）','**白地に青**の矢印。信号に関係なく左折できる'],[[395,35,190,120],'一方通行（標識）','**青地に白**の矢印。矢印の向きだけに進める']],
 handsignal:[150,[[70,62,180,176],'腕を水平に','向かう車は**赤**、平行に進む車は**青**'],[[390,62,180,176],'腕を垂直に','向かう車は**赤**、平行に進む車は**黄**']],
 lanes:[150,[[40,88,220,132],'2車線','ふだんは**左**を走る。右は追越し用'],[[340,88,270,132],'3車線以上','速度の遅い車から順に左。**一番右は空ける**']],
 crosswalk:[250,[[50,16,300,56],'人がいないのが明らか','**そのまま**進める'],[[50,86,300,56],'いるか分からない','**止まれる速度**に落とす'],[[50,156,300,56],'渡っている・渡ろうとしている','手前で**一時停止**'],[[50,222,300,62],'手前に止まっている車がある','前に出る前に**一時停止**']],
 drivermarks:[130,[[25,32,110,110],'初心者','免許を受けて**1年未満**'],[[185,32,110,110],'高齢者','**70歳**以上'],[[345,32,110,110],'身体障害者',''],[[505,32,110,110],'聴覚障害者','']],
 speed30:[130,[[30,78,130,130],'線も分離帯もない','**30km/h**'],[[190,78,130,130],'中央線あり','**60km/h**'],[[350,78,130,130],'中央分離帯・柵','**60km/h**'],[[505,56,120,120],'標識がある','**標識**の速度']],
 armsignals:[140,[[38,62,142,104],'右折・転回・右へ','腕を**水平**に'],[[198,62,142,104],'左折・左へ','ひじを**垂直に上**'],[[352,62,142,104],'徐行・停止','**斜め下**にのばす'],[[498,62,142,104],'後退','斜め下で**前後に動かす**'],'後ろから見た図。右の窓から出した右腕。'],
 overtake:[250,[[20,40,290,80],'追越し','**進路を変えて**、前に出る'],[[330,40,290,80],'追抜き','**進路はそのまま**、前に出る'],[[245,146,375,68],'横断歩道などの手前','**30m以内**は追越し禁止']],
 turns:[150,[[20,40,190,190],'左折','**左端**に寄せて曲がる'],[[226,40,190,190],'右折','**中央**に寄せ、中心の**すぐ内側**'],[[432,40,190,190],'一方通行からの右折','**右端**に寄せる']],
 roundabout:['r',[[222,22,196,262],'環状交差点',['入るとき：**徐行**。合図は**いらない**','中を通っている車が**優先**','**右回り**（時計回り）に進む','出るとき：**左の合図**']]],
 priority:[140,[[12,8,140,152],'「止まれ」の標識がある','標識の**ない側**が先'],[[170,8,140,152],'道幅が違う','**広い**道路が先'],[[328,8,140,152],'同じ幅で路面電車','**路面電車**が先'],[[486,8,140,152],'同じ幅の車どうし','**左から来る車**が先']],
 noparking:[],
 sideparking:[130,[[10,42,146,166],'路側帯 0.75m以下','線の**右**に沿う'],[[168,42,146,166],'路側帯 0.75m超','**中に入り**、左を0.75m以上あける'],[[326,42,146,166],'破線＋実線','**入れない**（駐停車禁止）'],[[484,42,146,166],'実線2本','**入れない**（歩行者用）']],
 loading:['r',[[140,54,400,138],'普通自動車に積める大きさ',['長さ：車の長さの**1.2倍**まで','前後のはみ出し：それぞれ**1/10**まで','高さ：地上から**3.8m**以下']]],
 scurve:['w',[[20,22,600,190],'S字',['左カーブは**右前**を外側に寄せる','右カーブは**左前**を外側に寄せる','目線は**出口**。後輪は前輪より内側を通る']]],
 crank:['w',[[20,22,600,190],'クランク',['入口で**外側いっぱい**に寄せる','角を過ぎてから、ハンドルを**一気に**切る','歩く速さで。当たりそうなら**止まって切り返す**']]],
 houkou:['w',[[150,38,380,184],'方向変換',['①通り過ぎて、②**止まって**周りを直接見る','③**後輪を角に合わせて**、バックで入れる','まっすぐに直して止まり、前進で出る']]],
 juretsu:['w',[[100,78,400,128],'縦列駐車',['①前の車と**平行に**止まる','左後ろを確かめながらバックする','③**枠の中に車体を全部**入れ、まっすぐにする']]]
};
const k2=t=>t.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const SD=[[20,6,3],[30,8,6],[40,11,11],[50,14,18],[60,17,27],[80,22,54],[100,28,84]];
window.DLS_FIGM=n=>{if(n==='stopdist')return `<div class="sd"><p class="lg"><span><i class="a"></i>空走距離</span><span><i class="c"></i>制動距離</span></p>${SD.map(([v,a,c])=>`<div><span>${v}<small>km/h</small></span><span class="br"><i class="a" style="width:${a/112*100}%"></i><i class="c" style="width:${c/112*100}%"></i></span><span><b>${a+c}m</b></span></div>`).join('')}<p class="cap">乾いた路面の目安。速度が2倍になると、制動距離は約<b>4倍</b>。</p></div>`;
 const d=CELL[n];if(!d)return F[n]?`<div class="fig" tabindex="0">${F[n]()}</div>`:'';if(!d.length)return '';
 bare=true;const src=F[n]();bare=false;const m=d[0],cs=d.slice(1).filter(Array.isArray),cap=d.slice(1).find(x=>typeof x==='string');
 const cut=(b,t)=>src.replace(/viewBox="[^"]+"/,`viewBox="${b.join(' ')}"`).replace(/aria-label="[^"]*"/,`aria-label="${t}"`);
 return `<div class="fm ${typeof m==='string'?m:''}" ${typeof m==='number'?`style="--w:${m}px"`:''}>${cs.map(([b,t,x])=>`<figure><div class="pic">${cut(b,t)}</div><figcaption><span class="t">${t}</span>${Array.isArray(x)?`<ul>${x.map(z=>`<li>${k2(z)}</li>`).join('')}</ul>`:x?`<span class="x">${k2(x)}</span>`:''}</figcaption></figure>`).join('')}</div>${cap?`<p class="cap">${cap}</p>`:''}`};
window.DLS_FIG=n=>F[n]?F[n]():'';window.DLS_FIGS=Object.keys(F);

/* 標示 */
const mk=(b,h=110)=>`<svg viewBox="0 0 160 ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="160" height="${h}" rx="10" fill="${C.road}"/>${b}</svg>`;
const M={
 'm-center-yellow':['黄の中央線','追越しのため右側部分に**はみ出してはいけない**。',mk(solid('M80 0V110',C.yel,6)),'規制'],
 'm-center-white':['白の中央線','破線：はみ出して追い越せる（禁止場所でなければ）。太い**実線**は、片側の幅が6m以上などで、はみ出してはいけない。',mk(dash('M52 0V110','#fff','18 14',5)+solid('M112 0V110','#fff',7)),'規制'],
 'm-lane-yellow':['黄の車線境界線','その線を越えて**進路変更してはいけない**。右左折のためでも越えられない。自分の側に白の破線が並んでいれば越えられる。',mk(solid('M80 0V110',C.yel,5)+solid('M20 0V110','#fff',4)+solid('M140 0V110','#fff',4)),'規制'],
 'm-curb-solid':['縁石の黄色い実線','**駐停車禁止**。',mk(`<rect x="0" y="0" width="22" height="110" fill="#cfd6d9"/>`+solid('M26 0V110',C.yel,8)),'規制'],
 'm-curb-dash':['縁石の黄色い破線','**駐車禁止**（停車はできる）。',mk(`<rect x="0" y="0" width="22" height="110" fill="#cfd6d9"/>`+dash('M26 0V110',C.yel,'18 14',8)),'規制'],
 'm-side1':['路側帯（実線1本）','歩行者と軽車両が通れる。幅が0.75mを超えれば、中に入って駐停車できる。',mk(solid('M44 0V110','#fff',5)),'規制'],
 'm-side2':['駐停車禁止路側帯','実線と破線。歩行者と軽車両は通れるが、車は中に入って**駐停車できない**。',mk(dash('M40 0V110','#fff','14 10',4)+solid('M50 0V110','#fff',4)),'規制'],
 'm-side3':['歩行者用路側帯','実線2本。**歩行者だけ**が通れる。軽車両は通れず、駐停車もできない。',mk(solid('M40 0V110','#fff',4)+solid('M50 0V110','#fff',4)),'規制'],
 'm-diamond':['横断歩道または自転車横断帯あり','前方に横断歩道などがあることの**予告**。',mk('<path d="M80 10L98 55L80 100L62 55z" fill="none" stroke="#fff" stroke-width="7"/>'),'指示'],
 'm-triangle':['前方優先道路','交差する前方の道路が優先。**自分がゆずる側**。',mk('<path d="M80 98L52 14H108z" fill="none" stroke="#fff" stroke-width="7"/>'),'指示'],
 'm-stopban':['停止禁止部分','通過はできるが、**中で止まるおそれ**があるときは入れない（消防署の前など）。',mk('<rect x="28" y="18" width="104" height="74" fill="none" stroke="#fff" stroke-width="5"/><path d="M28 48L58 18M28 80L90 18M48 92L122 18M84 92L132 44M116 92L132 76" stroke="#fff" stroke-width="4"/>'),'規制'],
 'm-noentry':['立入り禁止部分','車は**入ってはいけない**。',mk(`<rect x="28" y="18" width="104" height="74" fill="none" stroke="${C.yel}" stroke-width="6"/><path d="M34 50L60 24M34 84L94 24M58 86L122 24M96 86L126 56" stroke="#fff" stroke-width="5"/>`),'規制'],
 'm-zebra':['導流帯（ゼブラ）','車の通り道を整理するための表示。みだりに走らない。',mk('<path d="M40 100L80 10L120 100z" fill="none" stroke="#fff" stroke-width="4"/><path d="M50 88H110M58 68H102M66 48H94M74 28H86" stroke="#fff" stroke-width="7"/>'),'指示'],
 'm-speed':['最高速度','黄色の数字。その速度を超えてはいけない。',mk(`<text x="80" y="80" font-size="70" font-weight="800" fill="${C.yel}" text-anchor="middle" font-family="Mulish,sans-serif">30</text>`),'規制'],
 'm-uturn':['転回禁止','転回（Uターン）してはいけない。数字があればその時間帯。',mk(`<path d="M58 96V44a22 22 0 0 1 44 0V74" fill="none" stroke="${C.yel}" stroke-width="9"/><path d="M88 66L102 86L116 66z" fill="${C.yel}"/><path d="M46 24L114 96" stroke="${C.yel}" stroke-width="7"/>`),'規制'],
 'm-safety':['安全地帯','路面電車の乗降客などの場所。車は**入ってはいけない**。',mk(`<rect x="34" y="14" width="92" height="82" rx="8" fill="none" stroke="${C.yel}" stroke-width="7"/><rect x="44" y="24" width="72" height="62" rx="5" fill="none" stroke="#fff" stroke-width="5"/>`),'指示'],
 'm-priority':['専用通行帯','示された車（路線バスなど）だけが通る車線。小型特殊・原付・軽車両は通れる。',mk('<path d="M34 0V110M126 0V110" stroke="#fff" stroke-width="4"/><text x="80" y="46" font-size="26" font-weight="800" fill="#fff" text-anchor="middle">バス</text><text x="80" y="82" font-size="26" font-weight="800" fill="#fff" text-anchor="middle">専用</text>'),'規制'],
 'm-diagonal':['右左折の方法（右折）','交差点の中で通る部分を示す。矢印に沿って曲がる。',mk('<path d="M46 104V70Q46 40 84 40H112" fill="none" stroke="#fff" stroke-width="9"/><path d="M106 24L134 40L106 56z" fill="#fff"/>'),'規制']
};
window.DLS_MARKS=Object.entries(M).map(([id,[n,m,svg,c]])=>({id,n,m,svg,cat:'標示',sub:c}));
})();
