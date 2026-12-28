'use strict';
// Minutes on a fictional campus. The stairs and lift share their endpoints.
const links = [['Gate','Quad',2],['Quad','Hall',2],['Hall','Loft',1,'stairs'],
 ['Hall','Loft',2,'lift'],['Quad','East',3],['East','Loft',6,'ramp'],
 ['East','Library',2],['Quad','Garden',2],['Garden','Studio',2],['Studio','East',3]];
const classes = [
 // [origin, count, needs step free access]
 {name:'Biology',room:'Loft',groups:[['Gate',8,true],['Gate',24,false]]},
 {name:'Poetry',room:'East',groups:[['Quad',20,false]]},
 {name:'Design',room:'Studio',groups:[['Garden',4,true],['Garden',36,false]]},
 {name:'Music',room:'Hall',groups:[['Quad',12,false]]},
 {name:'History',room:'Library',groups:[['East',16,false]],start:15,end:65}
];
function route(from,to,step,down,ramp=6){
 const queue=[{at:from,time:0,path:[]}],done=new Set();
 while(queue.length){
  queue.sort((a,b)=>a.time-b.time);
  const current=queue.shift();
  if(done.has(current.at)) continue;
  if(current.at===to) return current;
  done.add(current.at);
  links.forEach(([a,b,t,kind],i)=>{
   if((step&&kind==='stairs')||(down&&kind==='lift'))return;
   const at=a===current.at?b:b===current.at?a:null;
   if(at)queue.push({at,time:current.time+(kind==='ramp'?ramp:t),path:[...current.path,i]});
  });
 }
 return {time:Infinity,path:[]};
}
function solve({minutes=7,seats=36,down=true,ramp=6}={}){
 const capacity={Loft:40,East:seats,Studio:48,Hall:18,Library:50};
 const original=classes.map(c=>c.room);
 function evaluate(rooms){
  return classes.flatMap((c,i)=>c.groups.map(([from,n,step])=>{
   const trip=route(from,rooms[i],step,down,ramp);
   return {...trip,from,n,step,name:c.name,room:rooms[i],late:trip.time>minutes};
  }));
 }
 const base=evaluate(original);
 const sum=(rows,fn)=>rows.reduce((s,r,i)=>s+(fn(r,i)?r.n:0),0);
 const candidates=[];
 for(let i=0;i<classes.length;i++)for(let j=i+1;j<classes.length;j++){
  const rooms=original.slice();
  [rooms[i],rooms[j]]=[rooms[j],rooms[i]];
  const rows=evaluate(rooms);
  const saved=sum(rows,(r,k)=>!r.late&&base[k].late);
  const harmed=sum(rows,(r,k)=>r.late&&!base[k].late);
  const reasons=[];
  for(const k of [i,j]){
   const c=classes[k],n=c.groups.reduce((s,g)=>s+g[1],0);
   const other=classes[k===i?j:i];
   if((c.end??50)>(other.end??50)||(c.start??0)<(other.start??0))reasons.push(rooms[k]+' time clash');
   if(n>capacity[rooms[k]])reasons.push(rooms[k]+' seats '+capacity[rooms[k]]+' of '+n);
  }
  const fits=!reasons.length;
  if(harmed)reasons.push(harmed+' newly late');
  if(!saved)reasons.push('No trips restored');
  candidates.push({i,j,rooms,rows,saved,harmed,fits,reasons});
 }
 const best=candidates.filter(p=>!p.reasons.length).sort((a,b)=>b.saved-a.saved)[0];
 // Keep the original rooms unless the net reduction is strictly positive.
 let aggregate, reduction=0;
 for(const c of candidates){
  if(c.fits&&c.saved-c.harmed>reduction){
   aggregate=c;
   reduction=c.saved-c.harmed;
  }
 }
 return {base,candidates,best,aggregate,late:sum(base,r=>r.late),capacity};
}
if(typeof module!=='undefined')module.exports={solve,route,classes,links};
