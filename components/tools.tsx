'use client';
import {useEffect,useState} from 'react';
import {publicBeta} from '../lib/navigation';
import {Challenge} from './challenge';
import {catalog,money,payout,percent,program,sizes} from '../lib/catalog';
import type {Save} from './workspace';

export function Tools({section,hi,save}:Readonly<{section:string;hi:boolean;save:Save}>){
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const [id,setId]=useState(catalog[0].id);
  const [selected,setSelected]=useState([catalog[0].id,catalog[1].id]);
  const [market,setMarket]=useState('all'),[sort,setSort]=useState('split'),[size,setSize]=useState<number>(50000),[phases,setPhases]=useState(2);
  const [profit,setProfit]=useState(5200),[days,setDays]=useState(5),[best,setBest]=useState(1300),[elapsed,setElapsed]=useState(14);
  useEffect(()=>{
    const query=new URLSearchParams(window.location.search);
    const firmId=query.get('firm');
    if(firmId&&catalog.some(f=>f.id===firmId))setId(firmId);
    const chosen=catalog.filter(f=>query.get('firms')?.split(',').includes(f.id)).map(f=>f.id);
    if(chosen.length)setSelected(chosen);
    const amount=sizes.find(s=>s===Number(query.get('size')));
    if(amount)setSize(amount);
    if(query.get('phases')==='1')setPhases(1);
  },[]);
  const firm=catalog.find(f=>f.id===id)??catalog[0];
  const picker=<label>{t('Prop firm','प्रॉप फर्म')}<select value={id} onChange={e=>setId(e.target.value)}>{catalog.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>;
  const sizing=<label>{t('Account size','खाता आकार')}<select value={size} onChange={e=>setSize(Number(e.target.value))}>{sizes.map(s=><option key={s}>{s}</option>)}</select></label>;
  const stage=<label>{t('Evaluation phases','मूल्यांकन चरण')}<select value={phases} onChange={e=>setPhases(Number(e.target.value))}><option>1</option><option>2</option></select></label>;
  const saveButton=(kind:string,label:string,data:unknown)=>!publicBeta&&<button className="secondary" onClick={()=>save(kind,label,data)}>{t('Save','सहेजें')}</button>;
  if(section==='compare'){
    const firms=catalog.filter(f=>selected.includes(f.id));
    const rows=[
      [t('Market','बाज़ार'),...firms.map(f=>f.market)],
      [t('Fee after discount','छूट के बाद शुल्क'),...firms.map(f=>money(program(f,size,phases).fee))],
      [t('Profit split','लाभ का हिस्सा'),...firms.map(f=>percent(f.split))],
      [t('Phase 1 target','पहले चरण का लक्ष्य'),...firms.map(f=>money(program(f,size,phases).target))],
      [t('Phase 2 target','दूसरे चरण का लक्ष्य'),...firms.map(f=>phases===2?money(program(f,size,phases).phaseTwo):'—')],
      [t('Daily loss','दैनिक हानि'),...firms.map(f=>money(program(f,size,phases).daily))],
      [t('Drawdown','अधिकतम गिरावट'),...firms.map(f=>money(program(f,size,phases).overall)+(f.trailing?t(' trailing',' ट्रेलिंग'):t(' static',' स्थिर')))],
      [t('Payout cap','भुगतान सीमा'),...firms.map(f=>money(f.cap))],
      [t('Profitable days','लाभ वाले दिन'),...firms.map(f=>f.days)],
      [t('Payout interval (days)','भुगतान अंतराल (दिन)'),...firms.map(f=>f.interval)],
      [t('Best day limit','सबसे लाभदायक दिन की सीमा'),...firms.map(f=>f.consistency===null?'—':percent(f.consistency))]
    ];
    return <section className="panel content"><div className="controls">{sizing}{stage}{saveButton('comparison',firms.map(f=>f.name).join(' / '),{selected,size,phases})}</div><div className="check-row">{catalog.map(f=><label key={f.id}><input type="checkbox" checked={selected.includes(f.id)} disabled={selected.length===1&&selected.includes(f.id)} onChange={e=>setSelected(e.target.checked?[...selected,f.id]:selected.filter(x=>x!==f.id))}/>{f.name}</label>)}</div><div className="table-wrap"><table><thead><tr><th scope="col">{t('Condition','शर्त')}</th>{firms.map(f=><th key={f.id} scope="col">{f.name}</th>)}</tr></thead><tbody>{rows.map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>{cells.map((cell,i)=><td key={firms[i].id}>{cell}</td>)}</tr>)}</tbody></table></div></section>;
  }
  if(section==='calculator'){
    const result=payout(firm,profit,days,best,elapsed);
    const fields=[
      [t('Total profit (USD)','कुल लाभ (USD)'),profit,setProfit],
      [t('Profitable days','लाभ वाले दिन'),days,setDays],
      [t('Best trading day (USD)','सबसे लाभदायक दिन (USD)'),best,setBest],
      [t('Days since funding or last payout','फंडिंग या पिछले भुगतान के बाद के दिन'),elapsed,setElapsed]
    ] as const;
    return <div className="explorer-grid"><section className="panel content config">{picker}{fields.map(([label,value,set],index)=><label key={label}>{label}<input type="number" min="0" step={index%2===0?'.01':'1'} value={value} onChange={e=>set(Math.max(0,index%2===0?Number(e.target.value):Math.trunc(Number(e.target.value))))}/></label>)}</section><section className="panel content"><h2>{t('Estimated withdrawal','अनुमानित निकासी')}</h2><div className="large-number">{money(result.received)}</div><p className={result.eligible?'positive':'warning'}>{result.eligible?t('Eligible under these sample rules','इन नमूना नियमों के तहत पात्र'):t('Payout conditions are unmet','भुगतान की शर्तें पूरी नहीं हैं')}</p><ul><li>{t('Gross withdrawal','कुल निकासी')} · {money(result.gross)}</li><li>{t('Gross cap / your split','निकासी सीमा / आपका हिस्सा')} · {money(firm.cap)} / {percent(firm.split)}</li><li>{t('Profitable days required','आवश्यक लाभ वाले दिन')} · {firm.days}</li><li>{t('Days until payout window','भुगतान विंडो तक दिन')} · {result.remaining}</li><li>{t('Best-day share / limit','सबसे लाभदायक दिन का हिस्सा / सीमा')} · {percent(result.ratio)} / {firm.consistency===null?'—':percent(firm.consistency)}</li><li>{t('Excess retained / forfeited','अतिरिक्त लाभ सुरक्षित / जब्त')} · {money(result.retained)} / {money(result.forfeited)}</li></ul><p>{firm.forfeits?t('Approved withdrawals forfeit profit above the cap.','स्वीकृत निकासी में सीमा से ऊपर का लाभ जब्त होता है।'):t('Approved withdrawals leave profit above the cap in the account.','स्वीकृत निकासी में सीमा से ऊपर का लाभ खाते में रहता है।')}</p>{profit>0&&(best<=0||best*days<profit)&&<p className="warning">{t('Check the best day, total profit, and profitable-day count for consistency.','सबसे लाभदायक दिन, कुल लाभ और लाभ वाले दिनों की संख्या जाँचें।')}</p>}</section></div>;
  }
  if(section==='simulator')return <Challenge hi={hi} save={save}/>;
  if(section==='rankings'){
    const ranked=catalog.filter(f=>market==='all'||f.market===market).sort((a,b)=>sort==='fee'?program(a,size,2).fee-program(b,size,2).fee:sort==='days'?a.days-b.days:b.split-a.split);
    return <section className="panel content"><div className="controls"><label>{t('Market','बाज़ार')}<select value={market} onChange={e=>setMarket(e.target.value)}><option value="all">{t('All','सभी')}</option><option>Forex</option><option>Futures</option></select></label><label>{t('Sort by','क्रम')}<select value={sort} onChange={e=>setSort(e.target.value)}><option value="split">{t('Highest profit split','सबसे अधिक लाभ हिस्सा')}</option><option value="fee">{t('Lowest fee','सबसे कम शुल्क')}</option><option value="days">{t('Fewest profitable days','सबसे कम लाभ वाले दिन')}</option></select></label>{sizing}</div><div className="table-wrap"><table><thead><tr>{[t('Firm','फर्म'),t('Market','बाज़ार'),t('2-step fee','दो चरण का शुल्क'),t('Profit split','लाभ हिस्सा'),t('Profitable days','लाभ वाले दिन')].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{ranked.map(f=><tr key={f.id}><th>{f.name}</th><td>{f.market}</td><td>{money(program(f,size,2).fee)}</td><td>{percent(f.split)}</td><td>{f.days}</td></tr>)}</tbody></table></div></section>;
  }
  if(section==='learn') return <section className="panel content">{[
    [t('Drawdown','गिरावट'),t('The loss threshold that can end an evaluation. A trailing threshold rises as the account reaches a new peak.','हानि की सीमा जिससे मूल्यांकन समाप्त हो सकता है। ट्रेलिंग सीमा खाते के नए उच्च स्तर के साथ बढ़ती है।')],
    [t('Profit split','लाभ का हिस्सा'),t('The percentage of an approved gross withdrawal paid to you.','स्वीकृत कुल निकासी का प्रतिशत जो आपको मिलता है।')],
    [t('Consistency rule','निरंतरता नियम'),t('Some programs limit how much of your total profit can come from a single day.','कुछ कार्यक्रम कुल लाभ में किसी एक दिन के हिस्से को सीमित करते हैं।')],
    [t('Simulated capital','सिमुलेटेड पूंजी'),t('The starting balance used to model your account and its rules.','आपके खाते और उसके नियमों की गणना के लिए शुरुआती शेष।')]
  ].map(([label,description])=><details key={label}><summary>{label}</summary><p>{description}</p></details>)}</section>;
  return <div className="cards">{catalog.filter(f=>section!=='offers'||f.discount>0).map(f=><article key={f.id} className="panel content"><h2>{f.name}</h2>{section==='offers'?<><div className="large-number">{percent(f.discount)}</div><p>{t('Sample discount on evaluation fee','मूल्यांकन शुल्क पर नमूना छूट')}</p></>:<ul><li>{f.trailing?t('Drawdown trails the daily closing peak.','गिरावट सीमा दिन के उच्चतम बंद के साथ बढ़ती है।'):t('Drawdown stays fixed at the starting balance.','गिरावट सीमा आरंभिक शेष पर स्थिर रहती है।')}</li><li>{f.consistency===null?t('No best-day cap in this sample.','इस नमूने में सर्वोत्तम दिन की सीमा नहीं है।'):t('Best-day profit limit','सबसे लाभदायक दिन की सीमा')+' · '+percent(f.consistency)}</li><li>{f.forfeits?t('Profit above the cap is forfeited on withdrawal.','निकासी पर सीमा से ऊपर का लाभ जब्त होता है।'):t('Profit above the cap stays in the account.','सीमा से ऊपर का लाभ खाते में रहता है।')}</li><li>{f.overnight?t('Overnight trades allowed.','रातभर ट्रेड रखने की अनुमति है।'):t('Overnight trades restricted.','रातभर ट्रेड रखने पर प्रतिबंध है।')}</li></ul>}</article>)}</div>;
}




