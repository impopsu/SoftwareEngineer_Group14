import scriptUrl from "../gready-foocus-test.js?url";
import { recordResult } from "./results.js";

// The shared practice script is a classic script and expects these host APIs.
const S = { hist: [], nb: [] };
const Q = [];
const SUB = [
  { id: "g", n: "ความสามารถทั่วไป" },
  { id: "e", n: "ภาษาอังกฤษ" },
  { id: "k", n: "ความรู้และลักษณะข้าราชการที่ดี" },
];
const TP = ["อนุกรม", "เหตุผล", "คำศัพท์", "ไวยากรณ์", "จริยธรรม", "การปฏิบัติงานราชการ"]
  .map((n, i) => ({ n, id: "t" + (i + 1), s: SUB[Math.floor(i / 2)].id }));
const daily = { ans: 0, ok: 0 };
const dialog = document.createElement("dialog");
dialog.className = "gr-practice";
document.body.append(dialog);
const root = document.getElementById("practice");
const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

function onPracticeComplete(round) {
  const questions = round.qs.map(index => {
    const [topicId, question, options, correct, explanation] = Q[index];
    const topic = TP.find(t => t.id === topicId);
    return {
      questionId: "practice-" + index, question, topic: topic.n,
      subject: SUB.find(s => s.id === topic.s).n,
      selectedAnswer: options[round.ans[index]] ?? null,
      correctAnswer: options[correct], explanation,
    };
  });
  recordResult({ id: round.t0, type: "ฝึกทำ", topics: TP.map(t => t.n), questions });
  location.assign("?page=results");
}

Object.assign(window, {
  S, Q, SUB, TP, onPracticeComplete,
  TODAY: new Date().toISOString().slice(0, 10),
  allT: () => TP, allQ: () => Q, stats: () => ({}),
  recs: () => TP.slice(0, 3).map(t => ({ t, why: "ฝึกทำโจทย์ 10 ข้อ" })),
  dq: () => daily, xp: () => 0, rk: () => 0, save: () => {},
  shuffle: items => items.sort(() => Math.random() - 0.5),
  esc: escape,
  bar: value => '<progress class="gr-progress" max="100" value="' + value + '"></progress>',
  render: () => { root.innerHTML = window.vPractice(); },
  modal: html => { dialog.innerHTML = html; dialog.showModal(); },
  cm: () => dialog.close(),
  toast: message => { root.insertAdjacentText("afterbegin", message); },
});
const script = document.createElement("script");
script.src = scriptUrl;
script.onload = window.render;
script.onerror = () => { root.textContent = "โหลดคลังข้อสอบไม่สำเร็จ กรุณาลองใหม่"; };
document.head.append(script);
