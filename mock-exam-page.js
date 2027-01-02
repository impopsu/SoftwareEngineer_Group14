/* =====================================================================
 GReady · หน้า "จำลองสอบจับเวลา" — โค้ดหน้า + ตัวทำข้อสอบ
 ---------------------------------------------------------------------
 เรียกใช้: vMock() (หน้าสรุปก่อนเริ่ม) และ vExam() (หน้าทำข้อสอบ)
           router: mock → vMock, exam → vExam
 ต้องใช้สไตล์จาก shared-styles.css และ host API ของแอปหลัก:
   ข้อมูล   : S, TODAY, RK
   ฟังก์ชัน : $, esc, bar, band (ฉาก Hero จาก home-page.js), toast, modal, cm,
              go, render, save, shuffle, allQ, xp, rk, dq
 พฤติกรรม: สุ่ม 10 ข้อ เวลา 10 นาที · ปักธงข้อ · แผงเลขข้อ
           เหลือน้อยกว่า 5 นาทีเวลาเปลี่ยนสี · หมดเวลาส่งอัตโนมัติ
           ส่งไม่ครบมี Modal ยืนยัน · ส่งแล้วจดข้อผิดลงสมุดบันทึก/ภารกิจ/XP อัตโนมัติ
 (หน้าผลคะแนน vResult อยู่คนละหน้า ไม่รวมในไฟล์นี้)
 ===================================================================== */
let E=null,TM;   /* E = รอบที่กำลังทำ, TM = ตัวจับเวลา */
function vMock(){return `<h2>จำลองสอบจับเวลา</h2><div class=card>${band()}<p>ชุดจำลอง 10 ข้อ สุ่มจากทุกวิชา เวลา 10 นาที (ตั้งสั้นเพื่อทดลองใน prototype) ระบบจะส่งคำตอบให้อัตโนมัติเมื่อหมดเวลา</p>${E?`<p class=tag>คุณมีข้อสอบที่ยังทำค้างอยู่</p><br><button class=btn onclick="go('exam')">ทำต่อ</button>`:`<button class="btn gold" onclick="startExam('m')">เริ่มจำลองสอบ</button>`}</div>`}
function startExam(m,t){let ids=allQ().map((_,i)=>i).filter(i=>m=='m'||allQ()[i][0]==t);if(!ids.length)return toast('หัวข้อนี้ยังไม่มีข้อสอบ');ids=shuffle(ids);if(m=='m')ids=ids.slice(0,10);E={mode:m,ids,ans:{},flag:{},i:0,end:m=='m'?Date.now()+6e5:0};go('exam')}
function vExam(){if(!E)return vMock();const i=E.i,id=E.ids[i],q=allQ()[id],mk=E.mode=='m',a=E.ans[id];
return `<div class="exh"><b>${mk?'จำลองสอบ':'ฝึกทำ'} · ข้อ ${i+1} จาก ${E.ids.length}</b>${mk?'<div id=tm class=tm></div>':''}</div>${bar(Object.keys(E.ans).length/E.ids.length*100)}
<div class=card><p class=q>${esc(q[1])}</p>${q[2].map((o,k)=>`<button class="ch ${a==k?'sel':''} ${!mk&&a!=null?(k==q[3]?'ok':a==k?'bad':''):''}" onclick="pick(${k})"><span>${'กขคง'[k]}</span>${esc(o)}</button>`).join('')}
${!mk&&a!=null?`<div class=exp>${a==q[3]?'✅ ถูกต้อง':'❌ ยังไม่ถูก'}<br>${esc(q[4])}</div>`:''}
<div class=row><button class=btn2 onclick="E.flag[${id}]=!E.flag[${id}];render()">${E.flag[id]?'🚩 เอาธงออก':'⚑ ปักธงไว้ดูทีหลัง'}</button><span class=tag>แนวข้อสอบเพื่อฝึกฝน ไม่ใช่ข้อสอบจริง</span></div></div>
<div class=card><div class=grid>${E.ids.map((x,k)=>`<button class="dot ${k==i?'cur':''} ${E.ans[x]!=null?'don':''}" aria-label="ข้อ ${k+1}${E.ans[x]!=null?' ตอบแล้ว':''}" onclick="E.i=${k};render()">${k+1}${E.flag[x]?'🚩':''}</button>`).join('')}</div></div>
<div class=row><button class=btn2 ${i?'':'disabled'} onclick="E.i--;render()">← ก่อนหน้า</button>${i<E.ids.length-1?'<button class=btn onclick="E.i++;render()">ถัดไป →</button>':''}<button class="btn gold" onclick="ask()">ส่งคำตอบ</button></div>`}
const pick=k=>{E.ans[E.ids[E.i]]=k;render()};
function tick(){if(!E||E.mode!='m'){clearInterval(TM);return}const l=E.end-Date.now();if(l<=0){toast('หมดเวลาแล้ว ระบบส่งคำตอบให้อัตโนมัติ');return submit()}const t=$('#tm');if(t){t.textContent=String(Math.floor(l/6e4)).padStart(2,'0')+':'+String(Math.floor(l/1e3)%60).padStart(2,'0');t.className='tm'+(l<3e5?' warn':'')}}
function ask(){const u=E.ids.length-Object.keys(E.ans).length;if(!u)return submit();modal(`<h3>ยังมี ${u} ข้อที่ไม่ได้ตอบ</h3><p>ข้อที่ไม่ได้ตอบจะไม่ถูกนับเป็นถูกหรือผิด ต้องการส่งตอนนี้เลยไหม</p><div class=row><button class=btn2 onclick="cm()">กลับไปทำต่อ</button><button class="btn gold" onclick="cm();submit()">ส่งคำตอบ</button></div>`)}
function submit(){clearInterval(TM);cm();const Aq=allQ(),items=E.ids.map(i=>{const p=E.ans[i];return{qi:i,pick:p??null,ok:p==null?null:p==Aq[i][3]}});S.last={items,mode:E.mode};const r0=rk(xp()),an=items.filter(x=>x.ok!=null),okn=an.filter(x=>x.ok).length,D=dq();D.ans+=an.length;D.ok+=okn;if(E.mode=='m'&&an.length)S.mb=Math.max(S.mb||0,Math.round(okn/an.length*100));items.forEach(x=>{const q=Aq[x.qi],k=S.nb.find(n=>n.q==q[1]);if(x.ok===false){if(k){k.p=q[2][x.pick];k.m=0}else S.nb.push({q:q[1],o:q[2],a:q[3],e:q[4],t:q[0],p:q[2][x.pick],m:0,note:'',at:TODAY})}else if(x.ok&&k)k.m=1});S.hist.push(items.filter(x=>x.ok!=null).map(x=>[Aq[x.qi][0],x.ok?1:0]));save();E=null;go('result');if(rk(xp())>r0)toast('เลื่อนตำแหน่งเป็น “'+RK[rk(xp())][1]+'” แล้ว')}
