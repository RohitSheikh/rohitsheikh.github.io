// Indian income tax for FY 2025-26 (AY 2026-27), resident individuals under 60.
(function(){
const slab=(inc,S)=>{let t=0,prev=0;for(const [upto,r] of S){if(inc>prev)t+=(Math.min(inc,upto)-prev)*r;prev=upto}return t};
const NEW=[[400000,0],[800000,.05],[1200000,.10],[1600000,.15],[2000000,.20],[2400000,.25],[Infinity,.30]];
const OLD=[[250000,0],[500000,.05],[1000000,.20],[Infinity,.30]];
function surcharge(tax,inc,isNew){const r=inc>50000000?(isNew?.25:.37):inc>20000000?.25:inc>10000000?.15:inc>5000000?.10:0;return tax*r}
// d: {salary, other, basic, hra, rent, metro, c80, d80, nps1b, nps2, homeLoan, pt}
function calc(d){
  const g=x=>Math.max(0,+x||0),salary=g(d.salary),other=g(d.other),basic=g(d.basic);
  // new regime
  const nStd=salary?Math.min(75000,salary):0,nNps2=Math.min(g(d.nps2),basic*.14);
  const nInc=Math.max(0,salary+other-nStd-nNps2);let nTax=slab(nInc,NEW);
  let nReb=0;if(nInc<=1200000){nReb=nTax}else if(nTax>nInc-1200000){nReb=nTax-(nInc-1200000)} // rebate and marginal relief
  nTax-=nReb;nTax+=surcharge(nTax,nInc,true);const nCess=nTax*.04;
  // old regime
  const hraEx=d.rent?Math.max(0,Math.min(g(d.hra),g(d.rent)-basic*.1,basic*(d.metro?.5:.4))):0;
  const oStd=salary?Math.min(50000,salary):0,pt=Math.min(g(d.pt),2500);
  const ded={'80C':Math.min(g(d.c80),150000),'80D':Math.min(g(d.d80),100000),'NPS 80CCD(1B)':Math.min(g(d.nps1b),50000),'Employer NPS':Math.min(g(d.nps2),basic*.10),'Home loan interest':Math.min(g(d.homeLoan),200000)};
  const dsum=Object.values(ded).reduce((a,b)=>a+b,0);
  const oInc=Math.max(0,salary+other-oStd-hraEx-pt-dsum);let oTax=slab(oInc,OLD);const oReb=oInc<=500000?Math.min(oTax,12500):0;oTax-=oReb;oTax+=surcharge(oTax,oInc,false);const oCess=oTax*.04;
  return {new:{std:nStd,nps2:nNps2,taxable:nInc,rebate:nReb,tax:Math.round(nTax+nCess),cess:nCess},old:{std:oStd,hra:hraEx,pt,ded,dsum,taxable:oInc,rebate:oReb,tax:Math.round(oTax+oCess),cess:oCess}};
}
const T={calc,FY:'FY 2025-26 (AY 2026-27)'};
if(typeof module!=='undefined')module.exports=T;else window.Tax=T;
})();
