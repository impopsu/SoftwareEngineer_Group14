import { useState } from "react";
import { Award, Lock, NotebookText, MountainSnow } from "lucide-react";

const head = { fontFamily: "Trirong, serif" };

const BADGES = ["อ่านครบ 1 ชม.", "อ่านครบ 2 ชม.", "อ่านครบ 3 ชม.", "สะสมครบ 10 ชม.", "นักพิชิตยอดเขา", "นักเดินทาง", "เที่ยวรอบโลก", "ยอดเขาสามลูก"];

export default function AchievementsPage({ unlocked = [], trips = [], onStartFocus }) {
  const [msg, setMsg] = useState("");
  return (
    <main className="mx-auto max-w-xl space-y-5 bg-[#F9F1E4] p-4 text-[#263A55]" style={{ fontFamily: "Prompt, sans-serif" }}>
      <header className="flex gap-4 py-2">
        <div className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border border-[#E7D7C0] bg-[#F7E4C6] text-[#9C5F28]"><Award /></div>
        <div>
          <h1 className="text-2xl font-bold" style={head}>สมุดความสำเร็จ</h1>
          <p className="text-[#55677A]">เปิดดูทุกการเดินทางที่ตั้งใจทำสำเร็จ</p>
        </div>
      </header>

      {/* กรอบปกสมุด */}
      <div className="rounded-[22px] border-b-[7px] border-[#5B4130] bg-[#835E44] p-[7px] shadow-xl">
        <div className="rounded-[17px] bg-[#72523D] p-[6px]">
        <div className="rounded-xl bg-[#FEFAF1] p-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xl font-bold" style={head}><Award size={20} />เหรียญตราของฉัน</h2>
            <span className="shrink-0 rounded-full bg-[#F7E4C6] px-3 py-1 text-xs text-[#9C5F28]">
              ปลดล็อก {BADGES.filter((b) => unlocked.includes(b)).length}/{BADGES.length}
            </span>
          </div>

          <ul className="grid grid-cols-2 gap-3">
            {BADGES.map((name) => {
              const open = unlocked.includes(name);
              return (
                <li key={name}>
                  <button onClick={() => setMsg(open ? `ได้รับเหรียญ “${name}” แล้ว` : `เหรียญ “${name}” ยังล็อกอยู่`)}
                    className="flex w-full flex-col items-center gap-2 rounded-2xl border border-[#E7D7C0] p-3 text-center">
                  <div className={`grid h-12 w-12 place-items-center rounded-full border-2 ${open ? "border-[#D9A24E] bg-[#F7E4C6] text-[#9C5F28]" : "border-[#E7D7C0] bg-[#F9F1E4] text-[#55677A]"}`}>
                    {open ? <Award /> : <Lock />}
                  </div>
                  <span className="text-sm">{name}</span>
                  <span className="rounded-full bg-[#F9F1E4] px-3 py-1 text-xs text-[#55677A]">{open ? "ได้รับแล้ว" : "ล็อก"}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <h2 className="mt-8 flex items-center gap-2 text-xl font-bold" style={head}><NotebookText size={20} />บันทึกการเดินทาง</h2>

          {trips.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <MountainSnow size={40} className="-translate-x-[70px]" />
              <h3 className="text-lg font-bold" style={head}>ยังไม่มีการเดินทาง</h3>
              <p className="text-[#55677A]">เริ่มด้วยเวลาอ่านสั้น ๆ ก็ได้</p>
              <button onClick={() => (onStartFocus ? onStartFocus() : setMsg("ยังไม่ได้เชื่อมกับหน้าโฟกัส"))} className="rounded-xl bg-[#416B9D] px-6 py-3 text-sm font-medium text-white">ตั้งเป้าหมายโฟกัส</button>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#E7D7C0]">
              {trips.map((t) => (
                <li key={t.id} className="flex justify-between py-3 text-sm">
                  <span>{t.title}</span><span className="text-[#55677A]">{t.date}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        </div>
      </div>
      {msg && (
        <button role="status" onClick={() => setMsg("")} className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm rounded-xl bg-[#263A55] px-4 py-3 text-sm text-white shadow-lg">
          {msg}
        </button>
      )}
    </main>
  );
}
