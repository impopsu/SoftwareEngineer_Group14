const STORAGE_KEYS = {
  plan: "gready-study-plan",
  completed: "gready-completed-topics",
  wrongAnswers: "gready-wrong-answers",
};
const defaultTopics = [
  { id: "series", title: "อนุกรมและความสัมพันธ์", subject: "ความสามารถด้านการคิดคำนวณ", score: 40, hours: 2 },
  { id: "english", title: "อ่านจับใจความ", subject: "ภาษาอังกฤษ", score: 80, hours: 2 },
  { id: "law", title: "หลักกฎหมายเบื้องต้น", subject: "ความรู้ความเข้าใจเกี่ยวกับกฎหมาย", score: 55, hours: 2 },
  { id: "thai", title: "การใช้ภาษาไทย", subject: "ภาษาไทย", score: 68, hours: 2 },
  { id: "reasoning", title: "อุปมาอุปไมยและตรรกะ", subject: "ความสามารถด้านการคิดวิเคราะห์", score: 52, hours: 2 },
  { id: "digital", title: "เทคโนโลยีดิจิทัลภาครัฐ", subject: "ความรู้เกี่ยวกับข้าราชการ", score: 71, hours: 2 },
  { id: "ethics", title: "จริยธรรมและธรรมาภิบาล", subject: "ความรู้เกี่ยวกับข้าราชการ", score: 63, hours: 2 },
  { id: "math", title: "ร้อยละและบัญญัติไตรยางศ์", subject: "ความสามารถด้านการคิดคำนวณ", score: 48, hours: 2 },
  { id: "comprehension", title: "วิเคราะห์บทความ", subject: "ภาษาไทย", score: 73, hours: 2 },
  { id: "review", title: "ทบทวนหัวข้อที่ยังไม่แม่น", subject: "ทบทวนรวม", score: 60, hours: 2 },
  { id: "practice", title: "ทำข้อสอบจับเวลา", subject: "ฝึกทำข้อสอบ", score: 60, hours: 2 },
  { id: "recap", title: "สรุปสูตรและประเด็นสำคัญ", subject: "ทบทวนรวม", score: 60, hours: 2 },
];

let topicScores = new Map(defaultTopics.map((topic) => [topic.id, topic.score]));
let hasScoreData = true;
let isDemoScoreData = true;

const seedWrongAnswers = [
  {
    questionId: "demo-series",
    question: "ลำดับ 2, 6, 12, 20, 30, ... จำนวนถัดไปคือข้อใด",
    subject: "ความสามารถด้านการคิดคำนวณ",
    topic: "อนุกรม",
    selectedAnswer: "40",
    correctAnswer: "42",
    explanation: "ผลต่างระหว่างพจน์คือ 4, 6, 8 และ 10 ซึ่งเพิ่มขึ้นครั้งละ 2 ดังนั้นผลต่างถัดไปคือ 12 และ 30 + 12 = 42",
    attemptedAt: "2026-12-25T09:00:00.000Z",
    reviewed: false,
  },
  {
    questionId: "demo-percent",
    question: "สินค้าราคา 800 บาท ลดราคา 15% ต้องจ่ายเงินกี่บาท",
    subject: "ความสามารถด้านการคิดคำนวณ",
    topic: "ร้อยละ",
    selectedAnswer: "700 บาท",
    correctAnswer: "680 บาท",
    explanation: "ส่วนลดคือ 800 × 15 ÷ 100 = 120 บาท ดังนั้นราคาหลังลดคือ 800 − 120 = 680 บาท",
    attemptedAt: "2026-12-24T09:00:00.000Z",
    reviewed: false,
  },
  {
    questionId: "demo-english",
    question: "The instructions were concise, so everyone understood them quickly. คำว่า concise มีความหมายตรงกับข้อใด",
    subject: "ภาษาอังกฤษ",
    topic: "คำศัพท์จากบริบท",
    selectedAnswer: "ยืดยาว",
    correctAnswer: "กระชับ",
    explanation: "ข้อความบอกว่าทุกคนเข้าใจคำสั่งได้อย่างรวดเร็ว จึงสื่อว่าคำสั่งสั้นและชัดเจน concise หมายถึง กระชับ",
    attemptedAt: "2026-12-23T09:00:00.000Z",
    reviewed: true,
  },
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const today = new Date();
today.setHours(0, 0, 0, 0);
const isoDate = (date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};
const formatHours = (hours) => Number(hours.toFixed(1)).toLocaleString("th-TH");
const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
};
const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error);
    showToast("บันทึกไม่สำเร็จ โปรดตรวจสอบพื้นที่จัดเก็บของเบราว์เซอร์");
    return false;
  }
};

let plan = readStorage(STORAGE_KEYS.plan, {
  examDate: isoDate(addDays(today, 60)),
});
let completed = new Set(readStorage(STORAGE_KEYS.completed, ["english", "law", "thai"]));
let wrongAnswers = readStorage(STORAGE_KEYS.wrongAnswers, null) ?? seedWrongAnswers;
let reviewFilter = "ทั้งหมด";
let toastTimer;
let revealObserver;
let hasRenderedPlan = false;
let hasRenderedWrongAnswers = false;
let draftCustomTopics = [];
let draftSelectedTopicIds = new Set();
let draftTopicHours = new Map();

if ("IntersectionObserver" in window) {
  revealObserver = new window.IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
}

function observeRevealElements(root = document) {
  const elements = $$(".reveal-on-scroll:not(.is-visible)", root);
  if (!revealObserver) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  elements.forEach((element) => revealObserver.observe(element));
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;
}

function updateReadingProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  $("#reading-progress-bar").style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function showPlanError(message) {
  const error = $("#plan-error");
  error.textContent = message;
  error.classList.remove("hidden");
  error.scrollIntoView({ block: "nearest" });
}

function daysUntilExam(targetPlan = plan) {
  const examDate = new Date(`${targetPlan.examDate}T00:00:00`);
  return Math.max(0, Math.ceil((examDate - today) / 86400000));
}

