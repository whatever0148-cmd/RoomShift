const assert=require('node:assert/strict');
const {solve,route,classes,links}=require('./engine');
const board=require('./view');
const result=solve();
assert.deepEqual(result.base.map(r=>r.time),[11,5,3,2,2,2,2]);
assert.deepEqual(result.best.rows.map(r=>r.time),[5,5,3,2,2,2,2]);
assert.equal(result.best.saved,8);
assert.equal(result.best.harmed,0);
assert.equal(result.candidates[1].harmed,4);
assert.match(result.candidates[2].reasons.join(),/18 of 32/);
assert.match(result.candidates[3].reasons.join(),/clash/);
assert.equal(solve({seats:31}).best,undefined);
assert.equal(solve({seats:32}).best.saved,8);
assert.equal(solve({minutes:11}).late,0);
assert.equal(solve({down:false}).late,0);
assert.equal(route('Gate','Loft',true,false).time,6);
assert.equal(route('Gate','Loft',false,true).time,5);
assert.equal(route('Gate','Nowhere',false,true).time,Infinity);
assert.equal(result.base.reduce((n,r)=>n+r.n,0),120);
let count=0;
for(const down of [true,false])for(let minutes=5;minutes<=12;minutes++)for(let seats=20;seats<=48;seats++){
 const state={down,minutes,seats,choice:'best',focus:0};
 const m=solve(state);
 assert.equal(m.candidates.length,10);
 assert.equal(!!m.best,(down?minutes<11:minutes<6)&&seats>=32);
 for(const c of m.candidates){
  assert.equal(new Set(c.rooms).size,5);
  if(!c.reasons.length){
   assert.equal(c.harmed,0);
   assert.ok(c.saved>0);
   assert.equal(c.rooms[4],'Library');
   classes.forEach((cls,i)=>assert.ok(m.capacity[c.rooms[i]]>=cls.groups.reduce((n,g)=>n+g[1],0)));
  }
 }
 assert.doesNotMatch(board(state,m,links),/undefined|NaN/);
 count++;
}
console.log(count+' configurations passed. Each checked all ten pairs.');
assert.equal(solve({ramp:2}).late,0);
assert.equal(solve({ramp:3}).late,8);
assert.equal(solve({ramp:12}).base[0].time,17);
assert.equal(solve({minutes:5,down:false}).best.saved,8);

const counter=solve({seats:31});
assert.equal(counter.aggregate,counter.candidates[1]);
assert.equal(counter.aggregate.saved,8);
assert.equal(counter.aggregate.harmed,4);
assert.deepEqual(counter.aggregate.rows.filter((r,i)=>r.late&&!counter.base[i].late)
 .map(r=>[r.name,r.n,r.step,r.time]),[['Design',4,true,11]]);
assert.equal(result.aggregate,result.best);

// Independent recount from trip rows, capacities and the fixed History slot.
const totals={states:0,safe:0,aggregate:0,different:0,newDelays:0};
for(const ramp of [6,2,3,4,5,7,8,9,10,11,12]){
 for(const down of [true,false])for(let minutes=5;minutes<=12;minutes++)for(let seats=20;seats<=48;seats++){
  const m=solve({down,minutes,seats,ramp});
  const late=rows=>rows.reduce((n,r)=>n+(r.time>minutes?r.n:0),0);
  let min=late(m.base),safeMin=min,aggregate,safe;
  for(const c of m.candidates){
   const fits=c.rooms[4]==='Library'&&classes.every((cls,i)=>
    cls.groups.reduce((n,g)=>n+g[1],0)<=m.capacity[c.rooms[i]]);
   assert.equal(c.fits,fits);
   if(!fits)continue;
   const after=late(c.rows);
   const hurts=c.rows.some((r,i)=>r.time>minutes&&m.base[i].time<=minutes);
   if(after<min){min=after;aggregate=c}
   if(!hurts&&after<safeMin){safeMin=after;safe=c}
  }
  assert.equal(m.aggregate,aggregate);
  assert.equal(m.best,safe);
  totals.states++;
  if(safe)totals.safe++;
  if(aggregate)totals.aggregate++;
  if(aggregate!==safe){
   assert.equal(safe,undefined);
   assert.ok(aggregate.harmed>0);
   totals.different++;
  }
  if(aggregate?.harmed)totals.newDelays++;
 }
 if(ramp===6)assert.deepEqual(totals,{states:464,safe:119,aggregate:179,different:60,newDelays:60});
 if(ramp===6||ramp===12)console.log(JSON.stringify(totals));
}
assert.deepEqual(totals,{states:5104,safe:1326,aggregate:1998,different:672,newDelays:672});

// Run the page script without a browser. Exercise handlers and generated text only.
const html=require('node:fs').readFileSync('index.html','utf8');
const controls=Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(([,id])=>
 [id,{children:[],add(){},focus(){},scrollIntoView(){},querySelector(){return {setAttribute(){}}}}]));
require('node:vm').runInNewContext(html.split('<script>')[1].split('</script>')[0],{
 solve,classes,links,board,Option:class {},document:{getElementById:id=>controls[id],addEventListener(){}}
});
const ui=controls;
assert.match(ui.summary.textContent,/Original rooms/);
ui.best.onclick();
assert.match(ui.summary.textContent,/Biology \+ Poetry/);
ui.trace.onclick();
assert.match(ui.summary.textContent,/Rejected.*Design from Garden to Loft/);
ui.ramp.value=2;
ui.ramp.onchange();
assert.equal(ui.trace.hidden,true);
ui.example.onclick();
assert.match(ui.impact.textContent,/Counterexample.*No safe swap.*4 Design trips.*11 min.*2 min/);
assert.match(ui.rules.innerHTML,/Biology \+ Design.*4 late.*Keep original rooms.*8 late/);
assert.match(ui.summary.textContent,/Design from Garden to Loft takes 11 minutes/);
ui.reset.onclick();
assert.equal(ui.seats.value,36);
assert.match(ui.impact.textContent,/Both rules agree/);
console.log('Page handler checks passed.');
