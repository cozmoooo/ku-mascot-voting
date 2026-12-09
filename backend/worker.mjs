const IDs=['wahaj','madar','bayan','noor','barq'];
const enc=new TextEncoder();
async function mac(secret,value){const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(value)));}
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
async function match(a,b,key){const [x,y]=await Promise.all([mac(key,a),mac(key,b)]);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;}
async function counts(db){const {results}=await db.prepare('SELECT choice, COUNT(*) AS n FROM votes GROUP BY choice').all();const c=Object.fromEntries(IDs.map(i=>[i,0]));for(const row of results)if(IDs.includes(row.choice))c[row.choice]=Number(row.n);return c;}
export default {async fetch(req,env){
 const origin=req.headers.get('Origin');const allowed=env.SITE_ORIGIN;const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
 if(origin&&origin===allowed)headers['Access-Control-Allow-Origin']=origin;
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&origin!==allowed)return json({error:'origin'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});
 if(!env.EMAIL_PEPPER||!env.RESET_CODE||env.EMAIL_PEPPER.length<32||env.RESET_CODE.length<24||!env.RESET_CODE.startsWith('RESET-')||env.RESET_CODE.includes('@')||!allowed)return json({error:'configuration'},503);
 try{
 const path=new URL(req.url).pathname;
 if(path==='/api/votes'&&req.method==='GET')return json({counts:await counts(env.DB)});
 if(path!=='/api/vote'||req.method!=='POST')return json({error:'not found'},404);
 if(!(req.headers.get('Content-Type')||'').startsWith('application/json'))return json({error:'content type'},415);
 const body=await req.text();if(body.length>2048)return json({error:'too large'},413);
 let d;try{d=JSON.parse(body);}catch{return json({error:'invalid json'},400);}
 if(!d||typeof d.email!=='string'||d.email.length>254)return json({error:'invalid email'},400);
 const input=d.email.trim();
 if(await match(input,env.RESET_CODE,env.EMAIL_PEPPER)){await env.DB.prepare('DELETE FROM votes').run();return json({reset:true,counts:await counts(env.DB)});}
 const email=input.toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!IDs.includes(d.choice))return json({error:'invalid email or choice'},400);
 const id=hex(await mac(env.EMAIL_PEPPER,email));
 const result=await env.DB.prepare('INSERT INTO votes (email_hash,choice) VALUES (?,?) ON CONFLICT(email_hash) DO NOTHING').bind(id,d.choice).run();
 return json({counts:await counts(env.DB)},result.meta.changes===1?200:409);
 }catch{return json({error:'server error'},500);}
}};