function getPlanTopicIds(targetPlan = plan) {
  if (Array.isArray(targetPlan.topicIds) && targetPlan.topicIds.length > 0) return targetPlan.topicIds;
  if (Array.isArray(targetPlan.schedule)) {
    const scheduledTopicIds = [...new Set(targetPlan.schedule.flatMap((week) =>
      Array.isArray(week.topicIds) ? week.topicIds : []))];
    if (scheduledTopicIds.length > 0) return scheduledTopicIds;
  }
  return defaultTopics.map((topic) => topic.id);
}

function getPlanTopics(targetPlan = plan) {
  const customTopics = Array.isArray(targetPlan.customTopics)
    ? targetPlan.customTopics.filter((topic) =>
      topic && typeof topic.id === "string" && typeof topic.title === "string" &&
      typeof topic.subject === "string" && Number.isFinite(topic.hours) && topic.hours > 0)
    : [];
  const selectedIds = new Set(getPlanTopicIds(targetPlan));
  const topicHours = targetPlan.topicHours && typeof targetPlan.topicHours === "object"
    ? targetPlan.topicHours
    : {};
  return [...defaultTopics, ...customTopics]
    .filter((topic) => selectedIds.has(topic.id))
    .map((topic) => {
      const hours = topicHours[topic.id];
      return { ...topic, hours: Number.isFinite(hours) && hours > 0 ? hours : topic.hours };
    });
}

function getPrioritizedTopics(targetPlan = plan) {
  const topics = getPlanTopics(targetPlan).map((topic, order) => ({
    ...topic,
    score: hasScoreData ? topicScores.get(topic.id) ?? null : null,
    order,
  }));
  if (hasScoreData) topics.sort((left, right) => {
    if (left.score === null && right.score === null) return left.order - right.order;
    if (left.score === null) return 1;
    if (right.score === null) return -1;
    return left.score - right.score || left.order - right.order;
  });
  const bySubject = new Map();
  topics.forEach((topic) => {
    if (!bySubject.has(topic.subject)) bySubject.set(topic.subject, []);
    bySubject.get(topic.subject).push(topic);
  });
  const mixedTopics = [];
  while ([...bySubject.values()].some((subjectTopics) => subjectTopics.length > 0)) {
    bySubject.forEach((subjectTopics) => {
      if (subjectTopics.length > 0) mixedTopics.push(subjectTopics.shift());
    });
  }
  return mixedTopics;
}

function distributeTopics(topics, weeks) {
  const assignments = weeks.map((week) => ({ ...week, topicIds: [...week.topicIds] }));
  if (assignments.length === 0) return topics.length === 0 ? assignments : null;
  for (const [index, topic] of topics.entries()) {
    const weekIndex = topics.length === 1
      ? 0
      : Math.round(index * (assignments.length - 1) / (topics.length - 1));
    const week = assignments[weekIndex];
    week.topicIds.push(topic.id);
    week.hours += topic.hours;
  }
  return assignments;
}

function createScheduleWeeks(targetPlan, startDateValue = isoDate(today)) {
  const startDate = new Date(`${startDateValue}T00:00:00`);
  const examDate = new Date(`${targetPlan.examDate}T00:00:00`);
  const daysToExam = Math.max(0, Math.ceil((examDate - startDate) / 86400000));
  const weekCount = Math.max(1, Math.ceil((daysToExam + 1) / 7));
  return Array.from({ length: weekCount }, (_, index) => ({
    week: index + 1,
    startDate: isoDate(addDays(startDate, index * 7)),
    endDate: isoDate(addDays(startDate, Math.min(index * 7 + 6, daysToExam))),
    topicIds: [],
    hours: 0,
  }));
}

function createSchedule(targetPlan, startDateValue = isoDate(today)) {
  const weeks = createScheduleWeeks(targetPlan, startDateValue);
  const schedule = distributeTopics(getPrioritizedTopics(targetPlan), weeks);
  return schedule;
}

function createEditableSchedule(targetPlan, startDateValue, existingSchedule = []) {
  const selectedTopicIds = new Set(getPlanTopicIds(targetPlan));
  const topicById = new Map(getPlanTopics(targetPlan).map((topic) => [topic.id, topic]));
  const existingWeeks = new Map(existingSchedule.map((week) => [week.week, week]));
  return createScheduleWeeks(targetPlan, startDateValue).map((week) => {
    const oldTopicIds = existingWeeks.get(week.week)?.topicIds || [];
    const topicIds = [...new Set(oldTopicIds)]
      .filter((topicId) => selectedTopicIds.has(topicId) && topicById.has(topicId));
    const hours = topicIds.reduce((sum, topicId) => sum + topicById.get(topicId).hours, 0);
    return { ...week, topicIds, hours };
  });
}

function rescheduleUpcomingTopics(targetPlan = plan) {
  const todayValue = isoDate(today);
  const pastWeeks = targetPlan.schedule.filter((week) => week.endDate < todayValue);
  const upcomingWeeks = targetPlan.schedule.filter((week) => week.endDate >= todayValue);
  if (!upcomingWeeks.length) return targetPlan.schedule;

  const overdueTopicIds = new Set(pastWeeks.flatMap((week) => week.topicIds)
    .filter((topicId) => !completed.has(topicId)));
  const topicById = new Map(getPlanTopics(targetPlan).map((topic) => [topic.id, topic]));
  const fixedTopicIds = new Set([...completed, ...overdueTopicIds]);
  const fixedWeeks = upcomingWeeks.map((week) => {
    const topicIds = week.topicIds.filter((topicId) => fixedTopicIds.has(topicId));
    const hours = topicIds.reduce((sum, topicId) => sum + (topicById.get(topicId)?.hours || 0), 0);
    return { ...week, topicIds, hours };
  });
  const pendingTopics = getPrioritizedTopics(targetPlan).filter((topic) => !fixedTopicIds.has(topic.id));
  const rescheduledWeeks = distributeTopics(pendingTopics, fixedWeeks);
  if (!rescheduledWeeks) return null;
  return [...pastWeeks.filter((week) => week.topicIds.length > 0), ...rescheduledWeeks]
    .sort((left, right) => left.week - right.week);
}

function getSchedule(targetPlan = plan) {
  const topicsById = new Map(getPlanTopics(targetPlan).map((topic) => [topic.id, topic]));
  return (targetPlan.schedule || []).map((week) => ({
    ...week,
    start: new Date(`${week.startDate}T00:00:00`),
    end: new Date(`${week.endDate}T00:00:00`),
    tasks: week.topicIds.map((topicId) => topicsById.get(topicId)).filter(Boolean),
  }));
}

