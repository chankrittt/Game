'use strict';
const root=document.querySelector('#app'),box=document.querySelector('#modal');
const key='black-tide-v1',roles=['โจมตี','ป้องกัน','อิทธิพล'];
const paths={
 anchor:'M14.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 8v13M7 10h10M3 14q1 6 9 7 8-1 9-7M2 17l1-4 4 2m10 0 4-2 1 4',
 cross:'M3 21h18M5 20V10l3 2 4-7 4 7 3-2v10M10 21v-5q2-4 4 0v5M12 5V1M10 3h4M12 10v1',
 factory:'M2 20V9l7 4V9l6 4 1-10h3l1 12v5ZM6 16h1m4 0h1m4 0h1',
 spade:'M12 2C9 6 3 8 3 13c0 5 6 6 9 2 3 4 9 3 9-2 0-5-6-7-9-11ZM12 15q0 5-3 6h6q-3-1-3-6',
 train:'M5 15V6q0-3 7-3t7 3v9q0 2-2 2H7q-2 0-2-2M5 11h14M9 14h.3m5.4 0h.3M9 17l-4 5m10-5 4 5M8 20h8M12 4v7',
 crown:'M4 17 2 6l6 5 4-8 4 8 6-5-2 11ZM5 20h14',
 users:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20q0-6 8-6t8 6M17 5q5 3 0 6m2 3q4 1 3 6',
 cash:'M2 5h20v14H2ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 12h.5m13 0h.5',
 gun:'M2 6h19v4h-9v4H8l-2 5H2l3-9H2ZM8 14l1-4m-4-4v2m3-2v2m12-2V4',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 2.83q-1 .5-1 2M12 17h.01',
 sound:'M3 9h4l5-5v16l-5-5H3Zm13-2q5 5 0 10m3-13q8 8 0 16',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
 next:'M4 12h16m-7-7 7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 close:'M5 5l14 14m0-14L5 19',check:'M4 12l5 5L20 6',
 book:'M5 3h14v18H5q-3-2 0-4h14M4 4v14M8 8h7m-7 4h5',
 flag:'M5 22V3q3-2 7 0t8 0v10q-4 2-8 0t-7 0',
 heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z',star:'M12 2l3 7 7 .5-5.5 5 1.5 7-6-4-6 4 1.5-7-5.5-5L9 9Z',
 home:'M3 10 12 3l9 7m-16-1v12h14V9M10 21v-7h4v7',
 store:'M3 10l2-7h14l2 7q-2 4-6 1-3 3-6 0-4 3-6-1M5 12v9h14v-9M9 21v-6h6v6',
 atlas:'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3ZM8 2v17m8-14v17',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
};
const icon=(k,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const logo='<svg class="logo" viewBox="0 0 70 48" fill="currentColor" aria-hidden="true"><path d="M35 1l5 8v26l-5 9-5-9V9zm-8 9v24l-5-5V15zm16 0 5 5v14l-5 5zM1 13l18 5v5L6 19zm8 10 10 3v4l-6-3zm60-10-18 5v5l13-4zm-8 10-10 3v4l6-3zM15 34l11 2 6 8zm40 0-11 2-6 8z"/></svg>';
let zone=0,boss=0,s=null,saved=null,sound=false,ctx,failed=false;
try{saved=restoreRoster(JSON.parse(localStorage.getItem(key)))}catch{failed=true}
function save(){
 if(!s)return;
 saved=s;
 try{localStorage.setItem(key,JSON.stringify(s))}catch{failed=true}
}
function tone(f=260){
 if(!sound)return;
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  ctx.resume();
  for(const a of [1,1.5]){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
   o.frequency.value=f*a;o.type='sine';o.connect(g);g.connect(ctx.destination);
   g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.34);o.start(t);o.stop(t+.36)
  }
 }catch{sound=false}
}
function btn(id,text,cls='',attr=''){return `<button class="${cls}" data-do="${id}" ${attr}>${text}</button>`}
const tool=(k,label,ico=k)=>btn(k,icon(ico), 'tool',`title="${label}" aria-label="${label}"`);
const portrait=(b,cls='')=>`<div aria-hidden="true" class="portrait ${b>=9?'extra':''} ${cls}" style="background-position:${b%3*50}% ${Math.floor(b%9/3)*50}%"></div>`;
const heading=(a,b)=>`<div class="eyebrow">${a}</div><h2>${b}</h2>`;
function header(){
 const m=s?.me;
 return `<header><div class="brand">${logo}<strong>BLACK TIDE</strong></div>
 ${s?`<div class="status"><b>คืน ${s.turn}</b><span>${icon('flag')}${owned(s).length}/6</span><span>${icon('cash')}$${s.cash}</span><span>${icon('users')}${s.g[m].men}</span><span class="life">${icon('heart')}${s.hp}/3</span></div>`:'<span class="subtitle">สงครามเจ้าถิ่น</span>'}
 <nav>
 ${s?tool('team','สมาชิกแก๊ง','users')+tool('news','บันทึกเหตุการณ์','book')+tool('home','หน้าหลัก'):saved&&saved.phase!=='over'?btn('load','เล่นต่อ • คืน '+saved.turn,'continue'):''}
 ${tool('sound',sound?'ปิดเสียง':'เปิดเสียง',sound?'sound':'mute')}${btn('help',icon('help')+'<span>วิธีเล่น</span>','tool guide','aria-label="วิธีเล่น"')}
 ${document.fullscreenEnabled?tool('expand','เต็มหน้าจอ'):''}
 </nav></header>`;
}
// A district keeps its landmarks even when the territory or business changes hands.
// Each point is positioned on its own painting, in percent.
const districtMaps=[
 ['blackwater','ศุลกากรเก่า','ท่าเรือโดยสาร', [59,29],[74,62],[21,58]],
 ['quarter','มหาวิหาร','ลานน้ำพุ', [21,28],[77,65],[46,48]],
 ['ironworks','โรงหลอมเหล็ก','ชุมชนคนงาน', [25,42],[69,37],[54,69]],
 ['velvet','โรงละครแดง','ลานน้ำพุ', [23,42],[79,35],[59,65]],
 ['station','สถานีรถไฟ','ตลาดโคมแดง', [65,37],[25,34],[32,68]],
 ['heights','หอคอยกลางเมือง','ธนาคารกลาง', [35,31],[21,67],[76,59]]
];
let exploring=false,hidePins=false;
const atlasButton=i=>btn('explore',icon('atlas',19)+' สำรวจ'+D[i].name+icon('right',16),'atlasButton');
function districtMap(i){
 const [image,base,meet,...coords]=districtMaps[i],d=D[i];
 const f=s?s.z[i].owner:i,shop=s?s.z[i].biz:i;
 const head=s?s.g[f].boss:boss;
 const pts=[[base,B[head][1],'crown'],[d.biz,D[shop].gang,'store'],[meet,'สมาชิกแก๊ง','users']];
 return `<section class="map localMap ${hidePins?'cleanMap':''}" aria-label="แผนที่${d.name}">
 <div class="scene ${image}"></div>
 <div class="maphead"><div class="eyebrow">${d.en}</div><h1>${d.name}</h1></div>
 ${pts.map(([name,sub,mark],j)=>btn('spot-'+j,
 `<span class="seal">${j===0?portrait(head,'pinhead'):icon(mark,24)}</span>
 <span class="plaque">${name}<small>${sub}</small></span>`,
 'pin poi '+(s&&(j===1?shop:f)===s.me?'mine':''),
 `style="left:${coords[j][0]}%;top:${coords[j][1]}%"`)).join('')}
 <div class="mapfoot"><div class="atlasnav">
 ${tool('west','เขตก่อนหน้า','left')}
 ${btn('city',icon('atlas')+' แผนที่เมือง','backCity')}
 ${tool('east','เขตถัดไป','right')}
 ${tool('hide',hidePins?'แสดงจุดสำรวจ':'ดูภาพแผนที่','eye')}
 </div></div></section>`;
}
function crewCard(o){
 const label=o.alive?roles[o.k]+' +'+o.power+' · ภักดี '+o.loyal:'เสียชีวิต';
 return `<div class="crewCard ${o.alive?'':'fallen'}">${o.face==null?icon('star'):portrait(o.face,'avatar')}
 <div><b>${o.name}</b><small>${label}</small></div></div>`
}
function pointPanel(j){
 const i=s?s.target:zone,d=D[i],[image,base,meet]=districtMaps[i];
 const f=s?s.z[i].owner:i,shop=s?s.z[i].biz:i,head=s?s.g[f].boss:boss;
 const caption=`<div class="landmark ${image}" aria-hidden="true"></div>`;
 const orders=ids=>s?actions(s,i).filter(a=>ids.includes(a.id)).map(a=>option('act-'+a.id,
  [a.label,a.odds===null?'':a.odds+'%',a.cost?'$'+a.cost:''].filter(Boolean).join(' · '),
  a.block||a.info,Boolean(a.block))).join(''):'';
 if(j===1){
  const lv=s?s.z[i].lv:0,pay=Math.round((d.pay+15*lv)*(shop===3?1.3:1));
  popup(d.en,d.biz,caption+row('store','เจ้าของกิจการ',D[shop].gang)+row('cash','รายได้ต่อคืน','+$'+pay)+
   row('star','ระดับกิจการ',lv+1+' / 4')+row('flag','เจ้าของพื้นที่',D[f].gang)+
   orders(['shop','upgrade']),true);
 }else if(j===0){
  popup(d.en,base,portrait(head,'mug')+`<h3 class="profile">${B[head][1]}</h3><p class="profile">${D[f].gang} · ${B[head][2]}</p>`+
   row('gun','อาวุธ',weaponText(f))+row('users','กำลังพล',(s?s.g[f].men:d.men)+' คน')+
   row('shield','แนวป้องกัน',(s?s.z[i].fort:0)+' / 3')+orders(['take','raid','fort']),true);
 }else{
  const team=s?officers(s,f):deputies(i,head).map((face,k)=>({face,name:B[face][1],k:specialty(face),power:k?2:3,loyal:k?62:79,alive:true}));
  popup(d.en,meet,`<div class="crewCard">${portrait(head,'avatar')}<div><b>${B[head][1]}</b><small>หัวหน้า · ${D[f].gang}</small></div></div>
   <h4>มือขวา</h4>`+(team.map(crewCard).join('')||'<p>ไม่มีมือขวาเหลืออยู่</p>')+
   orders(['turn','hire','rest'])+(s?'':'<p>สองคนที่เหลือจะร่วมแก๊งในฐานะมือขวา</p>'),true);
 }
}

