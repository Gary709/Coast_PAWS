function statusAt(z,date=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23',timeZoneName:'shortOffset'}).formatToParts(date).map(x=>[x.type,x.value]))
 const m=+parts.month,h=+parts.hour+parts.minute/60
 if(z.s==='M' && (+parts.year>2027||(+parts.year===2027&&m>=3)))return 'U'
 if(z.k!=='Y')return z.k
 if(z.rule){
  const dst=parts.timeZoneName.includes('11'),day=+parts.year*10000+m*100+(+parts.day)
  const weekend=[0,6].includes(new Date(Date.UTC(+parts.year,m-1,+parts.day)).getUTCDay())
  const holiday=[20260101,20260126,20260403,20260406,20260427,20260608,20261005,20261225,20261228,
   20270101,20270126,20270326,20270329,20270426,20270614,20271004,20271227,20271228].includes(day)
  const known=+parts.year===2026||+parts.year===2027
  switch(z.rule){
   case 'barBeach':return (m===12||m<=4)&&h>=10&&h<16?'R':'G'
   case 'rose':return h<10.5||h>=15.5?'G':'B'
   case 'mosman':
    if(h<9||h>16)return 'G'
    return weekend||holiday?'R':known?'G':'U'
   case 'mccarrs':return weekend||holiday?'B':known?'G':'U'
   case 'clifton':
    if(weekend)return 'R'
    if(holiday||!known)return 'U'
    if(h<9||h>18)return 'G'
    if(h>16&&(m===4||m===10))return 'U'
    return h>16&&!dst?'G':'R'
   case 'sun':return h>=9.5&&h<17?'R':'U'
   case 'birubi':return (m>=5&&m<=9)||h<9||h>=17?'G':'B'
   case 'greenhills':return h<10||h>=(dst?16:15)?'G':'R'
   case 'mona':return day<20251014||day>20271013?'U':
    (h>=(dst?5.5:6)&&h<10)||(h>=(dst?17:16)&&h<(dst?21:19))?'G':'R'
   case 'orange':
    if(h<9||h>18)return 'B'
    if(h<=16)return 'R'
    if(m===9)return 'U' // school holiday start moves each year
    return (m===4&&+parts.day>25)||(m>=5&&m<9)?'B':'R'
   case 'horderns':
    if(m>=5&&m<=8)return 'G'
    return weekend||holiday?'R':!known?'U':h<8.5||h>16.5?'G':'B'
   default:return 'U' // sunrise, public holidays or special events require a local check
  }
 }
 if(z.s==='E')return m>=5&&m<=10||h<9||h>17?'G':'R'
 if(z.n.includes('Narrawallee'))return !parts.timeZoneName.includes('11')||h<8||h>=16?'G':'B'
 return (m>=5&&m<=9?h<10||h>=15:h<8||h>=16)?'G':'B'
}
