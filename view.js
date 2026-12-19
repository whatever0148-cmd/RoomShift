'use strict';
function board(state,model,edges){
 const {down,seats,minutes,choice,focus}=state;
 const {base,best,candidates,late}=model;
 const plan=choice==='best'?best:candidates[choice];
 const rows=plan?.rows||base,trip=rows[focus],prev=base[focus];
 const ink='#102e32',green='#006855',red='#b13216',lime='#d1fc70',pale='#eff3ea';
 const xy={Gate:[80,372],Quad:[250,372],Hall:[250,226],Loft:[527,226],East:[527,372],Library:[730,372],Garden:[250,537],Studio:[527,537]};
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 640" width="1280" height="640" font-family="Arial, sans-serif">';
 function box(x,y,w,h,c,r=12){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'}
 function t(x,y,str,size=18,color=ink,bold=true,anchor='start'){
  svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+(bold?700:400)+'" fill="'+color+'" text-anchor="'+anchor+'">'+str+'</text>';
 }
 box(0,0,1280,640,'#f7f8f3',0);
 box(0,0,1280,84,ink,0);box(25,20,43,43,lime);
 t(46,51,'↗',30,ink,true,'middle');t(83,52,'RoomShift',32,'white');
 t(308,49,'NORTH CAMPUS     /     SIMULATION',15,'#c7dad9');
 t(716,49,minutes+' MIN GAP',16,'white');t(864,49,'EAST   '+seats+' SEATS',16,'white');
 box(1055,21,200,42,down?'#ffbc99':lime,20);t(1155,48,down?'LIFT OUT':'LIFT RUNNING',17,ink,true,'middle');
 box(0,84,815,556,pale,0);
 for(let x=12;x<815;x+=20)for(let y=96;y<640;y+=20)svg+='<circle cx="'+x+'" cy="'+y+'" r="1" fill="#d5ded3"/>';
 t(31,131,trip.name+'   /   '+trip.n+' trips   /   '+(trip.step?'Step free':'Any route'),23);
 t(782,131,trip.time+' min',27,trip.late?red:green,true,'end');
 const coords=edges.map(([a,b,,kind])=>{
  let [x,y]=xy[a],[u,v]=xy[b];
  if(kind==='lift'){y+=29;v+=29}
  if(kind==='stairs'){y-=29;v-=29}
  return [x,y,u,v];
 });
 function line(i,c,w,dash=''){
  const [x,y,u,v]=coords[i];
  svg+='<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(dash||'none')+'"/>';
 }
 edges.forEach((e,i)=>line(i,down&&e[3]==='lift'?red:'#abbcb7',5,e[3]==='lift'&&down?'8 8':''));
 trip.path.forEach(i=>line(i,trip.late?red:green,10));
 edges.forEach(([, ,n,k],i)=>{
  const [x,y,u,v]=coords[i],cx=(x+u)/2,cy=(y+v)/2;
  if(k==='ramp')n=state.ramp??6;let label=k==='lift'&&down?'Lift closed':(k?k+'  ':'')+n;
  const w=k?112:34;
  box(cx-w/2,cy-15,w,30,'white');t(cx,cy+6,label,16,k==='lift'&&down?red:ink,true,'middle');
 });
 for(const [key,[x,y]] of Object.entries(xy)){
  const dest=key===trip.room;
  box(x-57,y-34,114,68,dest?ink:key===trip.from?lime:'white',15);
  t(x,y+1,key,20,dest?'white':ink,true,'middle');
  t(x,y+21,dest?'ARRIVE':key===trip.from?'START':model.capacity[key]?model.capacity[key]+' seats':'Walkway',13,dest?lime:ink,false,'middle');
 }
 t(30,614,'Edge times in minutes    /    Fictional campus    /    No live routing',16,ink,false);
 const valid=plan&&!plan.reasons.length;
 const label=plan?(valid?'SAFE SWAP':'REJECTED SWAP'):choice==='best'&&late?'NO SAFE SWAP':'ORIGINAL ROOMS';
 t(846,133,label,17,valid?green:plan||late?red:ink);
 t(846,188,plan?plan.rooms[plan.j]+'  ↔  '+plan.rooms[plan.i]:late?late+' trips late':'All on time',34);
 t(846,227,plan?plan.reasons[0]||'Both classes fit. No new delays.':late?'Check all ten room pairs.':'No room change needed.',20,ink,false);
 box(846,256,404,124,ink);
 for(const [i,n,desc] of [[0,late,'Late before'],[1,plan?.saved||0,'Restored'],[2,plan?.harmed||0,'Newly late']]){
  t(915+i*130,319,n,40,i===1?lime:i===2&&n?'#ffbc99':'white',true,'middle');
  t(915+i*130,353,desc,16,'white',false,'middle');
 }
 t(846,429,'SELECTED GROUP',15,green);
 t(846,471,trip.from+'  →  '+trip.room,27);
 t(846,510,'Original '+prev.time+' min     /     Preview '+trip.time+' min',19,ink,false);
 t(846,551,trip.late?(trip.time-minutes)+' min late':(minutes-trip.time)+' min to spare',23,trip.late?red:green);
 t(846,607,plan&&!valid?'Hypothetical only. Do not use.':'Planning preview only',17,ink,false);
 return svg+'</svg>';
}
if(typeof module!=='undefined')module.exports=board;