function map(){
 const sel=s?s.target:zone;
 if(exploring)return districtMap(sel);
 return `<section class="map" aria-label="แผนที่เมือง"><div class="scene"></div>
 <div class="maphead"><div class="eyebrow">${s?'PORT VESPER  •  1931':'NEW CAMPAIGN'}</div>
 <h1>${s?'ศึกชิงนคร':'เลือกเขตเริ่มต้น'}</h1></div>
 ${D.map((d,i)=>{
  const own=s&&s.z[i].owner===s.me,t=s&&activeThreat(s)?.to===i;
  return btn('zone-'+i,`<span class="seal">${s?portrait(s.g[s.z[i].owner].boss,'pinhead'):icon(d.icon,27)}</span><span class="plaque">${d.name}
  ${s?`<small>${own?'เขตเรา':D[s.z[i].owner].gang} · ${s.g[s.z[i].owner].men}</small>`:''}</span>${t?'<em>!</em>':''}`,
  'pin '+(sel===i?'chosen ':'')+(own?'mine ':''),`style="left:${d.x}%;top:${d.y}%" aria-pressed="${sel===i}"`);
 }).join('')}
 <div class="mapfoot overview">${atlasButton(sel)}${s?`<div class="legend"><i></i> เขตเรา <i></i> คู่แข่ง <b>!</b> กำลังถูกบุก</div>`:
 `<div class="city">PORT VESPER <span>◆</span> 1931</div>`}</div>
 </section>`;
}
function startPanel(){
 const d=D[zone],b=B[boss];
 const stats=roles.map((r,j)=>`<div class="stat"><span>${r} <b>${b[j+3]}</b></span><i style="--v:${10*b[j+3]}%"></i></div>`).join('');
 return `<aside class="setup">
 <div class="hero">${portrait(boss,'heroimg')}
 <div class="herohead">เลือกหัวหน้าแก๊ง <small>${d.boss.indexOf(boss)+1} / ${d.boss.length}</small></div>
 <div class="bio"><div class="eyebrow">${d.gang}</div><h2>${b[0]}</h2><p>${b[1]} <span>•</span> ${b[2]}</p></div>
 ${d.boss.length>1?btn('prev',icon('left'),'arrow prev','aria-label="หัวหน้าคนก่อน"')+btn('next',icon('right'),'arrow next','aria-label="หัวหน้าคนถัดไป"'):''}
 </div>
 <div class="details">
 <div class="portraits">${d.boss.map(k=>btn('boss-'+k,portrait(k)+(k===boss?icon('check',14):''),'face '+(k===boss?'selected':''),`aria-label="${B[k][0]}" aria-pressed="${k===boss}"`)).join('')}<div class="stats">${stats}</div></div>
 <div class="line"></div>
 <div class="district"><div>${icon(d.icon,28)}</div><h3>${d.name}</h3><small>${d.en}</small></div>
 <div class="info">${row('users','กำลังเริ่มต้น',d.men+' คน')}${row('gun','อาวุธถนัด',weaponText(zone))}${row('store',d.biz,'+$'+Math.round(d.pay*(zone===3?1.3:1))+' / คืน')}${row('bolt','สกิลเขต',d.special)}</div>
 ${btn('start','เริ่มยึดเมือง '+icon('next',23),'gold')}
 </div></aside>`;
}
function row(ico,label,v){return `<div class="row">${icon(ico,18)}<span>${label}</span><b>${v}</b></div>`}
function panel(){
 const m=s.me,i=s.target,d=D[i],z=s.z[i],f=z.owner,g=s.g[f],t=activeThreat(s);
 return `<aside class="play">
 <section class="ledger">${portrait(s.g[m].boss,'avatar')}<div><h3>${D[m].gang}</h3><small>สุทธิ ${income(s)>=0?'+':''}$${income(s)} / คืน <span class="${s.heat>=60?'red':''}">เสี่ยง ${s.heat}%</span></small></div>${btn('team','ทีม','plain')}</section>
 ${t?btn('zone-'+t.to,'<b>!</b> '+D[t.from].gang+' จะบุก'+(t.biz?D[t.to].biz:D[t.to].name)+' • รับได้ '+defense(s)+'%','alert'):'<div class="quiet">คืนนี้ยังไม่มีข่าวการบุก</div>'}
 <div class="sheet">
 <div class="district"><div>${icon(d.icon,28)}</div><h3>${d.name}</h3><small class="${f===m?'green':''}">${f===m?'เขตของคุณ':'เขตคู่แข่ง'}</small></div>
 <div class="info">${row('users',D[f].gang,g.men+' คน')}${row('shield','แนวป้องกัน',z.fort+' / 3')}${row('store',d.biz+' · Lv.'+(z.lv+1),z.biz===m?'ของคุณ +$'+revenue(s,i):D[z.biz].gang)}</div>
 <div class="commands"><strong>เลือกคำสั่ง</strong><span>เหลือ ${s.ap} / 2 ครั้ง</span></div>
 ${actions(s,i).map(a=>btn('act-'+a.id,`<div><b>${a.label}</b><strong>${a.odds==null?'':a.odds+'% '}${a.cost?'$'+a.cost:''}</strong></div><small>${a.block?'<em>'+a.block+'</em> ':''}${a.info}</small>`,'choice',a.block?'disabled':'')).join('')}
 </div>
 <footer>${btn('end',(t?'จบเทิร์นและตั้งรับ':'จบเทิร์น')+icon('next'),'gold')}${failed?'<small>อุปกรณ์นี้บันทึกได้เฉพาะระหว่างเปิดหน้านี้</small>':''}</footer>
 </aside>`;
}
function popup(label,title,body,closable=false){
 box.innerHTML=(closable?tool('close','ปิด'):'')+heading(label,title).replace('<h2>','<h2 id="modal-title">')+body;
 box.dataset.close=closable?'yes':'no';
 if(!box.open)box.showModal();
 box.scrollTop=0;
}
const option=(id,title,info,disabled=false)=>btn(id,'<b>'+title+'</b><small>'+info+'</small>','choice',disabled?'disabled':'');
function popPhase(){
 const m=s.me,p=s.phase;
 if(p==='map')return;
 if(p==='report'){
  const r=s.report;
  popup('NIGHT '+s.turn,r.title,'<div class="summary">'+r.lines.map(l=>'<p>'+l+'</p>').join('')+'</div>'+btn('advance',outcome(s)?'ดูผลเกม':r.next==='prisoner'?'ตัดสินชะตาหัวหน้า':r.next==='event'?'ดูเหตุการณ์คืนนี้':r.next==='night'?'ปิดบัญชี':'กลับสู่แผนที่','gold'));
 }else if(p==='prisoner'){
  const f=s.prisoner.f;
  popup('FALLEN BOSS',s.prisoner.name,portrait(s.g[f].boss,'mug')+'<p>แก๊งแตกแล้ว คุณจะทำอย่างไรกับอดีตหัวหน้า?</p>'+
  option('judge-join','รับเข้าทีม • $40','ความถนัดสูงสุด +4 • ภักดี 32 • พาคนมา '+Math.min(6,s.g[f].men)+' คน',s.cash<40)+
  option('judge-free','ปล่อยตัวเรียกค่าไถ่','รับ $30 • ภักดี +8')+option('judge-kill','สั่งเก็บ','คู่แข่งทุกแก๊งเสีย 4 คน • ภักดี −8 • เสี่ยง +20'));
 }else if(p==='defend'){
  const t=s.threat,what=t.biz?D[t.to].biz:D[t.to].name;
  popup('UNDER ATTACK','ศัตรูบุก'+what,portrait(s.g[t.from].boss,'mug')+'<p>'+D[t.from].gang+' ยกกำลังมา '+s.g[t.from].men+' คน • เรามี '+s.g[m].men+' คน</p>'+
  option('def-hold','ตั้งรับ • '+defense(s)+'%','เสี่ยงเสียสมาชิกและมือขวา')+
  option('def-pay','เรียกกำลังเสริม • '+defense(s,true)+'%','จ่าย $30 ลดโอกาสพ่ายแพ้',s.cash<30)+
  option('def-yield','ถอนกำลัง','รักษาชีวิตทุกคน • ภักดี −8 • เสีย'+what+(!t.biz&&owned(s).length===1?' และแพ้ทันที':'')));
 }else if(p==='event'){
  const e=s.event;
  popup('AFTER HOURS',e.title,'<p>'+e.body+'</p><div class="balance">เงิน $'+s.cash+' ・ คน '+s.g[m].men+' ・ เสี่ยง '+s.heat+'%</div>'+
  e.choices.map((c,j)=>option('event-'+j,c[0],effects(c),s.cash+c[1]<0||s.g[m].men+c[4]<0)).join(''));
 }else if(p==='over'){
  popup(!rivals(s).length?'VICTORY':'DEFEAT',outcome(s),portrait(s.g[m].boss,'mug')+'<p>'+D[m].gang+' • คืนที่ '+s.turn+' • ยึดครอง '+owned(s).length+'/6 เขต</p>'+btn('home','เลือกแก๊งใหม่','gold'));
 }
}
function team(){
 const m=s.me,h=s.g[m];
 popup('THE FAMILY',D[m].gang,
 `<div class="ledger">${portrait(h.boss,'avatar')}<div>${B[h.boss][1]}<br>ชีวิต ${s.hp}/3 • ${weaponText(m)}</div></div>
 <p>${D[m].special} • สมาชิก ${h.men} คน<br>${roles.map((r,i)=>r+' '+skill(s,m,i)).join(' • ')}</p>
 <h4>มือขวาและอดีตหัวหน้า</h4>${s.people.filter(o=>o.f===m).map(o=>crewCard(o)).join('')||'ไม่มีมือขวา'}
 <p>ภักดีต่ำกว่า 40 มีโอกาสย้ายข้างตอนปิดบัญชี</p>
 <h4>บัญชีรายคืน</h4>${s.z.map((z,i)=>z.biz===m?row('store',D[i].biz,'+$'+revenue(s,i)):'').join('')}
 ${row('flag','ส่วนแบ่งเขต','+$'+owned(s).length*12)}${row('cash','ค่าแรง','−$'+payroll(s))}${row('cash','สุทธิ','$'+income(s))}
 <h4>คู่แข่ง</h4>${rivals(s).map(f=>`<div class="crewCard">${portrait(s.g[f].boss,"avatar")}<div><b>${B[s.g[f].boss][1]}</b><small>${D[f].gang} · ${s.g[f].men} คน</small></div></div>`).join('')}`,true);
}
function help(){
 popup('FIELD GUIDE','วิธีเล่น',`<article>
 <h4>01　เลือกถิ่นและหัวหน้า</h4>
 แตะตราบนแผนที่เพื่อดูแก๊ง เลือกหัวหน้าจาก 3 คน ที่เหลือจะเป็นมือขวา กด “สำรวจ” เพื่อดูแผนที่ประจำเขต แตะจุดบนแผนที่เพื่อดูคนและธุรกิจ การสำรวจไม่เสียคำสั่ง ชนะเมื่อยึดครบ 6 เขต แพ้เมื่อเสียเขตสุดท้ายหรือหัวหน้าเสียชีวิต
 <h4>02　ออกคำสั่งคืนละ 2 ครั้ง</h4>
 เลือกเขตไหนก็ได้ การบุกใช้พลังโจมตีและจำนวนคน โบนัสอาวุธและสกิลเขตจะบวกในโอกาสสำเร็จให้แล้ว ลองตัดกำลังก่อนยึดเขต ถ้าบุกพลาด หัวหน้าอาจเสียชีวิต 1 หน่วย มือขวาที่ตายจะไม่กลับมา
 <h4>03　แย่งคนและกิจการ</h4>
 อิทธิพลช่วยชิงกิจการและดึงคนที่ภักดีต่ำที่สุดมาอยู่ด้วย กิจการที่ชิงได้จะจ่ายเงินให้คุณแม้ไม่ได้ครองเขต เมื่อเขตแตก ธุรกิจของเจ้าถิ่นจะย้ายตาม ผู้ที่ยึดเขตสุดท้ายของแก๊งได้จะรับกิจการที่เหลือทั้งหมด
 <h4>04　รักษาคนของคุณ</h4>
 คำสั่งในเขตตัวเองช่วยรับคนและพักฟื้น มือขวาให้โบนัสตามความถนัด ถ้าภักดีต่ำกว่า 40 อาจย้ายข้างพร้อมสมาชิก 4 คน ดูรายชื่อกับบัญชีได้ที่ปุ่มทีม
 <h4>05　จบเทิร์น</h4>
 เครื่องหมาย ! คือจุดที่จะถูกบุก เลือกตั้งรับ เรียกกำลังเสริม หรือถอนตัว ยิ่งครองหลายเขต โอกาสบุกยึดและตั้งรับจะลดลง 2 จุดต่อเขตที่เพิ่มขึ้น คู่แข่งใช้รายได้กิจการรับคนเพิ่มทุกคืน เมื่อปิดบัญชีจะหักค่าแรง ถ้าเสี่ยงถึง 80% ตำรวจจะยึดเงินสูงสุด $60 แล้วคุณต้องตัดสินใจเรื่องสุ่มก่อนขึ้นคืนใหม่
 <h4>การบันทึก</h4>บันทึกอัตโนมัติหนึ่งแคมเปญในเบราว์เซอร์นี้เมื่ออนุญาตให้เก็บข้อมูล กลับหน้าหลักด้วยรูปบ้านแล้วกดเล่นต่อ
 </article>`+btn('close','เข้าใจแล้ว','gold'),true)
}
function render(){
 const old=document.querySelector('.sheet')?.scrollTop||0;
 const scroll=window.scrollY;
 if(box.open)box.close();
 root.innerHTML=header()+'<main>'+map()+(s?panel():startPanel())+'</main>';
 if(s){document.querySelector('.sheet').scrollTop=old;popPhase()}
 if(!box.open)window.scrollTo(0,scroll)
}
box.addEventListener('cancel',e=>{if(box.dataset.close!=='yes')e.preventDefault()});
box.addEventListener('click',e=>{if(e.target===box&&box.dataset.close==='yes')box.close()});
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-do]');if(!button||button.disabled)return;
 const [id,a]=button.dataset.do.split('-');
 tone(id==='act'?135:315);
 switch(id){
 case 'close':box.close();return;
 case 'sound':sound=!sound;if(sound)tone(480);break;
 case 'expand':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});return;
 case 'help':help();return;
 case 'team':team();return;
 case 'news':popup('CHRONICLE','บันทึกเหตุการณ์',s.news.map(l=>'<p class="entry">'+l+'</p>').join(''),true);return;
 case 'explore':exploring=true;hidePins=false;break;
 case 'west':case 'east':{
  const i=((s?s.target:zone)+(id==='east'?1:-1)+D.length)%D.length;
  if(s)s.target=i;else{zone=i;boss=D[i].boss[0]}
  break;
 }
 case 'city':exploring=false;hidePins=false;break;
 case 'hide':hidePins=!hidePins;break;
 case 'spot':pointPanel(+a);return;
 case 'zone':
  if(s)s.target=+a;else {zone=+a;boss=D[zone].boss[0]}
  break;
 case 'next':case 'prev':{
  const list=D[zone].boss;boss=list[(list.indexOf(boss)+(id==='next'?1:-1)+list.length)%list.length];break;
 }
 case 'boss':boss=+a;break;
 case 'start':
  if(saved&&saved.phase!=='over'){popup('NEW CAMPAIGN','เริ่มเกมใหม่?',`<p>เกมที่บันทึกไว้ในคืนที่ ${saved.turn} จะถูกแทนที่</p>`+btn('confirm','เริ่มเกมใหม่','gold')+btn('close','ยกเลิก','plain'),true);return}
  s=newGame(zone,boss);break;
 case 'confirm':s=newGame(zone,boss);break;
 case 'home':exploring=false;zone=s.me;boss=s.g[zone].boss;s=null;break;
 case 'load':exploring=false;s=saved;break;
 case 'act':act(s,s.target,a);break;
 case 'end':endTurn(s);break;
 case 'event':eventChoice(s,+a);break;
 case 'def':defend(s,a);break;
 case 'judge':decideBoss(s,a);break;
 case 'advance':advance(s);break;
 default:return;
 }
 if(['event','start','confirm','end','zone','load','home'].includes(id))hidePins=false;
 if(['event','start','confirm'].includes(id))exploring=false;
 save();render();
 if(['west','east','explore','city'].includes(id)){
  const pane=document.querySelector('.sheet');if(pane)pane.scrollTop=0;
 }
 if(id==='zone') {
  const sheet=document.querySelector('.sheet');if(sheet)sheet.scrollTop=0;
  if(window.innerWidth<=760||window.matchMedia('(max-width:1100px) and (orientation:portrait)').matches)document.querySelector('aside').scrollIntoView({block:'nearest',behavior:'smooth'});
 }else if(['home','load','confirm','start','event'].includes(id))window.scrollTo(0,0)
});
render();
