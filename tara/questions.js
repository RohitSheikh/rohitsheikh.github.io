/* Tara AI question bank and 2-year reading rules (no live AI: every answer is worked out from the chart) */
(function(root){
const T=root.Tara||require('./engine.js');
const HOUSE=['','you, your body and how you come across','money, savings, speech and family','courage, effort, short trips and siblings','home, mother, property, vehicles and peace of mind','love, children, studies and smart thinking','daily work, health issues, loans and rivals','marriage, partners and business deals','sudden changes, hidden matters and research','luck, father, teachers and long journeys','career, status and reputation','income, gains, wishes and friends','spending, sleep, foreign lands and letting go'];
const CATS=[
 ['career','Career and job','💼'],['money','Money and wealth','💰'],['love','Love and marriage','💞'],['family','Family and children','🏡'],
 ['health','Health and mind','🌿'],['study','Studies and exams','📚'],['property','Home and vehicle','🔑'],['travel','Travel and abroad','✈️'],
 ['business','Business','📈'],['legal','Disputes and legal','⚖️'],['luck','Luck and spiritual','✨']
];
/* id, category, question, houses, karakas, tips, flags */
const Q=[
 ['job-change','career','Will I get a new job or switch jobs?',[10,6,11],['Saturn','Mercury','Sun'],'Update your CV and talk to your network in the good months. Avoid quitting in a careful month without an offer in hand'],
 ['promotion','career','Will I get a promotion or a raise?',[10,11,2],['Sun','Jupiter'],'Ask for the raise in a good month, with numbers on what you delivered'],
 ['govt-job','career','Will I get a government job?',[10,6,9],['Sun','Saturn'],'Keep preparing steadily. Sit for exams that fall in the good months'],
 ['career-path','career','Which kind of work suits me?',[10,1,5],['Sun','Mercury','Saturn'],'',{kind:'nature'}],
 ['boss','career','How will things be with my boss and team?',[10,6,11],['Sun','Saturn'],'Keep promises small and deliver early. Avoid arguments in careful months'],
 ['income','money','Will my income grow?',[11,2,10],['Jupiter','Venus'],'Push for new income in good months. Do not count on money that is only promised'],
 ['savings','money','Will I be able to save money?',[2,11,12],['Jupiter','Moon'],'Set up an automatic saving on salary day. Watch big buys in careful months'],
 ['debt','money','Will I clear my loans and debts?',[6,11,12],['Saturn','Mars'],'Pay the most expensive loan first. Avoid new loans in careful months'],
 ['invest','money','Is it a good time to invest?',[5,11,8],['Jupiter','Mercury'],'Spread money over time instead of all at once. Avoid tips and quick-profit schemes'],
 ['sudden-money','money','Will I get sudden money or an inheritance?',[8,11,2],['Jupiter','Rahu'],'Treat any windfall as a bonus and do not plan around it'],
 ['marriage-when','love','When will I get married?',[7,2,11],['Venus','Jupiter'],'Meetings and talks started in good months move faster'],
 ['love-find','love','Will I find love?',[5,7,11],['Venus','Moon'],'Say yes to new plans and people in good months'],
 ['love-marriage','love','Will I have a love marriage?',[5,7,9],['Venus','Rahu'],'Talk to family early and calmly, ideally in a good month'],
 ['married-life','love','How will my married life be?',[7,2,4],['Venus','Jupiter'],'Plan time together in good months. In careful months, listen more and decide less'],
 ['ex-back','love','Will an old relationship come back?',[7,5,8],['Venus','Ketu'],'Ask yourself why it ended before you reopen it'],
 ['children','family','Will I have a child?',[5,9,11],['Jupiter'],'Talk to a doctor too. Astrology is not medical advice'],
 ['parents','family','How will things be with my parents?',[4,9,10],['Moon','Sun'],'Spend time with them in good months and keep patience in careful months'],
 ['family-peace','family','Will there be peace at home?',[4,2,7],['Moon','Venus'],'Avoid big family decisions in careful months'],
 ['siblings','family','How will things be with my siblings?',[3,11],['Mars'],'Clear money matters with siblings in writing'],
 ['health','health','How will my health be?',[1,6,8],['Sun','Moon'],'Do regular checkups. Please see a doctor for any health problem, astrology is not medical advice'],
 ['stress','health','Will my stress and anxiety reduce?',[4,1,12],['Moon','Mercury'],'Sleep on time and walk daily. If stress is heavy, talk to a professional'],
 ['energy','health','Will I feel more energetic and fit?',[1,3,6],['Sun','Mars'],'Start a new fitness habit in a good month'],
 ['exams','study','Will I pass my exams?',[4,5,9],['Mercury','Jupiter'],'Revise steadily and keep the hardest topics for good months'],
 ['higher-study','study','Will I get admission for higher studies?',[9,4,5],['Jupiter','Mercury'],'Apply widely and send applications in good months'],
 ['study-abroad','study','Will I study abroad?',[9,12,4],['Jupiter','Rahu'],'Start paperwork early. Visas filed in good months tend to go smoother'],
 ['house-buy','property','Will I buy a house or flat?',[4,11,2],['Mars','Venus','Moon'],'Check papers carefully. Sign the deal in a good month'],
 ['vehicle','property','Will I buy a car or bike?',[4,11],['Venus'],'Book in a good month and compare loan offers'],
 ['property-dispute','property','Will my property issue get solved?',[4,6,7],['Mars','Saturn'],'Keep documents ready and try settling outside court first'],
 ['travel-abroad','travel','Will I travel abroad?',[12,9,3],['Rahu','Jupiter'],'Apply for visas in good months'],
 ['settle-abroad','travel','Will I settle abroad?',[12,4,9],['Rahu','Saturn'],'Build savings and skills first. Big moves made in good months tend to stick'],
 ['relocate','travel','Will I move to a new city?',[4,12,3],['Moon','Rahu'],'Visit the new place before you shift'],
 ['start-biz','business','Should I start a business?',[7,10,11],['Mercury','Jupiter'],'Start small and test the idea. Launch in a good month'],
 ['partnership','business','Is a business partnership good for me?',[7,11,3],['Venus','Mercury'],'Write down roles and money splits before you start'],
 ['biz-growth','business','Will my business grow?',[10,11,7],['Mercury','Jupiter'],'Push sales and new deals in good months. Cut costs in careful months'],
 ['court','legal','Will I win my legal case?',[6,7,11],['Saturn','Mars','Jupiter'],'Follow your lawyer. Astrology cannot replace legal advice'],
 ['enemies','legal','Will I overcome rivals and people against me?',[6,11,3],['Mars','Saturn'],'Stay calm and keep records. Avoid open fights in careful months'],
 ['luck','luck','Will my luck support me?',[9,11,1],['Jupiter','Sun'],'Say yes to new chances in good months'],
 ['spiritual','luck','Will I grow spiritually?',[9,12,5],['Jupiter','Ketu'],'Start a small daily practice like prayer or meditation'],
 ['overall','luck','How will the next 2 years be overall?',[1,10,11,9],['Jupiter','Saturn','Moon'],'Use good months to start things and careful months to finish and fix things']
];
const CAL={mu:5.67,sd:3.55};
const fmt=d=>d.toLocaleDateString('en-IN',{month:'short',year:'numeric'});
const ord=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th');
function plan(c,from){
 const months=[];
 const tr=T.transits(from,24);
 for(let i=0;i<24;i++){
  const d=new Date(from.getFullYear(),from.getMonth()+i,15);
  months.push({d,da:T.dashaAt(c,d),Jupiter:T.signOf(T.sid('Jupiter',d)),Saturn:T.signOf(T.sid('Saturn',d)),Rahu:T.signOf(T.sid('Rahu',d))});
 }
 return {months,tr};
}
function planetScore(c,p,H,K){
 const x=c.pl[p];let s=0;const rules=p==='Rahu'||p==='Ketu'?c.lordOf(T.LORD[x.sign]):c.lordOf(p);
 if(rules.some(h=>H.includes(h)))s+=2;
 if(H.includes(x.house))s+=2;
 if(K.includes(p))s+=1;
 if(x.dignity==='exalted'||x.dignity==='own sign')s+=1;
 if(x.dignity==='debilitated')s-=1;
 if([6,8,12].includes(x.house)&&!H.some(h=>[6,8,12].includes(h)))s-=1;
 if(['Jupiter','Venus','Mercury','Moon'].includes(p))s+=0.5;
 return s;
}
const fromSign=(planetSign,base)=>((planetSign-base+12)%12)+1;
function monthScore(c,m,H,K){
 let s=0;const why=[];
 if(m.da){s+=planetScore(c,m.da.md.lord,H,K);s+=1.5*planetScore(c,m.da.ad.lord,H,K)}
 for(const [base,w] of [[c.asc.sign,1],[c.pl.Moon.sign,.6]]){
  const j=fromSign(m.Jupiter,base),sa=fromSign(m.Saturn,base),r=fromSign(m.Rahu,base);
  for(const h of H){
   if(j===h)s+=2*w;else if([5,7,9].some(a=>((j+a-2)%12)+1===h))s+=1*w;
   if(sa===h)s-=1*w;else if([3,7,10].some(a=>((sa+a-2)%12)+1===h))s-=.5*w;
   if(r===h)s+=(H.includes(12)||H.includes(9)?.7:-.4)*w;
  }
  if(sa===11||sa===3||sa===6)s+=.7*w;
  if(j===8||j===12)s-=.4*w;
 }
 const ss=fromSign(m.Saturn,c.pl.Moon.sign);if([12,1,2].includes(ss))s-=.8;
 return s;
}
function ranges(months,flags){
 const out=[];let cur=null;
 months.forEach((m,i)=>{if(flags[i]){if(cur&&cur.e===i-1)cur.e=i;else{cur={s:i,e:i};out.push(cur)}}});
 return out.map(r=>r.s===r.e?fmt(months[r.s].d):fmt(months[r.s].d)+' to '+fmt(months[r.e].d));
}
function houseWords(c,p){
 const rules=p==='Rahu'||p==='Ketu'?[]:c.lordOf(p),x=c.pl[p];
 const parts=[];
 if(rules.length)parts.push(`rules your ${rules.map(ord).join(' and ')} house (${rules.map(h=>HOUSE[h].split(',')[0]).join(', ')})`);
 parts.push(`sits in your ${ord(x.house)} house of ${HOUSE[x.house].split(',').slice(0,2).join(' and')}`);
 return parts.join(' and ');
}
function answer(c,qid,from){
 const q=Q.find(x=>x[0]===qid);const [id,cat,text,H,K,tip,flags]=q;
 const P=plan(c,from);
 if(flags&&flags.kind==='nature')return nature(c,q,P);
 const raw=P.months.map(m=>monthScore(c,m,H,K));
 const mn=Math.min(...raw),mx=Math.max(...raw);
 // absolute anchor so a weak chart period is not stretched to look great
 const abs=raw.map(v=>Math.max(3,Math.min(97,50+(v-CAL.mu)/CAL.sd*16)));
 const avg=abs.reduce((a,b)=>a+b,0)/abs.length;
 const sorted=[...abs].sort((a,b)=>a-b),hiCut=sorted[Math.floor(abs.length*.7)],loCut=sorted[Math.floor(abs.length*.2)];
 const good=ranges(P.months,abs.map(v=>v>=hiCut&&v>=55)),care=ranges(P.months,abs.map(v=>v<=loCut&&v<50));
 const verdict=avg>=62?['Very supportive','Your chart leans in your favour on this over the next 2 years']:avg>=50?['Supportive, with effort','Things can work out, and good timing will make a real difference']:avg>=40?['Mixed, needs patience','Results may come slower than you want, so pick your moments']:['Slow, prepare quietly','This looks like a time to prepare and build rather than push hard'];
 const now=P.months[0].da,why=[];
 if(now){
  why.push(`You are in the ${now.md.lord} main period (mahadasha) until ${fmt(now.md.end)}, with a ${now.ad.lord} sub-period (antardasha) until ${fmt(now.ad.end)}`);
  why.push(`${now.ad.lord} ${houseWords(c,now.ad.lord)}`);
  const next=P.months.find(m=>m.da&&m.da.ad.lord!==now.ad.lord);
  if(next)why.push(`From ${fmt(next.da.ad.start)}, ${next.da.ad.lord} takes over. It ${houseWords(c,next.da.ad.lord)}`);
 }
 const jupNow=fromSign(P.months[0].Jupiter,c.asc.sign);
 why.push(`Jupiter, the planet of growth, is now moving through your ${ord(jupNow)} house of ${HOUSE[jupNow].split(',').slice(0,2).join(' and')}`);
 const satNow=fromSign(P.months[0].Saturn,c.asc.sign);
 why.push(`Saturn, the planet of hard work and delays, is in your ${ord(satNow)} house of ${HOUSE[satNow].split(',').slice(0,2).join(' and')}`);
 const ss=fromSign(P.months[0].Saturn,c.pl.Moon.sign);
 if([12,1,2].includes(ss))why.push(`You are in Sade Sati (Saturn passing near your Moon sign), so results may need extra patience`);
 return{raw,q:text,cat,verdict,score:Math.round(avg),months:P.months.map((m,i)=>({d:m.d,v:Math.round(abs[i])})),good,care,why,tip,houses:H.map(h=>[h,HOUSE[h]])};
}
function nature(c,q,P){
 const tenth=c.houseLord(10),x=c.pl[tenth],l=T.LORD[c.asc.sign];
 const IDEAS={Sun:'government, leadership, administration and medicine',Moon:'care roles, hospitality, food, nursing and public-facing work',Mars:'engineering, defence, police, sports, surgery and real estate',Mercury:'business, writing, accounting, tech, media and teaching',Jupiter:'teaching, law, finance, advice, consulting and spiritual work',Venus:'design, fashion, arts, beauty, hospitality and luxury goods',Saturn:'operations, manufacturing, mining, law and large organisations',Rahu:'tech, foreign companies, aviation and new-age fields',Ketu:'research, coding, healing and spiritual work'};
  const strong=Object.values(c.pl).filter(p=>p.house===10).map(p=>p.name);
 const why=[`Your career house (10th) is ruled by ${tenth}. ${tenth} points to ${IDEAS[tenth]}`,
  `${tenth} sits in your ${ord(x.house)} house of ${HOUSE[x.house].split(',').slice(0,2).join(' and')}, so your work often connects to that area`,
  `Your rising sign is ruled by ${l}, which adds a pull towards ${IDEAS[l]}`];
 if(strong.length)why.push(`${strong.join(' and ')} sit${strong.length>1?'':'s'} right in your career house, adding ${strong.map(p=>IDEAS[p].split(',')[0]).join(' and ')}`);
 const a=answer(c,'job-change',P.months[0].d);
 return{...a,q:q[2],verdict:['Your natural fit',`${IDEAS[tenth][0].toUpperCase()+IDEAS[tenth].slice(1)}`],why,tip:'Use this as a hint, not a rule. Your skills and interests matter most'};
}
const API={CAL,CATS,Q,HOUSE,answer,plan,ord,fmt};
if(typeof module!=='undefined')module.exports=API;else root.TaraQ=API;
})(typeof window!=='undefined'?window:globalThis);
