'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import { Aperture, LayoutGrid, Trophy, GitCompareArrows, Compass, ScanEye, Calculator, Activity, Tag, MessageSquare, BookOpen, ChevronDown, ArrowUpRight, ArrowRight, Menu, Sun, Moon, Globe2, ShieldCheck, Layers3, SlidersHorizontal, CircleHelp, Bookmark, LogIn, X } from 'lucide-react';
import { brand, catalog, money, percent, program, sizes } from '../lib/catalog';
import { betaSections, publicBeta, sections } from '../lib/navigation';
import { Tools } from './tools';
import { Account } from './account';
import { Reviews } from './reviews';
import { Verified } from './verified';
import { VerifiedGame } from './verified-game';

const icons=[LayoutGrid,Trophy,GitCompareArrows,Compass,ScanEye,Calculator,Activity,Tag,MessageSquare,BookOpen];
export type Profile={email:string;role:string};
export type Save=(kind:string,label:string,data:unknown)=>Promise<void>;
const href=(id:string)=>id==='home'?'/':'/'+id;

export function Workspace({section}:Readonly<{section:string}>){
  const [hi,setHi]=useState(false),[light,setLight]=useState(false),[menu,setMenu]=useState(false);
  const [profile,setProfile]=useState<Profile|null>(null),[notice,setNotice]=useState('');
  const [firmId,setFirmId]=useState(catalog[0].id),[size,setSize]=useState<number>(50000),[phases,setPhases]=useState(2),[country,setCountry]=useState('IN');
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const firm=catalog.find(item=>item.id===firmId)??catalog[0];
  const rules=program(firm,size,phases);
  useEffect(()=>{
    const selected=new URLSearchParams(window.location.search).get('firm');
    if(selected&&catalog.some(f=>f.id===selected))setFirmId(selected);
    setHi(localStorage.getItem('pl-lang')==='hi');
    setLight(localStorage.getItem('pl-theme')==='light');
    if(!publicBeta)fetch('/api/account').then(r=>r.json()).then(data=>setProfile(data.user??null)).catch(()=>{});
  },[]);
  useEffect(()=>{document.documentElement.lang=hi?'hi':'en';document.documentElement.dataset.theme=light?'light':'dark';},[hi,light]);
  const save:Save=async(kind,label,data)=>{
    if(!profile){setNotice(t('Log in to save this item.','सहेजने के लिए लॉग इन करें।'));return;}
    try{
      const response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',kind,label,data})});
      setNotice(response.ok?t('Saved to your dashboard.','डैशबोर्ड में सहेजा गया।'):t('Unable to save this item.','सहेजा नहीं जा सका।'));
    }catch{setNotice(t('Unable to reach the server.','सर्वर से संपर्क नहीं हो सका।'));}
  };
  const current=sections.find(item=>item.id===section)??sections[0];
  const home=section==='home';
  const nav=(from:number,to:number)=>sections.slice(from,to).map((item,i)=>{
    const Icon=icons[from+i]??Bookmark;
    if(publicBeta&&!betaSections.includes(item.id))return null;
    return <Link className={section===item.id?'active':''} aria-current={section===item.id?'page':undefined} href={href(item.id)} key={item.id}><Icon size={17}/>{item[hi?'hi':'en']}</Link>;
  });
  const explorer=<div className="explorer-grid">
    <section className="panel config"><div className="panel-title"><SlidersHorizontal size={19}/><h3>{t('Configure account','खाता कॉन्फ़िगर करें')}</h3></div>
      <label htmlFor="firm">{t('Prop firm','प्रॉप फर्म')}</label>
      <select id="firm" value={firmId} onChange={e=>setFirmId(e.target.value)}>{catalog.map(f=><option key={f.id} value={f.id}>{f.name} · {f.market}</option>)}</select>
      <fieldset><legend>{t('Account size','खाता आकार')}</legend><div className="segments">{sizes.map(s=><button type="button" aria-pressed={s===size} key={s} onClick={()=>setSize(s)}>${s/1000}K</button>)}</div></fieldset>
      <fieldset><legend>{t('Evaluation type','मूल्यांकन प्रकार')}</legend><div className="segments">{[1,2].map(p=><button type="button" aria-pressed={p===phases} key={p} onClick={()=>setPhases(p)}>{p}{t('-Step',' चरण')}</button>)}</div></fieldset>
      <label htmlFor="country">{t('Country of residence','निवास देश')}</label>
      <select id="country" value={country} onChange={e=>setCountry(e.target.value)}>{Object.entries({IN:t('India','भारत'),US:t('United States','अमेरिका'),GB:t('United Kingdom','यूनाइटेड किंगडम'),CA:t('Canada','कनाडा'),AU:t('Australia','ऑस्ट्रेलिया'),OTHER:t('Other','अन्य')}).map(([key,value])=><option key={key} value={key}>{value}</option>)}</select>
    </section>
    <section className="panel snapshot"><div className="snapshot-top"><span className="firm-icon" style={{color:firm.color}}>{firm.initials}</span><div><h3>{firm.name}</h3><small>{firm.market} · {phases}{t('-Step Evaluation',' चरण मूल्यांकन')}</small></div>{!publicBeta&&<button className="icon-btn save" aria-label={t('Save firm','फर्म सहेजें')} onClick={()=>save('firm',firm.name,{id:firm.id})}><Bookmark size={18}/></button>}</div>
      <div className="stats">
        <Stat title={t('Account fee','खाता शुल्क')} value={money(rules.fee)} help={t('One-time evaluation price after the sample discount.','नमूना छूट के बाद एक बार का शुल्क।')} />
        <Stat title={t('Profit split','लाभ का हिस्सा')} value={percent(firm.split)} tone="positive" help={t('Your share of the approved withdrawal.','स्वीकृत निकासी में आपका हिस्सा।')}/>
        <Stat title={t('Profit target','लाभ लक्ष्य')} value={money(rules.target)} help={t('Profit needed to pass phase one.','पहला चरण पार करने के लिए आवश्यक लाभ।')}/>
        <Stat title={t('Daily loss limit','दैनिक हानि सीमा')} value={money(rules.daily)} tone="warning" help={t('A loss at this threshold fails the modeled account.','इस सीमा पर खाता विफल माना जाता है।')}/>
        <Stat title={t('Max drawdown','अधिकतम गिरावट')} value={money(rules.overall)} tone="warning" help={t('Maximum modeled loss from initial capital or the daily closing peak.','आरंभिक पूंजी या दैनिक उच्चतम शेष से अधिकतम हानि।')}/>
        <Stat title={t('Payout cap','भुगतान सीमा')} value={money(firm.cap)} help={t('Maximum gross withdrawal before the split.','लाभ बाँटने से पहले अधिकतम निकासी।')}/>
      </div>
      <div className="snapshot-bottom"><span className={country==='OTHER'?'warning':firm.excluded.includes(country)?'danger':'positive'}><ShieldCheck size={15}/>{country==='OTHER'?t('Eligibility unknown','पात्रता अज्ञात'):firm.excluded.includes(country)?t('Restricted country','प्रतिबंधित देश'):t('Eligible in selected country','चुने हुए देश में पात्र')}</span><Link href={'/calculator?firm='+firm.id}>{t('Model payout','भुगतान का अनुमान')} <ArrowRight size={15}/></Link></div>
    </section></div>;
  return <div className="shell">
    {menu&&<button className="scrim" onClick={()=>setMenu(false)} aria-label={t('Close navigation','नेविगेशन बंद करें')}/>}
    <aside className={menu?'sidebar open':'sidebar'}><Link href="/" className="brand"><span><Aperture size={23}/></span>{brand}<b>.</b></Link>
      <nav aria-label={t('Primary','मुख्य')}><p>{t('WORKSPACE','कार्यक्षेत्र')}</p>{nav(0,1)}{nav(17,18)}{!publicBeta&&nav(1,5)}<p>{t('TRADING TOOLS','ट्रेडिंग टूल')}</p>{publicBeta?nav(6,7):nav(5,7)}<p>{t('RESOURCES','संसाधन')}</p>{nav(7,10)}{profile&&<><p>{t('MY ACCOUNT','मेरा खाता')}</p>{nav(11,17)}</>}</nav>
      <div className="side-foot"><span className="demo-dot"/>{publicBeta?t('Free public beta','मुफ़्त सार्वजनिक बीटा'):t('Demo catalog','डेमो कैटलॉग')}</div>
    </aside>
    <div className="main"><header className="top"><button className="icon-btn menu" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label={t('Toggle navigation','नेविगेशन टॉगल करें')}><Menu size={21}/></button><div className="breadcrumbs">{brand} <span>/</span> <strong>{current[hi?'hi':'en']}</strong></div><div className="top-actions"><button className="lang" aria-label={t('Change language','भाषा बदलें')} onClick={()=>{localStorage.setItem('pl-lang',hi?'en':'hi');setHi(!hi);}}><Globe2 size={16}/>{hi?'हिंदी':'EN'}<ChevronDown size={13}/></button><button className="icon-btn" aria-label={t('Switch theme','थीम बदलें')} onClick={()=>{localStorage.setItem('pl-theme',light?'dark':'light');setLight(!light);}}>{light?<Moon size={18}/>:<Sun size={18}/>}</button>{!publicBeta&&<Link className="login" href={profile?'/dashboard':'/login'}><LogIn size={16}/>{profile?t('Dashboard','डैशबोर्ड'):t('Log in','लॉग इन')}</Link>}</div></header>
    <main>
      {notice&&<div role="status" className="notice">{notice}<button className="icon-btn" aria-label={t('Dismiss','बंद करें')} onClick={()=>setNotice('')}><X size={16}/></button></div>}
      {home?<><section className="hero"><div className="hero-art" aria-hidden="true"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit orbit-c"/><div className="hero-bars">{[20,32,24,46,39,60,49,72,65,93,79,110].map((height,i)=><i key={i} style={{height}}/>)}</div><Aperture className="hero-lens" size={117} strokeWidth={.55}/><div className="spark spark-a"/><div className="spark spark-b"/></div><div className="hero-copy"><div className="eyebrow"><span/> {t('PROP FIRM INTELLIGENCE','प्रॉप फर्म जानकारी')}</div><h1>{t('Trade with clarity.','नियम समझकर ट्रेड करें।')}<br/><em>{t('Choose with confidence.','भरोसे से चुनें।')}</em></h1><p>{t('Compare prop firm rules, uncover restrictions, and see what you could actually withdraw before you pay for an account.','खाता खरीदने से पहले फर्मों के नियम, प्रतिबंध और संभावित निकासी की तुलना करें।')}</p><div className="hero-actions"><Link className="primary" href="/verified">{t('Compare verified rules','सत्यापित नियमों की तुलना')} <ArrowRight size={17}/></Link><Link className="secondary" href="/simulator">{t('Play the rule challenge','नियम खेलकर समझें')} <ArrowUpRight size={16}/></Link></div></div></section>
      <div className="feature-row">{[[Layers3,'Compare account rules','खाते के नियमों की तुलना',(publicBeta?'/verified':'/compare')],[ScanEye,publicBeta?'Catch hidden breaches':'Spot hidden restrictions',publicBeta?'छिपे उल्लंघन समझें':'छिपे प्रतिबंध देखें',publicBeta?'/simulator':'/hidden-rules'],[Calculator,publicBeta?'Learn the rules':'Estimate your payout',publicBeta?'नियम समझें':'भुगतान का अनुमान लगाएँ',publicBeta?'/learn':'/calculator']].map(([Icon,en,hindi,url])=>{const FeatureIcon=Icon as typeof Layers3;return <Link href={String(url)} key={String(url)}><span><FeatureIcon size={19}/></span>{t(String(en),String(hindi))}<ArrowUpRight size={15}/></Link>;})}</div>
      {!publicBeta&&<><div className="section-head"><div><h2>{t('Sample Account Explorer','नमूना खाता खोजें')}</h2><p>{t('Pick a program and see the numbers behind it.','कार्यक्रम चुनें और उसके आँकड़े देखें।')}</p></div><Link href="/explorer">{t('Open explorer','एक्सप्लोरर खोलें')} <ArrowUpRight size={15}/></Link></div>{explorer}</>}</>:
      <><div className="page-head"><h1>{current[hi?'hi':'en']}</h1><p>{section!=='verified'&&!(section==='simulator'&&publicBeta)&&t('PropLens sample programs use fictional terms and simulated capital.','PropLens के नमूना कार्यक्रम काल्पनिक शर्तों और सिमुलेटेड पूंजी पर आधारित हैं।')}</p></div>
        {section==='verified'?<div className="stack"><VerifiedGame hi={hi}/><Verified hi={hi}/></div>:section==='simulator'&&publicBeta?<VerifiedGame hi={hi}/>:section==='explorer'?<>{explorer}<section className="panel content"><h2>{t('Program conditions','कार्यक्रम की शर्तें')}</h2><ul><li>{t('Simulated capital','सिमुलेटेड पूंजी')} · {money(size)}</li><li>{t('Phase 2 target','दूसरे चरण का लक्ष्य')} · {rules.phaseTwo?money(rules.phaseTwo):'—'}</li><li>{t('Drawdown calculation','गिरावट की गणना')} · {firm.trailing?t('Trailing daily close','दैनिक बंद पर ट्रेलिंग'):t('Static','स्थिर')}</li><li>{t('Scaling ceiling','स्केलिंग सीमा')} · {money(size*firm.scale)}</li><li>{t('Overnight positions','रातभर की पोज़िशन')} · {firm.overnight?t('Allowed','अनुमति है'):t('Restricted','प्रतिबंधित')}</li></ul></section></>:
        sections.findIndex(item=>item.id===section)>=10?<Account section={section} profile={profile} setProfile={setProfile} hi={hi}/>:section==='reviews'?<Reviews profile={profile} hi={hi}/>:<Tools section={section} hi={hi} save={save}/>}</>}
      <footer>{brand} <span>·</span> {t('Source-linked comparisons and sample tools','स्रोत-समर्थित तुलना और नमूना टूल')}</footer>
    </main></div></div>;
}
function Stat({title,value,tone,help}:Readonly<{title:string;value:string;tone?:string;help:string}>){
  return <div className="stat"><span>{title} <span className="tooltip" tabIndex={0} aria-label={help}><CircleHelp size={13}/><span role="tooltip">{help}</span></span></span><strong className={tone}>{value}</strong></div>;
}





