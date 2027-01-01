import { useState } from "react";
import { Flag, Map, Lock, Check, SquarePen, Target, Layers, Clock } from "lucide-react";

const head = { fontFamily: "Trirong, serif" };
const card = "rounded-3xl border border-[#E7D7C0] bg-[#FEFAF1] p-5";

const blue = "bg-[#E3EDF6] text-[#416B9D]";
const green = "bg-[#DEEAD6] text-[#3F6B45]";

const MISSIONS = [
  { id: "ans", title: "ตอบคำถาม 10 ข้อ", now: 3, goal: 10, Icon: SquarePen, tone: blue },
  { id: "ok", title: "ตอบถูก 5 ข้อ", now: 2, goal: 5, Icon: Target, tone: green },
  { id: "card", title: "ทบทวนแฟลชการ์ด 5 ใบ", now: 0, goal: 5, Icon: Layers, tone: blue },
  { id: "focus", title: "โฟกัสอ่าน 30 นาที", now: 0, goal: 30, Icon: Clock, tone: green },
];

// พิกัดอิงจากภาพดีไซน์ (viewBox 101 540 984 1880) เรียงจากล่างขึ้นบน
const STAGES = [
  { name: "อนุกรม", x: 395, y: 2355 },
  { name: "เหตุผล", x: 661, y: 2165 },
  { name: "คำศัพท์", x: 788, y: 1952 },
  { name: "ไวยากรณ์", x: 582, y: 1739 },
  { name: "จริยธรรม", x: 357, y: 1508 },
  { name: "การปฏิบัติงานราชการ", x: 524, y: 1256 },
  { name: "ยอดเขา ก.พ.", x: 582, y: 733 },
];

// [x, ยอดต้น, ขนาด]
const TREES = [[112,832,1],[548,846,1],[995,930,.7],[462,966,1.05],[900,1010,.8],[362,1066,.95],[808,1105,1],[262,1166,.85],[172,1287,.85],[730,1250,.8],[622,1325,1.15],[1054,1388,.75],[520,1424,1.05],[966,1508,.75],[866,1562,1],[420,1530,.8],[332,1645,.95],[778,1682,1],[232,1744,.85],[680,1790,1.1],[144,1866,.85],[578,1882,1.05],[1024,1966,.75],[490,2002,1.05],[934,2086,.75],[390,2102,.8],[836,2139,1],[302,2222,.95],[738,2240,.9]];

// ตัวละครพิกเซล: [x, y, กว้าง, สูง, สี] บนกรอบ 444 x 510
const HERO = [
  [236,24,94,22,"#344258"],[176,42,178,24,"#344258"],[146,66,236,36,"#344258"],[122,98,286,24,"#344258"],
  [176,46,174,20,"#FEF6E4"],[150,66,230,36,"#FEF6E4"],[132,102,256,20,"#FEF6E4"],[240,78,40,48,"#E3B95F"],
  [146,112,246,28,"#2E4264"],[188,138,168,22,"#2E4264"],
  [118,158,278,60,"#42304A"],[138,214,240,80,"#42304A"],[128,290,254,102,"#42304A"],
  [146,194,224,76,"#E8B997"],[164,260,182,36,"#E8B997"],
  [196,198,22,32,"#241C28"],[290,198,22,32,"#241C28"],[172,234,30,18,"#E39A8C"],[312,234,30,18,"#E39A8C"],[230,246,48,16,"#8A4F45"],
  [68,182,46,44,"#E8B997"],[72,222,34,74,"#FEF6E4"],[100,262,66,66,"#FEF6E4"],[150,296,212,100,"#FEF6E4"],
  [168,294,54,16,"#B38A48"],[300,294,54,16,"#B38A48"],[250,312,18,16,"#C9A45C"],[250,338,18,16,"#C9A45C"],[250,366,18,16,"#C9A45C"],
  [134,356,44,40,"#E3B08C"],[330,356,40,40,"#E3B08C"],
  [174,394,164,34,"#2E3D5C"],[244,396,36,26,"#E3B95F"],[170,424,68,64,"#2E3D5C"],[272,424,68,64,"#2E3D5C"],
  [160,482,78,28,"#1F2430"],[272,482,78,28,"#1F2430"],
];

const pos = (x, y) => ({ left: `${((x - 101) / 984) * 100}%`, top: `${((y - 540) / 1880) * 100}%` });