function hasCompleteSchedule(targetPlan) {
  if (!Array.isArray(targetPlan.schedule)) return false;
  const selectedTopicIds = getPlanTopicIds(targetPlan);
  const selectedTopicIdSet = new Set(selectedTopicIds);
  const availableTopicIds = new Set(getPlanTopics(targetPlan).map((topic) => topic.id));
  return targetPlan.schedule.every((week) =>
    Array.isArray(week.topicIds) &&
    new Set(week.topicIds).size === week.topicIds.length &&
    week.topicIds.every((topicId) =>
      selectedTopicIdSet.has(topicId) && availableTopicIds.has(topicId)));
}

function dateRange(start, end) {
  const format = (date) => date.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
  const year = end.getFullYear();
  const startYear = start.getFullYear() === year ? "" : ` ${start.getFullYear()}`;
  return `${format(start)}${startYear} — ${format(end)} ${year}`;
}

function topicOccurrenceKey(weekNumber, topicId) {
  return `week:${weekNumber}:topic:${topicId}`;
}

function isTopicCompleted(weekNumber, topicId) {
  return completed.has(topicOccurrenceKey(weekNumber, topicId)) || completed.has(topicId);
}

function renderPlan() {
  const schedule = getSchedule();
  const topics = getPlanTopics();
  const topicCount = schedule.reduce((total, week) => total + week.tasks.length, 0);
  const completedCount = schedule.reduce((total, week) =>
    total + week.tasks.filter((topic) => isTopicCompleted(week.week, topic.id)).length, 0);
  const plannedHours = schedule.reduce((total, week) => total + week.hours, 0);
  const progress = topicCount ? Math.round((completedCount / topicCount) * 100) : 0;
  const todayValue = isoDate(today);
  const currentWeek = schedule.find((week) => week.startDate <= todayValue && week.endDate >= todayValue)
    || schedule.find((week) => week.startDate > todayValue);
  const prioritizedTopics = getPrioritizedTopics(plan);
  const priorityTopic = prioritizedTopics.find((topic) =>
    schedule.some((week) => week.tasks.some((item) =>
      item.id === topic.id && !isTopicCompleted(week.week, item.id)))) ||
    prioritizedTopics.find((topic) =>
      !schedule.some((week) => week.tasks.some((item) => item.id === topic.id)));
  const priorityWeek = schedule.find((week) =>
    week.tasks.some((topic) => topic.id === priorityTopic?.id));
  const nextStudyTopic = currentWeek?.tasks.find((topic) =>
    !isTopicCompleted(currentWeek.week, topic.id))
    || schedule.flatMap((week) => week.tasks.map((topic) => ({ topic, week })))
      .find(({ topic, week }) => !isTopicCompleted(week.week, topic.id))?.topic
    || priorityTopic;
  $("#days-remaining").textContent = String(daysUntilExam());
  $("#hero-progress").innerHTML = `${progress}<span>%</span>`;
  $("#progress-value").innerHTML = `${completedCount}<span class="stat-total"> / ${topicCount}</span>`;
  $("#progress-bar").style.width = `${progress}%`;
  $("#progress-caption").textContent = `${progress}% เสร็จแล้ว`;
  $("#planned-hours-value").innerHTML = `${formatHours(plannedHours)}<span class="stat-unit"> ชม.</span>`;
  $("#today-topic").textContent = nextStudyTopic?.title || "อ่านครบทุกหัวข้อแล้ว";
  $("#today-topic-meta").textContent = nextStudyTopic
    ? `${nextStudyTopic.subject} · ประมาณ ${nextStudyTopic.hours} ชม.`
    : "ยอดเยี่ยมมาก ถึงเวลาพักและภูมิใจกับตัวเองแล้ว";
  $("#priority-topic").textContent = priorityTopic?.title || "อ่านครบทุกหัวข้อแล้ว";
  const showScore = Boolean(priorityTopic && hasScoreData && priorityTopic.score !== null);
  $("#priority-score").textContent = showScore ? `${priorityTopic.score}%` : "";
  $("#priority-score").classList.toggle("hidden", !showScore);
  $("#priority-reason").textContent = !priorityTopic
    ? "ยอดเยี่ยม · ทำครบทุกหัวข้อแล้ว"
    : showScore
      ? `${isDemoScoreData ? "คะแนนตัวอย่าง · " : ""}คะแนนน้อยที่สุดในหัวข้อที่ยังอ่านไม่ครบ`
      : "ยังไม่มีคะแนนของหัวข้อนี้ · เริ่มอ่านก่อนได้เลย";
  $("#priority-cta").classList.toggle("hidden", showScore || !priorityTopic);
  $("#jump-to-current").classList.toggle("hidden", !currentWeek);
  $("#plan-guidance").textContent = !hasScoreData
    ? "เริ่มจากหัวข้อที่แนะนำก่อนได้เลย ทำข้อสอบเมื่อพร้อม แล้วเราจะช่วยปรับแผนให้"
    : isDemoScoreData
      ? "คะแนนนี้เป็นตัวอย่าง · ลองทำข้อสอบเพื่อรับคำแนะนำจากคะแนนของคุณ"
      : "ปรับคำแนะนำจากคะแนนล่าสุดแล้ว · หัวข้อที่ยังไม่เสร็จยังอยู่ในแผน";

  const list = $("#schedule-list");
  if (!schedule.length) {
    list.innerHTML = '<div class="empty-state"><h3>ยังไม่มีหัวข้อในแผน</h3><p>เลือกวิชาและหัวข้อที่ต้องการอ่าน แล้วกดสร้างแผนอีกครั้ง</p><button class="text-button" id="empty-adjust-plan" type="button">เลือกหัวข้ออ่าน</button></div>';
    observeRevealElements(list);
    hasRenderedPlan = true;
    return;
  }
  list.innerHTML = schedule.map((week) => {
    const isCurrentWeek = week.week === currentWeek?.week;
    const isReviewWeek = week.tasks.length === 0;
    const weekTopics = new Set(week.topicIds);
    const tasks = week.tasks.map((topic) => {
      const isDone = isTopicCompleted(week.week, topic.id);
      const isPriority = topic.id === priorityTopic?.id && week.week === priorityWeek?.week;
      const overdue = !isDone && week.endDate < todayValue;
      const checkboxId = `week-${week.week}-topic-${topic.id}`;
      return `<div class="study-task ${isDone ? "done" : ""}">
        <input class="task-check" id="${escapeHtml(checkboxId)}" type="checkbox" data-topic="${escapeHtml(topic.id)}" data-week="${week.week}" ${isDone ? "checked" : ""} aria-label="ทำเครื่องหมายว่าอ่าน ${escapeHtml(topic.title)} ในสัปดาห์ที่ ${week.week} แล้ว" />
        <label class="task-copy" for="${escapeHtml(checkboxId)}"><span class="task-name">${escapeHtml(topic.title)}</span><span class="task-subject">${escapeHtml(topic.subject)}</span>${isPriority ? '<span class="task-priority">ควรเริ่มก่อน</span>' : ""}${overdue ? '<span class="task-late">ค้างอ่าน</span>' : ""}</label>
        <span class="task-duration">${topic.hours} ชม.</span>
        <button class="remove-week-topic" type="button" data-remove-week-topic="${escapeHtml(topic.id)}" data-week="${week.week}" aria-label="นำ ${escapeHtml(topic.title)} ออกจากสัปดาห์ที่ ${week.week}">×</button>
      </div>`;
    }).join("");
    const reviewNote = '<div class="week-review"><span aria-hidden="true">＋</span><div><strong>ยังไม่ได้เลือกหัวข้อ</strong><p>เลือกหัวข้อด้านล่าง หรือเว้นสัปดาห์นี้ไว้ทบทวน</p></div></div>';
    const availableTopics = topics.filter((topic) => !weekTopics.has(topic.id));
    const topicOptions = availableTopics.map((topic) =>
      `<option value="${escapeHtml(topic.id)}">${escapeHtml(topic.subject)} · ${escapeHtml(topic.title)}</option>`).join("");
    return `<article class="week-card ${hasRenderedPlan ? "" : "reveal-on-scroll"} ${isCurrentWeek ? "current-week" : ""}" id="${isCurrentWeek ? "current-week" : ""}">
      <div class="week-info"><span class="week-number">สัปดาห์ที่ ${week.week}${isCurrentWeek ? " / ปัจจุบัน" : ""}</span><span class="week-date">${dateRange(week.start, week.end)}</span></div>
      <div class="week-content">
        <div class="week-tasks">${tasks || reviewNote}</div>
        <div class="week-topic-add">
          <select data-week-topic-select="${week.week}" aria-label="เลือกหัวข้อเพิ่มในสัปดาห์ที่ ${week.week}" ${availableTopics.length ? "" : "disabled"}>
            <option value="">${availableTopics.length ? "เลือกหัวข้อเพิ่ม" : "หัวข้อที่เลือกอยู่ในสัปดาห์นี้ครบแล้ว"}</option>${topicOptions}
          </select>
          <button class="text-button" type="button" data-add-week-topic="${week.week}" ${availableTopics.length ? "" : "disabled"}>＋ เพิ่ม</button>
        </div>
      </div>
      <div class="week-load">
        ${isReviewWeek
          ? '<div class="week-load-top"><span>การวางแผน</span><strong>ยังว่าง</strong></div><div class="week-load-goal">เลือกหัวข้อได้ไม่จำกัด</div><div class="week-load-remaining">เพิ่มหัวข้อเดิมซ้ำในสัปดาห์อื่นได้</div>'
          : `<div class="week-load-top"><span>หัวข้อในแผน</span><strong>${week.tasks.length} เรื่อง</strong></div>
            <div class="week-load-goal">เวลาอ่านรวมประมาณ ${formatHours(week.hours)} ชม.</div>
            <div class="week-load-remaining">แบ่งเวลาอ่านเองได้ตามวันที่ว่าง</div>`}
      </div>
    </article>`;
  }).join("");
  observeRevealElements(list);
  hasRenderedPlan = true;
}

