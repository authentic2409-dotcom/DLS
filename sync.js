/* DLS v9 端末間同期（Supabase）。テーブルとログインは v8 と同じものを使う */
(()=>{
'use strict';
const URL_='https://aehbotfddveisdpufksb.supabase.co',KEY_='sb_publishable_Ys364v3KM_Oc1loOo550uQ_QPrx2RB9',TBL='license_device_progress',LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const D=window.DLS,esc=D.esc;
let dev;try{dev=localStorage.getItem('license_at_cloud_device_id');if(!dev){dev='dev-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);localStorage.setItem('license_at_cloud_device_id',dev)}}catch(e){dev='tmp-'+Math.random().toString(36).slice(2)}
let c=null,user=null,ready=false,ch=null,live=false,lastBody='',pt=0,gt=0,busy=false,again=false,state='off',msg='',boxEl=null,libP=null;
const TXT={off:'ログインしていません',load:'接続しています',busy:'保存しています',on:'同期できています',err:'同期できていません',net:'オフラインです。つながったら自動で同期します'};
function set(s,m=''){state=s;msg=m;D.setSync({on:'on',busy:'busy',load:'busy',err:'err',net:'err'}[s]||'');draw()}
function draw(){if(!boxEl||!document.contains(boxEl))return;const cls={on:'ok',busy:'warn',load:'warn',err:'bad',net:'warn'}[state]||'';
 const typing=boxEl.querySelector('input')&&!user&&(document.activeElement&&boxEl.contains(document.activeElement)||[...boxEl.querySelectorAll('input')].some(i=>i.value));
 if(typing){const m=boxEl.querySelector('#sm');if(m)m.textContent=msg;const t=boxEl.querySelector('#stt');if(t){t.className='tag '+cls;t.textContent=TXT[state]}return}
 boxEl.innerHTML=`<h2>端末間の同期</h2><p style="margin-bottom:10px"><span class="tag ${cls}" id="stt">${TXT[state]}</span></p>`+(user?`<p class="sm" style="margin-bottom:4px">${esc(user.email||'')}</p><p class="sm mut" style="margin-bottom:14px">${live?'ほかの端末で解いた記録も、すぐに反映される。':'画面を開いたときに、ほかの端末の記録を取り込む。'}</p><div class="row"><button class="btn sml" id="snow">今すぐ同期</button><button class="btn sml" id="sout">ログアウト</button></div><p class="sm mut" id="sm" role="status" style="margin-top:10px">${esc(msg)}</p>`:
 `<p class="sm mut" style="margin-bottom:14px">スマホ・タブレット・PCで同じ記録を使える。CBA MasterGuide・TOEICと同じアカウントでログイン。</p><form class="stack" style="gap:12px" id="sf"><label class="f">メールアドレス<input type="email" name="email" autocomplete="username" required></label><label class="f">パスワード<input type="password" name="password" autocomplete="current-password" required></label><button class="btn pri" type="submit">ログインして同期</button><p class="sm" id="sm" role="alert" style="color:var(--bad)">${esc(msg)}</p></form>`);
 const f=boxEl.querySelector('#sf');if(f)f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;b.textContent='ログインしています';const m=f.querySelector('#sm');m.textContent='';try{await client();const r=await Promise.race([c.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value}),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),20000))]);if(r.error)throw r.error;f.reset();await begin(r.data.user)}catch(x){b.disabled=false;b.textContent='ログインして同期';const t=String(x&&x.message||x);m.textContent=/invalid login/i.test(t)?'メールアドレスかパスワードが違います。':/confirm/i.test(t)?'メールの確認がまだ終わっていません。届いたメールのリンクを開いてください。':'接続できませんでした。通信を確認して、もう一度試してください。'}};
 const n=boxEl.querySelector('#snow');if(n)n.onclick=()=>pull().then(()=>D.toast('同期しました')).catch(fail);const o=boxEl.querySelector('#sout');if(o)o.onclick=async()=>{try{await push(true)}catch(e){}try{await c.auth.signOut({scope:'local'})}catch(e){}end();D.toast('ログアウトしました。記録はこの端末に残っています')}}
function fail(e){set(navigator.onLine===false?'net':'err','この端末の記録は残っています。')}
function lib(){return libP||(libP=new Promise((ok,ng)=>{if(window.supabase)return ok();const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{libP=null;ng(new Error('lib'))};document.head.append(s)}))}
async function client(){if(c)return c;await lib();c=window.supabase.createClient(URL_,KEY_,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});c.auth.onAuthStateChange((ev,s)=>{if(ev==='SIGNED_OUT')end();else if(s&&s.user&&!user)setTimeout(()=>begin(s.user).catch(fail),0)});return c}
function end(){user=null;ready=false;live=false;lastBody='';if(ch&&c){try{c.removeChannel(ch)}catch(e){}}ch=null;set('off')}
let bP=null;
function begin(u){if(user&&user.id===u.id&&ready)return Promise.resolve();if(bP)return bP;user=u;set('load');bP=(async()=>{await pull();ch=c.channel('license-device-'+u.id).on('postgres_changes',{event:'*',schema:'public',table:TBL,filter:'user_id=eq.'+u.id},p=>{if(p.new&&p.new.device_id===dev)return;clearTimeout(gt);gt=setTimeout(()=>pull().catch(fail),600)}).subscribe(s=>{live=s==='SUBSCRIBED';draw()})})().catch(e=>{user=ready?user:null;throw e}).finally(()=>{bP=null});return bP}
async function pull(){if(!user||!c)return;if(busy){again=true;return}busy=true;set(ready?'busy':'load');try{const{data,error}=await c.from(TBL).select('device_id,payload,updated_at').eq('user_id',user.id);if(error)throw error;D.apply(data||[]);ready=true;await push(true);set('on')}finally{busy=false;if(again){again=false;setTimeout(()=>pull().catch(fail),300)}}}
async function push(now){if(!user||!ready||!c)return;const store=D.store,body=JSON.stringify(store.v9)+JSON.stringify(store._versions);if(body===lastBody)return;const{error}=await c.from(TBL).upsert({user_id:user.id,device_id:dev,payload:{schema:1,deviceId:dev,store},updated_at:new Date().toISOString()},{onConflict:'user_id,device_id'});if(error)throw error;lastBody=body;if(!now||state!=='load')set('on')}
window.DLS_SYNC={push(){if(!user||!ready)return;D.setSync('busy');clearTimeout(pt);pt=setTimeout(()=>push().catch(fail),2500)},box(el){boxEl=el;draw()}};
{const e=document.getElementById('syncbox');if(e)window.DLS_SYNC.box(e)}
addEventListener('online',()=>{if(user)pull().catch(fail);else boot()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(user&&ready){clearTimeout(pt);push().catch(()=>{})}}else if(user&&ready){clearTimeout(gt);gt=setTimeout(()=>pull().catch(fail),400)}});
/* 前にログインした端末だけ、自動で接続する */
async function boot(){let has=false;try{has=Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))}catch(e){}if(!has&&!/access_token|type=recovery/.test(location.hash))return;set('load');try{await client();const{data}=await c.auth.getSession();if(data.session)await begin(data.session.user);else set('off')}catch(e){fail(e)}}
boot();
})();
