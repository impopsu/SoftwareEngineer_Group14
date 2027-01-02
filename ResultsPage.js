import { useState } from "react";
import { ChartNoAxesColumn, Check, NotebookText, Target, Trophy, X } from "lucide-react";

const filters = ["ทั้งหมด", "ตอบผิด", "ไม่ได้ตอบ"];

function status(item) {
  if (item.selectedAnswer == null) return "ไม่ได้ตอบ";
  return item.selectedAnswer === item.correctAnswer ? "ตอบถูก" : "ตอบผิด";
}

function TopicAnalysis({ questions, allTopics = [] }) {
  const topics = new Map();
  for (const item of questions) {
    const topic = topics.get(item.topic) ?? { name: item.topic, correct: 0, total: 0 };
    topic.total++;
    if (status(item) === "ตอบถูก") topic.correct++;
    topics.set(item.topic, topic);
  }
  const scores = Array.from(topics.values(), topic => ({
    ...topic, percent: Math.round(100 * topic.correct / topic.total),
  })).sort((a, b) => b.percent - a.percent);
  const weakest = scores.at(-1);
  return (
    <section className="gr-card">
      <h2 className="gr-heading"><Target size={20}/> วิเคราะห์รายหัวข้อ</h2>
      {scores.map(topic => (
        <div className="mt-4" key={topic.name}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{topic.name}</span>
            <span className="text-sm">
              {topic.percent < 60 && <span className="gr-pill mr-2">อ่อน</span>}
              {topic.correct}/{topic.total} · {topic.percent}%
            </span>
          </div>
          <progress className="gr-progress" aria-label={topic.name} max="100" value={topic.percent}/>
        </div>
      ))}
      {allTopics.filter(name => !topics.has(name)).map(name => (
        <div key={name} className="mt-3 flex flex-wrap justify-between gap-2">
          <span>{name}</span>
          <span className="text-sm text-[var(--muted)]">ข้อมูลยังน้อยเกินสรุป</span>
        </div>
      ))}
      <p className="mt-5 text-[var(--muted)]">
        {scores[0].percent >= 60 && <>จุดแข็ง <b>{scores[0].name}</b></>}
        {weakest.percent < 60 && <> {scores[0].percent >= 60 && " · "}หัวข้อที่ควรฝึกเพิ่ม <b>{weakest.name}</b></>}
      </p>
    </section>
  );
}

function Review({ questions }) {
  const [filter, setFilter] = useState(filters[0]);
  const visible = questions.filter(item => filter === filters[0] || status(item) === filter);
  return (
    <section className="gr-card mt-5">
      <h2 className="gr-heading"><NotebookText size={20}/> ทบทวนเฉลยรายข้อ</h2>
      <div role="group" aria-label="ตัวกรองเฉลย" className="gr-filters">
        {filters.map(label => (
          <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      {!visible.length && <p className="py-6 text-center">ไม่มีข้อที่ตรงกับตัวกรองนี้</p>}
      {visible.map(item => {
        const result = status(item);
        return (
          <article className="gr-answer" key={item.questionId}>
            <span className={result === "ตอบถูก" ? "gr-pill gr-correct" : "gr-pill"}>
              {result === "ตอบถูก" ? <Check size={14}/> : <X size={14}/>} {result}
            </span>
            <h3 className="my-2 font-semibold">{item.question}</h3>
            <p className="text-[var(--muted)]">คำตอบของคุณ {item.selectedAnswer ?? "ไม่ได้ตอบ"} · เฉลย {item.correctAnswer}</p>
            <p className="mt-1 whitespace-pre-line">{item.explanation?.trim() || "ยังไม่มีคำอธิบาย"}</p>
          </article>
        );
      })}
    </section>
  );
}

export default function ResultsPage({ attempt }) {
  if (!attempt?.questions.length) {
    return (
      <section className="gr-card flex flex-col items-center gap-3 text-center">
        <span className="gr-icon"><ChartNoAxesColumn/></span>
        <h2 className="gr-heading">ยังไม่มีผลคะแนน</h2>
        <p>ลองทำชุดแรกก่อน แล้วกลับมาดูว่าหัวข้อไหนทำได้ดี</p>
        <a className="gr-button" href="?page=practice">เริ่มฝึกทำ</a>
      </section>
    );
  }
  const { questions, type } = attempt;
  const correct = questions.filter(item => status(item) === "ตอบถูก").length;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
        <section className="gr-card gr-score">
          <h2 className="gr-heading"><Trophy size={20}/> คะแนนชุดล่าสุด</h2>
          <p className="mt-4 text-2xl font-bold text-[var(--muted)]">
            <strong className="text-5xl text-[var(--blue)]">{correct}</strong> / {questions.length}
          </p>
          <p className="my-3">{Math.round(100 * correct / questions.length)}% · {type}</p>
          <div className="flex flex-wrap gap-2">
            <a className="gr-button" href="?page=practice">ฝึกต่อ</a>
            <a className="gr-button gr-secondary" href="/prototype/index.html?view=notes">เปิดสมุดบันทึก</a>
          </div>
        </section>
        <TopicAnalysis questions={questions} allTopics={attempt.topics}/>
      </div>
      <Review questions={questions}/>
    </>
  );
}