function updateWeekTopic(weekNumber, topicId, shouldAdd) {
  const topicById = new Map(getPlanTopics().map((item) => [item.id, item]));
  const topic = topicById.get(topicId);
  if (!topic) {
    showToast("ไม่พบหัวข้อนี้ในแผน ลองปรับแผนแล้วเลือกหัวข้ออีกครั้ง");
    return;
  }
  const targetWeek = plan.schedule.find((week) => week.week === weekNumber);
  if (!targetWeek) {
    showToast("ไม่พบสัปดาห์นี้ในแผน");
    return;
  }
  const alreadyInWeek = targetWeek.topicIds.includes(topicId);
  if (shouldAdd && alreadyInWeek) {
    showToast("หัวข้อนี้อยู่ในสัปดาห์นี้แล้ว เลือกซ้ำได้ในสัปดาห์อื่น");
    return;
  }
  if (!shouldAdd && !alreadyInWeek) return;

  const schedule = plan.schedule.map((week) => {
    if (week.week !== weekNumber) return week;
    const topicIds = shouldAdd
      ? [...week.topicIds, topicId]
      : week.topicIds.filter((id) => id !== topicId);
    const hours = topicIds.reduce((sum, id) => sum + (topicById.get(id)?.hours || 0), 0);
    return { ...week, topicIds, hours };
  });
  const updatedPlan = { ...plan, schedule };
  if (!hasCompleteSchedule(updatedPlan)) {
    showToast("อัปเดตหัวข้อไม่สำเร็จ ตรวจสอบแผนแล้วลองอีกครั้ง");
    return;
  }
  if (!writeStorage(STORAGE_KEYS.plan, updatedPlan)) return;
  plan = updatedPlan;
  renderPlan();
  showToast(shouldAdd
    ? `เพิ่ม “${topic.title}” ในสัปดาห์ที่ ${weekNumber} แล้ว`
    : `นำ “${topic.title}” ออกจากสัปดาห์ที่ ${weekNumber} แล้ว`);
}

