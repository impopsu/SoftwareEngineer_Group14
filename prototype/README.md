# GReady UI prototype

An interactive, responsive prototype for the **Study Plan** and **Notebook** menus. It follows the warm, illustrated, gamified visual direction of the GReady Figma reference and keeps other sidebar entries as integration points for the rest of the app.

Open `index.html` in a modern browser. No build step or package installation is needed. Study progress and plan settings are saved in that browser's local storage. The Study Plan has no exam-date setting: a new plan starts with one week, and users can add more weeks as needed. Users navigate one week at a time and add topics directly to it using subject filters or search. A topic can be added repeatedly to one or more weeks, and custom topics can be created and assigned from the same editor. Topic-hour estimates are per topic, reused for each occurrence, and do not limit the number of hours planned per week. The main Study Plan view displays these assignments and tracks completion per occurrence. The `gready-study-plan` storage entry includes `weekCount`, assigned `topicIds`, per-topic `topicHours`, `customTopics`, `scheduleVersion` (currently 6), and the weekly `schedule` with stable `occurrenceIds`, so the host app can read the plan. Older saved plans are migrated when loaded. The Notebook is a review bank of questions answered incorrectly, not a free-form notes editor. Wrong answers are saved automatically and can be marked as reviewed without removing them. Scroll reveals and the reading progress indicator respect the operating system's reduced-motion preference.

The shared navigation emits `gready:navigate` with `{ detail: { view } }` when a route is not implemented in this prototype, and `gready:view-change` after switching between its two feature pages. The host app can listen for these events to connect its own routes. The study plan accepts `gready:scores-updated` with `{ detail: { scores: [{ topicId, scorePercent }] } }` to replace its sample score data and update the recommended topic without changing the user's weekly assignments; an empty array activates the no-score fallback.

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