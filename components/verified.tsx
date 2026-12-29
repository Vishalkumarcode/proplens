'use client';
import {useState} from 'react';
import {money,percent,sizes} from '../lib/catalog';
import {verifiedPrograms} from '../lib/verified-programs';

export function Verified({hi}:Readonly<{hi:boolean}>){
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const [size,setSize]=useState<number>(50000);
  const [showCash,setShowCash]=useState(true);
  const amount=(rate:number)=>percent(rate)+(showCash?' · '+money(rate*size):'');
  const rows=[
    [t('Phase one profit target','पहले चरण का लाभ लक्ष्य'),...verifiedPrograms.map(p=>amount(p.targetOne))],
    [t('Phase two profit target','दूसरे चरण का लाभ लक्ष्य'),...verifiedPrograms.map(p=>amount(p.targetTwo))],
    [t('Daily loss limit','दैनिक हानि सीमा'),...verifiedPrograms.map(p=>amount(p.dailyLoss))],
    [t('Maximum overall loss','कुल हानि की सीमा'),...verifiedPrograms.map(p=>amount(p.totalLoss))],
    [t('Minimum trading days','न्यूनतम ट्रेडिंग दिन'),...verifiedPrograms.map(p=>p.tradingDays)]
  ];
  return <section className="panel content">
    <h2>{t('Compare real evaluation rules','असली मूल्यांकन नियमों की तुलना')}</h2>
    <p>{t('These figures come from the firms’ official program pages. Each column covers the named two-step evaluation.','ये आँकड़े फर्मों के आधिकारिक पेजों से लिए गए हैं। हर कॉलम नामित दो चरण की चुनौती दिखाता है।')}</p>
    <div className="controls"><label>{t('Illustrative account size','उदाहरण के लिए खाता आकार')}<select value={size} onChange={e=>setSize(Number(e.target.value))}>{sizes.map(s=><option value={s} key={s}>{money(s)}</option>)}</select></label><label><input type="checkbox" checked={showCash} onChange={e=>setShowCash(e.target.checked)}/> {t('Show dollar equivalents','डॉलर में उदाहरण दिखाएँ')}</label></div>
    <div className="table-wrap"><table><thead><tr><th scope="col">{t('Evaluation rule','मूल्यांकन नियम')}</th>{verifiedPrograms.map(p=><th key={p.name} scope="col">{p.name}<br/><small>{p.program}</small></th>)}</tr></thead><tbody>{rows.map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>{cells.map((value,index)=><td key={verifiedPrograms[index].name}>{value}</td>)}</tr>)}
    <tr><th scope="row">{t('Official source','आधिकारिक स्रोत')}</th>{verifiedPrograms.map(p=><td key={p.name}><a className="source-link" href={p.source}>{t('Read official rules','आधिकारिक नियम पढ़ें')} ↗</a><br/><small>{t('Checked','जाँच की तारीख')} <time dateTime={p.checked}>{p.checked}</time></small></td>)}</tr></tbody></table></div>
    <p>{t('Dollar amounts illustrate the published percentages. Confirm the firm’s calculation method, current price, payout terms, and country eligibility on its official site.','डॉलर की राशियाँ प्रकाशित प्रतिशत के उदाहरण हैं। गणना का तरीका, वर्तमान शुल्क, भुगतान शर्तें और देश की पात्रता फर्म की वेबसाइट पर जाँचें।')}</p>
  </section>;
}