function migrateCompletedTopicStatuses() {
  const updatedCompleted = new Set(completed);
  let changed = false;
  [...completed].forEach((topicId) => {
    if (topicId.startsWith("week:")) return;
    const week = plan.schedule.find((item) => item.topicIds.includes(topicId));
    if (!week) return;
    updatedCompleted.delete(topicId);
    updatedCompleted.add(topicOccurrenceKey(week.week, topicId));
    changed = true;
  });
  if (changed && writeStorage(STORAGE_KEYS.completed, [...updatedCompleted])) {
    completed = updatedCompleted;
  }
}

function renderWrongAnswers() {
  const query = $("#wrong-search").value.trim().toLocaleLowerCase("th");
  const reviewedCount = wrongAnswers.filter((answer) => answer.reviewed).length;
  const pendingCount = wrongAnswers.length - reviewedCount;
  const filtered = wrongAnswers
    .filter((answer) => reviewFilter === "ทั้งหมด" ||
      (reviewFilter === "reviewed" ? answer.reviewed : !answer.reviewed))
    .filter((answer) => [
      answer.question, answer.subject, answer.topic, answer.selectedAnswer,
      answer.correctAnswer, answer.explanation,
    ].join(" ").toLocaleLowerCase("th").includes(query))
    .sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt));

  $("#wrong-total").textContent = String(wrongAnswers.length).padStart(2, "0");
  $("#wrong-count").textContent = String(wrongAnswers.length).padStart(2, "0");
  $("#pending-count").textContent = String(pendingCount).padStart(2, "0");
  $("#reviewed-count").textContent = String(reviewedCount).padStart(2, "0");
  $("#reviewed-summary").textContent = `ทบทวนแล้ว ${reviewedCount} จาก ${wrongAnswers.length} ข้อ`;
  $("#wrong-answers-grid").innerHTML = filtered.map((answer) => `<article class="wrong-answer-card ${hasRenderedWrongAnswers ? "" : "reveal-on-scroll"} ${answer.reviewed ? "is-reviewed" : ""}">
    <div class="wrong-answer-head">
      <span class="wrong-answer-subject">${escapeHtml(answer.subject)} · ${escapeHtml(answer.topic)}</span>
      <span class="review-status">${answer.reviewed ? "ทบทวนแล้ว" : "รอทบทวน"}</span>
    </div>
    <h3 class="wrong-question">${escapeHtml(answer.question)}</h3>
    <div class="answer-comparison">
      <div class="answer-box selected-answer"><span>คำตอบที่เลือก</span><strong>${escapeHtml(answer.selectedAnswer)}</strong></div>
      <div class="answer-box correct-answer"><span>คำตอบที่ถูก</span><strong>${escapeHtml(answer.correctAnswer)}</strong></div>
    </div>
    <div class="wrong-answer-explanation"><strong>ทำไมคำตอบนี้ถึงถูก</strong><p>${escapeHtml(answer.explanation)}</p></div>
    <div class="wrong-answer-footer">
      <span>ทำข้อสอบเมื่อ ${escapeHtml(formatAttemptDate(answer.attemptedAt))}</span>
      <button class="review-toggle" type="button" data-question-id="${escapeHtml(answer.questionId)}" aria-pressed="${answer.reviewed}">${answer.reviewed ? "ทบทวนอีกครั้ง" : "ทำเครื่องหมายว่าทบทวนแล้ว"}</button>
    </div>
  </article>`).join("");
  observeRevealElements($("#wrong-answers-grid"));
  hasRenderedWrongAnswers = true;

  const empty = $("#wrong-answers-empty");
  empty.classList.toggle("hidden", filtered.length > 0);
  if (filtered.length === 0) {
    const hasNoAnswers = wrongAnswers.length === 0;
    const hasActiveFilter = Boolean(query) || reviewFilter !== "ทั้งหมด";
    $("#wrong-empty-title").textContent = hasNoAnswers
      ? "ยังไม่มีข้อที่ตอบผิด"
      : hasActiveFilter ? "ไม่พบข้อที่ตรงกับการค้นหา" : "ยังไม่มีข้อที่ต้องทบทวน";
    $("#wrong-empty-message").textContent = hasNoAnswers
      ? "เมื่อทำข้อสอบ ระบบจะเก็บข้อที่ตอบผิดไว้ให้ทบทวนที่นี่"
      : hasActiveFilter ? "ลองค้นหาด้วยคำอื่น หรือแสดงข้อผิดพลาดทั้งหมด" : "ยอดเยี่ยม! คุณทบทวนข้อผิดพลาดทั้งหมดแล้ว";
    $("#wrong-empty-practice").textContent = hasNoAnswers ? "ไปทำข้อสอบ ↗" : "แสดงข้อผิดพลาดทั้งหมด";
  }
}

function formatAttemptDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}

