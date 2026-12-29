'use client';
import {useEffect,useState} from 'react';
import {Area,AreaChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {Flag,Play,RotateCcw,ShieldCheck} from 'lucide-react';
import {catalog,money,payout,percent,program,simulate,sizes} from '../lib/catalog';
import {publicBeta} from '../lib/navigation';
import type {Save} from './workspace';

const presets=[
  {en:'Steady climb',hi:'धीमी बढ़त',days:[650,850,-250,900,1050,850,700,1100]},
  {en:'Big winning day',hi:'बड़ा लाभ वाला दिन',days:[200,3800,-450,300,650]},
  {en:'Sharp reversal',hi:'तेज़ गिरावट',days:[3000,-1500,-1500,-1000]},
  {en:'Daily loss breach',hi:'दैनिक हानि सीमा',days:[500,-2600,1200]},
];
const colors=['#aa8aff','#53dab1','#71a8ff','#ffb477'];

export function Challenge({hi,save}:Readonly<{hi:boolean;save:Save}>){
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const [selected,setSelected]=useState([catalog[0].id,catalog[1].id]);
  const [size,setSize]=useState<number>(50000),[phases,setPhases]=useState(2);
  const [script,setScript]=useState(presets[0].days.join(', ')),[cursor,setCursor]=useState(0),[entry,setEntry]=useState('');
  const [mode,setMode]=useState<'evaluation'|'funded'>('evaluation'),[elapsed,setElapsed]=useState(14);
  useEffect(()=>{
    const query=new URLSearchParams(location.search);
    const ids=catalog.filter(f=>query.get('firms')?.split(',').includes(f.id)||query.get('firm')===f.id).map(f=>f.id);
    if(ids.length)setSelected(ids);
    const amount=sizes.find(value=>value===Number(query.get('size')));
    if(amount)setSize(amount);
    if(query.get('phases')==='1')setPhases(1);
    if(query.get('mode')==='funded')setMode('funded');
    if(query.has('elapsed'))setElapsed(Math.max(0,Math.min(3650,Math.trunc(Number(query.get('elapsed'))||0))));
    const path=query.get('path');
    if(path!==null&&path.length<=4500){setScript(path);setCursor(path.trim()?path.split(',').length:0);}
  },[]);
  const tokens=script.trim()?script.split(','):[];
  const amounts=tokens.map(value=>Number(value.trim()));
  const valid=tokens.length<=365&&tokens.every((value,index)=>value.trim()!==''&&Number.isFinite(amounts[index])&&Math.abs(amounts[index])<=1e7);
  const steps=valid?amounts.slice(0,cursor):[];
  const firms=catalog.filter(f=>selected.includes(f.id));
  const results=firms.map(f=>{
    const result=simulate(f,size,phases,steps,mode==='funded');
    const rules=program(f,size,phases);
    const played=steps.slice(0,result.points.length-1);
    const wins=played.filter(n=>n>0);
    const eligible=payout(f,played.reduce((sum,n)=>sum+n,0),wins.length,Math.max(0,...wins),elapsed);
    return {f,result,rules,eligible,wins:wins.length};
  });
  const chart=Array.from({length:steps.length+1},(_,day)=>({
    day,...Object.fromEntries(results.map(({f,result})=>[f.id,result.points[day]?.balance??null]))
  }));
  const entryAmount=Number(entry);
  const canAdd=entry.trim()!==''&&Number.isFinite(entryAmount)&&Math.abs(entryAmount)<=1e7&&steps.length<365&&valid;
  function addDay(){
    if(!canAdd)return;
    const next=[...steps,entryAmount];
    setScript(next.join(', '));setCursor(next.length);setEntry('');
  }
  return <div className="stack">
    <section className="panel content challenge">
      <div className="challenge-title"><span className="firm-icon"><Flag size={20}/></span><div><h2>{t('Challenge Lab','चैलेंज लैब')}</h2><p>{t('Play the same trading days across several firms and see which rule changes the result.','एक ही ट्रेडिंग परिणाम कई फर्मों में आज़माएँ और देखें कौन-सा नियम नतीजा बदलता है।')}</p></div></div>
      <div className="controls">
        <label>{t('Account size','खाता आकार')}<select value={size} onChange={e=>setSize(Number(e.target.value))}>{sizes.map(s=><option value={s} key={s}>{money(s)}</option>)}</select></label>
        <label>{t('Mode','मोड')}<select value={mode} onChange={e=>setMode(e.target.value==='funded'?'funded':'evaluation')}><option value="evaluation">{t('Evaluation challenge','मूल्यांकन चुनौती')}</option><option value="funded">{t('Funded payout practice','फंडेड भुगतान अभ्यास')}</option></select></label>
        {mode==='evaluation'?<label>{t('Evaluation phases','मूल्यांकन चरण')}<select value={phases} onChange={e=>setPhases(Number(e.target.value))}><option value={1}>1</option><option value={2}>2</option></select></label>:<label>{t('Payout window elapsed days','भुगतान विंडो के बीते दिन')}<input type="number" min="0" max="3650" value={elapsed} onChange={e=>setElapsed(Math.max(0,Math.min(3650,Math.trunc(Number(e.target.value)||0))))}/></label>}
      </div>
      <fieldset><legend>{t('Firms to compare','तुलना की जाने वाली फर्में')}</legend><div className="check-row">{catalog.map(f=><label key={f.id}><input type="checkbox" checked={selected.includes(f.id)} disabled={selected.length===1&&selected.includes(f.id)} onChange={e=>setSelected(e.target.checked?[...selected,f.id]:selected.filter(x=>x!==f.id))}/>{f.name}</label>)}</div></fieldset>
      <fieldset><legend>{t('Pick a scenario','एक परिदृश्य चुनें')}</legend><div className="hero-actions">{presets.map(p=><button key={p.en} className="secondary" aria-pressed={script===p.days.join(', ')} onClick={()=>{setScript(p.days.join(', '));setCursor(0);}}>{t(p.en,p.hi)}</button>)}</div></fieldset>
      <div className="controls turn-controls">
        <form className="controls" onSubmit={e=>{e.preventDefault();addDay();}}>
          <label>{t('Custom next day P/L (USD)','अगले दिन का लाभ/हानि (USD)')}<input type="number" step=".01" value={entry} onChange={e=>setEntry(e.target.value)} placeholder="+500 / -300"/></label>
          <button className="secondary" disabled={!canAdd}>{t('Play custom day','कस्टम दिन खेलें')}</button>
        </form>
        <button className="primary" disabled={!valid||cursor>=amounts.length} onClick={()=>setCursor(cursor+1)}><Play size={15}/>{t('Play next day','अगला दिन खेलें')}</button>
        <button className="secondary" disabled={!valid||cursor>=amounts.length} onClick={()=>setCursor(amounts.length)}>{t('Play all','सभी दिन खेलें')}</button>
        <button className="secondary" disabled={cursor===0} onClick={()=>setCursor(0)}><RotateCcw size={15}/>{t('Restart run','फिर से शुरू करें')}</button>
      </div>
      <details><summary>{t('Edit the full scenario','पूरा परिदृश्य संपादित करें')}</summary><label>{t('Daily P/L in USD, separated by commas','दैनिक लाभ/हानि USD में, कॉमा से अलग')}<textarea maxLength={4500} rows={2} value={script} onChange={e=>{setScript(e.target.value);setCursor(0);}}/></label></details>
      {!valid&&<p className="danger" role="alert">{t('Enter up to 365 valid daily amounts.','365 तक मान्य दैनिक राशियाँ दर्ज करें।')}</p>}
      <div className="challenge-progress" aria-live="polite"><span>{t('Days played','खेले गए दिन')} <strong>{steps.length}/{tokens.length}</strong></span><progress aria-label={t('Scenario progress','परिदृश्य की प्रगति')} value={steps.length} max={Math.max(1,tokens.length)}/>{steps.length>0&&<span>{t('Latest P/L','हाल का लाभ/हानि')} <strong className={steps.at(-1)!>=0?'positive':'danger'}>{money(steps.at(-1)!)}</strong></span>}</div>
    </section>
    <div className="cards">{results.map(({f,result,rules,eligible,wins},index)=>{
      const target=result.phase===1?rules.target:rules.phaseTwo;
      const room=Math.max(0,result.balance-result.floor);
      const nextLimit=Math.min(room,rules.daily);
      const progress=mode==='evaluation'?(result.status==='passed'?100:Math.max(0,Math.min(100,Math.round((result.balance-size)/target*100)))):null;
      const status=result.status==='failed'?t('Rule breached','नियम टूटा'):result.status==='passed'?t('Challenge passed','चुनौती पूरी'):mode==='funded'&&eligible.eligible?t('Payout unlocked','भुगतान खुला'):t('In progress','जारी');
      return <article className="panel content lane" key={f.id} style={{borderTopColor:colors[index]}}>
        <div className="lane-head"><h3>{f.name}</h3><span className={result.status==='failed'?'danger':result.status==='passed'||(mode==='funded'&&eligible.eligible)?'positive':'warning'}>{status}</span></div>
        <div className="lane-score"><div><small>{t('Current balance','मौजूदा शेष')}</small><strong>{money(result.balance)}</strong></div>{progress!==null&&<div className="ring" style={{background:'conic-gradient('+colors[index]+' '+progress+'%, var(--line) 0)'}}><span aria-label={t('Phase target progress','चरण लक्ष्य की प्रगति')}>{progress}%</span></div>}</div>
        <ul className="rule-list">
          <li>{t('Daily loss limit','दैनिक हानि सीमा')} <strong>{money(rules.daily)}</strong></li>
          <li>{f.trailing?t('Trailing loss threshold','ट्रेलिंग हानि सीमा'):t('Static loss threshold','स्थिर हानि सीमा')} <strong>{money(result.floor)}</strong></li>
          <li>{t('Next-day loss that triggers failure','अगले दिन विफल करने वाली हानि')} <strong>{result.status==='active'?money(nextLimit):'—'}</strong></li>
          {mode==='evaluation'?<li>{t('Phase','चरण')} {result.phase} · {t('Profit still needed','शेष लाभ लक्ष्य')} <strong>{money(Math.max(0,size+target-result.balance))}</strong></li>:<>
            <li>{t('Profitable days','लाभ वाले दिन')} <strong>{wins}/{f.days}</strong></li>
            <li>{t('Best day share / limit','सबसे लाभदायक दिन का हिस्सा / सीमा')} <strong>{percent(eligible.ratio)} / {f.consistency===null?'—':percent(f.consistency)}</strong></li>
            <li>{t('Payout waiting days left','भुगतान तक शेष दिन')} <strong>{eligible.remaining}</strong></li>
            <li>{t('Estimated payout after split','हिस्से के बाद अनुमानित भुगतान')} <strong>{money(result.status==='failed'?0:eligible.received)}</strong></li>
            <li>{t('Above cap retained / forfeited','सीमा से ऊपर सुरक्षित / जब्त')} <strong>{result.status==='failed'?'—':money(eligible.retained)+' / '+money(eligible.forfeited)}</strong></li>
          </>}
        </ul>
        {result.breach&&<p className="danger">{t('Day','दिन')} {result.breach.day} · {result.breach.daily?t('Daily loss limit reached.','दैनिक हानि सीमा तक पहुँचे।'):''} {result.breach.overall?t('Overall loss threshold reached.','कुल हानि सीमा तक पहुँचे।'):''}</p>}
        {result.phase===2&&<p className="positive"><ShieldCheck size={15}/> {t('Milestone unlocked: phase two','उपलब्धि: दूसरा चरण')}</p>}
      </article>;
    })}</div>
    <section className="panel content"><div className="lane-head"><h2>{t('Balance replay','शेष का रीप्ले')}</h2>{!publicBeta&&<button className="secondary" disabled={steps.length===0} onClick={()=>save('simulation',firms.map(f=>f.name).join(' / ')+' · '+money(size),{id:firms[0].id,selected,size,phases,path:steps.join(', '),status:results[0].result.status,mode,elapsed})}>{t('Save run','रन सहेजें')}</button>}</div>
      <div className="check-row">{firms.map((f,i)=><span key={f.id} style={{color:colors[i]}}>{f.name}</span>)}</div>
      <div className="chart"><ResponsiveContainer width="100%" height={250}><AreaChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="#58607750"/><XAxis dataKey="day" allowDecimals={false}/><YAxis domain={['auto','auto']} width={65}/><Tooltip formatter={value=>money(Number(value))}/>{firms.map((f,i)=><Area key={f.id} dataKey={f.id} name={f.name} type="linear" stroke={colors[i]} fill={colors[i]+'20'} dot/> )}</AreaChart></ResponsiveContainer></div>
      {steps.length>0&&<details><summary>{t('Day-by-day results','हर दिन के परिणाम')}</summary><div className="table-wrap"><table>
        <thead><tr><th scope="col">{t('Day','दिन')}</th><th scope="col">{t('Daily P/L','दैनिक लाभ/हानि')}</th>{firms.map(f=><th scope="col" key={f.id}>{f.name}</th>)}</tr></thead>
        <tbody>{steps.map((amount,index)=><tr key={index}><th scope="row">{index+1}</th><td className={amount<0?'danger':'positive'}>{money(amount)}</td>{results.map(({f,result})=>{
          const point=result.points[index+1];
          return <td key={f.id}>{point?money(point.balance):'—'}{result.breach?.day===index+1&&<small className="danger"> · {t('Breach','नियम टूटा')}</small>}</td>;
        })}</tr>)}</tbody>
      </table></div></details>}
      <p>{t('One entry represents one day’s close. Evaluations reset to the starting balance in phase two. A failed account stops playing even when other firms continue.','हर प्रविष्टि दिन के बंद का परिणाम है। दूसरे चरण में शेष फिर से आरंभिक राशि पर आता है। विफल खाता रुक जाता है और बाकी जारी रहते हैं।')}</p>
    </section>
  </div>;
}


