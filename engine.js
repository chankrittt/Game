'use strict';
// Black Tide | The whole campaign, including unanswered choices, lives in a JSON save.
const D = [
 // Map positions are percentages of the painting.
 {name:'ท่าเรือดำ',en:'Blackwater',gang:'The Mariners',icon:'anchor',x:20,y:68,boss:[0,2,9],men:24,gun:'ปืนลูกซอง',special:'บุกยึดเขต +9%',biz:'ท่าเรือเถื่อน',pay:32},
 {name:'ย่านเมืองเก่า',en:'Old Quarter',gang:'The Saints',icon:'cross',x:18,y:29,boss:[6,10,11],men:27,gun:'ลูกโม่',special:'ตั้งรับทุกเขต +15%',biz:'โรงกลั่นใต้ดิน',pay:25},
 {name:'เขตโรงเหล็ก',en:'Ironworks',gang:'Iron Fists',icon:'factory',x:54,y:23,boss:[7,12,13],men:32,gun:'ปืนกลมือ',special:'รับคนเพิ่มอีก 3 คนต่อครั้ง',biz:'โกดังของร้อน',pay:21},
 {name:'ย่านคาสิโน',en:'Velvet Strip',gang:'Velvet Club',icon:'spade',x:82,y:38,boss:[1,8,14],men:18,gun:'ปืนพกซ่อน',special:'รายได้กิจการ +30%',biz:'คาสิโนลับ',pay:43},
 {name:'ชุมทางใต้',en:'South Station',gang:'Silk Serpents',icon:'train',x:71,y:74,boss:[3,5,15],men:22,gun:'ปืนยาว',special:'ชิงกิจการและดึงตัว +14%',biz:'บ่อนหลังสถานี',pay:30},
 {name:'ใจกลางนคร',en:'The Heights',gang:'The Crown',icon:'crown',x:47,y:51,boss:[4,16,17],men:21,gun:'ปืนกึ่งอัตโนมัติ',special:'ค่าจ้างลูกน้องลดครึ่งหนึ่ง',biz:'คลับต้องห้าม',pay:38}
];
// Each weapon gives a situational bonus in percentage points.
const weapons=[
 ['take',5,'ยึดเขต'],['hold',6,'ตั้งรับ'],['raid',9,'ตัดกำลัง'],
 ['shop',8,'ชิงกิจการ'],['raid',12,'ตัดกำลัง'],['take',7,'ยึดเขต']
];
const weaponBonus=(f,mode)=>weapons[f][0]===mode?weapons[f][1]:0;
const weaponText=f=>D[f].gun+' • '+weapons[f][2]+' +'+weapons[f][1]+'%';
const B = [
 // Name, Thai name, talent, attack, defense, influence
 ['Vincent Moretti','วินเซนต์ มอเร็ตติ','มือหนึ่งแห่งท่าเรือ',9,6,5],
 ['Ruby Valentine','รูบี วาเลนไทน์','ราชินีโต๊ะไพ่',6,5,10],
 ['Arthur Briggs','อาร์เธอร์ บริกส์','กัปตันเฒ่า',6,10,4],
 ['Leon Wu','ลีออน อู๋','ตาเหยี่ยว',10,5,5],
 ['Miles King','ไมลส์ คิง','เจ้าสัวแห่งนคร',6,7,9],
 ['Mei Lin','เหมย หลิน','เงาอสรพิษ',7,5,9],
 ['Carlo Romano','คาร์โล โรมาโน','เจ้าพ่อเมืองเก่า',5,9,7],
 ['Jack Stone','แจ็ก สโตน','หมัดเหล็ก',9,8,3],
 ['Pearl Dupont','เพิร์ล ดูปองต์','เจ้าแม่ราตรี',5,8,9],
 ['Lucia Costa','ลูเซีย คอสตา','นายหน้าสองฝั่งน้ำ',5,6,10],
 ['Enzo Ricci','เอนโซ ริชชี','เหยี่ยวระฆังดำ',10,5,6],
 ['Bianca Ferri','บิอังกา แฟร์รี','แม่ใหญ่แห่งตรอกหิน',4,8,10],
 ['Finn Fraser','ฟินน์ เฟรเซอร์','ป้อมเหล็กมีชีวิต',7,10,4],
 ['Ada Brooks','เอดา บรูกส์','เสียงแห่งสหภาพ',6,6,9],
 ['Rafael Vega','ราฟาเอล เวกา','นักเดิมพันเลือดร้อน',9,5,7],
 ['Shen Wei','เซิน เว่ย','ผู้คุมรางสายใต้',5,10,6],
 ['Eva Sterling','เอวา สเตอร์ลิง','เหยี่ยวตึกระฟ้า',9,6,6],
 ['Edgar Shaw','เอ็ดการ์ ชอว์','กำแพงแห่งนคร',5,10,7]
];
// A character keeps the same portrait through recruitment, betrayal and capture.
function specialty(id){
 const scores=B[id].slice(3);
 return scores.indexOf(Math.max(...scores));
}
function deputies(district,leader){
 return D[district].boss.filter(id=>id!==leader);
}
// Version 1 saves had anonymous officers. Retain their names, stats, loyalty and allegiance.
function restoreRoster(state){
 if(!state || state.version!==1)return null;
 for(const o of state.people){
  if(o.face!=null)continue;
  const origin=Math.floor(o.id/2);
  if(origin<D.length){
   o.face=deputies(origin,state.g[origin].boss)[o.id%2];
  }else{
   const former=state.g.find(g=>B[g.boss][1]===o.name);
   if(former)o.face=former.boss;
  }
 }
 return state;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const roll=p=>Math.random()*100<p;
const num=n=>Math.floor(Math.random()*n);
const owned=(s,f=s.me)=>s.z.map((z,i)=>z.owner===f?i:-1).filter(i=>i>=0);
const rivals=s=>D.map((_,i)=>i).filter(i=>i!==s.me&&owned(s,i).length);
const officers=(s,f=s.me)=>s.people.filter(o=>o.f===f&&o.alive);
const skill=(s,f,k)=>B[s.g[f].boss][k+3]+officers(s,f).reduce((n,o)=>n+(o.k===k?o.power:0),0);
const payroll=s=>Math.ceil(s.g[s.me].men/(s.me===5?4:2));
const revenue=(s,i)=>Math.round((D[i].pay+15*s.z[i].lv)*(s.me===3?1.3:1));
const income=s=>s.z.reduce((n,z,i)=>n+(z.biz===s.me?revenue(s,i):0),0)+owned(s).length*12-payroll(s);
function log(s,msg){
 s.news.unshift('คืน '+s.turn+'  ·  '+msg);
 s.news.length=Math.min(100,s.news.length);
}
function result(s,title,lines,next='map'){
 s.phase='report';s.report={title,lines,next};
 log(s,title+' — '+lines.join(' '));
}
function loyalty(s,delta,f=s.me){
 for(const o of officers(s,f))o.loyal=clamp(o.loyal+delta,0,100);
}
function heat(s,n){s.heat=clamp(s.heat+n,0,100)}
function lose(s,f,n){
 const actual=Math.min(s.g[f].men,n);s.g[f].men-=actual;return actual;
}
function transfer(s,o,f){
 const n=lose(s,o.f,Math.min(4,s.g[o.f].men));o.f=f;o.loyal=43;s.g[f].men+=n;
 return o.name+' ย้ายไปอยู่กับ '+D[f].gang+' พร้อมคนอีก '+n+' คน';
}
function newGame(me,boss){
 if(!D[me]?.boss.includes(boss))throw Error('Invalid boss');
 const s={version:1,me,turn:1,ap:2,cash:120,heat:5,hp:3,phase:'map',target:me,news:[],people:[],last:-1,
  g:D.map((d,i)=>({men:d.men,boss:i===me?boss:pick(d.boss)})),
  z:D.map((_,i)=>({owner:i,biz:i,fort:0,lv:0}))};
 D.forEach((d,i)=>{
  deputies(i,s.g[i].boss).forEach((face,j)=>s.people.push({
   id:s.people.length,face,name:B[face][1],f:i,k:specialty(face),
   power:j?2:3,loyal:j?62:79,alive:true
  }));
 });
 log(s,'เริ่มคุม '+D[me].name+' กับ '+B[boss][1]);forecast(s);return s;
}
// A warning identifies the actual target. Conquering the aggressor cancels it.
function forecast(s){
 s.threat=null;const foes=rivals(s).filter(f=>s.g[f].men>=6);
 if(!foes.length||s.turn===1||!roll(72+s.heat*.5))return;
 const shops=s.z.map((z,i)=>z.biz===s.me?i:-1).filter(i=>i>=0);
 const biz=shops.length>0&&roll(35);
 s.threat={from:pick(foes),to:pick(biz?shops:owned(s)),biz};
}
function activeThreat(s){
 const t=s.threat;
 return t&&s.g[t.from].men>=(t.biz?2:6)&&owned(s,t.from).length&&s.z[t.to][t.biz?'biz':'owner']===s.me?t:null;
}
function chance(s,i,mode,f=s.me){
 const z=s.z[i],enemy=mode==='shop'?z.biz:z.owner;
 const diff=clamp(s.g[f].men-s.g[enemy].men,-28,28);
 const inf=skill(s,f,2),power=skill(s,f,0),guard=skill(s,enemy,1);
 const niche=enemy===1?15:0;
 let p;
 if(mode==='turn'){
  const o=weakest(s,enemy);if(!o)return 0;
  p=69+inf*3-o.loyal*.75+(f===4?14:0);
 }else if(mode==='shop')p=56+inf*2-guard+diff*.55+(f===4?14:0)+(z.owner===f?15:0)-niche/2;
 else if(mode==='raid')p=75+power*2-guard*1.5+diff*.8-niche/2;
 else p=51+power*2-guard*1.6+diff*.9-z.fort*12+(f===0?9:0)-niche-2*(owned(s,f).length-1);
 return clamp(Math.round(p+weaponBonus(f,mode)-(mode==='take'?weaponBonus(enemy,'hold'):0)),12,95);
}
const weakest=(s,f)=>officers(s,f).sort((a,b)=>a.loyal-b.loyal)[0];
function defense(s,paid=false){
 const t=activeThreat(s);if(!t)return 0;
 const a=t.from,b=s.me,z=s.z[t.to];
 return clamp(Math.round(55+(s.g[b].men-s.g[a].men)*.7+skill(s,b,1)*2-skill(s,a,0)*1.6+
  weaponBonus(b,'hold')-weaponBonus(a,t.biz?'shop':'take')+(b===1?15:0)+z.fort*12+(paid?20:0)-2*(owned(s,b).length-1)-(a===0&&!t.biz?9:0)-(a===4&&t.biz?14:0)),10,97);
}
function casualty(s,f,odds,lines){
 const o=pick(officers(s,f));if(!o||!roll(odds))return;
 o.alive=false;lines.push(o.name+' ของ '+D[f].gang+' เสียชีวิตถาวร');
}
function capture(s,i,winner,lines){
 const z=s.z[i],loser=z.owner;
 z.owner=winner;z.fort=0;
 if(z.biz===loser)z.biz=winner;
 lines.push(D[winner].gang+' ยึด'+D[i].name+' ได้');
 if(owned(s,loser).length)return;
 for(const a of s.z)if(a.biz===loser)a.biz=winner;
 lines.push(D[loser].gang+' ล่มสลาย กิจการที่เหลือตกเป็นของผู้ชนะ');
 if(winner===s.me&&rivals(s).length){
  s.prisoner={f:loser,name:B[s.g[loser].boss][1]};
 }else {
  s.g[loser].men=0;
  for(const o of officers(s,loser))o.f=-1;
 }
}
function outcome(s){
 if(!s.hp)return 'หัวหน้าแก๊งเสียชีวิต';
 if(!owned(s).length)return 'คุณเสียเขตสุดท้าย';
 if(!rivals(s).length)return 'คุณครองทั้ง 6 เขต';
 return '';
}
function actions(s,i){
 const m=s.me,z=s.z[i],out=[],n=s.g[m].men;
 function add(id,label,info,cost=0,req=0){
  const odds=['take','turn','raid','shop'].includes(id)?chance(s,i,id):null;
  out.push({id,label,info,cost,odds,block:!s.ap?'หมดคำสั่ง':cost>s.cash?'เงินไม่พอ':req>n?'ต้องมี '+req+' คน':''});
 }
 if(z.owner!==m){
  add('take','บุกยึดเขต','ชิงเขตและธุรกิจเจ้าถิ่น • หัวหน้าอาจเจ็บ • เสี่ยง +18',0,6);
  add('raid','โจมตีตัดกำลัง','ลดศัตรูสูงสุด 12 คน • ลดแนวป้องกัน 1 • เสี่ยง +10',0,3);
  const o=weakest(s,z.owner);
  if(o)add('turn','ดึงตัว'+o.name,'ภักดี '+o.loyal+' • พลาดแล้วศัตรูภักดีขึ้น • เสี่ยง +5',36);
 }else{
  if(z.fort<3)add('fort','เสริมแนวป้องกัน','โอกาสตั้งรับ +12% ต่อขั้น • สูงสุด 3 ขั้น',35);
  add('hire','รับสมาชิกใหม่','เพิ่มกำลังแก๊ง '+(m===2?11:8)+' คน • มีค่าแรงรายคืน',35);
  add('rest','พักฟื้นและดูแลทีม','ฟื้นชีวิต 1 • ภักดี +16 • ลดความเสี่ยง 18',20);
  add('work','เก็บส่วนแบ่งพิเศษ','เงินสด +$40 • ภักดี −8 • ความเสี่ยง +15');
 }
 if(z.biz!==m)add('shop','ชิง'+D[i].biz,'ชิงรายได้โดยไม่เปลี่ยนเจ้าของเขต • เสี่ยง +10',20,2);
 else if(z.lv<3)add('upgrade','ขยาย'+D[i].biz,'รายได้ฐาน +$15 ต่อคืน • เสี่ยง +5',45);
 return out;
}
function act(s,i,id){
 if(s.phase!=='map'||!s.z[i])return;
 const a=actions(s,i).find(x=>x.id===id);
 if(!a||a.block)return;
 s.target=i;s.ap--;s.cash-=a.cost;
 const z=s.z[i],m=s.me,e=id==='shop'?z.biz:z.owner;
 const ok=a.odds==null||roll(a.odds),lines=[];
 if(a.cost)lines.push('จ่าย $'+a.cost);
 if(a.odds!=null)lines.push('โอกาสสำเร็จ '+a.odds+'%');
 switch(id){
 case 'hire':s.g[m].men+=m===2?11:8;lines.push(a.info);break;
 case 'fort':z.fort++;lines.push(D[i].name+' มีแนวป้องกันระดับ '+z.fort);break;
 case 'rest':s.hp=Math.min(3,s.hp+1);loyalty(s,16);heat(s,-18);lines.push(a.info);break;
 case 'work':s.cash+=40;loyalty(s,-8);heat(s,15);lines.push(a.info);break;
 case 'upgrade':z.lv++;heat(s,5);lines.push('รายได้จาก '+D[i].biz+' เป็น $'+revenue(s,i)+' ต่อคืน');break;
 case 'turn':
  heat(s,5);
  if(ok)lines.push(transfer(s,weakest(s,e),m));
  else{loyalty(s,15,e);loyalty(s,-4);lines.push('ศัตรูรู้ทัน ภักดีฝ่ายตรงข้าม +15 • ฝ่ายเรา −4')}
  break;
 case 'shop':
  heat(s,10);
  if(ok){z.biz=m;loyalty(s,4);lines.push('กิจการเป็นของคุณแล้ว +$'+revenue(s,i)+' ต่อคืน • ภักดี +4')}
  else{lines.push('เสียสมาชิก '+lose(s,m,2)+' คน • ภักดี −6');loyalty(s,-6)}
  break;
 case 'raid':case 'take':{
  const take=id==='take';
  heat(s,take?18:10);
  const dead=lose(s,m,ok?(take?3+num(4):1+num(2)):(take?5+num(4):3+num(2)));
  const killed=lose(s,e,ok?(take?4+num(4):7+num(6)):1+num(3));
  lines.push('เสียสมาชิก '+dead+' คน • ศัตรูเสีย '+killed+' คน');
  lines.push('ความเสี่ยง +'+(take?18:10)+(ok?' • ภักดีฝ่ายเรา +5':''));
  casualty(s,e,ok?35:8,lines);casualty(s,m,ok?5:22,lines);
  if(ok){
   loyalty(s,5);loyalty(s,-12,e);
   if(take)capture(s,i,m,lines);
   else {z.fort=Math.max(0,z.fort-1);lines.push('แนวป้องกันศัตรูเหลือ '+z.fort+' • ภักดีศัตรู −12')}
  }else{
   loyalty(s,-10);lines.push('ภักดีฝ่ายเรา −10');
   if(take&&roll(60)){s.hp--;lines.push('หัวหน้าบาดเจ็บ −1 ชีวิต')}
  }
 }}
 result(s,a.label+(a.odds==null?'':ok?'สำเร็จ':'ล้มเหลว'),lines,s.prisoner?'prisoner':'map');
}
function decideBoss(s,id){
 const p=s.prisoner;if(!p||s.phase!=='prisoner'||!['join','free','kill'].includes(id))return;
 const f=p.f,m=s.me,lines=[];
 if(id==='join'&&s.cash<40)return;
 const n=Math.min(6,s.g[f].men);
 for(const o of officers(s,f))o.f=-1;
 if(id==='join'){
  s.cash-=40;
  const face=s.g[f].boss;
  s.people.push({id:s.people.length,name:p.name,face,f:m,alive:true,k:specialty(face),power:4,loyal:32});
  s.g[m].men+=n;lines.push(p.name+' ร่วมทีมพร้อมคน '+n+' คน • ภักดี 32 • จ่าย $40');
 }else if(id==='free'){
  s.cash+=30;loyalty(s,8);lines.push('รับค่าไถ่ $30 • ภักดี +8');
 }else{
  heat(s,20);loyalty(s,-8);s.g[f].dead=true;
  for(const r of rivals(s))lose(s,r,4);
  lines.push(p.name+' เสียชีวิต ทุกแก๊งคู่แข่งเสียคน 4 คน • ภักดี −8 • เสี่ยง +20');
 }
 s.g[f].men=0;delete s.prisoner;result(s,'ชะตาของ '+p.name,lines);
}
function endTurn(s){
 if(s.phase!=='map')return;
 s.ap=0;
 if(activeThreat(s)){s.phase='defend';s.target=s.threat.to}
 else night(s);
}
function defend(s,id){
 const t=activeThreat(s);
 if(s.phase!=='defend'||!t||!['hold','pay','yield'].includes(id)||id==='pay'&&s.cash<30)return;
 const e=t.from,m=s.me,lines=[],ok=id!=='yield'&&roll(defense(s,id==='pay'));
 if(id==='pay'){s.cash-=30;lines.push('จ่าย $30')}
 if(id!=='yield'){
  lines.push('เราเสีย '+lose(s,m,ok?1+num(2):3+num(3))+' คน • ศัตรูเสีย '+lose(s,e,ok?5:2)+' คน');
  casualty(s,m,ok?4:20,lines);
 }else{loyalty(s,-8);lines.push('ทุกคนรอด • ภักดี −8')}
 if(ok){loyalty(s,5);lines.push('รักษา'+D[t.to].name+' ไว้ได้ • ภักดี +5')}
 else{
  if(t.biz){s.z[t.to].biz=e;lines.push('เสีย '+D[t.to].biz+' ให้ '+D[e].gang)}
  else capture(s,t.to,e,lines);
  if(id!=='yield'){loyalty(s,-12);lines.push('ภักดี −12')}
 }
 s.threat=null;result(s,ok?'ป้องกันสำเร็จ':'เสียอำนาจ',lines,'night');
}
function night(s){
 const lines=[],m=s.me,profit=income(s);
 s.cash+=profit;lines.push('รายรับสุทธิ '+(profit>=0?'+':'−')+'$'+Math.abs(profit));
 if(s.cash<0){s.cash=0;loyalty(s,-22);lines.push('ค้างค่าแรง • ภักดี −22 • ลาออก '+lose(s,m,5)+' คน')}
 if(s.heat>=80){
  const loss=Math.min(s.cash,60);s.cash-=loss;heat(s,-45);loyalty(s,-10);
  lines.push('ตำรวจตรวจค้น เสีย $'+loss+' • ภักดี −10 • ความเสี่ยง −45');
 }
 heat(s,-7);
 const o=weakest(s,m);
 if(o&&o.loyal<40&&roll(65-o.loyal))lines.push(transfer(s,o,pick(rivals(s))));
 for(const r of rivals(s)){
  const g=s.g[r],land=owned(s,r);
  // Rivals pay for reinforcements from their businesses. Taking a shop cuts this budget.
  const funds=s.z.reduce((n,z,i)=>n+(z.biz===r?D[i].pay+z.lv*15:0),0)*(r===3?1.3:1);
  const recruits=funds?Math.min(6,Math.ceil(funds/16))+(r===2?2:0):0;
  g.men=Math.min(42,g.men+recruits);
  if(funds&&roll(15)){
   const zone=pick(land);s.z[zone].fort=Math.min(2,s.z[zone].fort+1);
  }
 }
 const foes=rivals(s);
 if(foes.length>=2&&foes.some(f=>s.g[f].men>=6)&&roll(36)){
  const a=pick(foes.filter(f=>s.g[f].men>=6)),b=pick(foes.filter(x=>x!==a)),i=pick(owned(s,b));
  if(roll(chance(s,i,'take',a))){capture(s,i,a,lines);lose(s,a,5)}
  else {lose(s,a,4);lose(s,b,2);lines.push(D[a].gang+' บุก'+D[i].name+' แต่ถูกสกัด')}
 }
 result(s,'ปิดบัญชีคืนที่ '+s.turn,lines,'event');
}
// Entries are built from current holdings, then stored with the save before the player responds.
function eventFor(s){
 const shops=D.map((_,i)=>i).filter(i=>s.z[i].biz===s.me);
 const i=pick(shops),r=pick(rivals(s)),p=D[i]?.biz;
 const pool=[
 ['คนเก่าเริ่มถอดใจ','มือขวาบอกว่าทีมทำงานหนักเกินไป หลายคนกำลังมองหานายใหม่',
  ['แบ่งโบนัสให้ทุกคน',-25,23,0,0],['ให้พักหนึ่งคืน',0,11,-8,-2],['เร่งเก็บเงินต่อ',38,-17,10,0]],
 ['ข้อเสนอจากคู่แข่ง',D[r].gang+' ส่งคนมาเจรจาขอซื้อตัวสมาชิกของเรา',
  ['ขายสัญญาให้คู่แข่ง',55,-10,0,-4,'trade'],['ปฏิเสธและจัดงานเลี้ยง',-15,14,-5,0],['ปิดโต๊ะเจรจา',0,4,5,0]],
 ['เสียงหวอตอนตีสาม','ตำรวจเริ่มตรวจย่านของเรา ลูกน้องรอคำสั่งอยู่หน้าคลับ',
  ['สั่งหยุดงานชั่วคราว',-20,6,-30,0],['เปิดร้านตามปกติ',25,-6,18,0],['ให้ทีมกลับบ้าน',0,7,-12,0]],
 ['เด็กใหม่หน้าประตู','คนงานท่าเรือขอเข้าร่วมแก๊ง แต่ทีมเก่ายังไม่ไว้ใจ',
  ['รับทุกคนเข้าทีม',-25,-9,6,8],['รับเฉพาะคนที่มีคนรับรอง',-10,5,0,3],['ขอให้กลับไปก่อน',0,6,-6,0]],
 ['ข่าวลือในตรอกมืด','ลูกน้องของ '+D[r].gang+' กำลังระแวงหัวหน้าตัวเอง',
  ['เปิดโต๊ะเจรจา',-20,0,5,0,'rumor'],['ขายข่าวให้นักหนังสือพิมพ์',30,-9,10,0],['ปล่อยเรื่องเงียบ',0,3,-10,0]]
 ];
 if(shops.length)pool.push(
 ['หุ้นส่วนขอถอนตัว','ผู้จัดการ'+p+' อยากขายส่วนของเขาให้ '+D[r].gang+' คุณจะยอมไหม',
  ['ขายกิจการทั้งร้าน',85,-12,-15,0,'sell'],['ซื้อหุ้นคืน',-25,12,0,0],['ให้ลูกน้องช่วยดูแล',0,-4,8,0]],
 ['คืนคนแน่นร้าน',p+' มีลูกค้าล้นออกมาถึงถนน เจ้าของร้านข้าง ๆ เริ่มบ่น',
  ['เปิดจนถึงรุ่งเช้า',60,-8,23,0],['จำกัดจำนวนลูกค้า',22,3,6,0],['ปิดก่อนเวลา',0,9,-15,0]],
 ['บัญชีหายไปหนึ่งหน้า','เงินจาก'+p+' หายไป ทีมงานพร้อมรับผิดชอบร่วมกัน',
  ['หักส่วนแบ่งทั้งทีม',45,-21,0,0],['ยอมรับขาดทุน',-15,18,-6,0],['ให้โอกาสแก้ตัว',0,5,8,0]]
 );
 const k=pick(pool.map((_,j)=>j).filter(j=>j!==s.last));
 s.last=k;const [title,body,...choices]=pool[k];
 return {title,body,choices,i,r};
}
const extra={trade:'โอน 4 คนให้คู่แข่ง',rumor:'ภักดีคู่แข่ง −25',sell:'เสียกิจการ'};
function effects(c){
 const [,money,l,h,n,x]=c;
 const v=(a,u)=>a?u+' '+(a>0?'+':'−')+Math.abs(a):'';
 return [v(money,'เงิน $'),v(l,'ภักดี'),v(h,'เสี่ยง'),v(n,'คน'),extra[x]].filter(Boolean).join(' • ');
}
function eventChoice(s,j){
 const ev=s.event,c=ev?.choices[j];
 if(s.phase!=='event'||!c)return;
 const [name,money,l,h,n,x]=c;
 if(s.cash+money<0||s.g[s.me].men+n<0)return;
 s.cash+=money;loyalty(s,l);heat(s,h);s.g[s.me].men+=n;
 if(x==='sell')s.z[ev.i].biz=ev.r;
 if(x==='trade')s.g[ev.r].men+=4;
 if(x==='rumor')loyalty(s,-25,ev.r);
 log(s,name+' • '+effects(c));delete s.event;
 s.phase='map';s.ap=2;s.turn++;forecast(s);
 s.target=activeThreat(s)?.to??owned(s)[0];
}
function advance(s){
 if(s.phase!=='report')return;
 if(outcome(s)){s.phase='over';return}
 const next=s.report.next;
 if(next==='night')return night(s);
 if(next==='event')s.event=eventFor(s);
 s.phase=next;
}
