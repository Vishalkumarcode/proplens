'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {catalog} from '../lib/catalog';
import type {Profile} from './workspace';

type Item={id:string;kind:string;label:string;data:{id?:string;revision?:number;selected?:string[];size?:number;phases?:number;path?:string;status?:string;mode?:string;elapsed?:number}};
export function Account({section,profile,setProfile,hi}:Readonly<{section:string;profile:Profile|null;setProfile:(user:Profile|null)=>void;hi:boolean}>){
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const [action,setAction]=useState('login'),[message,setMessage]=useState(''),[pending,setPending]=useState(false),[items,setItems]=useState<Item[]>([]),[firmId,setFirmId]=useState(catalog[0].id);
  const router=useRouter();
  const email=profile?.email;
  async function refresh(){
    const r=await fetch('/api/account?view=saved');
    if(!r.ok)throw Error('Unable to load saved items.');
    setItems((await r.json()).items??[]);
  }
  useEffect(()=>{if(email)refresh().catch(()=>setMessage('Unable to load saved items.'));},[email]);
  async function send(body:unknown){
    setPending(true);setMessage('');
    try{
      const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await r.json();
      if(!r.ok){setMessage(data.error);return;}
      if('user' in data){setProfile(data.user);router.push(data.user?'/dashboard':'/login');}
      else await refresh();
    }catch{setMessage(t('Account service unavailable.','खाता सेवा उपलब्ध नहीं है।'));}
    finally{setPending(false);}
  }
  if(section==='login'&&!profile)return <section className="panel content auth"><div className="segments">{['login','register'].map(a=><button key={a} aria-pressed={action===a} onClick={()=>{setAction(a);setMessage('');}}>{a==='login'?t('Log in','लॉग इन'):t('Register','पंजीकरण')}</button>)}</div><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void send({action,email:f.get('email'),password:f.get('password')});}}><label>{t('Email','ईमेल')}<input type="email" name="email" required maxLength={254} autoComplete="email"/></label><label>{t('Password (12–128 characters)','पासवर्ड (12–128 अक्षर)')}<input type="password" name="password" required minLength={12} maxLength={128} autoComplete={action==='login'?'current-password':'new-password'}/></label><button className="primary" disabled={pending}>{action==='login'?t('Log in','लॉग इन'):t('Create account','खाता बनाएँ')}</button></form>{message&&<p className="warning" role="alert">{message}</p>}</section>;
  if(!profile)return <section className="panel content"><Link className="primary" href="/login">{t('Log in to access this page','इस पेज के लिए लॉग इन करें')}</Link></section>;
  if(section==='pro')return <section className="panel content"><h2>{t('Pro preview','प्रो पूर्वावलोकन')}</h2><p>{t('Paid plans are not available in this demo.','इस डेमो में सशुल्क योजनाएँ उपलब्ध नहीं हैं।')}</p></section>;
  const kind:Record<string,string>={'saved-firms':'firm','saved-comparisons':'comparison','my-simulations':'simulation',alerts:'alert'};
  const visible=items.filter(item=>!kind[section]||item.kind===kind[section]);
  return <section className="panel content">{(section==='dashboard'||section==='login')&&<div className="controls"><strong>{profile.email}</strong><button className="secondary" disabled={pending} onClick={()=>send({action:'logout'})}>{t('Log out','लॉग आउट')}</button></div>}
    {section==='alerts'&&<div className="controls"><label>{t('Watch a sample firm','नमूना फर्म पर नज़र रखें')}<select value={firmId} onChange={e=>setFirmId(e.target.value)}>{catalog.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label><button className="primary" disabled={pending} onClick={()=>{const f=catalog.find(x=>x.id===firmId)!;if(!items.some(x=>x.kind==='alert'&&x.data.id===f.id&&x.data.revision===f.revision))void send({action:'save',kind:'alert',label:f.name,data:{id:f.id,revision:f.revision}});}}>{t('Watch rules','नियम देखें')}</button></div>}
    {message&&<p role="alert" className="warning">{message}</p>}
    {!visible.length&&<p>{t('Nothing saved yet.','अभी कुछ सहेजा नहीं गया है।')}</p>}
    {visible.map(item=>{
      const f=catalog.find(x=>x.id===item.data.id);
      const url=item.kind==='firm'?'/explorer?firm='+item.data.id:item.kind==='comparison'?'/compare?firms='+item.data.selected?.join(',')+'&size='+item.data.size+'&phases='+item.data.phases:item.kind==='simulation'?'/simulator?firm='+item.data.id+'&firms='+(item.data.selected?.join(',')??'')+'&mode='+(item.data.mode??'evaluation')+'&elapsed='+(item.data.elapsed??14)+'&size='+item.data.size+'&phases='+item.data.phases+'&path='+encodeURIComponent(item.data.path??''):null;
      return <div className="saved-item" key={item.id}><div><strong>{url?<Link href={url}>{item.label} ↗</Link>:item.label}</strong>{item.kind==='alert'&&<p>{!f?t('Program removed','कार्यक्रम हटा दिया गया'):f.revision===item.data.revision?t('No rule changes','नियमों में बदलाव नहीं'):t('Rules changed','नियम बदल गए')}</p>}</div><button className="secondary" disabled={pending} onClick={()=>send({action:'remove',id:item.id})}>{t('Remove','हटाएँ')}</button></div>;
    })}
  </section>;
}

