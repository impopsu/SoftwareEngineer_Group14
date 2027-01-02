import { Award, ChartColumn, Lock, Sparkles, Trophy } from "lucide-react";
import village from "./prototype/study-village.svg";

const ranks = [
  { name: "ผู้เริ่มต้น", xp: 0 },
  { name: "ปฏิบัติการ", xp: 60 },
  { name: "ชำนาญการ", xp: 200 },
  { name: "ชำนาญการพิเศษ", xp: 500 },
  { name: "เชี่ยวชาญ", xp: 1000 },
  { name: "ทรงคุณวุฒิ", xp: 2000 },
];

const examples = [
  { name: "ต้น", xp: 720 },
  { name: "นิว", xp: 410 },
  { name: "ฟ้า", xp: 260 },
  { name: "บีม", xp: 90 },
  { name: "มะปราง", xp: 35 },
];

function Progress({ percent, dark = false }) {
  return (
    <div role="progressbar" aria-label="ความคืบหน้า" aria-valuenow={Math.round(percent)}
      className={dark ? "h-1.5 rounded-full bg-white/25" : "h-2 rounded-full bg-[#ead7bc]"}>
      <div className="h-full rounded-full" style={{
        background: dark ? "#ffda87" : "var(--blue)", width: percent + "%",
      }} />
    </div>
  );
}

export default function RankPage({ xp = 0, name = "เมย์", leaders = examples }) {
  const level = ranks.filter(rank => rank.xp <= xp).length;
  const current = ranks[level - 1];
  const next = ranks[level];
  const percent = next ? 100 * (xp - current.xp) / (next.xp - current.xp) : 100;
  const user = { name, xp };
  const table = [...leaders, user].sort((a, b) => b.xp - a.xp);

  return (
    <div className="grid gap-5">
      <section aria-label="หมู่บ้านข้าราชการน้อย"
        className="relative isolate flex min-h-[310px] flex-col items-start justify-between gap-4 overflow-hidden rounded-[20px] bg-[#19394e] p-5 text-[#fff8df] shadow-sm sm:min-h-[280px] sm:px-8 sm:py-6">
        <img src={village} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102c43e6] via-[#16345055] to-transparent" />
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#142e44b8] px-3 py-1.5 text-xs font-medium">
            <Sparkles size={15} /> จุดพักใจของนักเตรียมสอบ
          </span>
          <h2 className="mt-2 text-[clamp(1.55rem,4vw,2.5rem)] leading-snug font-bold drop-shadow-md"
            style={{ fontFamily: "Trirong, serif" }}>หมู่บ้านข้าราชการน้อย</h2>
          <p className="mt-1 text-sm drop-shadow-md">เตรียมสอบ ก.พ. ทีละก้าว อย่างใจเย็น</p>
        </div>
        <div className="w-full max-w-[280px] rounded-2xl border border-white/35 bg-[#142e44ed] px-4 py-3 shadow-md">
          <div className="flex items-center gap-2">
            <Award size={36} className="rounded-xl bg-white/15 p-2 text-[#ffda87]" />
            <div>
              <p className="text-xs text-[#ffdf9f]">ตำแหน่งปัจจุบัน</p>
              <strong>{current.name}</strong>
            </div>
            <span className="ml-auto shrink-0 rounded-full bg-[#ffdf9f] px-2 py-1 text-xs font-medium text-[#573709]">เลเวล {level}</span>
          </div>
          <div className="mt-2 mb-1 flex justify-between text-xs">
            <span>{xp.toLocaleString()} XP</span>
            {next && <span>{next.xp.toLocaleString()} XP</span>}
          </div>
          <Progress dark percent={next ? 100 * xp / next.xp : 100} />
        </div>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="gr-card">
          <h2 className="gr-heading"><Award size={20} /> บันไดตำแหน่ง</h2>
          <p className="mt-4 mb-2">{next ? "อีก " + (next.xp - xp).toLocaleString() + " XP จะเลื่อนเป็น " + next.name : "ถึงตำแหน่งสูงสุดแล้ว"}</p>
          <Progress percent={percent} />
          <ol className="mt-4 grid gap-2">
            {ranks.map(rank => (
              <li key={rank.name} aria-current={rank === current ? "step" : undefined}
                className="flex items-center gap-2 rounded-xl px-3 py-2"
                style={{ background: rank === current ? "#f9e3c2" : "var(--sand)" }}>
                {rank.xp > xp ? <Lock size={16} /> : <Trophy size={16} />}
                {rank.name}
                <span className="ml-auto shrink-0">{rank.xp.toLocaleString()} XP</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="gr-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="gr-heading"><ChartColumn size={20} /> ตารางอันดับ</h2>
            {leaders === examples && <span className="gr-pill">ข้อมูลตัวอย่าง</span>}
          </div>
          <table className="mt-4 w-full text-left">
            <thead>
              <tr className="border-b border-[var(--line)]">
                <th className="px-2 py-2">อันดับ</th>
                <th className="px-2 py-2">ชื่อ</th>
                <th className="px-2 py-2 text-right">XP</th>
              </tr>
            </thead>
            <tbody>
              {table.map((row, index) => (
                <tr key={index} className="border-b border-[var(--line)]"
                  style={row === user ? { background: "var(--sky)", fontWeight: 600 } : undefined}>
                  <td className="px-2 py-2">{table.findIndex(entry => entry.xp === row.xp) + 1}</td>
                  <td className="px-2 py-2 break-all">{row.name}{row === user && " (คุณ)"}</td>
                  <td className="px-2 py-2 text-right">{row.xp.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
