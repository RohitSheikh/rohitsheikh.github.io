/* Tara - Astro Guide: 300 questions and simple-English answers for the next 2 years.
   No live AI: every answer is worked out from the chart with fixed rules. */
(function(root){
const T=root.Tara||require('./engine.js');
const HOUSE=['','you, your body and how you come across','money, savings, speech and family','courage, effort, short trips and siblings','home, mother, property, vehicles and peace of mind','love, children, studies and smart thinking','daily work, health issues, loans and rivals','marriage, partners and business deals','sudden changes, hidden matters and research','luck, father, teachers and long journeys','career, status and reputation','income, gains, wishes and friends','spending, sleep, foreign lands and letting go'];
const KID=['','you and your health','money and family','courage and brothers or sisters','home, mother and peace of mind','love, children and studies','daily work, illness and loans','marriage and partners','sudden changes','luck and blessings','career and name','income and wishes coming true','spending, sleep and foreign lands'];
const CATS=[['love','Love','💞'],['marriage','Marriage','💍'],['career','Career and job','💼'],['money','Money and wealth','💰'],['health','Health and mind','🌿'],['business','Business','📈'],['study','Studies and exams','📚'],['family','Family and children','🏡'],['property','Home and vehicle','🔑'],['travel','Travel and abroad','✈️'],['legal','Disputes and legal','⚖️'],['luck','Luck and life','✨'],['friends','Friends and social','🤝']];
const Q=(root.TARA_BANK||require('./bank.json'));
const CAL={mu:5.67,sd:3.55};
const fmt=d=>d.toLocaleDateString('en-IN',{month:'short',year:'numeric'});
const ord=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th');
const fromSign=(s,base)=>((s-base+12)%12)+1;
const MEAN={Sun:'confidence, respect and your father',Moon:'feelings, mother and home',Mars:'energy, courage and property',Mercury:'learning, talking and business',Jupiter:'growth, wisdom and good luck',Venus:'love, comfort and money',Saturn:'hard work, patience and slow but lasting results',Rahu:'big dreams, foreign links and sudden changes',Ketu:'letting go, spiritual growth and looking inward'};
/* how helpful a planet is for this person in general (used for "good times / normal / testing") */
function quality(c,p){
 const x=c.pl[p];let s={Jupiter:1,Venus:1,Mercury:.5,Moon:.5,Sun:0,Mars:-.3,Saturn:-.3,Rahu:-.5,Ketu:-.5}[p];
 const own=p==='Rahu'||p==='Ketu'?[]:c.lordOf(p);
 if(own.some(h=>[1,5,9].includes(h)))s+=1.5;
 if(own.some(h=>[4,7,10].includes(h)))s+=.5;
 if(own.some(h=>[6,8,12].includes(h))&&!own.some(h=>[1,5,9].includes(h)))s-=1;
 if(own.includes(11)||own.includes(2))s+=.3;
 if([1,4,5,7,9,10,11].includes(x.house))s+=.8;
 if([6,8,12].includes(x.house))s-=.8;
 if(x.dignity==='exalted'||x.dignity==='own sign')s+=1;
 if(x.dignity==='debilitated')s-=1;
 if(p==='Rahu'||p==='Ketu'){const d=T.LORD[x.sign];if(d!==p)s+=quality(c,d)*.4}
 return s;
}
const qLabel=v=>v>=1.8?'good':v>=.3?'normal':'testing';
const qWord={good:'a good phase',normal:'a normal, steady phase',testing:'a testing phase that asks for patience'};
function periodInfo(c,d){
 const da=T.dashaAt(c,d);if(!da)return null;
 const mq=quality(c,da.md.lord),aq=quality(c,da.ad.lord),now=(mq+1.5*aq)/2.5;
 let next=null;for(const md of c.dasha)for(const ad of md.sub)if(!next&&ad.start>=da.ad.end)next={md,ad};
 const nq=next?(quality(c,next.md.lord)+1.5*quality(c,next.ad.lord))/2.5:now;
 const L=qLabel(now),NL=qLabel(nq);
 let line;
 if(L==='good')line='Good times are here. The planets in charge right now are helpers for you';
 else if(L==='normal')line='Normal, steady times. Effort brings results, without big ups or downs';
 else line='A testing time. Things may feel slow, but this is when you build strength';
 let after='';
 if(next){
  if(nq>now+.6)after=L==='testing'?`The hard part ends around ${fmt(da.ad.end)}. Better times begin after that`:`From ${fmt(next.ad.start)} things get even better`;
  else if(nq<now-.6)after=`From ${fmt(next.ad.start)} things slow down a little, so make the most of the time before that`;
  else after=`After ${fmt(da.ad.end)} things stay about the same`;
 }
 const simple=p=>`${p} (${T.HI[p]}) looks after ${MEAN[p]}`;
 return{da,L,NL,now,next,line,after,
  md:`Big chapter: ${da.md.lord} period, till ${da.md.end.getFullYear()}. ${simple(da.md.lord)}. For you this is ${qWord[qLabel(mq)]}`,
  ad:`Smaller chapter inside it: ${da.ad.lord}, till ${fmt(da.ad.end)}. ${simple(da.ad.lord)}. For you this is ${qWord[qLabel(aq)]}`};
}
function plan(c,from){
 const months=[];
 for(let i=0;i<24;i++){const d=new Date(from.getFullYear(),from.getMonth()+i,15);
  months.push({d,da:T.dashaAt(c,d),Jupiter:T.signOf(T.sid('Jupiter',d)),Saturn:T.signOf(T.sid('Saturn',d)),Rahu:T.signOf(T.sid('Rahu',d))})}
 return{months};
}
function planetScore(c,p,H,K){
 const x=c.pl[p];let s=0;const rules=p==='Rahu'||p==='Ketu'?c.lordOf(T.LORD[x.sign]):c.lordOf(p);
 if(rules.some(h=>H.includes(h)))s+=2;
 if(H.includes(x.house))s+=2;
 if(K.includes(p))s+=1;
 if(x.dignity==='exalted'||x.dignity==='own sign')s+=1;
 if(x.dignity==='debilitated')s-=1;
 if([6,8,12].includes(x.house)&&!H.some(h=>[6,8,12].includes(h)))s-=1;
 if(['Jupiter','Venus','Mercury','Moon'].includes(p))s+=.5;
 return s;
}
function monthScore(c,m,H,K){
 let s=0;
 if(m.da){s+=planetScore(c,m.da.md.lord,H,K);s+=1.5*planetScore(c,m.da.ad.lord,H,K)}
 for(const [base,w] of [[c.asc.sign,1],[c.pl.Moon.sign,.6]]){
  const j=fromSign(m.Jupiter,base),sa=fromSign(m.Saturn,base),r=fromSign(m.Rahu,base);
  for(const h of H){
   if(j===h)s+=2*w;else if([5,7,9].some(a=>((j+a-2)%12)+1===h))s+=w;
   if(sa===h)s-=w;else if([3,7,10].some(a=>((sa+a-2)%12)+1===h))s-=.5*w;
   if(r===h)s+=(H.includes(12)||H.includes(9)?.7:-.4)*w;
  }
  if(sa===11||sa===3||sa===6)s+=.7*w;
  if(j===8||j===12)s-=.4*w;
 }
 if([12,1,2].includes(fromSign(m.Saturn,c.pl.Moon.sign)))s-=.8;
 return s;
}
function ranges(months,flags){
 const out=[];let cur=null;
 months.forEach((m,i)=>{if(flags[i]){if(cur&&cur.e===i-1)cur.e=i;else{cur={s:i,e:i};out.push(cur)}}});
 return out.map(r=>r.s===r.e?fmt(months[r.s].d):fmt(months[r.s].d)+' to '+fmt(months[r.e].d));
}
const GRADES=[[64,'Very good','The next 2 years look very good for this. The stars are on your side'],[55,'Good','The next 2 years look good for this. Effort at the right time will pay off'],[45,'Average','The next 2 years look average for this. Some months help, some are slow'],[36,'Below average','This may move slower than you want. Pick your moments and stay patient'],[0,'Tough','This looks like a hard area for now. Prepare quietly, and better months will come']];
const grade=v=>GRADES.find(g=>v>=g[0]);
function helps(c,p,H){
 const rules=p==='Rahu'||p==='Ketu'?[]:c.lordOf(p),x=c.pl[p];
 const hit=rules.filter(h=>H.includes(h)),sit=H.includes(x.house);
 if(hit.length||sit)return `${p} is linked to ${[...new Set([...hit,...(sit?[x.house]:[])])].map(h=>KID[h]).join(' and ')} in your chart, so it pushes this question forward`;
 return `${p} is not directly linked to this part of your chart, so it neither helps nor blocks this much`;
}
function answer(c,qid,from){
 const q=Q.find(x=>x[0]===qid);const [id,cat,text,H,K,tip,flags]=q;
 const P=plan(c,from);
 const raw=P.months.map(m=>monthScore(c,m,H,K));
 const abs=raw.map(v=>Math.max(3,Math.min(97,50+(v-CAL.mu)/CAL.sd*16)));
 const avg=abs.reduce((a,b)=>a+b,0)/abs.length;
 const sorted=[...abs].sort((a,b)=>a-b),hiCut=sorted[Math.floor(abs.length*.7)],loCut=sorted[Math.floor(abs.length*.2)];
 const good=ranges(P.months,abs.map(v=>v>=hiCut&&v>=55)),care=ranges(P.months,abs.map(v=>v<=loCut&&v<50));
 const g=grade(avg),first=abs.slice(0,12).reduce((a,b)=>a+b,0)/12,second=abs.slice(12).reduce((a,b)=>a+b,0)/12;
 const trend=second>first+5?'The second year looks better than the first, so things improve with time':first>second+5?'The first year looks stronger than the second, so act sooner rather than later':'Both years look about the same';
 const pi=periodInfo(c,from),why=[];
 if(pi){
  why.push(`Right now ${pi.da.ad.lord} is in charge of your life, till ${fmt(pi.da.ad.end)}. ${helps(c,pi.da.ad.lord,H)}`);
  if(pi.da.md.lord!==pi.da.ad.lord)why.push(`In the background, ${pi.da.md.lord} runs the bigger chapter till ${pi.da.md.end.getFullYear()}. ${helps(c,pi.da.md.lord,H)}`);
  if(pi.next&&pi.next.ad.start<P.months[23].d)why.push(`From ${fmt(pi.next.ad.start)}, ${pi.next.ad.lord} takes charge. ${helps(c,pi.next.ad.lord,H)}`);
 }
 const j=fromSign(P.months[0].Jupiter,c.asc.sign),sa=fromSign(P.months[0].Saturn,c.asc.sign);
 why.push(H.includes(j)||[5,7,9].some(a=>((j+a-2)%12)+1===H[0])?`Jupiter, the lucky planet, is shining on this part of your life right now. That is a big plus`:`Jupiter, the lucky planet, is busy with ${KID[j]} right now, not this question`);
 if(H.includes(sa))why.push(`Saturn, the slow planet, sits on this area. It brings delays, but what you build now lasts`);
 if([12,1,2].includes(fromSign(P.months[0].Saturn,c.pl.Moon.sign)))why.push(`You are in Sade Sati, a 7.5 year stretch that asks for patience. It often ends with lasting rewards`);
 const out={q:text,cat,grade:g[1],line:g[2],trend,score:Math.round(avg),months:P.months.map((m,i)=>({d:m.d,v:Math.round(abs[i])})),good,care,why,tip,houses:H.map(h=>[h,HOUSE[h]]),period:pi};
 if(flags&&flags.kind)return nature(c,out,flags.kind);
 return out;
}
function nature(c,a,kind){
 const IDEAS={Sun:'government, leadership, administration and medicine',Moon:'care roles, hospitality, food, nursing and public-facing work',Mars:'engineering, defence, police, sports, surgery and real estate',Mercury:'business, writing, accounting, tech, media and teaching',Jupiter:'teaching, law, finance, advice, consulting and spiritual work',Venus:'design, fashion, arts, beauty, hospitality and luxury goods',Saturn:'operations, manufacturing, mining, law and large organisations',Rahu:'tech, foreign companies, aviation and new-age fields',Ketu:'research, coding, healing and spiritual work'};
 const PART={Sun:'confident, proud and a natural leader',Moon:'caring, emotional and family-loving',Mars:'energetic, bold and quick to act',Mercury:'smart, chatty and young at heart',Jupiter:'wise, kind and well-educated',Venus:'good-looking, charming and fond of nice things',Saturn:'serious, hard-working and loyal, maybe a bit older or more mature',Rahu:'unusual, ambitious, possibly from another culture or place',Ketu:'quiet, spiritual and a little mysterious'};
 const h=kind==='career'?10:7,lord=c.houseLord(h),x=c.pl[lord],inside=Object.values(c.pl).filter(p=>p.house===h).map(p=>p.name);
 const why=[`Your ${kind==='career'?'career':'marriage'} house is looked after by ${lord}. ${lord} points to ${kind==='career'?IDEAS[lord]:'a partner who is '+PART[lord]}`,
  `${lord} sits in your house of ${KID[x.house]}, so ${kind==='career'?'your work often connects to that area':'you may meet them through, or they may care a lot about, '+KID[x.house]}`];
 if(inside.length)why.push(`${inside.join(' and ')} sit${inside.length>1?'':'s'} right in this house, adding ${inside.map(p=>kind==='career'?IDEAS[p].split(',')[0]:PART[p].split(',')[0]).join(' and ')}`);
 return{...a,nat:true,grade:kind==='career'?'Your natural fit':'Your likely match',line:kind==='career'?IDEAS[lord][0].toUpperCase()+IDEAS[lord].slice(1):'Someone '+PART[lord],why};
}
const API={CAL,CATS,Q,HOUSE,KID,answer,periodInfo,quality,plan,ord,fmt};
if(typeof module!=='undefined')module.exports=API;else root.TaraQ=API;
})(typeof window!=='undefined'?window:globalThis);
