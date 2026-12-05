/* Tara AI chart engine: Vedic (sidereal, Lahiri) chart, Vimshottari dasha and 2-year transits.
   Planet positions come from Astronomy Engine (MIT, Don Cross). */
(function(root){
const A=root.Astronomy||(typeof require!=='undefined'?require('astronomy-engine'):null);
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const RASHI=['Mesh','Vrishabh','Mithun','Kark','Simha','Kanya','Tula','Vrishchik','Dhanu','Makar','Kumbh','Meen'];
const NAKS=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const PL=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const HI={Sun:'Surya',Moon:'Chandra',Mars:'Mangal',Mercury:'Budh',Jupiter:'Guru',Venus:'Shukra',Saturn:'Shani',Rahu:'Rahu',Ketu:'Ketu'};
const LORD=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const EXALT={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6,Rahu:1,Ketu:7};
const DEBIL={Sun:6,Moon:7,Mars:3,Mercury:11,Jupiter:9,Venus:5,Saturn:0,Rahu:7,Ketu:1};
const DASHA=[['Ketu',7],['Venus',20],['Sun',6],['Moon',10],['Mars',7],['Rahu',18],['Jupiter',16],['Saturn',19],['Mercury',17]];
const YEAR=365.2425*864e5;
const norm=x=>((x%360)+360)%360;
const JD=d=>d.getTime()/864e5+2440587.5;
function ayanamsa(d){ // Lahiri (Chitrapaksha): 23°51'11" at J2000, precession ~50.2875"/yr
 const t=(JD(d)-2451545)/36525;return 23.853055+(5029.0966*t+1.11113*t*t)/3600;
}
function tropical(body,d){
 const t=A.MakeTime(d);
 if(body==='Moon'){const e=A.EclipticGeoMoon(t);return e.lon}
 return A.Ecliptic(A.GeoVector(body,t,true)).elon;
}
function meanNode(d){const t=(JD(d)-2451545)/36525;return norm(125.0445479-1934.1362891*t+0.0020754*t*t+t*t*t/467441)}
function sid(body,d){
 const ay=ayanamsa(d);
 if(body==='Rahu')return norm(meanNode(d)-ay);
 if(body==='Ketu')return norm(meanNode(d)+180-ay);
 return norm(tropical(body,d)-ay);
}
function ascendant(d,lat,lon){
 const t=A.MakeTime(d),gst=A.SiderealTime(t)*15,ramc=norm(gst+lon)*Math.PI/180;
 const T=(JD(d)-2451545)/36525,eps=(23.439291-0.0130042*T)*Math.PI/180,phi=lat*Math.PI/180;
 const asc=Math.atan2(Math.cos(ramc),-(Math.sin(ramc)*Math.cos(eps)+Math.tan(phi)*Math.sin(eps)));
 return norm(norm(asc*180/Math.PI)-ayanamsa(d));
}
const signOf=l=>Math.floor(l/30);
function nak(l){const n=Math.floor(l/(360/27));return{i:n,name:NAKS[n],pada:Math.floor((l%(360/27))/(360/108))+1,frac:(l%(360/27))/(360/27),lord:DASHA[n%9][0]}}
function dignity(p,s){
 if(EXALT[p]===s)return 'exalted';if(DEBIL[p]===s)return 'debilitated';
 if(p!=='Rahu'&&p!=='Ketu'&&LORD[s]===p)return 'own sign';return '';
}
/* birth: {y,m,d,h,mi, tz (hours), lat, lon} */
function chart(b){
 const utc=new Date(Date.UTC(b.y,b.m-1,b.d,b.h,b.mi)-b.tz*36e5);
 const asc=ascendant(utc,b.lat,b.lon),ls=signOf(asc);
 const pl={};
 for(const p of PL){
  const l=sid(p,utc),s=signOf(l);
  let retro=false;
  if(['Mars','Mercury','Jupiter','Venus','Saturn'].includes(p)){const l2=sid(p,new Date(utc.getTime()+864e5));retro=norm(l2-l+180)-180<0}
  if(p==='Rahu'||p==='Ketu')retro=true;
  pl[p]={name:p,hi:HI[p],lon:l,sign:s,deg:l%30,house:((s-ls+12)%12)+1,nak:nak(l),retro,dignity:dignity(p,s)};
 }
 if(b.noTime){ // unknown birth time: use the Moon's sign as the first house (Chandra lagna)
  const m=pl.Moon;for(const p of PL)pl[p].house=((pl[p].sign-m.sign+12)%12)+1;
  return finish({utc,asc:{lon:m.lon,sign:m.sign,deg:m.deg,nak:m.nak,moon:true},pl,ay:ayanamsa(utc),noTime:true});
 }
 return finish({utc,asc:{lon:asc,sign:ls,deg:asc%30,nak:nak(asc)},pl,ay:ayanamsa(utc)});
}
function finish(c){const ls=c.asc.sign,pl=c.pl,utc=c.utc;
 c.houseLord=h=>LORD[(ls+h-1)%12];
 c.lordOf=p=>[1,2,3,4,5,6,7,8,9,10,11,12].filter(h=>c.houseLord(h)===p);
 c.dasha=dashas(pl.Moon.lon,utc);
 c.manglik=[1,2,4,7,8,12].includes(pl.Mars.house);
 c.manglikMoon=[1,2,4,7,8,12].includes(((pl.Mars.sign-pl.Moon.sign+12)%12)+1);
 c.yogas=yogas(c);
 return c;
}
function dashas(moonLon,birth){
 const n=nak(moonLon),start=n.i%9;
 const first=DASHA[start][1]*(1-n.frac);
 let t=birth.getTime()-(DASHA[start][1]-first)*YEAR; // when that dasha would have begun
 const out=[];
 for(let k=0;k<18;k++){
  const [lord,yrs]=DASHA[(start+k)%9],md={lord,start:new Date(t),end:new Date(t+yrs*YEAR),sub:[]};
  let s=t;
  for(let j=0;j<9;j++){const [al,ay]=DASHA[(start+k+j)%9],len=yrs*ay/120*YEAR;md.sub.push({lord:al,start:new Date(s),end:new Date(s+len)});s+=len}
  out.push(md);t+=yrs*YEAR;
  if(t>birth.getTime()+125*YEAR)break;
 }
 return out;
}
function dashaAt(c,d){
 const md=c.dasha.find(x=>x.start<=d&&d<x.end);if(!md)return null;
 return{md,ad:md.sub.find(x=>x.start<=d&&d<x.end)};
}
function yogas(c){
 const p=c.pl,Y=[];const fromMoon=x=>((p[x].sign-p.Moon.sign+12)%12)+1;
 if([1,4,7,10].includes(fromMoon('Jupiter')))Y.push(['Gaja Kesari','Jupiter sits in a strong angle from your Moon. It is linked with respect, wisdom and help from good people']);
 if(p.Sun.sign===p.Mercury.sign)Y.push(['Budhaditya','Sun and Mercury sit together. It is linked with a sharp mind and good communication']);
 if(p.Moon.sign===p.Mars.sign||[7].includes(fromMoon('Mars')))Y.push(['Chandra Mangal','Moon and Mars connect. It is linked with drive to earn and act']);
 for(const [q,nm] of [['Mars','Ruchaka'],['Mercury','Bhadra'],['Jupiter','Hamsa'],['Venus','Malavya'],['Saturn','Sasa']]){
  if([1,4,7,10].includes(p[q].house)&&(p[q].dignity==='exalted'||p[q].dignity==='own sign'))Y.push([nm,`${q} is strong in a key house. This is one of the five "great person" yogas`,q]);
 }
 const ninthL=c.houseLord(9),tenthL=c.houseLord(10);
 if(ninthL!==tenthL&&p[ninthL].sign===p[tenthL].sign)Y.push(['Dharma Karma Adhipati','The lords of luck and career sit together. It is linked with a meaningful career']);
 if(p.Rahu.sign===p.Moon.sign||p.Ketu.sign===p.Moon.sign)Y.push(['Grahan (Moon)','Rahu or Ketu sits with the Moon. It is linked with a restless mind at times']);
 return Y;
}
/* transits of the slow planets from `from` for `months` months */
function transits(from,months){
 const out={Jupiter:[],Saturn:[],Rahu:[]};
 for(const p of Object.keys(out)){
  let d=new Date(from),s=signOf(sid(p,d));out[p].push({sign:s,start:new Date(d)});
  const end=from.getTime()+months*30.44*864e5;
  for(let t=from.getTime()+864e5;t<=end;t+=864e5){
   const s2=signOf(sid(p,new Date(t)));
   if(s2!==s){out[p][out[p].length-1].end=new Date(t);out[p].push({sign:s2,start:new Date(t)});s=s2}
  }
  out[p][out[p].length-1].end=new Date(end);
 }
 return out;
}
const API={SIGNS,RASHI,NAKS,PL,HI,LORD,DASHA,ayanamsa,sid,ascendant,chart,dashaAt,transits,signOf,nak,norm};
if(typeof module!=='undefined')module.exports=API;else root.Tara=API;
})(typeof window!=='undefined'?window:globalThis);