export default function MissionsPage({ passed = 0, progress = {}, onClaim, onSelectStage }) {
  const [msg, setMsg] = useState("");
  const [claimed, setClaimed] = useState([]);

  return (
    <main className="mx-auto max-w-xl space-y-5 bg-[#F9F1E4] p-4 text-[#263A55]" style={{ fontFamily: "Prompt, sans-serif" }}>
      <header className="flex gap-4 py-2">
        <div className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border border-[#E7D7C0] bg-[#F7E4C6] text-[#9C5F28]"><Flag /></div>
        <div>
          <h1 className="text-2xl font-bold" style={head}>ภารกิจและแผนที่</h1>
          <p className="text-[#55677A]">ทำภารกิจเล็ก ๆ ทุกวัน แล้วเดินขึ้นยอดเขา ก.พ. ไปด้วยกัน</p>
        </div>
      </header>

      <section className={card}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold" style={head}><Flag size={20} />ภารกิจประจำวัน</h2>
          <span className="rounded-full bg-[#F7E4C6] px-3 py-1 text-xs text-[#9C5F28]">รีเซ็ตทุกวัน</span>
        </div>
        <ul className="divide-y divide-[#E7D7C0]">
          {MISSIONS.map(({ id, title, now: initial, goal, Icon, tone }) => {
            const now = progress[id] ?? initial;
            const done = claimed.includes(id);
            const ready = now >= goal && !done;
            return (
              <li key={id} className="flex items-center gap-3 py-4">
                <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={20} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2 text-[15px]">
                    <span className="font-medium">{title}</span>
                    <span className="text-[#55677A]">{now}/{goal}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E7D7C0]" role="progressbar" aria-label={title} aria-valuenow={now} aria-valuemax={goal}>
                    <div className="h-full rounded-full bg-[#416B9D]" style={{ width: `${Math.min(100, (now / goal) * 100)}%` }} />
                  </div>
                </div>
                <button onClick={() => {
                    if (ready) { setClaimed([...claimed, id]); onClaim?.(id); setMsg("รับรางวัลแล้ว"); }
                    else setMsg(done ? "รับรางวัลนี้ไปแล้ว" : `ยังไม่ครบ เหลืออีก ${goal - now}`);
                  }}
                  className={`shrink-0 rounded-xl border h-11 w-[84px] text-[15px] ${ready ? "border-[#416B9D] bg-[#416B9D] text-white" : "border-[#E7D7C0] bg-[#F9F1E4] text-[#55677A]"}`}>
                  {done ? "รับแล้ว" : "รับรางวัล"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={card}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold" style={head}><Map size={20} />แผนที่ภารกิจ</h2>
          <span className="rounded-full bg-[#E3EDF6] px-3 py-1 text-xs text-[#416B9D]">ผ่าน {passed}/{STAGES.length} ด่าน</span>
        </div>
        <div className="relative aspect-[984/1880] overflow-hidden rounded-[18px] border border-[#E7D7C0]">
          <svg viewBox="101 540 984 1880" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#C7D6DB" /><stop offset="1" stopColor="#B7C8B9" />
              </linearGradient>
            </defs>
            <rect x="101" y="540" width="984" height="800" fill="url(#sky)" />
            <path d="M101 1247L340 980 580 604 740 855 760 990 916 824 1085 1106V2420H101Z" fill="#96A699" />
            <path d="M580 604L383 919 490 884 524 927 580 857 619 945H750Z" fill="#F3EEDB" />
            <path d="M101 1590C220 1540 400 1520 530 1630S850 1690 1085 1553V2420H101Z" fill="#849C78" />
            <path d="M101 2015C230 1830 380 1820 520 1950S700 2030 800 2000L1085 1850V2420H101Z" fill="#A0AC7C" />
            <path d="M697 1805C770 1730 910 1735 985 1835S1070 2030 950 2045L865 2058C740 2085 690 2010 685 1950Z" fill="#8DACB1" stroke="#CBD2B3" strokeWidth="18" />
            <g fill="none" stroke="#CBD2B3" strokeWidth="7" strokeLinecap="round" opacity=".8">
              <path d="M178 2060C290 2120 370 2100 413 1997" /><path d="M900 1940Q935 1930 962 1908" /><path d="M192 1475L240 1488" />
            </g>
            <g fill="none" strokeWidth="18">
              <path id="road" d="M395 2320C470 2250 570 2230 661 2165S850 2040 820 1960 730 1830 640 1780 420 1620 370 1540 330 1420 430 1330 640 1200 700 1120 790 950 720 850 640 760 582 733" stroke="#8F9A7E" />
              <use href="#road" stroke="#F8E3A8" strokeDasharray="24 20" />
            </g>
            {TREES.map(([x, y, s]) => (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d="M-10-10L16 36H6L26 74H-4V92H-16V74H-46L-26 36H-36Z" fill="#6E8C70" />
                <path d="M4 4L28 50H18L38 92H10V120H-2V92H-30L-10 50H-20Z" fill="#59776B" />
              </g>
            ))}
            <ellipse cx="395" cy="2355" rx="105" ry="52" fill="#F8E3A8" stroke="#9C5F28" strokeWidth="6" />
            <svg x="320" y="2147" width="133" height="153" viewBox="0 0 444 510" shapeRendering="crispEdges">
              {HERO.map(([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={c} />)}
            </svg>
          </svg>
          {STAGES.map((s, i) => i === 0 ? (
            <button key={s.name}
              onClick={() => {
                setMsg(`เลือกด่าน “${s.name}”`);
                onSelectStage?.(s.name);
              }}
              className="absolute flex h-[43px] -translate-x-1/2 -translate-y-1/2 items-center justify-center whitespace-nowrap px-3 text-[15px] font-medium text-[#48544C]"
              style={pos(s.x, s.y)}>
              {s.name}
            </button>
          ) : (
            <button key={s.name}
              onClick={() => {
                if (i === 1 || i === 2 || i > passed) setMsg(`ด่าน “${s.name}” ยังล็อกอยู่`);
                else { setMsg(`เลือกด่าน “${s.name}”`); onSelectStage?.(s.name); }
              }}
              className="absolute flex h-[43px] -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#A9B1A0] bg-[#F3EFE3] px-3 text-[15px] font-medium text-[#48544C] shadow"
              style={pos(s.x, s.y)}>
              {i === 1 || i === 2 || i >= passed ? <Lock size={15} /> : <Check size={15} />}
              {s.name}
            </button>
          ))}
        </div>
      </section>
      {msg && (
        <button role="status" onClick={() => setMsg("")} className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm rounded-xl bg-[#263A55] px-4 py-3 text-sm text-white shadow-lg">
          {msg}
        </button>
      )}
    </main>
  );
}