function addWrongAnswer(input) {
  const fields = ["questionId", "question", "subject", "topic", "selectedAnswer", "correctAnswer", "explanation"];
  if (!input || typeof input !== "object" ||
      fields.some((field) => typeof input[field] !== "string" || !input[field].trim())) {
    console.error("The gready:wrong-answer event requires questionId, question, subject, topic, selectedAnswer, correctAnswer, and explanation.");
    showToast("บันทึกข้อผิดพลาดไม่สำเร็จ: ข้อมูลข้อสอบไม่ครบ");
    return;
  }

  const timestamp = input.attemptedAt ? new Date(input.attemptedAt) : new Date();
  const answer = {
    questionId: input.questionId.trim(),
    question: input.question.trim(),
    subject: input.subject.trim(),
    topic: input.topic.trim(),
    selectedAnswer: input.selectedAnswer.trim(),
    correctAnswer: input.correctAnswer.trim(),
    explanation: input.explanation.trim(),
    attemptedAt: Number.isNaN(timestamp.getTime()) ? new Date().toISOString() : timestamp.toISOString(),
    reviewed: false,
  };
  const updated = [answer, ...wrongAnswers.filter((item) => item.questionId !== answer.questionId)];
  if (!writeStorage(STORAGE_KEYS.wrongAnswers, updated)) return;
  wrongAnswers = updated;
  renderWrongAnswers();
  showToast("เก็บข้อที่ตอบผิดไว้ทบทวนแล้ว");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function openDialog(id) {
  const dialog = document.getElementById(id);
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function getDraftTopics() {
  return [...defaultTopics, ...draftCustomTopics];
}

function getDraftSubjects() {
  return [...new Set(getDraftTopics().map((topic) => topic.subject))];
}

function renderPlanTopicOptions() {
  const subject = $("#topic-subject-select").value;
  const topics = getDraftTopics().filter((topic) => topic.subject === subject);
  $("#topic-options").innerHTML = topics.map((topic) => `
    <div class="topic-option ${draftSelectedTopicIds.has(topic.id) ? "is-selected" : ""}">
      <label class="topic-option-main">
        <input type="checkbox" data-plan-topic="${escapeHtml(topic.id)}" ${draftSelectedTopicIds.has(topic.id) ? "checked" : ""} />
        <span class="topic-option-copy"><strong>${escapeHtml(topic.title)}</strong><small>${escapeHtml(topic.subject)}</small></span>
      </label>
      <label class="topic-hours-control">
        <span>ชม.</span>
        <input type="number" min="0.5" max="40" step="0.5" value="${escapeHtml(draftTopicHours.get(topic.id) ?? topic.hours)}" data-topic-hours="${escapeHtml(topic.id)}" aria-label="ชั่วโมงอ่าน ${escapeHtml(topic.title)}" />
      </label>
      ${topic.id.startsWith("custom-") ? `<button class="remove-topic-button" type="button" data-remove-topic="${escapeHtml(topic.id)}" aria-label="ลบหัวข้อ ${escapeHtml(topic.title)}">×</button>` : ""}
    </div>
  `).join("") || '<p class="topic-options-empty">วิชานี้ยังไม่มีหัวข้อ เพิ่มหัวข้อเองด้านล่างได้เลย</p>';
  $("#selected-topic-count").textContent = `เลือกแล้ว ${draftSelectedTopicIds.size} หัวข้อ`;
}

function renderPlanTopicPicker(preferredSubject = "") {
  const subjects = getDraftSubjects();
  const selectedSubject = preferredSubject || $("#topic-subject-select").value ||
    getPlanTopics().find((topic) => draftSelectedTopicIds.has(topic.id))?.subject || subjects[0];
  const mainSelect = $("#topic-subject-select");
  const customSelect = $("#custom-topic-subject-select");
  const previousCustomSubject = customSelect.value;
  mainSelect.innerHTML = subjects.map((subject) =>
    `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("");
  customSelect.innerHTML = `${subjects.map((subject) =>
    `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("")}<option value="__new_subject__">＋ เพิ่มวิชาใหม่</option>`;
  mainSelect.value = subjects.includes(selectedSubject) ? selectedSubject : subjects[0];
  customSelect.value = subjects.includes(previousCustomSubject) ? previousCustomSubject : mainSelect.value;
  $("#custom-subject-name").classList.toggle("hidden", customSelect.value !== "__new_subject__");
  renderPlanTopicOptions();
}

function preparePlanEditor() {
  $("#exam-date").value = plan.examDate;
  $("#plan-error").classList.add("hidden");
  draftCustomTopics = Array.isArray(plan.customTopics)
    ? plan.customTopics.filter((topic) =>
      topic && typeof topic.id === "string" && typeof topic.title === "string" &&
      typeof topic.subject === "string" && Number.isFinite(topic.hours) && topic.hours > 0)
    : [];
  draftSelectedTopicIds = new Set(getPlanTopicIds(plan));
  const savedTopicHours = plan.topicHours && typeof plan.topicHours === "object" ? plan.topicHours : {};
  draftTopicHours = new Map(getDraftTopics().map((topic) => {
    const savedHours = savedTopicHours[topic.id];
    return [topic.id, Number.isFinite(savedHours) && savedHours > 0 ? savedHours : topic.hours];
  }));
  renderPlanTopicPicker();
  openDialog("plan-dialog");
}

function closeDialog(id) {
  const dialog = document.getElementById(id);
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function switchView(view) {
  const target = $(`#view-${view}`);
  if (!target) {
    window.dispatchEvent(new CustomEvent("gready:navigate", { detail: { view } }));
    return;
  }
  $$(".view-section").forEach((section) => section.classList.remove("active-view"));
  target.classList.add("active-view");
  observeRevealElements(target);
  $$(".nav-link").forEach((link) => {
    const isActive = link.dataset.view === view;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  $("#breadcrumb-current").textContent = ({
    plan: "แผนอ่าน",
    notes: "สมุดบันทึก",
  })[view];
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  updateReadingProgress();
  window.dispatchEvent(new CustomEvent("gready:view-change", { detail: { view } }));
}

$$(".nav-link").forEach((link) => link.addEventListener("click", () => switchView(link.dataset.view)));
$$("[data-go]").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.go)));
$("#open-plan-dialog").addEventListener("click", preparePlanEditor);
$("#priority-cta").addEventListener("click", () => {
  window.dispatchEvent(new CustomEvent("gready:navigate", { detail: { view: "practice" } }));
});
$("#go-to-practice").addEventListener("click", () => {
  window.dispatchEvent(new CustomEvent("gready:navigate", { detail: { view: "practice" } }));
});
$("#wrong-empty-practice").addEventListener("click", () => {
  if (wrongAnswers.length === 0) {
    window.dispatchEvent(new CustomEvent("gready:navigate", { detail: { view: "practice" } }));
    return;
  }
  $("#wrong-search").value = "";
  reviewFilter = "ทั้งหมด";
  $$(".filter-button").forEach((button) => {
    const active = button.dataset.reviewFilter === reviewFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderWrongAnswers();
});
$$("[data-close]").forEach((button) => button.addEventListener("click", () => closeDialog(button.dataset.close)));
$$(".modal").forEach((dialog) => dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog(dialog.id);
}));
$("#topic-options").addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-plan-topic]");
  if (checkbox) {
    if (checkbox.checked) draftSelectedTopicIds.add(checkbox.dataset.planTopic);
    else draftSelectedTopicIds.delete(checkbox.dataset.planTopic);
    checkbox.closest(".topic-option").classList.toggle("is-selected", checkbox.checked);
    $("#selected-topic-count").textContent = `เลือกแล้ว ${draftSelectedTopicIds.size} หัวข้อ`;
  }
  const hoursInput = event.target.closest("[data-topic-hours]");
  if (hoursInput) draftTopicHours.set(hoursInput.dataset.topicHours, hoursInput.valueAsNumber);
});

$("#topic-options").addEventListener("input", (event) => {
  const input = event.target.closest("[data-topic-hours]");
  if (input) draftTopicHours.set(input.dataset.topicHours, input.valueAsNumber);
});

$("#topic-subject-select").addEventListener("change", renderPlanTopicOptions);
$("#custom-topic-subject-select").addEventListener("change", (event) => {
  const isNewSubject = event.target.value === "__new_subject__";
  $("#custom-subject-name").classList.toggle("hidden", !isNewSubject);
  if (isNewSubject) $("#custom-subject-name").focus();
});

$("#select-subject-topics").addEventListener("click", () => {
  getDraftTopics().filter((topic) => topic.subject === $("#topic-subject-select").value)
    .forEach((topic) => draftSelectedTopicIds.add(topic.id));
  renderPlanTopicOptions();
});
$("#clear-subject-topics").addEventListener("click", () => {
  getDraftTopics().filter((topic) => topic.subject === $("#topic-subject-select").value)
    .forEach((topic) => draftSelectedTopicIds.delete(topic.id));
  renderPlanTopicOptions();
});
$("#clear-all-topics").addEventListener("click", () => {
  draftSelectedTopicIds.clear();
  renderPlanTopicOptions();
});

$("#add-custom-topic").addEventListener("click", () => {
  const subjectOption = $("#custom-topic-subject-select").value;
  const subject = subjectOption === "__new_subject__"
    ? $("#custom-subject-name").value.trim()
    : subjectOption;
  const title = $("#custom-topic-title").value.trim();
  const hours = Number($("#custom-topic-hours").value);
  const error = $("#plan-error");
  if (!subject || !title || !Number.isFinite(hours) || hours < 0.5 || hours > 40) {
    error.textContent = "เลือกหรือเพิ่มวิชา กรอกชื่อหัวข้อ และระบุเวลา 0.5–40 ชั่วโมง";
    error.classList.remove("hidden");
    return;
  }
  const duplicate = getDraftTopics().some((topic) =>
    topic.subject.toLocaleLowerCase("th") === subject.toLocaleLowerCase("th") &&
    topic.title.toLocaleLowerCase("th") === title.toLocaleLowerCase("th"));
  if (duplicate) {
    error.textContent = "วิชานี้มีหัวข้อดังกล่าวอยู่แล้ว";
    error.classList.remove("hidden");
    return;
  }
  let id;
  do {
    id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  } while (getDraftTopics().some((topic) => topic.id === id));
  draftCustomTopics.push({ id, title, subject, hours });
  draftTopicHours.set(id, hours);
  draftSelectedTopicIds.add(id);
  $("#custom-topic-title").value = "";
  $("#custom-subject-name").value = "";
  error.classList.add("hidden");
  renderPlanTopicPicker(subject);
});

["#custom-subject-name", "#custom-topic-title"].forEach((selector) => {
  $(selector).addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    $("#add-custom-topic").click();
  });
});

