const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const test=require('node:test');
const vm=require('node:vm');
const engine=readFileSync(__dirname+'/../engine.js','utf8');
const rng=Object.create(Math);
const {D,B,restoreRoster,newGame,act,advance,decideBoss,defend,endTurn,eventChoice,eventFor,actions,officers,owned,activeThreat,outcome,night,defense,skill,chance}=vm.runInNewContext(engine+
 '\n;({D,B,restoreRoster,newGame,act,advance,decideBoss,defend,endTurn,eventChoice,eventFor,actions,officers,owned,activeThreat,outcome,night,defense,skill,chance})',{Math:rng});
const fresh=()=>newGame(0,0);
test('All six districts have three playable bosses with unique portraits',()=>{
 assert.equal(D.length,6);
 assert.equal(new Set(D.flatMap(d=>d.boss)).size,18);
 D.forEach((d,i)=>d.boss.forEach(b=>{
  const s=newGame(i,b);assert.equal(s.g[i].boss,b);
  assert.equal(s.g[i].men,d.men);assert.equal(owned(s).length,1);
  assert.equal(d.boss.length,3);
  const faces=[...s.g.map(g=>g.boss),...s.people.map(o=>o.face)];
  assert.deepEqual([...faces].sort((a,b)=>a-b),Array.from({length:18},(_,n)=>n));
  for(const o of s.people)assert.equal(o.name,B[o.face][1]);
  for(const o of officers(s))assert.ok(d.boss.includes(o.face)&&o.face!==b);
 }));
 assert.throws(()=>newGame(0,7));
});
test('A stolen business can change hands without changing the district',()=>{
 rng.random=()=>0;
 const s=fresh();act(s,3,'shop');assert.equal(s.z[3].owner,3);assert.equal(s.z[3].biz,0);
 advance(s);s.threat={from:1,to:3,biz:true};endTurn(s);
 defend(s,'yield');assert.equal(s.z[3].biz,1);assert.equal(s.z[3].owner,3);
});
test('Enforcers change sides with their bonuses. Low loyalty causes desertion',()=>{
 rng.random=()=>0;
 const s=fresh();const incoming=officers(s,1)[1];const before=skill(s,0,incoming.k);
 act(s,1,'turn');assert.equal(incoming.f,0);assert.equal(skill(s,0,incoming.k),before+incoming.power);
 advance(s);incoming.loyal=0;night(s);assert.notEqual(incoming.f,0);
});
test('An officer death persists and a fatal attack ends the game',()=>{
 rng.random=()=>0;
 const s=fresh();act(s,1,'raid');assert.equal(officers(s,1).length,1);
 advance(s);s.hp=1;let seq=[.99,0,0,.99,.99,0];
 rng.random=()=>seq.shift()??0;
 act(s,1,'take');advance(s);assert.equal(s.hp,0);assert.equal(s.phase,'over');
});
test('Loss of last territory ends the campaign. Fortifications improve defense',()=>{
 const s=fresh();s.threat={from:1,to:0,biz:false};
 const base=defense(s);act(s,0,'fort');advance(s);assert.ok(defense(s)>base);
 endTurn(s);defend(s,'yield');advance(s);
 assert.equal(s.phase,'over');assert.equal(owned(s).length,0);
});
test('A conquered attacker cannot strike. All three boss verdicts survive serialization',()=>{
 rng.random=()=>0;
 for(const choice of ['kill','join','free']){
  let s=fresh();s.threat={from:1,to:0,biz:false};act(s,1,'take');
  assert.equal(activeThreat(s),null);advance(s);assert.equal(s.phase,'prisoner');
  s=JSON.parse(JSON.stringify(s));decideBoss(s,choice);advance(s);
  assert.equal(s.phase,'map');
  if(choice==='join')assert.equal(officers(s).at(-1).loyal,32);
  if(choice==='kill')assert.equal(s.g[1].dead,true);
  if(choice==='free')assert.equal(s.cash,150);
 }
});
test('Two orders per turn, save and resume through a random quest',()=>{
 const s=fresh();act(s,0,'hire');advance(s);act(s,0,'hire');advance(s);
 const old=JSON.stringify(s);act(s,0,'hire');assert.equal(old,JSON.stringify(s));
 endTurn(s);advance(s);assert.equal(s.phase,'event');
 const restored=JSON.parse(JSON.stringify(s));eventChoice(restored,1);
 assert.equal(restored.turn,2);assert.equal(restored.ap,2);
});
test('All eight events offer a free option at zero money and zero members',()=>{
 const s=fresh();s.cash=0;s.g[0].men=0;
 const names=new Set();
 for(let i=0;i<8;i++){
  rng.random=()=>(i+.1)/8;
  const e=eventFor(s);names.add(e.title);
  assert.ok(e.choices.some(c=>c[1]>=0&&c[4]>=0));
 }
 assert.equal(names.size,8);
});
test('A city-wide conquest triggers victory',()=>{
 rng.random=()=>0;
 const s=fresh();
 for(let i=1;i<6;i++){
  if(s.ap===0){endTurn(s);if(s.phase==='defend'){defend(s,'hold');advance(s)}advance(s);eventChoice(s,2)}
  act(s,i,'take');advance(s);if(s.phase==='prisoner'){decideBoss(s,'free');advance(s)}
 }
 assert.equal(owned(s).length,6);assert.equal(s.phase,'over');
});
test('900 seeded campaigns check state invariants across all bosses',()=>{
 let seed=1234;
 rng.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 let wins=0,losses=0,late=0;
 for(let m=0;m<6;m++)for(const b of D[m].boss)for(let j=0;j<50;j++){
  const s=newGame(m,b);
  for(let step=0;step<2000&&s.phase!=='over';step++){
   assert.ok(s.cash>=0&&s.hp>=0&&s.hp<=3&&s.ap>=0&&s.ap<=2&&s.heat>=0&&s.heat<=100);
   assert.ok(s.g.every(g=>g.men>=0));
   assert.ok(s.z.every(z=>owned(s,z.biz).length));
   switch(s.phase){
    case 'map':{
     if(!s.ap){endTurn(s);break}
     const i=owned(s)[0],target=s.z.map((_,k)=>k).filter(k=>s.z[k].owner!==m)
       .sort((a,b)=>chance(s,b,'take')-chance(s,a,'take'))[0];
     if((s.hp===1||s.heat>=70)&&s.cash>=20)act(s,i,'rest');
     else if(s.g[m].men<22)act(s,i,s.cash>=35?'hire':'work');
     else if(chance(s,target,'take')<48&&s.ap===2)act(s,target,'raid');
     else act(s,target,'take');
     break;
    }
    case 'defend':defend(s,s.cash>=50?'pay':'hold');break;
    case 'prisoner':decideBoss(s,s.cash>=70&&j%2===0?'join':'free');break;
    case 'report':advance(s);break;
    case 'event':{
     const opts=s.event.choices.map((c,i)=>c[1]+s.cash>=0&&c[4]+s.g[m].men>=0?i:-1).filter(k=>k>=0);
     assert.ok(opts.length>0);eventChoice(s,opts[Math.floor(rng.random()*opts.length)]);break;
    }
    default:assert.fail(s.phase);
   }
  }
  if(!outcome(s))late++;else if(owned(s).length===6)wins++;else losses++;
 }
 console.log({wins,losses,late});assert.ok(wins>0&&losses>0);assert.equal(late,0);
});
test('Seizing the sole shop removes a rival’s income for reinforcement',()=>{
 rng.random=()=>.99;
 const a=fresh(),b=fresh();
 a.z[3].biz=a.me;
 night(a);night(b);
 assert.equal(a.g[3].men,D[3].men);assert.ok(b.g[3].men>a.g[3].men);
});

test('Portrait identity persists through recruitment, defection and old saves',()=>{
 rng.random=()=>0;
 const s=newGame(0,9);
 const recruit=officers(s,1)[1],face=recruit.face;
 act(s,1,'turn');assert.equal(recruit.face,face);assert.equal(recruit.f,0);
 advance(s);act(s,1,'take');advance(s);decideBoss(s,'join');
 assert.equal(officers(s).at(-1).face,s.g[1].boss);
 const legacy=JSON.parse(JSON.stringify(s));legacy.people.forEach(o=>delete o.face);
 assert.deepEqual(restoreRoster(legacy).people,JSON.parse(JSON.stringify(s.people)));
});
