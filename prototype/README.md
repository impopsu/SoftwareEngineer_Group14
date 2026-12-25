# GReady UI prototype

An interactive, responsive prototype for the **Study Plan** and **Notebook** menus. It follows the warm, illustrated, gamified visual direction of the GReady Figma reference and keeps other sidebar entries as integration points for the rest of the app.

Open `index.html` in a modern browser. No build step or package installation is needed. Study progress and plan settings are saved in that browser's local storage. In the Study Plan editor, users choose a subject to see its topics, select topics across subjects, and set estimated hours per topic. They can also add a topic to an existing subject or create a new subject and topic. Each week has its own editable topic list with no item limit; the same topic can be added to multiple weeks, and completion is tracked separately for each occurrence. The user decides how to divide study time across days, with no weekly hours cap. The `gready-study-plan` storage entry includes `examDate`, selected `topicIds`, per-topic `topicHours`, `customTopics`, `scheduleVersion`, and the generated weekly `schedule`, so the host app can read the plan. Older saved plans are regrouped when loaded. The Notebook is a review bank of questions answered incorrectly, not a free-form notes editor. Wrong answers are saved automatically and can be marked as reviewed without removing them. Scroll reveals and the reading progress indicator respect the operating system's reduced-motion preference.

The shared navigation emits `gready:navigate` with `{ detail: { view } }` when a route is not implemented in this prototype, and `gready:view-change` after switching between its two feature pages. The host app can listen for these events to connect its own routes. The study plan accepts `gready:scores-updated` with `{ detail: { scores: [{ topicId, scorePercent }] } }` to replace its sample score data and reprioritize upcoming topics; an empty array activates the no-score fallback.

The quiz module should emit `gready:wrong-answer` on an incorrect answer, with a stable `questionId` so a question is not duplicated:

```js
window.dispatchEvent(new CustomEvent("gready:wrong-answer", {
  detail: {
    questionId: "question-123",
    question: "โจทย์ที่ผู้ใช้ตอบผิด",
    subject: "วิชา",
    topic: "หัวข้อ",
    selectedAnswer: "คำตอบที่ผู้ใช้เลือก",
    correctAnswer: "คำตอบที่ถูก",
    explanation: "คำอธิบายเฉลย",
    attemptedAt: new Date().toISOString(),
  },
}));
```

If the same `questionId` is answered incorrectly again, its existing entry is updated and returned to the unreviewed state. Feature roots are marked with `data-module="study-plan"` and `data-module="notebook"`.