$("#topic-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-topic]");
  if (!button) return;
  draftCustomTopics = draftCustomTopics.filter((topic) => topic.id !== button.dataset.removeTopic);
  draftSelectedTopicIds.delete(button.dataset.removeTopic);
  draftTopicHours.delete(button.dataset.removeTopic);
  renderPlanTopicPicker($("#topic-subject-select").value);
});

$("#plan-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const error = $("#plan-error");
  const examDate = $("#exam-date").value;
  $$("#topic-options [data-plan-topic]").forEach((checkbox) => {
    if (checkbox.checked) draftSelectedTopicIds.add(checkbox.dataset.planTopic);
    else draftSelectedTopicIds.delete(checkbox.dataset.planTopic);
  });
  $$("#topic-options [data-topic-hours]").forEach((input) =>
    draftTopicHours.set(input.dataset.topicHours, input.valueAsNumber));
  const selectedTopicIds = [...draftSelectedTopicIds];
  if (!examDate || new Date(`${examDate}T00:00:00`) <= today) {
    showPlanError("กรุณาเลือกวันสอบในอนาคต");
    return;
  }
  if (selectedTopicIds.length === 0) {
    showPlanError("เลือกอย่างน้อย 1 หัวข้อ หรือเพิ่มหัวข้อที่ต้องการอ่านเอง");
    return;
  }
  if (selectedTopicIds.some((topicId) => {
    const hours = draftTopicHours.get(topicId);
    return !Number.isFinite(hours) || hours < 0.5 || hours > 40;
  })) {
    showPlanError("ระบุชั่วโมงอ่านของทุกหัวข้อที่เลือกให้ครบ (0.5–40 ชั่วโมง)");
    return;
  }
  const createdAt = isoDate(today);
  const newPlan = {
    examDate,
    createdAt,
    topicIds: selectedTopicIds,
    topicHours: Object.fromEntries(selectedTopicIds.map((topicId) =>
      [topicId, draftTopicHours.get(topicId)])),
    customTopics: [...draftCustomTopics],
    scheduleVersion: 4,
  };
  const schedule = createEditableSchedule(newPlan, createdAt, plan.schedule || []);
  if (!schedule) {
    showPlanError("สร้างตารางไม่สำเร็จ ตรวจสอบวันสอบและหัวข้อที่เลือกอีกครั้ง");
    return;
  }
  error.classList.add("hidden");
  const configuredPlan = { ...newPlan, schedule };
  if (!hasCompleteSchedule(configuredPlan)) {
    showPlanError("บันทึกแผนไม่สำเร็จ เพราะหัวข้อในตารางไม่ครบ ลองสร้างแผนอีกครั้ง");
    return;
  }
  if (!writeStorage(STORAGE_KEYS.plan, configuredPlan)) return;
  plan = configuredPlan;
  renderPlan();
  closeDialog("plan-dialog");
  switchView("plan");
  $$(".week-card", $("#schedule-list")).forEach((card) => card.classList.add("is-visible"));
  window.requestAnimationFrame(() => {
    $("#schedule-heading").scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  });
  showToast(`แผนบันทึกแล้ว · เพิ่มหัวข้อในแต่ละสัปดาห์ได้ไม่จำกัด และเลือกซ้ำได้`);
});

