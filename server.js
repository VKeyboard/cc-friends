const http=require('http'),fs=require('fs');
const F=(fs.existsSync('/var/data')?'/var/data':'/tmp')+'/cc.json';
let d={p:{},f:{},l:{},c:{}};try{d=JSON.parse(fs.readFileSync(F,'utf8'))}catch(e){}
const sv=()=>{try{fs.writeFileSync(F,JSON.stringify(d))}catch(e){}};
const C=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
const E=c=>{if(!c)return null;d.p[c]=d.p[c]||1;d.f[c]=d.f[c]||[];d.l[c]=d.l[c]||0;return c};
const J=(r,s,o)=>{r.writeHead(s,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'});r.end(JSON.stringify(o))};
const B=q=>new Promise(z=>{let t='';q.on('data',x=>t+=x);q.on('end',()=>{try{z(JSON.parse(t||'{}'))}catch(e){z({})}})});
http.createServer(async(q,r)=>{
 const u=new URL(q.url,'http://x'),p=u.pathname;let b={};
 if(q.method==='POST')b=await B(q);
 if(p==='/')return J(r,200,{ok:1,n:Object.keys(d.p).length});
 if(p==='/player'){const c=E(C(b.code));if(!c)return J(r,400,{e:'code'});sv();return J(r,200,{code:c,friends:d.f[c].length})}
 if(p==='/friend'){const a=E(C(b.code)),o=E(C(b.friend));if(!a||!o||a===o)return J(r,400,{e:'codes'});
  if(d.f[a].indexOf(o)<0)d.f[a].push(o);if(d.f[o].indexOf(a)<0)d.f[o].push(a);sv();return J(r,200,{ok:1,friends:d.f[a].length})}
 if(p==='/friends'){const c=E(C(u.searchParams.get('code')));if(!c)return J(r,400,{e:'code'});return J(r,200,{friends:d.f[c]})}
 if(p==='/life'){const a=E(C(b.from)),o=E(C(b.to));if(!a||!o)return J(r,400,{e:'codes'});
  if(d.f[o].indexOf(a)<0)return J(r,403,{e:'not friends'});d.l[o]=Math.min(9,d.l[o]+1);sv();return J(r,200,{ok:1})}
 if(p==='/inbox'){const c=E(C(u.searchParams.get('code')));if(!c)return J(r,400,{e:'code'});const n=d.l[c];d.l[c]=0;sv();return J(r,200,{lives:n})}
 if(p==='/card'&&q.method==='POST'){const c=E(C(b.code));if(!c)return J(r,400,{e:'code'});const k=b.card||{};
  d.c[c]={code:c,name:String(k.name||'').slice(0,24),levels:+k.levels||0,stars:+k.stars||0,gold:+k.gold||0};sv();return J(r,200,{ok:1})}
 if(p==='/card'){const c=C(u.searchParams.get('code'));return J(r,200,d.c[c]||{code:c,empty:1})}
 J(r,404,{e:'nf'})}).listen(process.env.PORT||10000,()=>console.log('up'));
