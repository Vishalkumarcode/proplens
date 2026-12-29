'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {catalog} from '../lib/catalog';
import type {Profile} from './workspace';

type Review={id:string;firmId:string;rating:number;body:string;approved:boolean};
export function Reviews({hi,profile}:Readonly<{hi:boolean;profile:Profile|null}>){
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const admin=profile?.role==='ADMIN';
  const [items,setItems]=useState<Review[]>([]),[message,setMessage]=useState(''),[pending,setPending]=useState(false);
  async function refresh(){
    const response=await fetch('/api/account?view='+ (admin?'review-queue':'reviews'));
    if(!response.ok)throw Error();
    setItems((await response.json()).reviews);
  }
  useEffect(()=>{refresh().catch(()=>setMessage('Reviews unavailable.'));},[admin]);
  async function send(body:unknown){
    setPending(true);
    try{
      const response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(!response.ok){setMessage((await response.json()).error);return;}
      setMessage(t('Review updated.','समीक्षा अपडेट हुई।'));
      await refresh();
    }catch{setMessage(t('Review service unavailable.','समीक्षा सेवा उपलब्ध नहीं है।'));}
    finally{setPending(false);}
  }
  return <div className="stack">
    <section className="panel content"><h2>{t('Community feedback on sample programs','नमूना कार्यक्रमों पर समुदाय की प्रतिक्रिया')}</h2>
      {message&&<p role="status">{message}</p>}
      {!items.length&&<p>{t('No reviews to show.','दिखाने के लिए कोई समीक्षा नहीं है।')}</p>}
      {items.map(item=><article className="saved-item" key={item.id}><div><strong>{catalog.find(f=>f.id===item.firmId)?.name} · {item.rating}/5</strong><p>{item.body}</p></div>{admin&&<button className="secondary" disabled={pending} onClick={()=>send({action:'moderate',id:item.id,approved:!item.approved})}>{item.approved?t('Unpublish','प्रकाशन हटाएँ'):t('Approve','स्वीकृत करें')}</button>}</article>)}
    </section>
    <section className="panel content"><h2>{t('Share feedback','प्रतिक्रिया साझा करें')}</h2>
      {profile?<form onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);void send({action:'review',firmId:form.get('firmId'),rating:Number(form.get('rating')),body:form.get('body')});}}>
        <div className="controls"><label>{t('Sample firm','नमूना फर्म')}<select name="firmId">{catalog.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
        <label>{t('Rating','रेटिंग')}<select name="rating" defaultValue="5">{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label></div>
        <label>{t('Feedback on this sample program (20–1200 characters)','इस नमूना कार्यक्रम पर प्रतिक्रिया (20–1200 अक्षर)')}<textarea name="body" minLength={20} maxLength={1200} rows={4} required/></label>
        <p>{t('Submissions and edits require moderator approval.','नई और बदली गई समीक्षाओं के लिए मॉडरेटर की स्वीकृति चाहिए।')}</p>
        <button className="primary" disabled={pending}>{t('Submit for review','समीक्षा के लिए भेजें')}</button>
      </form>:<Link className="primary" href="/login">{t('Log in to submit feedback','प्रतिक्रिया भेजने के लिए लॉग इन करें')}</Link>}
    </section>
  </div>;
}
