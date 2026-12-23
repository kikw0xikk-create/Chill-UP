const assert=require("node:assert/strict");const crypto=require("node:crypto");
const {ISS,verifyIdToken,verifyMiniApp}=require("../server/auth.cjs");
const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});const key={...publicKey.export({format:'jwk'}),kid:'test',alg:'RS256'};
const now=1700000000,nonce='test-nonce',cid='123456';
function jwt(patch={},header={}){const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');const p={iss:ISS,aud:cid,sub:'unique',exp:now+60,iat:now,id:555,name:'Test only',nonce,...patch};const raw=enc({alg:'RS256',kid:'test',...header})+'.'+enc(p);return raw+'.'+crypto.sign('RSA-SHA256',Buffer.from(raw),privateKey).toString('base64url')}
const valid=jwt();assert.equal(verifyIdToken(valid,[key],cid,nonce,now).id,'555');
for(const patch of [{aud:'other'},{iss:'https://other.invalid'},{exp:now-1},{nonce:'wrong'},{iat:now-1000},{id:'bad'}])assert.throws(()=>verifyIdToken(jwt(patch),[key],cid,nonce,now));
assert.throws(()=>verifyIdToken(jwt({},{alg:'none'}),[key],cid,nonce,now));assert.throws(()=>verifyIdToken(valid.slice(0,-10)+'abcdefghij',[key],cid,nonce,now));
const bot='fake-test-token';function signed(date=now){const p=new URLSearchParams({auth_date:String(date),query_id:'test',user:JSON.stringify({id:555,first_name:'Test'})});p.sort();const secret=crypto.createHmac('sha256','WebAppData').update(bot).digest();p.set('hash',crypto.createHmac('sha256',secret).update([...p].map(([k,v])=>k+'='+v).join('\n')).digest('hex'));return p.toString()}
assert.equal(verifyMiniApp(signed(),bot,now).id,'555');
assert.throws(()=>verifyMiniApp(signed(now-360),bot,now));assert.throws(()=>verifyMiniApp(signed().replace('Test','Fake'),bot,now));assert.throws(()=>verifyMiniApp(signed(), 'wrong-token',now));assert.throws(()=>verifyMiniApp(signed()+'&auth_date='+now,bot,now));
console.log('OIDC signature, issuer, audience, expiration, nonce and Mini App integrity/freshness checks passed.');
