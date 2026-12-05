/* Tara - Astro Guide: 300 questions and simple-English answers for the next 2 years.
   No live AI: every answer is worked out from the chart with fixed rules. */
(function(root){
const T=root.Tara||require('./engine.js');
const I=root.TaraI18N||require('./i18n.js'),X=()=>I.d();
const CATS=[['love','Love','💞'],['marriage','Marriage','💍'],['career','Career and job','💼'],['money','Money and wealth','💰'],['health','Health and mind','🌿'],['business','Business','📈'],['study','Studies and exams','📚'],['family','Family and children','🏡'],['property','Home and vehicle','🔑'],['travel','Travel and abroad','✈️'],['legal','Disputes and legal','⚖️'],['luck','Luck and life','✨'],['friends','Friends and social','🤝']];
const Q=(root.TARA_BANK||require('./bank.json'));
const BANKS={hl:root.TARA_BANK_HL,hi:root.TARA_BANK_HI},QI={};Q.forEach((q,i)=>QI[q[0]]=i);
const tr=q=>{const b=BANKS[I.lang];return b&&b[QI[q[0]]]||null};
const qt=q=>{const t=tr(q);return t?t[0]:q[2]},qtip=q=>{const t=tr(q);return t?t[1]:q[5]};
const catName=k=>X().cats[k];
const KIDf=h=>X().KID[h];
const CAL={mu:5.67,sd:3.55};
const fmt=d=>d.toLocaleDateString(X().locale,{month:'short',year:'numeric'});
const ord=n=>X().u.ord(n);
const fromSign=(s,base)=>((s-base+12)%12)+1;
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
function periodInfo(c,d){
 const da=T.dashaAt(c,d);if(!da)return null;
 const mq=quality(c,da.md.lord),aq=quality(c,da.ad.lord),now=(mq+1.5*aq)/2.5;
 let next=null;for(const md of c.dasha)for(const ad of md.sub)if(!next&&ad.start>=da.ad.end)next={md,ad};
 const nq=next?(quality(c,next.md.lord)+1.5*quality(c,next.ad.lord))/2.5:now;
 const L=qLabel(now),NL=qLabel(nq);
 const W=X(),line=W.pline[L];
 let after='';
 if(next){
  if(nq>now+.6)after=L==='testing'?W.afterEnd(fmt(da.ad.end)):W.afterUp(fmt(next.ad.start));
  else if(nq<now-.6)after=W.afterDown(fmt(next.ad.start));
  else after=W.afterSame(fmt(da.ad.end));
 }
 const simple=p=>W.simple(p,W.MEAN[p]);
 return{da,L,NL,now,next,line,after,
  md:W.md(da.md.lord,da.md.end.getFullYear(),simple(da.md.lord),W.qWord[qLabel(mq)]),
  ad:W.ad(da.ad.lord,fmt(da.ad.end),simple(da.ad.lord),W.qWord[qLabel(aq)])};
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
 return out.map(r=>r.s===r.e?fmt(months[r.s].d):fmt(months[r.s].d)+X().to+fmt(months[r.e].d));
}
const CUT=[64,55,45,36,0];
/* what kind of answer fits the question */
const NEG=new Set(['will-i-get-divorced','will-ai-affect-my-job','will-i-lose-my-job','will-office-politics-trouble-me','will-i-lose-money-in-the-coming-months','will-my-business-partner-cheat-me-with-money','will-i-have-a-surgery-soon','will-my-old-health-problem-come-back','will-i-face-any-legal-trouble','will-layoffs-affect-me']);
const SNEG=new Set(['should-i-end-my-relationship','should-i-close-my-business']);
function qtype(q){const id=q[0],t=q[2];
 if(id==='is-sade-sati-affecting-me')return'sade';if(['will-i-have-a-love-marriage-or-arranged-marriage','is-coaching-or-self-study-better-for-me','will-i-live-with-my-family-or-separately'].includes(id))return'choice';if(id==='am-i-going-through-a-bad-phase')return'phase';
 if(['does-my-partner-really-love-me','is-my-partner-being-loyal-to-me','are-my-friends-loyal-to-me','is-this-person-right-for-me'].includes(id))return'bond';if(NEG.has(id))return'neg';if(SNEG.has(id))return'shouldNeg';
 if(/^Should /.test(t))return'should';if(/^When /.test(t))return'when';if(/^How /.test(t))return'how';if(/^Why /.test(t))return'why';
 return'yn'}
const grade=v=>{const i=CUT.findIndex(c=>v>=c);return[i,...X().GR[i]]};
function helps(c,p,H){
 const rules=p==='Rahu'||p==='Ketu'?[]:c.lordOf(p),x=c.pl[p];
 const hit=rules.filter(h=>H.includes(h)),sit=H.includes(x.house);
 const W=X();if(hit.length||sit)return W.helpsYes(p,W.and([...new Set([...hit,...(sit?[x.house]:[])])].map(h=>W.KID[h])));
 return W.helpsNo(p);
}
function answer(c,qid,from){
 const q=Q.find(x=>x[0]===qid);const [id,cat,,H,K,,flags]=q,text=qt(q),tip=qtip(q),W=X();
 const P=plan(c,from);
 const raw=P.months.map(m=>monthScore(c,m,H,K));
 const abs=raw.map(v=>Math.max(3,Math.min(97,50+(v-CAL.mu)/CAL.sd*16)));
 const avg=abs.reduce((a,b)=>a+b,0)/abs.length;
 const sorted=[...abs].sort((a,b)=>a-b),hiCut=sorted[Math.floor(abs.length*.7)],loCut=sorted[Math.floor(abs.length*.2)];
 const good=ranges(P.months,abs.map(v=>v>=hiCut&&v>=55)),care=ranges(P.months,abs.map(v=>v<=loCut&&v<50));
 const g=grade(avg),first=abs.slice(0,12).reduce((a,b)=>a+b,0)/12,second=abs.slice(12).reduce((a,b)=>a+b,0)/12;
 const trend=W.trend[second>first+5?0:first>second+5?1:2];
 const pi=periodInfo(c,from),why=[];
 if(pi){
  why.push(W.why1(pi.da.ad.lord,fmt(pi.da.ad.end),helps(c,pi.da.ad.lord,H)));
  if(pi.da.md.lord!==pi.da.ad.lord)why.push(W.why2(pi.da.md.lord,pi.da.md.end.getFullYear(),helps(c,pi.da.md.lord,H)));
  if(pi.next&&pi.next.ad.start<P.months[23].d)why.push(W.why3(fmt(pi.next.ad.start),pi.next.ad.lord,helps(c,pi.next.ad.lord,H)));
 }
 const j=fromSign(P.months[0].Jupiter,c.asc.sign),sa=fromSign(P.months[0].Saturn,c.asc.sign);
 why.push(H.includes(j)||[5,7,9].some(a=>((j+a-2)%12)+1===H[0])?W.jupYes:W.jupNo(W.KID[j]));
 if(H.includes(sa))why.push(W.satHere);
 if([12,1,2].includes(fromSign(P.months[0].Saturn,c.pl.Moon.sign)))why.push(W.sadeWhy);
 const ty=qtype(q),V=W.V;let head,sub;
 if(ty==='when'){head=good.length?V.whenH(good[0],g[0]):V.whenNone;sub=V.when[g[0]]}
 else if(ty==='sade'){const r=fromSign(P.months[0].Saturn,c.pl.Moon.sign),ph=r===12?1:r===1?2:r===2?3:0;head=ph?V.sadeYes(W.u.sadePh[ph]):V.sadeNo;sub=ph?V.sadeYesL:V.sadeNoL}
 else if(ty==='phase'&&pi){[head,sub]=V.phase[pi.L]}
 else if(ty==='choice'){[head,sub]=V.choice[id][g[0]<2?0:g[0]===2?1:2]}
 else [head,sub]=V[ty==='phase'?'yn':ty][g[0]];
 const n3=abs.slice(0,3).reduce((x,y)=>x+y,0)/3,tL=n3>=60&&avg>=45?'good':n3>=44?'normal':'testing';
 const out={q:text,cat,ty,gi:g[0],scale:g[1],grade:head,line:sub,topicNow:W.topicNow(cat,tL),tL,trend,score:Math.round(avg),months:P.months.map((m,i)=>({d:m.d,v:Math.round(abs[i])})),good,care,why,tip,houses:H.map(h=>[h,W.HOUSE[h]]),period:pi};
 if(flags&&flags.kind)return nature(c,out,flags.kind);
 return out;
}
function nature(c,a,kind){
 const W=X(),IDEAS=W.IDEAS,PART=W.PART,career=kind==='career';
 const h=kind==='career'?10:7,lord=c.houseLord(h),x=c.pl[lord],inside=Object.values(c.pl).filter(p=>p.house===h).map(p=>p.name);
 const why=[W.natWhy1(career,lord,career?IDEAS[lord]:PART[lord]),W.natWhy2(career,lord,W.KID[x.house])];
 if(inside.length)why.push(W.natWhy3(inside.map(p=>W.pn[p]),inside.map(p=>(career?IDEAS[p]:PART[p]).split(',')[0])));
 return{...a,nat:true,grade:career?W.natFit:W.natMatch,line:W.natLine(career,career?IDEAS[lord]:PART[lord]),why};
}
const API={CAL,CATS,Q,get HOUSE(){return X().HOUSE},get KID(){return X().KID},qt,qtip,catName,answer,periodInfo,quality,plan,ord,fmt,I};
if(typeof module!=='undefined')module.exports=API;else root.TaraQ=API;
})(typeof window!=='undefined'?window:globalThis);
