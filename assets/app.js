// Pocket Apps shared helpers
window.PA={
  $:s=>document.querySelector(s),
  $$:s=>[...document.querySelectorAll(s)],
  esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  inr:n=>(n<0?'−':'')+'₹'+Math.round(Math.abs(n)).toLocaleString('en-IN'),
  load(k,d){try{const v=localStorage.getItem('pa-'+k);return v?JSON.parse(v):d}catch(e){return d}},
  save(k,v){try{localStorage.setItem('pa-'+k,JSON.stringify(v))}catch(e){}},
  copy(text,el){navigator.clipboard.writeText(text).then(()=>{if(el)el.textContent='Copied.'},()=>{if(el)el.textContent='Copy was blocked. Select the text and copy it yourself.'})},
  seg(el,val,fn){const set=v=>{for(const b of el.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.v===v)};set(val);el.addEventListener('click',e=>{const b=e.target.closest('button');if(b){set(b.dataset.v);fn(b.dataset.v)}})},
  ymd:d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
  fmtDate:d=>d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'})
};
