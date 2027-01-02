import examRounds from "./examRounds.json";
import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "gready_exam_roadmap_v1";

// ค่าเริ่มต้นวันสอบเป้าหมาย: 16 กุมภาพันธ์ 2570 (พ.ศ. 2570 = ค.ศ. 2027)
const DEFAULT_EXAM_DATE =
  examRounds?.defaultExamDate || "2027-02-16T00:00:00+07:00";

const ROADMAP_STEPS = Array.isArray(examRounds?.steps) ? examRounds.steps : [];
const EXAM_PARTS = Array.isArray(examRounds?.parts) ? examRounds.parts : [];
const UPDATED_AT = examRounds?.updatedAt || "";

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

function formatThaiDate(isoString) {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "16 กุมภาพันธ์ 2570";
    const day = d.getDate();
    const month = THAI_MONTHS[d.getMonth()] ?? "";
    const buddhistYear = d.getFullYear() + 543;
    return `${day} ${month} ${buddhistYear}`;
  } catch {
    return "16 กุมภาพันธ์ 2570";
  }
}

function toDateInputValue(isoString) {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "2027-02-16";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return "2027-02-16";
  }
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function calcCountdown(targetIso, nowMs) {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function pad2(num) {
  return String(num).padStart(2, "0");
}

function PixelMascot() {
  return (
    <svg
      viewBox="0 0 24 28"
      className="h-14 w-12 shrink-0 select-none animate-bounce"
      style={{ animationDuration: "2.2s" }}
      aria-hidden="true"
    >
      {/* หมวกข้าราชการสีขาว */}
      <rect x="6" y="1" width="12" height="3" fill="#ffffff" stroke="#3c3228" strokeWidth="1" />
      <rect x="5" y="4" width="14" height="2" fill="#f3ebd8" stroke="#3c3228" strokeWidth="1" />
      {/* ใบหน้า */}
      <rect x="7" y="6" width="10" height="7" rx="1" fill="#f6d5b0" stroke="#3c3228" strokeWidth="1" />
      <rect x="9" y="8" width="1.5" height="2" fill="#2d241c" />
      <rect x="13.5" y="8" width="1.5" height="2" fill="#2d241c" />
      <rect x="11" y="11" width="2" height="1" fill="#b86b52" />
      {/* เสื้อเครื่องแบบ */}
      <rect x="6" y="13" width="12" height="8" fill="#ffffff" stroke="#3c3228" strokeWidth="1" />
      <rect x="11" y="13" width="2" height="8" fill="#2c3e55" />
      {/* แขนขยับโบกทักทาย */}
      <g style={{ transformOrigin: "20px 15px", animation: "mascotWave 1.4s ease-in-out infinite" }}>
        <rect x="18" y="11" width="3" height="6" fill="#ffffff" stroke="#3c3228" strokeWidth="1" />
      </g>
      <rect x="3" y="14" width="3" height="5" fill="#ffffff" stroke="#3c3228" strokeWidth="1" />
      {/* กางเกง */}
      <rect x="7" y="21" width="4" height="5" fill="#2c3e55" stroke="#3c3228" strokeWidth="1" />
      <rect x="13" y="21" width="4" height="5" fill="#2c3e55" stroke="#3c3228" strokeWidth="1" />
    </svg>
  );
}

export default function App({ onNavigate }) {
  const saved = useMemo(() => loadSavedState(), []);

  const [examDateIso, setExamDateIso] = useState(
    saved?.examDateIso || DEFAULT_EXAM_DATE
  );
  const [completedMap, setCompletedMap] = useState(() => {
    if (saved?.completedMap && typeof saved.completedMap === "object") {
      return saved.completedMap;
    }
    const initial = {};
    for (const step of ROADMAP_STEPS) {
      initial[step.id] = Boolean(step.defaultDone);
    }
    return initial;
  });
  const [reminderSaved, setReminderSaved] = useState(Boolean(saved?.reminderSaved));
  const [reminderToast, setReminderToast] = useState("");
  const [partsOpen, setPartsOpen] = useState(Boolean(saved?.partsOpen));
  const [selectedAgencyUrl, setSelectedAgencyUrl] = useState({});
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [draftDate, setDraftDate] = useState(() =>
    toDateInputValue(saved?.examDateIso || DEFAULT_EXAM_DATE)
  );
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [studyHoursDone] = useState(() =>
    typeof saved?.studyHoursDone === "number" ? saved.studyHoursDone : 0
  );
  const studyHoursGoal = 7;

  // นับถอยหลังแบบเรียลไทม์ทุก 1 วินาที
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // บันทึกสถานะลง localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          examDateIso,
          completedMap,
          reminderSaved,
          partsOpen,
        })
      );
    } catch {
      // ข้ามกรณี storage เต็มหรือถูกบล็อก
    }
  }, [examDateIso, completedMap, reminderSaved, partsOpen]);

  const countdown = useMemo(
    () => calcCountdown(examDateIso, nowMs),
    [examDateIso, nowMs]
  );

  const completedCount = ROADMAP_STEPS.filter(
    (step) => Boolean(completedMap[step.id])
  ).length;
  const progressPercent = ROADMAP_STEPS.length
    ? Math.round((completedCount / ROADMAP_STEPS.length) * 100)
    : 0;

  // หาลำดับขั้นตอนปัจจุบัน (ขั้นตอนแรกที่ยังไม่เสร็จ)
  const currentStepId = useMemo(() => {
    const nextUnfinished = ROADMAP_STEPS.find((step) => !completedMap[step.id]);
    return nextUnfinished ? nextUnfinished.id : null;
  }, [completedMap]);

  const formattedTargetDate = formatThaiDate(examDateIso);

  function toggleStep(stepId) {
    setCompletedMap((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  }

  function handleSaveExamDate(e) {
    e.preventDefault();
    if (!draftDate) return;
    const nextIso = `${draftDate}T00:00:00+07:00`;
    setExamDateIso(nextIso);
    setIsEditingDate(false);
    setReminderToast(`อัปเดตวันสอบเป้าหมายเป็น ${formatThaiDate(nextIso)} แล้ว`);
  }

  function handleSaveReminder() {
    setReminderSaved(true);
    setReminderToast(
      `บันทึกการแจ้งเตือนวันสอบ ${formattedTargetDate} (ล่วงหน้า 7 และ 1 วัน) แล้ว`
    );
  }

  function handleCancelReminder() {
    setReminderSaved(false);
    setReminderToast("ยกเลิกการแจ้งเตือนวันสอบแล้ว");
  }

  return (
    <div className="min-h-screen bg-[#faf2e4] px-4 py-7 text-[#3f3327] sm:px-6">
      <style>{`
        @keyframes mascotWave {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-18deg); }
        }
      `}</style>
      <div className="mx-auto max-w-6xl">
        {/* ส่วนหัวเส้นทางสอบ */}
        <header className="mb-5 flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#ebd7b7] bg-[#f7e5c6] text-[#9b6229]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
              <path d="M9 4v13.5M15 6.5V20" />
            </svg>
          </div>
          <div>
            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-[#33281e]">
              เส้นทางสอบ
            </h1>
            <p className="text-sm text-[#786755]">
              เช็กแต่ละขั้นให้พร้อม ตั้งแต่เตรียมตัวจนถึงวันประกาศผล
              {UPDATED_AT ? ` · อัปเดตข้อมูล ${UPDATED_AT}` : ""}
            </p>
          </div>
        </header>

        {/* แถบแจ้งเตือนต้นแบบ */}
        <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#ebd5b4] bg-[#fde9c9] px-4 py-3 text-sm text-[#5c3e1e]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#8c5d2c] text-xs font-bold">
            i
          </span>
          <span className="font-semibold">GReady ไม่ใช่ระบบสมัครสอบ</span>
        </div>

        {/* การ์ดนับถอยหลังวันสอบ */}
        <section className="relative mb-6 overflow-hidden rounded-[24px] border border-[#ebd2ae] bg-gradient-to-br from-[#fce3bd] via-[#fae0b8] to-[#f7d8ab] px-6 py-6 shadow-[0_10px_24px_rgba(130,92,46,0.06)]">
          {/* วงแหวนตกแต่งมุมขวาบน */}
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border-[22px] border-[#f4cb92]/65"
            aria-hidden="true"
          />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-lg font-bold text-[#33281e]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5 text-[#4a3928]"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2.5" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                <span>นับถอยหลังวันสอบ</span>
              </div>
              <p className="mt-1 text-sm text-[#63513e]">
                ยังมีเวลา ค่อย ๆ เตรียมตัวนะ · {formattedTargetDate}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setDraftDate(toDateInputValue(examDateIso));
                setIsEditingDate((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3c79e] bg-[#fff8ed]/90 px-3.5 py-2 text-sm font-medium text-[#5f4324] transition hover:bg-white"
            >
              <span>✎</span>
              <span>ตั้งวันสอบ</span>
            </button>
          </div>

          {isEditingDate && (
            <form
              onSubmit={handleSaveExamDate}
              className="relative mt-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#e5c9a0] bg-[#fff9f0] p-3"
            >
              <label
                htmlFor="exam-target-date"
                className="text-sm font-medium text-[#4d3c2b]"
              >
                เลือกวันสอบเป้าหมาย:
              </label>
              <input
                id="exam-target-date"
                type="date"
                value={draftDate}
                onChange={(e) => setDraftDate(e.target.value)}
                className="rounded-xl border border-[#dcc39e] bg-white px-3 py-1.5 text-sm text-[#3b2f23]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#276fb3] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[#1f5c96]"
              >
                บันทึกวันสอบ
              </button>
              <button
                type="button"
                onClick={() => setIsEditingDate(false)}
                className="rounded-xl border border-[#e0cbb0] bg-white px-3 py-1.5 text-sm text-[#63513e] hover:bg-[#faf2e4]"
              >
                ยกเลิก
              </button>
            </form>
          )}

          {/* ช่องตัวเลขนับถอยหลัง 4 กล่อง */}
          <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              { value: String(countdown.days), label: "วัน" },
              { value: pad2(countdown.hours), label: "ชม." },
              { value: pad2(countdown.minutes), label: "นาที" },
              { value: pad2(countdown.seconds), label: "วินาที" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#ebd7b8] bg-[#fffdf9] px-4 py-4 text-center shadow-[0_2px_8px_rgba(120,86,44,0.04)]"
              >
                <div className="text-[32px] font-bold leading-none text-[#2f251b]">
                  {item.value}
                </div>
                <div className="mt-2 text-xs text-[#7b6956]">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* พื้นที่หลัก: ไทม์ไลน์ 5 ขั้นตอน (ซ้าย) + การ์ดสรุปสถิติ (ขวา) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
          <div className="space-y-4">
            {ROADMAP_STEPS.map((step, idx) => {
              const isDone = Boolean(completedMap[step.id]);
              const isCurrent = !isDone && currentStepId === step.id;
              const isLast = idx === ROADMAP_STEPS.length - 1;
              const periodText =
                step.period === "TARGET_DATE"
                  ? `วันเป้าหมายของฉัน: ${formattedTargetDate}`
                  : `ช่วงวันที่: ${step.period}`;
              const noticeUrl = step.pdfUrl || step.officialUrl;

              return (
                <div key={step.id} className="relative flex items-start gap-4">
                  {/* เส้นเชื่อมไทม์ไลน์ด้านซ้าย */}
                  {!isLast && (
                    <div
                      className="pointer-events-none absolute left-[17px] top-10 h-[calc(100%+4px)] w-[1.5px] bg-[#e6d5b8]"
                      aria-hidden="true"
                    />
                  )}

                  {/* ไอคอนวงกลมสถานะ */}
                  <div
                    className={`relative z-10 mt-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm ${
                      isDone
                        ? "border-emerald-300 bg-emerald-50 text-emerald-600"
                        : isCurrent
                          ? "border-[#e3be8d] bg-[#fae3be] text-[#9b5f25]"
                          : "border-[#e5d4b7] bg-[#fffaf1] text-[#8d7b67]"
                    }`}
                  >
                    {isDone ? "✓" : isCurrent ? "◎" : "🔒"}
                  </div>

                  {/* การ์ดแต่ละขั้นตอน */}
                  <article
                    className={`relative flex-1 rounded-[22px] border px-6 py-5 shadow-[0_6px_18px_rgba(116,86,52,0.04)] transition ${
                      isCurrent
                        ? "border-[#e7c596] bg-[#fce3bd]"
                        : "border-[#ebd9bc] bg-[#fffdf8]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isDone
                                ? "bg-emerald-100 text-emerald-700"
                                : isCurrent
                                  ? "bg-[#f3d1a1] text-[#7c4d20]"
                                  : "bg-[#f2e7d5] text-[#7b6956]"
                            }`}
                          >
                            {isDone
                              ? "✓ เสร็จแล้ว"
                              : isCurrent
                                ? "◎ ปัจจุบัน"
                                : "🔒 ยังไม่ถึง"}
                          </span>
                        </div>

                        <h3 className="mt-2 text-lg font-bold text-[#2f251b]">
                          {step.order}. {step.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#6b5a48]">
                          {periodText}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#3f3327]">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleStep(step.id)}
                              className="h-4 w-4 rounded border-[#cbb596] text-[#276fb3] focus:ring-[#276fb3]"
                            />
                            <span>ทำขั้นตอนนี้แล้ว</span>
                          </label>

                          {noticeUrl && (
                            <a
                              href={noticeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#276fb3] underline underline-offset-4 hover:text-[#1b538a]"
                            >
                              <span>ดูประกาศทางการ</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* มาสคอตและวงแหวนความคืบหน้าขยับตามขั้นตอนปัจจุบัน */}
                      {isCurrent && (
                        <div className="hidden items-center gap-3 sm:flex">
                          <PixelMascot />
                          <div className="flex flex-col items-center">
                            <div
                              className="flex h-14 w-14 items-center justify-center rounded-full p-1"
                              style={{
                                background: `conic-gradient(#7c4d20 ${progressPercent * 3.6}deg, #ead8bc 0deg)`,
                              }}
                            >
                              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#fce8c8] text-xs font-bold text-[#4a3520]">
                                {progressPercent}%
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* คอลัมน์ขวา: สรุปสถิติและแผนเตรียมสอบ */}
          <aside className="space-y-4">
            <div className="rounded-[22px] border border-[#ebd9bc] bg-[#fffdf8] p-5 shadow-[0_6px_18px_rgba(116,86,52,0.04)]">
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f8ebd6] text-sm text-[#6d5234]"
                  aria-hidden="true"
                >
                  📊
                </span>
                <h2 className="text-lg font-bold leading-snug text-[#33281e]">
                  สรุปสถิติและแผนเตรียมสอบ
                </h2>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5c4c3c]">เส้นทางรวม</span>
                  <span className="font-semibold text-[#33281e]">
                    {progressPercent}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#ebd9bc]">
                  <div
                    className="h-full rounded-full bg-[#276fb3] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 border-t border-[#f2e5d0] pt-4">
                <div className="text-sm font-medium text-[#5c4c3c]">
                  ความแม่นยำสะสม
                </div>
                <div className="mt-1 text-base font-bold text-[#33281e]">
                  2/3 · 67%
                </div>
              </div>

              <div className="mt-4 border-t border-[#f2e5d0] pt-4">
                <div className="text-sm font-medium text-[#5c4c3c]">
                  หัวข้อที่ควรพัฒนา
                </div>
                <div className="mt-1 text-sm font-semibold text-[#3f3327]">
                  ไวยากรณ์
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof onNavigate === "function") {
                      onNavigate("practice", { topic: "ไวยากรณ์" });
                    } else {
                      setReminderToast(
                        "กำลังเชื่อมต่อไปยังหน้าฝึกหัวข้อ: ไวยากรณ์"
                      );
                    }
                  }}
                  className="mt-2.5 inline-flex h-9 w-fit items-center justify-center rounded-xl border border-[#e7d6ba] bg-[#e9f0f4] px-3.5 text-xs font-semibold text-[#23639c] transition hover:bg-[#dce8ef]"
                >
                  ฝึกหัวข้อนี้
                </button>
              </div>

              <div className="mt-4 border-t border-[#f2e5d0] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof onNavigate === "function") {
                      onNavigate("study-plan");
                    } else {
                      setReminderToast(
                        "กำลังเชื่อมต่อไปยังหน้าแผนอ่านสัปดาห์แรก"
                      );
                    }
                  }}
                  className="group block w-full text-left"
                >
                  <div className="text-sm font-bold text-[#33281e] transition group-hover:text-[#276fb3]">
                    แผนอ่านสัปดาห์แรก
                  </div>
                  <div className="mt-1 text-xs text-[#6b5a48]">
                    อ่านแล้ว {studyHoursDone} ชม. / {studyHoursGoal} ชม.
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#ead9bd]">
                    <div
                      className="h-full rounded-full bg-[#276fb3] transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.round((studyHoursDone / studyHoursGoal) * 100))}%`,
                      }}
                    />
                  </div>
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* การ์ดกำหนดการสำคัญ */}
        <section className="mt-6 rounded-[22px] border border-[#ebd9bc] bg-[#fffdf8] px-6 py-5 shadow-[0_6px_18px_rgba(116,86,52,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-lg font-bold text-[#33281e]">
              <span aria-hidden="true">🔔</span>
              <span>กำหนดการสำคัญ</span>
            </div>
          </div>

          <p className="mt-2 text-sm text-[#6b5a48]">
            ตั้งเตือนวันสอบ {formattedTargetDate} เมื่อเหลือ 7 และ 1 วัน เฉพาะในเว็บนี้
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:max-w-md">
            <button
              type="button"
              onClick={handleSaveReminder}
              className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white transition ${
                reminderSaved
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#276fb3] hover:bg-[#1f5c96]"
              }`}
            >
              <span>🔔</span>
              <span>{reminderSaved ? "บันทึกเตือนแล้ว" : "บันทึกเตือน"}</span>
            </button>

            <button
              type="button"
              onClick={handleCancelReminder}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#e3d0b3] bg-[#fffaf2] px-3 text-sm font-medium text-[#5c4835] transition hover:bg-[#f7ebd7]"
            >
              <span>ยกเลิกเตือน</span>
            </button>
          </div>

          {reminderToast && (
            <p
              className="mt-3 text-xs font-medium text-[#276fb3]"
              role="status"
              aria-live="polite"
            >
              {reminderToast}
            </p>
          )}
        </section>

        {/* กล่องพับเก็บ: ข้อมูลรายภาค ก ข ค */}
        <section className="mt-4 rounded-[22px] border border-[#ebd9bc] bg-[#fffdf8] shadow-[0_6px_18px_rgba(116,86,52,0.04)]">
          <button
            type="button"
            onClick={() => setPartsOpen((prev) => !prev)}
            aria-expanded={partsOpen}
            className="flex w-full items-center justify-between px-6 py-4 text-left text-lg font-bold text-[#33281e] transition hover:bg-[#fdf7ec] rounded-[22px]"
          >
            <span className="flex items-center gap-2">
              <span className="text-xs text-[#6b5a48]" aria-hidden="true">
                {partsOpen ? "▼" : "▶"}
              </span>
              <span>ข้อมูลรายภาค ก ข ค</span>
            </span>
            <span className="text-xs font-medium text-[#7b6956]">
              {partsOpen ? "ซ่อนรายละเอียด" : "ดูรายละเอียด"}
            </span>
          </button>

          {partsOpen && (
            <div className="border-t border-[#efe2cc] px-6 pb-5 pt-3">
              <div className="divide-y divide-[#efe2cc]">
                {EXAM_PARTS.map((part) => {
                  const agencies = Array.isArray(part.agencies)
                    ? part.agencies
                    : [];
                  const activeUrl =
                    selectedAgencyUrl[part.id] ||
                    agencies[0]?.url ||
                    part.url;

                  return (
                    <div key={part.id} className="py-4 first:pt-2 last:pb-1">
                      <h3 className="text-base font-bold text-[#33281e]">
                        {part.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#5c4c3c]">
                        คุณสมบัติ: {part.qualification}
                      </p>
                      <p className="mt-0.5 text-sm text-[#5c4c3c]">
                        ค่าธรรมเนียม: {part.fee}
                      </p>

                      {agencies.length > 0 && (
                        <div className="mt-2.5">
                          <label
                            htmlFor={`agency-${part.id}`}
                            className="sr-only"
                          >
                            เลือกหน่วยงานสำหรับ {part.title}
                          </label>
                          <select
                            id={`agency-${part.id}`}
                            value={activeUrl}
                            onChange={(e) =>
                              setSelectedAgencyUrl((prev) => ({
                                ...prev,
                                [part.id]: e.target.value,
                              }))
                            }
                            className="rounded-xl border border-[#dcc39e] bg-[#fffaf2] px-3 py-1.5 text-sm text-[#3f3327]"
                          >
                            {agencies.map((agency, i) => (
                              <option
                                key={`${part.id}-${agency.name}-${i}`}
                                value={agency.url}
                              >
                                {agency.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {activeUrl && (
                        <a
                          href={activeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2.5 inline-flex items-center gap-1 text-sm font-medium text-[#276fb3] underline underline-offset-4 hover:text-[#1b538a]"
                        >
                          <span>ดูประกาศทางการ</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}