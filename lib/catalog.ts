export const brand = 'PropLens';
export const sizes = [25000, 50000, 100000, 200000] as const;
export const catalog = [
  {id:'apexbridge', name:'Apexbridge', initials:'A', color:'#a48bff', market:'Futures', split:.9, daily:.04, overall:.08, target:.08, phaseTwo:.05, cap:4000, days:5, interval:14, consistency:.35, baseFee:249, discount:.15, trailing:true, forfeits:false, overnight:false, scale:2, excluded:['US'], revision:1},
  {id:'meridian', name:'Meridian Capital', initials:'M', color:'#59d7cb', market:'Forex', split:.85, daily:.05, overall:.1, target:.1, phaseTwo:.05, cap:6500, days:3, interval:14, consistency:null, baseFee:299, discount:0, trailing:false, forfeits:false, overnight:true, scale:2, excluded:['CA'], revision:1},
  {id:'northline', name:'Northline Funding', initials:'N', color:'#75a8ff', market:'Forex', split:.8, daily:.04, overall:.08, target:.08, phaseTwo:.04, cap:2500, days:4, interval:21, consistency:.3, baseFee:199, discount:.1, trailing:false, forfeits:true, overnight:false, scale:1.5, excluded:['GB'], revision:1},
  {id:'vector', name:'Vector Futures', initials:'V', color:'#ffb77b', market:'Futures', split:.9, daily:.03, overall:.06, target:.06, phaseTwo:.04, cap:3500, days:5, interval:7, consistency:.4, baseFee:219, discount:0, trailing:true, forfeits:false, overnight:false, scale:1.5, excluded:['AU'], revision:1},
];
export type Firm = typeof catalog[number];
export const money = (value:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value);
export const percent = (value:number) => Math.round(value*100)+'%';
export function program(firm:Firm, size:number, phases:number) {
  const listFee = Math.round(firm.baseFee * (size/50000)**.65 * (phases===1 ? 1.2 : 1));
  return {listFee, fee:Math.round(listFee*(1-firm.discount)*100)/100, target:size*firm.target, phaseTwo:phases===2 ? size*firm.phaseTwo : 0, daily:size*firm.daily, overall:size*firm.overall};
}
export function payout(firm:Firm, profit:number, days:number, best:number, elapsed:number) {
  const ratio = profit>0 ? best/profit : 0;
  const eligible = profit>0 && days>=firm.days && elapsed>=firm.interval && best>0 && best*days>=profit && (firm.consistency===null || ratio<=firm.consistency);
  const gross = eligible ? Math.min(profit,firm.cap) : 0;
  const excess = eligible ? Math.max(0,profit-gross) : 0;
  return {eligible, ratio, gross, received:Math.round(gross*firm.split*100)/100, retained:firm.forfeits ? 0 : excess, forfeited:firm.forfeits ? excess : 0, remaining:Math.max(0,firm.interval-elapsed)};
}
export function simulate(firm:Firm, size:number, phases:number, pnl:number[], funded=false) {
  const rules=program(firm,size,phases);
  let balance=size, peak=size, phase=1, status:'active'|'failed'|'passed'='active';
  let breach:{day:number;daily:boolean;overall:boolean}|null=null;
  const points=[{day:0,balance,floor:size-rules.overall}];
  for(const [i,change] of pnl.entries()){
    if(status!=='active') break;
    balance+=change;
    const daily=change<=-rules.daily;
    const overall=balance<=(firm.trailing ? peak : size)-rules.overall;
    if(daily||overall){status='failed';breach={day:i+1,daily,overall};}
    peak=Math.max(peak,balance);
    points.push({day:i+1,balance,floor:(firm.trailing ? peak : size)-rules.overall});
    if(!funded && status==='active' && balance-size >= (phase===1 ? rules.target : rules.phaseTwo)){
      if(phase===1 && phases===2) {phase=2;balance=size;peak=size;}
      else status='passed';
    }
  }
  return {balance,phase,status,points,breach,floor:(firm.trailing ? peak : size)-rules.overall};
}

