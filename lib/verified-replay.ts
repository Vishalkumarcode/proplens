import type {verifiedPrograms} from './verified-programs';
type Program = typeof verifiedPrograms[number];
export type TradingDay = Readonly<{close:number;low:number}>;
export function replayEvaluation(program:Program, size:number, phase:1|2, days:readonly TradingDay[]){
  const target=Math.round(size*(phase===1?program.targetOne:program.targetTwo)*100);
  const dailyLimit=Math.round(size*program.dailyLoss*100);
  const starting=Math.round(size*100);
  const overallFloor=starting-Math.round(size*program.totalLoss*100);
  let balance=starting;
  let breach:{day:number;daily:boolean;overall:boolean}|null=null;
  let goalsMet=false;
  let played=0;
  const history=[];
  for(const day of days){
    const dailyFloor=balance-dailyLimit;
    const worstEquity=balance+Math.round(day.low*100);
    const nextBalance=balance+Math.round(day.close*100);
    const daily=worstEquity<dailyFloor;
    const overall=worstEquity<overallFloor;
    played+=1;
    history.push({day:played,worstEquity:worstEquity/100,balance:nextBalance/100,dailyFloor:dailyFloor/100,overallFloor:overallFloor/100});
    balance=nextBalance;
    if(daily||overall){breach={day:played,daily,overall};break;}
    if(balance-starting>=target&&played>=program.tradingDays){goalsMet=true;break;}
  }
  return {
    balance:balance/100, target:target/100, dailyLimit:dailyLimit/100, overallFloor:overallFloor/100,
    remainingProfit:Math.max(0,starting+target-balance)/100,
    remainingDays:Math.max(0,program.tradingDays-played),
    remainingLoss:Math.max(0,Math.min(dailyLimit,balance-overallFloor))/100,
    goalsMet, breach, history
  };
}
