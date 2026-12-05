// Vedic astrology basics on top of astronomy-engine: sidereal (Lahiri) Moon, Sun, Mars, ascendant, tithi.
(function(){
const A=()=>(typeof window!=='undefined'&&window.Astronomy)||(typeof require!=='undefined'?require('astronomy-engine'):null);
const NAK=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const RASHI=['Mesh (Aries)','Vrishabh (Taurus)','Mithun (Gemini)','Kark (Cancer)','Simha (Leo)','Kanya (Virgo)','Tula (Libra)','Vrishchik (Scorpio)','Dhanu (Sagittarius)','Makar (Capricorn)','Kumbh (Aquarius)','Meen (Pisces)'];
const TITHI=['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Purnima/Amavasya'];
const CITIES={'Delhi':[28.61,77.21],'Mumbai':[19.08,72.88],'Bengaluru':[12.97,77.59],'Chennai':[13.08,80.27],'Kolkata':[22.57,88.36],'Hyderabad':[17.39,78.49],'Pune':[18.52,73.86],'Ahmedabad':[23.02,72.57],'Jaipur':[26.91,75.79],'Lucknow':[26.85,80.95],'Kanpur':[26.45,80.33],'Patna':[25.59,85.14],'Bhopal':[23.26,77.41],'Indore':[22.72,75.86],'Nagpur':[21.15,79.09],'Surat':[21.17,72.83],'Chandigarh':[30.73,76.78],'Amritsar':[31.63,74.87],'Srinagar':[34.08,74.8],'Dehradun':[30.32,78.03],'Varanasi':[25.32,82.97],'Guwahati':[26.14,91.74],'Bhubaneswar':[20.3,85.82],'Ranchi':[23.34,85.31],'Raipur':[21.25,81.63],'Kochi':[9.93,76.27],'Thiruvananthapuram':[8.52,76.94],'Coimbatore':[11.02,76.96],'Madurai':[9.93,78.12],'Visakhapatnam':[17.69,83.22],'Vijayawada':[16.51,80.65],'Mysuru':[12.3,76.64],'Mangaluru':[12.91,74.86],'Goa (Panaji)':[15.49,73.83],'Nashik':[20.0,73.79],'Vadodara':[22.31,73.18],'Jodhpur':[26.24,73.02],'Udaipur':[24.59,73.71],'Agra':[27.18,78.01],'Jammu':[32.73,74.86]};
// Lahiri ayanamsa: about 23.853 deg at J2000, growing 50.29 arcsec a year
const ayan=d=>23.853+((d-Date.UTC(2000,0,1,12))/31557600000)*50.29/3600;
const n360=x=>((x%360)+360)%360;
// local India time (IST, UTC+5:30) parts -> Date
const ist=(y,m,d,h,mi)=>new Date(Date.UTC(y,m-1,d,h,mi)-330*60000);
function eclLon(body,date){const As=A();if(body==='Moon')return As.EclipticGeoMoon(date).lon;return As.Ecliptic(As.GeoVector(As.Body[body],date,true)).elon}
function sid(body,date){return n360(eclLon(body,date)-ayan(date))}
function asc(date,lat,lon){const As=A();const lst=n360(As.SiderealTime(date)*15+lon),e=23.4393*Math.PI/180,t=lst*Math.PI/180,f=lat*Math.PI/180;
  const a=Math.atan2(Math.cos(t),-(Math.sin(t)*Math.cos(e)+Math.tan(f)*Math.sin(e)))*180/Math.PI;return n360(a-ayan(date))}
function chart(date,lat,lon){const moon=sid('Moon',date),sun=sid('Sun',date),mars=sid('Mars',date);const o={moon,sun,mars,nak:Math.floor(moon/(360/27)),pada:Math.floor(moon/(360/108))%4+1,rashi:Math.floor(moon/30),marsR:Math.floor(mars/30)};
  if(lat!=null){o.lagna=asc(date,lat,lon);o.lagR=Math.floor(o.lagna/30)}return o}
function tithi(date){const el=n360(sid('Moon',date)-sid('Sun',date)),i=Math.floor(el/12);return {i,paksha:i<15?'Shukla':'Krishna',name:i===14?'Purnima':i===29?'Amavasya':TITHI[i%15],num:i%15+1}}
const J={NAK,RASHI,CITIES,ist,sid,asc,chart,tithi,n360};
if(typeof module!=='undefined')module.exports=J;else window.Jyotish=J;
})();
