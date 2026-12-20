import { createHash, timingSafeEqual } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

const EXPECTED=Buffer.from(process.env.BISAA_HASH||'', 'hex');
const ACCESS_HASH=Buffer.from(process.env.BISAA_CODE_HASH||'', 'hex');
const LINK_TOKEN=process.env.BISAA_LINK_TOKEN||'';
const ORIGIN='https://lohanrosha02-gif.github.io';
const SQL=neon(process.env.DATABASE_URL);
const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'600','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
function valid(request){
 const bearer=request.headers.get('authorization')||'';
 if(!/^Bearer [0-9a-f]{48}$/.test(bearer)||EXPECTED.length!==32)return false;
 return timingSafeEqual(createHash('sha256').update(bearer.slice(7)).digest(),EXPECTED);
}
const idValid=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const photoValid=photo=>photo===null||(typeof photo==='string'&&photo.length<=550000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo));
async function readBody(req){
 const length=Number(req.headers.get('content-length'));
 if(length>560000)throw new Error('large');
 const text=await req.text();
 if(text.length>560000)throw new Error('large');
 return JSON.parse(text);
}
async function exchangeAccess(request){
 if(request.method!=='POST')return reply({error:'Método inválido'},405);
 if(ACCESS_HASH.length!==32||!(/^[0-9a-f]{48}$/.test(LINK_TOKEN)))return reply({error:'Acesso indisponível'},503);
 const body=await readBody(request);
 if(typeof body.code!=='string'||body.code.length<1||body.code.length>128)return reply({error:'Código inválido'},400);
 // A shared, atomic limit applies to every login attempt, including across isolates.
 const rows=await SQL`insert into public.bisaa_login_throttle(id, window_start, attempts) values(true, now(), 1)
 on conflict(id) do update set window_start=case when bisaa_login_throttle.window_start < now()-interval '5 minutes' then now() else bisaa_login_throttle.window_start end,
 attempts=case when bisaa_login_throttle.window_start < now()-interval '5 minutes' then 1 else least(9,bisaa_login_throttle.attempts+1) end returning attempts`;
 if(rows[0].attempts>8)return reply({error:'Muitas tentativas. Aguarde alguns minutos.'},429);
 const digest=createHash('sha256').update(body.code).digest();
 if(!timingSafeEqual(digest,ACCESS_HASH))return reply({error:'Código inválido'},401);
 return reply({token:LINK_TOKEN},200);
}
export default {
 async fetch(request) {
  const u=new URL(request.url);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(request.headers.has('origin')&&request.headers.get('origin')!==ORIGIN)return reply({error:'Origem inválida'},403);
  if(u.pathname==='/access'||u.pathname==='/access/'){
   try{return await exchangeAccess(request);}catch(err){return reply({error:'Não foi possível entrar. Tente novamente.'},503);}
  }
  if(!valid(request))return reply({error:'Acesso inválido'},401);
  if(u.pathname!=='/tasks'&&u.pathname!=='/tasks/')return reply({error:'Rota inválida'},404);
  const rawId=u.searchParams.get('id'),id=rawId?.startsWith('eq.')?rawId.slice(3):null;
  if(rawId&&!idValid(id))return reply({error:'Item inválido'},400);
  try {
   if(request.method==='GET'){
    if(u.searchParams.get('select')==='photo'){
     if(!idValid(id))return reply({error:'Item inválido'},400);
     return reply(await SQL`select photo from public.bisaa_tasks where id=${id}::uuid`);
    }
    return reply(await SQL`select id,title,done,has_photo,created_at from public.bisaa_tasks order by created_at desc`);
   }
   if(request.method==='POST'){
    const b=await readBody(request); const title=typeof b.title==='string'?b.title.trim():'';
    if(!title||title.length>240)return reply({error:'Título inválido'},400);
    return reply(await SQL`insert into public.bisaa_tasks(title) values(${title}) returning id,title,done,has_photo,created_at`,201);
   }
   if(!idValid(id))return reply({error:'Item inválido'},400);
   if(request.method==='PATCH'){
    const b=await readBody(request);
    if(typeof b.done!=='boolean'||!photoValid(b.photo)||(!b.done&&b.photo!==null))return reply({error:'Dados inválidos'},400);
    return reply(await SQL`update public.bisaa_tasks set done=${b.done}, photo=${b.photo} where id=${id}::uuid returning id,title,done,has_photo,created_at`);
   }
   if(request.method==='DELETE')return reply(await SQL`delete from public.bisaa_tasks where id=${id}::uuid returning id`);
   return reply({error:'Método inválido'},405);
  }catch(err){
   if(err instanceof SyntaxError||err.message==='large')return reply({error:'Dados inválidos'},400);
   console.error('Bisaa request failed',err?.code||err?.name);
   return reply({error:'Não foi possível acessar os itens.'},503);
  }
 }
};
