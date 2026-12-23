'use strict';
const {createHash,createHmac,createPublicKey,timingSafeEqual,verify,randomBytes}=require('node:crypto');
const ISS='https://oauth.telegram.org';
const random=()=>randomBytes(32).toString('base64url');
const sha=x=>createHash('sha256').update(x).digest('base64url');
const equal=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
const fail=()=>{throw Error('Authentication validation failed')};
function verifyIdToken(token,keys,clientId,nonce,now=Math.floor(Date.now()/1000)){
  if(typeof token!=='string'||token.length>24000)fail();
  const parts=token.split('.');if(parts.length!==3||parts.some(x=>!x||!/^[A-Za-z0-9_-]+$/.test(x)))fail();
  const [header,data,sig]=parts;let h,p;try{h=JSON.parse(Buffer.from(header,'base64url'));p=JSON.parse(Buffer.from(data,'base64url'))}catch{fail()}
  if(h.alg!=='RS256'||typeof h.kid!=='string')fail();
  const matches=keys.filter(k=>k.kid===h.kid&&k.kty==='RSA'&&(!k.use||k.use==='sig')&&(!k.alg||k.alg==='RS256'));
  if(matches.length!==1||!verify('RSA-SHA256',Buffer.from(header+'.'+data),createPublicKey({key:matches[0],format:'jwk'}),Buffer.from(sig,'base64url')))fail();
  if(p.iss!==ISS||!(p.aud===String(clientId)||(Array.isArray(p.aud)&&p.aud.length===1&&p.aud[0]===String(clientId)))||typeof p.sub!=='string'||!p.sub||!Number.isInteger(p.exp)||p.exp<=now||!Number.isInteger(p.iat)||p.iat>now+60||p.iat<now-900||!equal(p.nonce,nonce))fail();
  if(p.nbf!==undefined&&(!Number.isInteger(p.nbf)||p.nbf>now+60))fail();
  if(p.azp!==undefined&&p.azp!==String(clientId))fail();
  const id=String(p.id??'');if(!/^\d{1,20}$/.test(id))fail();
  return {id,name:String(p.name||p.given_name||'Пользователь Telegram').slice(0,100),username:typeof p.preferred_username==='string'?p.preferred_username.slice(0,64):''};
}
function verifyMiniApp(raw,botToken,now=Math.floor(Date.now()/1000)){
  if(typeof raw!=='string'||raw.length>16000||!botToken)fail();
  const params=new URLSearchParams(raw),seen=new Set();for(const [k] of params){if(seen.has(k))fail();seen.add(k)}
  const hash=params.get('hash');if(!hash||!/^[0-9a-f]{64}$/.test(hash))fail();
  params.delete('hash');params.sort();
  const message=[...params].map(([k,v])=>k+'='+v).join('\n');
  const secret=createHmac('sha256','WebAppData').update(botToken).digest();
  const actual=createHmac('sha256',secret).update(message).digest('hex');
  if(!equal(hash,actual))fail();
  const authDate=Number(params.get('auth_date'));if(!Number.isInteger(authDate)||authDate>now+30||now-authDate>300)fail();
  let user;try{user=JSON.parse(params.get('user'))}catch{fail()}
  if(!user||!Number.isSafeInteger(user.id)||user.id<=0)fail();
  return {id:String(user.id),name:[user.first_name,user.last_name].filter(x=>typeof x==='string').join(' ').slice(0,100)||'Пользователь Telegram',username:typeof user.username==='string'?user.username.slice(0,64):'',replayHash:hash};
}
module.exports={ISS,random,sha,equal,verifyIdToken,verifyMiniApp};
