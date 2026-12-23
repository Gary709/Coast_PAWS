// In-app notices are part of the offline snapshot. Keep event IDs stable across builds.
const readChanges=new Set()
try{
 const seen=JSON.parse(localStorage.getItem('coastChanges')||'[]')
 if(Array.isArray(seen))seen.forEach(id=>readChanges.add(id))
}catch{}
function unread(z){return (z.changes||[]).filter(c=>!readChanges.has(c.id)).length}
function markRead(z){
 if(!z.changes)return
 z.changes.forEach(c=>readChanges.add(c.id))
 try{localStorage.setItem('coastChanges',JSON.stringify([...readChanges]))}catch{}
}
function changeHistory(z,date=new Date()){
 if(!z.changes)return ''
 const day=Number(new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(date).replaceAll('-',''))
 return z.changes.map(c=>{
  const stale=c.until&&day>c.until
  return '<section class="history" aria-label="Rule change"><div class="changeTitle">Rule change</div><b>'+esc(c.date)+'</b>'+
   '<div class="comparison"><span>Before</span><div>'+esc(c.before)+'</div><span>'+(stale?'Then':'Now')+'</span><strong>'+esc(c.after)+'</strong></div>'+
   (stale?'<strong>Review date passed. Check current signs before entry.</strong>':'')+
   (c.note?'<small>'+esc(c.note)+'</small>':'')+
   '<a href="'+esc(c.source)+'">Change notice ↗</a>'+(c.archive?'<a href="'+esc(c.archive)+'">Earlier guidance ↗</a>':'')+'</section>'
 }).join('')
}
