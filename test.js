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
