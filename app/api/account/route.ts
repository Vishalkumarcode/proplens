import {createHash,randomBytes,scrypt as derive,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {cookies} from 'next/headers';
import {Prisma} from '@prisma/client';
import {z} from 'zod';
import {db} from '../../../lib/db';
import {catalog, sizes} from '../../../lib/catalog';

const scrypt=promisify(derive);
const cookieName='pl_session';
const day=86400000;
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const credentials=z.object({action:z.enum(['login','register']),email:z.email().max(254).transform(x=>x.toLowerCase()),password:z.string().min(12).max(128)});
const firmId=z.string().refine(id=>catalog.some(f=>f.id===id));
const size=z.number().refine(n=>sizes.some(s=>s===n));
const phases=z.union([z.literal(1),z.literal(2)]);
const saveSchema=z.discriminatedUnion('kind',[
  z.object({kind:z.literal('firm'),data:z.object({id:firmId})}),
  z.object({kind:z.literal('comparison'),data:z.object({selected:z.array(firmId).min(1).max(4),size,phases})}),
  z.object({kind:z.literal('simulation'),data:z.object({id:firmId,size,phases,path:z.string().max(4500),status:z.enum(['active','failed','passed']),selected:z.array(firmId).min(1).max(4).optional(),mode:z.enum(['evaluation','funded']).optional(),elapsed:z.number().int().min(0).max(3650).optional()})}),
  z.object({kind:z.literal('alert'),data:z.object({id:firmId,revision:z.number().int().positive()})})
]);
async function session(token?:string){
  if(!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const item=await db.session.findUnique({where:{token:digest(token)},select:{expires:true,user:{select:{id:true,email:true,role:true}}}});
  return item&&item.expires>new Date()?item.user:null;
}
export async function GET(request:Request){
  const token=(await cookies()).get(cookieName)?.value;
  const mode=new URL(request.url).searchParams.get('view');
  if(mode==='reviews' || mode==='review-queue'){
    if(!process.env.DATABASE_URL)return reply({reviews:[]});
    try{
      if(mode==='review-queue'&&(await session(token))?.role!=='ADMIN')return reply({error:'Forbidden.'},403);
      const reviews=await db.review.findMany({
        where:mode==='reviews'?{approved:true}:undefined,
        select:{id:true,firmId:true,rating:true,body:true,approved:true},
        orderBy:{created:'desc'},take:100
      });
      return reply({reviews});
    }catch{return reply({error:'Review service unavailable.'},503);}
  }
  if(!token) return reply({user:null});
  if(!process.env.DATABASE_URL) return reply({user:null,error:'Database setup required.'},503);
  try{
    const user=await session(token);
    if(!user)return reply({user:null});
    const {id,...profile}=user;

    if(mode==='admin'){
      if(profile.role!=='ADMIN')return reply({error:'Forbidden.'},403);
      return reply({user:profile,users:await db.user.count()});
    }
    const items=mode==='saved'?await db.savedItem.findMany({where:{userId:id},select:{id:true,kind:true,label:true,data:true,created:true},orderBy:{created:'desc'},take:200}):undefined;
    return reply({user:profile,items});
  }catch{return reply({error:'Account service unavailable.'},503);}
}
export async function POST(request:Request){
  const origin=process.env.APP_ORIGIN??new URL(request.url).origin;
  if(request.headers.get('origin')!==origin) return reply({error:'Invalid origin.'},403);
  if(!process.env.DATABASE_URL)return reply({error:'Database setup required. See the deployment guide.'},503);
  const reader=request.body?.getReader();
  if(!reader)return reply({error:'Invalid request.'},400);
  const decoder=new TextDecoder();
  let bytes=0,raw='';
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      bytes+=value.length;
      if(bytes>12000){await reader.cancel();return reply({error:'Request too large.'},413);}
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
  }catch{return reply({error:'Invalid request.'},400);}
  let body;
  try{body=JSON.parse(raw);}catch{return reply({error:'Invalid request.'},400);}
  const jar=await cookies();
  const token=jar.get(cookieName)?.value;
  try{
    if(body?.action==='logout'){
      if(token)await db.session.deleteMany({where:{token:digest(token)}});
      jar.delete(cookieName);return reply({user:null});
    }
    if(body?.action==='review'||body?.action==='moderate'){
      const user=await session(token);
      if(!user)return reply({error:'Login required.'},401);
      if(body.action==='moderate'){
        if(user.role!=='ADMIN')return reply({error:'Forbidden.'},403);
        const input=z.object({id:z.string().max(40),approved:z.boolean()}).safeParse(body);
        if(!input.success)return reply({error:'Invalid review.'},400);
        await db.review.updateMany({where:{id:input.data.id},data:{approved:input.data.approved}});
      }else{
        const input=z.object({firmId,rating:z.number().int().min(1).max(5),body:z.string().trim().min(20).max(1200)}).safeParse(body);
        if(!input.success)return reply({error:'Invalid review.'},400);
        const {firmId:id,rating,body:feedback}=input.data;
        await db.review.upsert({
          where:{authorId_firmId:{authorId:user.id,firmId:id}},
          create:{authorId:user.id,firmId:id,rating,body:feedback},
          update:{rating,body:feedback,approved:false,created:new Date()}
        });
      }
      return reply({ok:true});
    }
    if(body?.action==='save'||body?.action==='remove'){
      const user=await session(token);
      if(!user)return reply({error:'Login required.'},401);
      if(body.action==='remove'){
        if(typeof body.id!=='string'||body.id.length>40)return reply({error:'Invalid item.'},400);
        await db.savedItem.deleteMany({where:{id:body.id,userId:user.id}});return reply({ok:true});
      }
      const item=saveSchema.safeParse(body);
      const label=z.string().trim().min(1).max(160).safeParse(body.label);
      if(!item.success||!label.success)return reply({error:'Invalid saved item.'},400);
      await db.savedItem.create({data:{userId:user.id,kind:item.data.kind,label:label.data,data:item.data.data}});
      return reply({ok:true},201);
    }
    const input=credentials.safeParse(body);
    if(!input.success)return reply({error:'Enter a valid email and a password of 12–128 characters.'},400);
    const {action,email,password}=input.data;
    const now=Date.now();
    const windowStart=Math.floor(now/(15*60000));
    const key=digest(email+':'+windowStart);
    const expires=new Date((windowStart+1)*15*60000);
    const attempt=await db.loginAttempt.upsert({where:{key},create:{key,expires},update:{count:{increment:1}}});
    if(attempt.count>8)return reply({error:'Too many attempts. Try again shortly.'},429);
    let user=await db.user.findUnique({where:{email}});
    if(action==='register'){
      const salt=randomBytes(16).toString('hex');
      const hash=(await scrypt(password,salt,64) as Buffer).toString('hex');
      if(user)return reply({error:'Unable to register with these credentials.'},409);
      try{user=await db.user.create({data:{email,password:salt+':'+hash}});}
      catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==='P2002')return reply({error:'Unable to register with these credentials.'},409);throw error;}
    }else{
      const [salt,hash]=(user?.password??'0'.repeat(32)+':'+'0'.repeat(128)).split(':');
      const match=timingSafeEqual(Buffer.from(hash,'hex'),await scrypt(password,salt,64) as Buffer);
      if(!user||!match)return reply({error:'Invalid credentials.'},401);
    }
    const fresh=randomBytes(32).toString('hex');
    await db.$transaction([
      db.session.deleteMany({where:{OR:[{expires:{lte:new Date(now)}},...(token?[{token:digest(token)}]:[])]}}),
      db.loginAttempt.deleteMany({where:{expires:{lte:new Date(now)}}}),
      db.session.create({data:{token:digest(fresh),userId:user.id,expires:new Date(now+7*day)}})
    ]);
    jar.set(cookieName,fresh,{httpOnly:true,sameSite:'lax',secure:origin.startsWith('https://'),path:'/',maxAge:7*86400});
    return reply({user:{email:user.email,role:user.role}});
  }catch{return reply({error:'Account service unavailable.'},503);}
}


