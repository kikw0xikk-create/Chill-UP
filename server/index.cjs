'use strict';
// Serve the static free-play demo and optional Telegram authentication on the same origin.
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {ISS,random,sha,equal,verifyIdToken,verifyMiniApp}=require('./auth.cjs');
const dist=path.resolve(__dirname,'../dist');
const cid=process.env.TELEGRAM_CLIENT_ID||'', secret=process.env.TELEGRAM_CLIENT_SECRET||'', bot=process.env.TELEGRAM_BOT_TOKEN||'';
const origin=process.env.PUBLIC_ORIGIN||'', configured=!!(cid&&secret&&origin), mini=!!(bot&&origin);
if(origin&&(!origin.startsWith('https://')||new URL(origin).origin!==origin))throw Error('PUBLIC_ORIGIN must be the exact HTTPS origin without a trailing slash');
if((cid||secret)&&(!configured||!/^\d+$/.test(cid)))throw Error('Set PUBLIC_ORIGIN, numeric TELEGRAM_CLIENT_ID, and TELEGRAM_CLIENT_SECRET together');
const data=path.resolve(process.env.AUTH_DATA_DIR||path.join(__dirname,'../private-data'));if(data===dist||data.startsWith(dist+path.sep))throw Error('AUTH_DATA_DIR must be outside dist');
fs.mkdirSync(data,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(data,'accounts.sqlite'));db.exec('CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, name TEXT NOT NULL, username TEXT NOT NULL, created INTEGER NOT NULL);');
const save=db.prepare('INSERT INTO accounts VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,username=excluded.username');
const pending=new Map(),sessions=new Map(),used=new Map();
const ttl=8*3600e3;
function clearOld(map){const now=Date.now(); for(const [k,v] of map)if(v.exp<=now)map.delete(k)}
setInterval(()=>{[pending,sessions,used].forEach(clearOld)},60000).unref();
const cookie=(name,value,maxAge)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+maxAge;
const cookies=req=>Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')).filter(x=>x.length===2));
function headers(res){res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store')}
function json(res,code,body){headers(res);res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body))}
function redirect(res,url){headers(res);res.writeHead(303,{Location:url});res.end()}
function register(req,res,u){save.run(u.id,u.name,u.username,Date.now());clearOld(sessions);if(sessions.size>=5000)throw Error('Session limit');sessions.delete(cookies(req).chill_session);const sid=random();sessions.set(sid,{user:{id:u.id,name:u.name,username:u.username},exp:Date.now()+ttl});res.setHeader('Set-Cookie',[cookie('chill_session',sid,ttl/1000),cookie('chill_oauth','',0)]);return sessions.get(sid).user}
function session(req){const sid=cookies(req).chill_session,s=sessions.get(sid);if(!s||s.exp<=Date.now()){sessions.delete(sid);return null}return s.user}
async function body(req){let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>20000)throw Error('Body too large');chunks.push(c)}return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost');const p=u.pathname;
  try{
    if(req.method==='GET'&&p==='/auth/session')return json(res,200,{user:session(req),oauth:configured,mini});
    if(req.method==='GET'&&p==='/auth/login'){
      if(!configured)return json(res,503,{error:'Telegram login is not configured'});
      clearOld(pending);if(pending.size>=1000)return json(res,429,{error:'Try later'});
      const state=random(),nonce=random(),verifier=random();pending.set(state,{nonce,verifier,exp:Date.now()+5*60000});
      res.setHeader('Set-Cookie',cookie('chill_oauth',state,300));
      const q=new URLSearchParams({client_id:cid,redirect_uri:origin+'/auth/callback',response_type:'code',scope:'openid profile',state,nonce,code_challenge:sha(verifier),code_challenge_method:'S256'});
      return redirect(res,ISS+'/auth?'+q);
    }
    if(req.method==='GET'&&p==='/auth/callback'){
      const state=u.searchParams.get('state'), code=u.searchParams.get('code'),entry=pending.get(state);
      if(!configured||!entry||!equal(cookies(req).chill_oauth,state))return redirect(res,'/?auth=failed#auth');
      pending.delete(state);if(entry.exp<=Date.now()||!code||code.length>5000||u.searchParams.get('error'))return redirect(res,'/?auth=failed#auth');
      const response=await fetch(ISS+'/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(cid+':'+secret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:origin+'/auth/callback',client_id:cid,code_verifier:entry.verifier}),signal:AbortSignal.timeout(10000),redirect:'error'});
      if(!response.ok)throw Error('Token exchange failed');const tokens=await response.json();
      const keysResponse=await fetch(ISS+'/.well-known/jwks.json',{redirect:'error',signal:AbortSignal.timeout(10000)});if(!keysResponse.ok)throw Error('Keys unavailable');
      const keys=await keysResponse.json();const profile=verifyIdToken(tokens.id_token,keys.keys||[],cid,entry.nonce);register(req,res,profile);return redirect(res,'/#profile');
    }
    if(req.method==='POST'&&(p==='/auth/logout'||p==='/auth/miniapp')){
      if(!origin||req.headers.origin!==origin)return json(res,403,{error:'Request origin not allowed'});
      if(p==='/auth/logout'){sessions.delete(cookies(req).chill_session);res.setHeader('Set-Cookie',cookie('chill_session','',0));return json(res,200,{ok:true})}
      if(!mini)return json(res,503,{error:'Mini App login is not configured'});
      if(!String(req.headers['content-type']||'').startsWith('application/json'))return json(res,415,{error:'JSON required'});
      const input=await body(req),verified=verifyMiniApp(input.initData,bot);clearOld(used);if(used.has(verified.replayHash)||used.size>=10000)return json(res,409,{error:'Reopen the Mini App'}); 
      const user=register(req,res,verified);used.set(verified.replayHash,{exp:Date.now()+5*60000});return json(res,200,{user});
    }
    if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
    if(p.startsWith('/auth/'))return json(res,404,{error:'Not found'});
    const target=path.resolve(dist,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
    if(!target.startsWith(dist+path.sep)||!MIME[path.extname(target)]||!fs.existsSync(target)||!fs.statSync(target).isFile())return json(res,404,{error:'Not found'});
    headers(res);res.setHeader('Content-Type',MIME[path.extname(target)]);
    if(req.method==='HEAD')return res.end();
    if(target.endsWith('index.html')){
      let html=fs.readFileSync(target,'utf8');
      if(configured||mini)html=html.replace('</head>','<meta name="chill-auth" content="enabled">'+(mini?'<script src="https://telegram.org/js/telegram-web-app.js"></script>':'')+'</head>');
      return res.end(html);
    }
    fs.createReadStream(target).pipe(res);
  }catch(e){if(p==='/auth/callback')return redirect(res,'/?auth=failed#auth');if(!res.headersSent)json(res,400,{error:'Request failed'});else res.end()}
});
server.listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1',()=>console.log('Chill UP: demo + Telegram auth '+((configured||mini)?'configured':'disabled')));