$("#schedule-list").addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-topic]");
  if (!checkbox) return;
  const markedAsDone = checkbox.checked;
  const updatedCompleted = new Set(completed);
  const topicId = checkbox.dataset.topic;
  const occurrenceKey = topicOccurrenceKey(Number(checkbox.dataset.week), topicId);
  updatedCompleted.delete(topicId);
  if (markedAsDone) updatedCompleted.add(occurrenceKey);
  else updatedCompleted.delete(occurrenceKey);
  if (!writeStorage(STORAGE_KEYS.completed, [...updatedCompleted])) {
    renderPlan();
    return;
  }
  completed = updatedCompleted;
  renderPlan();
  showToast(markedAsDone ? "ทำเครื่องหมายว่าอ่านแล้ว" : "ยกเลิกสถานะอ่านแล้ว");
});
$("#schedule-list").addEventListener("click", (event) => {
  if (event.target.closest("#empty-adjust-plan")) preparePlanEditor();
  const addButton = event.target.closest("[data-add-week-topic]");
  if (addButton) {
    const weekNumber = Number(addButton.dataset.addWeekTopic);
    const topicSelect = $$("[data-week-topic-select]", $("#schedule-list"))
      .find((select) => Number(select.dataset.weekTopicSelect) === weekNumber);
    if (!topicSelect?.value) {
      showToast("เลือกหัวข้อก่อนกดเพิ่ม");
      return;
    }
    updateWeekTopic(weekNumber, topicSelect.value, true);
    return;
  }
  const removeButton = event.target.closest("[data-remove-week-topic]");
  if (removeButton) {
    updateWeekTopic(Number(removeButton.dataset.week), removeButton.dataset.removeWeekTopic, false);
  }
});

$("#jump-to-current").addEventListener("click", () => {
  jumpToStudyPlan();
});
$("#hero-plan-cta").addEventListener("click", jumpToStudyPlan);

function jumpToStudyPlan() {
  ($("#current-week") || $("#schedule-list .week-card") || $("#schedule-list"))
    ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
}

$("#wrong-search").addEventListener("input", renderWrongAnswers);
$$(".filter-button").forEach((button) => button.addEventListener("click", () => {
  reviewFilter = button.dataset.reviewFilter;
  $$(".filter-button").forEach((item) => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  renderWrongAnswers();
}));

$("#wrong-answers-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-question-id]");
  if (!button) return;
  const answer = wrongAnswers.find((item) => item.questionId === button.dataset.questionId);
  if (!answer) return;
  const updated = wrongAnswers.map((item) => item === answer ? { ...item, reviewed: !item.reviewed } : item);
  if (!writeStorage(STORAGE_KEYS.wrongAnswers, updated)) return;
  wrongAnswers = updated;
  renderWrongAnswers();
  showToast(answer.reviewed ? "ย้ายกลับไปยังข้อที่ต้องทบทวน" : "ทำเครื่องหมายว่าทบทวนแล้ว");
});

window.addEventListener("gready:wrong-answer", (event) => addWrongAnswer(event.detail));
window.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);

window.addEventListener("gready:scores-updated", (event) => {
  const incomingScores = event.detail?.scores;
  if (!Array.isArray(incomingScores)) {
    console.error("The gready:scores-updated event requires a scores array.");
    showToast("รับข้อมูลคะแนนไม่สำเร็จ");
    return;
  }

  const customTopics = Array.isArray(plan.customTopics) ? plan.customTopics : [];
  const knownTopics = new Set([...defaultTopics, ...customTopics].map((topic) => topic.id));
  const updatedScores = new Map();
  let invalidScoreCount = 0;
  for (const result of incomingScores) {
    if (!result || typeof result !== "object") {
      console.warn("Skipped an invalid topic score.", result);
      invalidScoreCount += 1;
      continue;
    }
    const score = Number(result.scorePercent);
    if (result.scorePercent === null || result.scorePercent === "" ||
        !knownTopics.has(result.topicId) || !Number.isFinite(score) || score < 0 || score > 100) {
      console.warn("Skipped an invalid topic score.", result);
      invalidScoreCount += 1;
      continue;
    }
    updatedScores.set(result.topicId, score);
  }
  if (incomingScores.length > 0 && invalidScoreCount === incomingScores.length) {
    showToast("ข้อมูลคะแนนไม่ถูกต้อง จึงยังไม่ปรับแผน");
    return;
  }

  topicScores = updatedScores;
  hasScoreData = updatedScores.size > 0;
  isDemoScoreData = false;
  const schedule = plan.scheduleVersion === 4 ? plan.schedule : rescheduleUpcomingTopics(plan);
  let scheduleSaved = true;
  if (schedule) {
    const updatedPlan = { ...plan, schedule };
    if (writeStorage(STORAGE_KEYS.plan, updatedPlan)) plan = updatedPlan;
    else scheduleSaved = false;
  } else {
    scheduleSaved = false;
  }
  renderPlan();
  if (invalidScoreCount > 0 && scheduleSaved) {
    showToast("อัปเดตแผนแล้ว แต่ข้ามข้อมูลคะแนนบางรายการที่ไม่ถูกต้อง");
    return;
  }
  if (!scheduleSaved) {
    if (schedule) return;
    showToast("ปรับคำแนะนำแล้ว แต่จัดตารางหัวข้อใหม่ไม่สำเร็จ");
    return;
  }
  showToast(hasScoreData ? "อัปเดตแผนตามผลคะแนนแล้ว" : "ยังไม่มีคะแนน ใช้ลำดับแนะนำตั้งต้น");
});


if (!hasCompleteSchedule(plan) || plan.scheduleVersion !== 4) {
  const createdAt = isoDate(today);
  const schedule = createSchedule(plan, createdAt);
  plan = { ...plan, createdAt, schedule: schedule || [], scheduleVersion: 4 };
  delete plan.weeklyHours;
  writeStorage(STORAGE_KEYS.plan, plan);
}
migrateCompletedTopicStatuses();

$("#exam-date").min = isoDate(addDays(today, 1));
$("#exam-date").value = plan.examDate;
renderPlan();
renderWrongAnswers();
observeRevealElements();
updateReadingProgress();
