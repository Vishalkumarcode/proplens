'use client';
import {useState} from 'react';
import {CircleHelp,Flag,Play,RotateCcw} from 'lucide-react';
import {money,sizes} from '../lib/catalog';
import {verifiedPrograms} from '../lib/verified-programs';
import {replayEvaluation,type TradingDay} from '../lib/verified-replay';

const presets=[
  {en:'Same profit, different progress',hi:'एक लाभ, अलग नतीजे',moves:[[2,0],[2,0],[2,0],[2,0],[0,0],[2,0]]},
  {en:'Profit at close, breach intraday',hi:'दिन के अंत में लाभ, बीच में नियम टूटा',moves:[[1,-6]]},
  {en:'Small losses add up',hi:'छोटी हानियाँ जुड़ती हैं',moves:[[-3,-3],[-3,-3],[-3,-3],[-2,-2]]},
];

export function VerifiedGame({hi}:Readonly<{hi:boolean}>){
  const t=(en:string,hindi:string)=>hi?hindi:en;
  const [preset,setPreset]=useState(0),[phase,setPhase]=useState<1|2>(1),[size,setSize]=useState(50000);
  const [days,setDays]=useState<TradingDay[]>([]);
  const [close,setClose]=useState(''),[low,setLow]=useState('');
  const [guess,setGuess]=useState<'ftmo'|'fundednext'|'tie'|null>(null);
  const [showAnswer,setShowAnswer]=useState(false),[custom,setCustom]=useState(false);
  const presetDays=presets[preset].moves.map(([closePct,lowPct])=>({close:size*closePct/100,low:size*lowPct/100}));
  const results=verifiedPrograms.map(program=>({program,r:replayEvaluation(program,size,phase,days)}));
  const closeValue=Number(close);
  const lowValue=low.trim()?Number(low):Math.min(0,closeValue);
  const canAdd=close.trim()!==''&&Number.isFinite(closeValue)&&Number.isFinite(lowValue)&&lowValue<=Math.min(0,closeValue)&&Math.abs(lowValue)<=1e7&&Math.abs(closeValue)<=1e7&&days.length<90;
  const expected=preset===0?(phase===1?'fundednext':'ftmo'):'tie';
  const active=results.some(({r})=>!r.goalsMet&&!r.breach);
  function reset(){setDays([]);setShowAnswer(false);setGuess(null);setCustom(false);setClose('');setLow('');}
  const quiz=preset===0?t('Who will meet the modeled goals first?','मॉडल के लक्ष्य कौन पहले पूरे करेगा?'):t('Whose modeled loss rule will trigger first?','मॉडल में किसकी हानि सीमा पहले टूटेगी?');
  return <section className="panel content challenge verified-game" id="play">
    <div className="challenge-title"><span className="firm-icon"><Flag size={20}/></span><div><h2>{t('Play the real evaluation rules','असली मूल्यांकन नियम खेलकर समझें')}</h2><p>{t('Replay the same trading day on FTMO and FundedNext. See what stopped you and exactly what is left.','एक ही ट्रेडिंग दिन FTMO और FundedNext पर चलाएँ। देखें क्या रोक रहा है और कितना बाकी है।')}</p></div></div>
    <div className="controls">
      <label>{t('Illustrative starting balance','उदाहरण की शुरुआती राशि')}<select value={size} onChange={e=>{setSize(Number(e.target.value));reset();}}>{sizes.map(amount=><option value={amount} key={amount}>{money(amount)}</option>)}</select></label>
      <label>{t('Practice phase','अभ्यास चरण')}<select value={phase} onChange={e=>{setPhase(e.target.value==='2'?2:1);reset();}}><option value="1">1</option><option value="2">2</option></select></label>
    </div>
    <fieldset><legend>{t('Choose a lesson','एक पाठ चुनें')}</legend><div className="hero-actions">{presets.map((p,index)=><button type="button" className="secondary" aria-pressed={index===preset} key={p.en} onClick={()=>{setPreset(index);reset();}}>{t(p.en,p.hi)}</button>)}</div></fieldset>
    {!custom&&<details open><summary>{quiz}</summary><div className="hero-actions">{(['ftmo','fundednext','tie'] as const).map(value=><button type="button" className="secondary" aria-pressed={guess===value} disabled={showAnswer} key={value} onClick={()=>setGuess(value)}>{value==='ftmo'?'FTMO':value==='fundednext'?'FundedNext':t('Same day','एक ही दिन')}</button>)}</div>
      {showAnswer&&<p role="status" className={guess===expected?'positive':'warning'}>{(guess===expected?t('Correct! ','सही! '):'')+(preset===0?(phase===1?t('FundedNext reaches its modeled goals on day five. FTMO needs day six to reach 10%.','FundedNext पाँचवें दिन मॉडल के लक्ष्य पूरे करता है। FTMO छठे दिन 10% तक पहुँचता है।'):t('At these preset results, trading-day minimums determine who finishes first. FTMO reaches its modeled goals on day four.','इस उदाहरण में न्यूनतम ट्रेडिंग दिन फ़ैसला करते हैं। FTMO चौथे दिन मॉडल के लक्ष्य पूरे करता है।')):t('Both programs cross the same modeled loss threshold on the same day.','दोनों कार्यक्रम एक ही दिन मॉडल की समान हानि सीमा पार करते हैं।'))}</p>}
    </details>}
    <div className="hero-actions">
      <button type="button" className="primary" disabled={custom||!active||days.length>=presetDays.length} onClick={()=>{const next=[...days,presetDays[days.length]];setDays(next);if(next.length===presetDays.length||verifiedPrograms.every(p=>{const r=replayEvaluation(p,size,phase,next);return r.breach||r.goalsMet;}))setShowAnswer(true);}}><Play size={15}/>{t('Play next lesson day','पाठ का अगला दिन खेलें')}</button>
      <button type="button" className="secondary" onClick={()=>{if(custom)setGuess(null);setCustom(false);setDays(presetDays);setShowAnswer(true);}}>{t('Replay full lesson','पूरा पाठ चलाएँ')}</button>
      <button type="button" className="secondary" disabled={!days.length} onClick={reset}><RotateCcw size={15}/>{t('Restart','फिर शुरू करें')}</button>
    </div>
    <details><summary>{t('Try your own trading day','अपना ट्रेडिंग दिन आज़माएँ')}</summary>
      <form className="controls" onSubmit={e=>{e.preventDefault();if(canAdd&&active){setCustom(true);setShowAnswer(false);setDays([...days,{close:closeValue,low:lowValue}]);setClose('');setLow('');}}}>
        <label>{t('Closing net P/L (USD)','बंद होने पर शुद्ध लाभ/हानि (USD)')}<input type="number" step=".01" value={close} onChange={e=>setClose(e.target.value)}/></label>
        <label>{t('Worst intraday net P/L (USD)','दिन में सबसे कम शुद्ध लाभ/हानि (USD)')}<input type="number" step=".01" value={low} onChange={e=>setLow(e.target.value)}/></label>
        <button className="secondary" disabled={!canAdd||!active}>{t('Add day','दिन जोड़ें')}</button>
      </form><p>{t('Worst intraday P/L is relative to the start of that day. Leave it blank to use the lower of the opening and closing values.','दिन का न्यूनतम लाभ या हानि उस दिन की शुरुआत से गिना जाता है। खाली छोड़ने पर शुरुआत और बंद में से कम मान लिया जाएगा।')}</p>
    </details>
    <div className="cards verified-lanes" aria-live="polite">{results.map(({program,r})=>{
      const progress=Math.round(100*(1-r.remainingProfit/r.target));
      let explanation=t('Keep trading within the loss limits.','हानि सीमाओं के भीतर ट्रेडिंग जारी रखें।');
      if(r.breach)explanation=r.breach.daily&&r.breach.overall?t('Both loss limits crossed.','दोनों हानि सीमाएँ पार हुईं।'):r.breach.daily?t('Daily loss limit crossed. A later recovery cannot undo the breach.','दैनिक हानि सीमा पार हुई। बाद में लाभ होने से उल्लंघन नहीं मिटता।'):t('Overall loss limit crossed, even though the daily loss was within its limit.','दैनिक हानि सीमा के भीतर थी, लेकिन कुल हानि सीमा पार हुई।');
      else if(r.goalsMet)explanation=t('Profit target and trading-day minimum both met.','लाभ लक्ष्य और न्यूनतम ट्रेडिंग दिन दोनों पूरे हुए।');
      else if(!r.remainingProfit)explanation=t('Profit target reached. More qualifying trading days are required.','लाभ लक्ष्य पूरा है। कुछ योग्य ट्रेडिंग दिन और चाहिए।');
      else if(!r.remainingDays)explanation=t('Trading days complete. Profit still short of the target.','ट्रेडिंग दिन पूरे हैं। लाभ लक्ष्य अभी बाकी है।');
      return <article className="panel content lane" key={program.name}>
        <div className="lane-head"><h3>{program.name}</h3><span className={r.breach?'danger':r.goalsMet?'positive':'warning'}>{r.breach?t('Rule breached','नियम टूटा'):r.goalsMet?t('Modeled goals met','मॉडल के लक्ष्य पूरे'):t('In progress','जारी')}</span></div>
        <p>{explanation}</p>
        <progress value={Math.max(0,progress)} max={100} aria-label={program.name+' '+t('profit target progress','लाभ लक्ष्य की प्रगति')}/>
        <ul className="rule-list">
          <li>{t('Profit still needed','बाकी लाभ')} <strong>{money(r.remainingProfit)}</strong></li>
          <li>{t('Trading days still needed','बाकी ट्रेडिंग दिन')} <strong>{r.remainingDays}</strong></li>
          <li>{t('Next-day loss buffer','अगले दिन की हानि गुंजाइश')} <strong>{r.breach||r.goalsMet?'—':money(r.remainingLoss)}</strong></li>
          <li>{t('Closing balance','बंद होने पर शेष')} <strong>{money(r.balance)}</strong></li>
        </ul>
      </article>;
    })}</div>
    {days.length>0&&<details><summary>{t('Show the numbers behind each day','हर दिन के आँकड़े देखें')}</summary><div className="table-wrap"><table><thead><tr>{[t('Firm / day','फर्म / दिन'),t('Daily equity floor','दैनिक इक्विटी सीमा'),t('Overall equity floor','कुल इक्विटी सीमा'),t('Lowest equity','सबसे कम इक्विटी'),t('Closing balance','बंद होने पर शेष')].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{results.flatMap(({program,r})=>r.history.map(row=><tr key={program.name+row.day}><th scope="row">{program.name} · {row.day}</th><td>{money(row.dailyFloor)}</td><td>{money(row.overallFloor)}</td><td className={r.breach?.day===row.day?'danger':undefined}>{money(row.worstEquity)}</td><td>{money(row.balance)}</td></tr>))}</tbody></table></div></details>}
    <p className="game-method"><CircleHelp size={16}/> {t('Practice only. Each played day stands for one qualifying trade day with positions closed at the end. The replay checks targets, day counts and equity limits. FundedNext’s Quick Strike rule and other trade-level restrictions, payout terms and eligibility require separate checks.','केवल अभ्यास। हर खेला गया दिन एक योग्य ट्रेडिंग दिन है जिसमें अंत में पोज़िशन बंद मानी जाती हैं। मॉडल लक्ष्य, दिनों की संख्या और इक्विटी सीमाएँ जाँचता है। FundedNext का Quick Strike नियम, ट्रेड स्तर के अन्य प्रतिबंध, भुगतान और पात्रता अलग से जाँचें।')}</p>
    <div className="hero-actions">{verifiedPrograms.map(p=><a className="source-link" href={p.name==='FTMO'?'https://ftmo.com/en/trading-objectives/':p.source} key={p.name}>{p.name} · {t('Official rules','आधिकारिक नियम')} ↗</a>)}</div>
  </section>;
}



