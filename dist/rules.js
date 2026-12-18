function statusAt(z,date=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23',timeZoneName:'shortOffset'}).formatToParts(date).map(x=>[x.type,x.value]))
 const m=+parts.month,h=+parts.hour+parts.minute/60
 if(z.s==='M' && (+parts.year>2027||(+parts.year===2027&&m>=3)))return 'U'
 if(z.k!=='Y')return z.k
 if(z.s==='E')return m>=5&&m<=10||h<9||h>17?'G':'R'
 if(z.n.includes('Narrawallee'))return !parts.timeZoneName.includes('11')||h<8||h>=16?'G':'B'
 return (m>=5&&m<=9?h<10||h>=15:h<8||h>=16)?'G':'B'
}
