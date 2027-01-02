const STORAGE_KEYS = {
  plan: "gready-study-plan",
  completed: "gready-completed-topics",
  wrongAnswers: "gready-wrong-answers",
};
const DEFAULT_WEEK_COUNT = 1;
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
  weekCount: DEFAULT_WEEK_COUNT,
});
let completed = new Set(readStorage(STORAGE_KEYS.completed, ["english", "law", "thai"]));
let wrongAnswers = readStorage(STORAGE_KEYS.wrongAnswers, null) ?? seedWrongAnswers;
let reviewFilter = "ทั้งหมด";
let toastTimer;
let revealObserver;
let hasRenderedPlan = false;
let hasRenderedWrongAnswers = false;
let draftCustomTopics = [];
let draftAssignedTopicIds = new Set();
let draftTopicHours = new Map();
let draftSchedule = [];
let draftWeekCount = DEFAULT_WEEK_COUNT;
let draftWeekIndex = 0;
let draftSubjectFilter = "";
let draftTopicSearch = "";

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

function createOccurrenceId() {
  return `occ-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function distributeTopics(topics, weeks) {
  const assignments = weeks.map((week) => ({
    ...week,
    topicIds: [...week.topicIds],
    occurrenceIds: [...(week.occurrenceIds || [])],
  }));
  if (assignments.length === 0) return topics.length === 0 ? assignments : null;
  for (const [index, topic] of topics.entries()) {
    const weekIndex = topics.length === 1
      ? 0
      : Math.round(index * (assignments.length - 1) / (topics.length - 1));
    const week = assignments[weekIndex];
    week.topicIds.push(topic.id);
    week.occurrenceIds.push(createOccurrenceId());
    week.hours += topic.hours;
  }
  return assignments;
}

function createScheduleWeeks(targetPlan, startDateValue = isoDate(today)) {
  const startDate = new Date(`${startDateValue}T00:00:00`);
  const savedWeekCount = Array.isArray(targetPlan.schedule) ? targetPlan.schedule.length : 0;
  const weekCount = Number.isInteger(targetPlan.weekCount) && targetPlan.weekCount > 0
    ? targetPlan.weekCount
    : savedWeekCount || DEFAULT_WEEK_COUNT;
  return Array.from({ length: weekCount }, (_, index) => ({
    week: index + 1,
    startDate: isoDate(addDays(startDate, index * 7)),
    endDate: isoDate(addDays(startDate, index * 7 + 6)),
    topicIds: [],
    occurrenceIds: [],
    hours: 0,
  }));
}

function createSchedule(targetPlan, startDateValue = isoDate(today)) {
  const weeks = createScheduleWeeks(targetPlan, startDateValue);
  const schedule = distributeTopics(getPrioritizedTopics(targetPlan), weeks);
  return schedule;
}

function createEditableSchedule(targetPlan, startDateValue, existingSchedule = []) {
  const selectedTopicIds = new Set(Array.isArray(targetPlan.topicIds)
    ? targetPlan.topicIds
    : getPlanTopicIds(targetPlan));
  const topics = selectedTopicIds.size ? getPlanTopics(targetPlan) : [];
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const existingWeeks = new Map(existingSchedule.map((week) => [week.week, week]));
  const usedOccurrenceIds = new Set();
  return createScheduleWeeks(targetPlan, startDateValue).map((week) => {
    const oldWeek = existingWeeks.get(week.week);
    const oldTopicIds = Array.isArray(oldWeek?.topicIds) ? oldWeek.topicIds : [];
    const oldOccurrenceIds = Array.isArray(oldWeek?.occurrenceIds) ? oldWeek.occurrenceIds : [];
    const topicIds = [];
    const occurrenceIds = [];
    oldTopicIds.forEach((topicId, index) => {
      if (!selectedTopicIds.has(topicId) || !topicById.has(topicId)) return;
      topicIds.push(topicId);
      let occurrenceId = oldOccurrenceIds[index];
      if (typeof occurrenceId !== "string" || usedOccurrenceIds.has(occurrenceId)) {
        do {
          occurrenceId = createOccurrenceId();
        } while (usedOccurrenceIds.has(occurrenceId));
      }
      usedOccurrenceIds.add(occurrenceId);
      occurrenceIds.push(occurrenceId);
    });
    const hours = topicIds.reduce((sum, topicId) => sum + topicById.get(topicId).hours, 0);
    return { ...week, topicIds, occurrenceIds, hours };
  });
}

function getSchedule(targetPlan = plan) {
  const topicsById = new Map(getPlanTopics(targetPlan).map((topic) => [topic.id, topic]));
  return (targetPlan.schedule || []).map((week) => ({
    ...week,
    start: new Date(`${week.startDate}T00:00:00`),
    end: new Date(`${week.endDate}T00:00:00`),
    tasks: week.topicIds.map((topicId, occurrenceIndex) => {
      const topic = topicsById.get(topicId);
      return topic
        ? {
          ...topic,
          occurrenceId: week.occurrenceIds?.[occurrenceIndex] || `legacy-${week.week}-${occurrenceIndex}`,
          occurrenceIndex,
        }
        : null;
    }).filter(Boolean),
  }));
}

function hasCompleteSchedule(targetPlan) {
  if (!Array.isArray(targetPlan.schedule)) return false;
  const selectedTopicIds = getPlanTopicIds(targetPlan);
  const selectedTopicIdSet = new Set(selectedTopicIds);
  const availableTopicIds = new Set(getPlanTopics(targetPlan).map((topic) => topic.id));
  const occurrenceIds = new Set();
  return targetPlan.schedule.every((week) => {
    if (!Array.isArray(week.topicIds) || !Array.isArray(week.occurrenceIds) ||
        week.topicIds.length !== week.occurrenceIds.length) return false;
    return week.topicIds.every((topicId, index) => {
      const occurrenceId = week.occurrenceIds[index];
      if (!selectedTopicIdSet.has(topicId) || !availableTopicIds.has(topicId) ||
          typeof occurrenceId !== "string" || occurrenceIds.has(occurrenceId)) return false;
      occurrenceIds.add(occurrenceId);
      return true;
    });
  });
}

function migrateCompletedTopicStatuses() {
  const updated = new Set();
  const legacyTopicIds = new Set();
  const legacyWeeklyTopics = new Set();
  completed.forEach((key) => {
    if (typeof key !== "string") return;
    if (key.startsWith("week:") && key.includes(":occurrence:")) {
      updated.add(key);
      return;
    }
    const weeklyMatch = key.match(/^week:(\d+):topic:(.+)$/);
    if (weeklyMatch) {
      legacyWeeklyTopics.add(`${weeklyMatch[1]}:${weeklyMatch[2]}`);
      return;
    }
    legacyTopicIds.add(key);
  });
  const migratedLegacyKeys = new Set();
  (plan.schedule || []).forEach((week) => {
    week.topicIds.forEach((topicId, index) => {
      const weeklyKey = `${week.week}:${topicId}`;
      if (legacyWeeklyTopics.has(weeklyKey) && !migratedLegacyKeys.has(weeklyKey)) {
        updated.add(topicOccurrenceKey(week.week, week.occurrenceIds[index]));
        migratedLegacyKeys.add(weeklyKey);
      } else if (legacyTopicIds.has(topicId) && !migratedLegacyKeys.has(topicId)) {
        updated.add(topicOccurrenceKey(week.week, week.occurrenceIds[index]));
        migratedLegacyKeys.add(topicId);
      }
    });
  });
  if (updated.size === completed.size && [...updated].every((key) => completed.has(key))) return;
  if (writeStorage(STORAGE_KEYS.completed, [...updated])) completed = updated;
}

function dateRange(start, end) {
  const format = (date) => date.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
  const year = end.getFullYear();
  const startYear = start.getFullYear() === year ? "" : ` ${start.getFullYear()}`;
  return `${format(start)}${startYear} — ${format(end)} ${year}`;
}

function topicOccurrenceKey(weekNumber, occurrenceId) {
  return `week:${weekNumber}:occurrence:${occurrenceId}`;
}

function isTopicCompleted(weekNumber, occurrenceId) {
  return completed.has(topicOccurrenceKey(weekNumber, occurrenceId));
}

function renderPlan() {
  const schedule = getSchedule();
  const topicCount = schedule.reduce((total, week) => total + week.tasks.length, 0);
  const completedCount = schedule.reduce((total, week) =>
    total + week.tasks.filter((topic) =>
      isTopicCompleted(week.week, topic.occurrenceId)).length, 0);
  const plannedHours = schedule.reduce((total, week) => total + week.hours, 0);
  const progress = topicCount ? Math.round((completedCount / topicCount) * 100) : 0;
  const todayValue = isoDate(today);
  const currentWeek = schedule.find((week) => week.startDate <= todayValue && week.endDate >= todayValue)
    || schedule.find((week) => week.startDate > todayValue);
  const prioritizedTopics = getPrioritizedTopics(plan);
  const priorityTopic = prioritizedTopics.find((topic) =>
    schedule.some((week) => week.tasks.some((item) =>
      item.id === topic.id && !isTopicCompleted(week.week, item.occurrenceId))));
  const priorityOccurrence = priorityTopic && schedule.flatMap((week) =>
    week.tasks.map((topic) => ({ topic, week })))
    .find(({ topic, week }) => topic.id === priorityTopic.id &&
      !isTopicCompleted(week.week, topic.occurrenceId));
  const nextStudyTopic = currentWeek?.tasks.find((topic) =>
    !isTopicCompleted(currentWeek.week, topic.occurrenceId))
    || schedule.flatMap((week) => week.tasks.map((topic) => ({ topic, week })))
      .find(({ topic, week }) =>
        !isTopicCompleted(week.week, topic.occurrenceId))?.topic
    || priorityTopic;
  $("#planned-week-count").textContent = String(schedule.length);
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
    const tasks = week.tasks.map((topic) => {
      const isDone = isTopicCompleted(week.week, topic.occurrenceId);
      const isPriority = topic.occurrenceId === priorityOccurrence?.topic.occurrenceId;
      const overdue = !isDone && week.endDate < todayValue;
      return `<label class="study-task ${isDone ? "done" : ""}">
        <input class="task-check" type="checkbox" data-topic="${escapeHtml(topic.id)}" data-week="${week.week}" data-occurrence="${escapeHtml(topic.occurrenceId)}" ${isDone ? "checked" : ""} aria-label="ทำเครื่องหมายว่าอ่าน ${escapeHtml(topic.title)} ในสัปดาห์ที่ ${week.week} แล้ว" />
        <span class="task-copy"><span class="task-name">${escapeHtml(topic.title)}</span><span class="task-subject">${escapeHtml(topic.subject)}</span>${isPriority ? '<span class="task-priority">ควรเริ่มก่อน</span>' : ""}${overdue ? '<span class="task-late">ค้างอ่าน</span>' : ""}</span>
        <span class="task-duration">${topic.hours} ชม.</span>
      </label>`;
    }).join("");
    const reviewNote = '<div class="week-review"><span aria-hidden="true">✦</span><div><strong>ยังไม่ได้จัดหัวข้อ</strong><p>เพิ่มหรือแก้หัวข้อได้จากปุ่มปรับแผนอ่าน</p></div></div>';
    return `<article class="week-card ${hasRenderedPlan ? "" : "reveal-on-scroll"} ${isCurrentWeek ? "current-week" : ""}" id="${isCurrentWeek ? "current-week" : ""}">
      <div class="week-info"><span class="week-number">สัปดาห์ที่ ${week.week}${isCurrentWeek ? " / ปัจจุบัน" : ""}</span><span class="week-date">${dateRange(week.start, week.end)}</span></div>
      <div class="week-tasks">${tasks || reviewNote}</div>
      <div class="week-load">
        ${isReviewWeek
          ? '<div class="week-load-top"><span>แผนสัปดาห์นี้</span><strong>ยังว่าง</strong></div><div class="week-load-goal">จัดหัวข้อได้ในปุ่มปรับแผน</div><div class="week-load-remaining">ไม่มีข้อจำกัดจำนวนรายการ</div>'
          : `<div class="week-load-top"><span>หัวข้อในแผน</span><strong>${week.tasks.length} เรื่อง</strong></div>
            <div class="week-load-goal">เวลาอ่านรวมประมาณ ${formatHours(week.hours)} ชม.</div>
            <div class="week-load-remaining">แบ่งเวลาอ่านเองได้ตามวันที่ว่าง</div>`}
      </div>
    </article>`;
  }).join("");
  observeRevealElements(list);
  hasRenderedPlan = true;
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

function getDraftPlan() {
  return {
    weekCount: draftWeekCount,
    topicIds: [...draftAssignedTopicIds],
    topicHours: Object.fromEntries([...draftAssignedTopicIds].map((topicId) =>
      [topicId, draftTopicHours.get(topicId)])),
    customTopics: [...draftCustomTopics],
  };
}

function getDraftHours(topic) {
  const hours = draftTopicHours.get(topic.id);
  return Number.isFinite(hours) && hours > 0 ? hours : topic.hours;
}

function renderWeeklyAssignmentEditor() {
  const editor = $("#weekly-assignment-editor");
  if (!draftSchedule.length) {
    editor.innerHTML = '<p class="weekly-assignment-empty">ยังไม่มีสัปดาห์ให้อ่าน</p>';
    return;
  }
  draftWeekIndex = Math.max(0, Math.min(draftWeekIndex, draftSchedule.length - 1));
  if (!getDraftSubjects().includes(draftSubjectFilter)) draftSubjectFilter = "";
  const week = draftSchedule[draftWeekIndex];
  const topicById = new Map(getDraftTopics().map((topic) => [topic.id, topic]));
  const assignments = week.topicIds.map((topicId, occurrenceIndex) => {
    const topic = topicById.get(topicId);
    if (!topic) return "";
    return `<div class="weekly-assignment">
      <span><strong>${escapeHtml(topic.title)}</strong><small data-assignment-hours="${escapeHtml(topic.id)}">${escapeHtml(topic.subject)} · ประมาณ ${getDraftHours(topic)} ชม./ครั้ง</small></span>
      <button class="remove-topic-button" type="button" data-remove-assignment-index="${occurrenceIndex}" aria-label="นำ ${escapeHtml(topic.title)} ออกจากสัปดาห์ที่ ${week.week}">×</button>
    </div>`;
  }).join("");
  const weekHours = week.topicIds.reduce((total, topicId) => {
    const topic = topicById.get(topicId);
    return total + (topic ? getDraftHours(topic) : 0);
  }, 0);
  const subjectOptions = getDraftSubjects().map((subject) =>
    `<option value="${escapeHtml(subject)}" ${subject === draftSubjectFilter ? "selected" : ""}>${escapeHtml(subject)}</option>`).join("");
  const weekOptions = draftSchedule.map((item, index) => {
    const startDate = new Date(`${item.startDate}T00:00:00`);
    const endDate = new Date(`${item.endDate}T00:00:00`);
    return `<option value="${index}" ${index === draftWeekIndex ? "selected" : ""}>สัปดาห์ที่ ${item.week} · ${dateRange(startDate, endDate)} · ${item.topicIds.length} รายการ</option>`;
  }).join("");
  const startDate = new Date(`${week.startDate}T00:00:00`);
  const endDate = new Date(`${week.endDate}T00:00:00`);
  editor.innerHTML = `<div class="weekly-plan-nav">
      <button class="week-nav-button" type="button" data-week-nav="-1" ${draftWeekIndex === 0 ? "disabled" : ""} aria-label="ไปสัปดาห์ก่อนหน้า">‹</button>
      <label class="sr-only" for="assignment-week-select">เลือกสัปดาห์</label>
      <select class="field-input" id="assignment-week-select">${weekOptions}</select>
      <button class="week-nav-button" type="button" data-week-nav="1" ${draftWeekIndex === draftSchedule.length - 1 ? "disabled" : ""} aria-label="ไปสัปดาห์ถัดไป">›</button>
    </div>
    <div class="weekly-plan-actions">
      <span>${draftSchedule.length} สัปดาห์ในแผน</span>
      <button class="button button-secondary" type="button" data-add-week>＋ เพิ่มสัปดาห์ถัดไป</button>
    </div>
    <section class="weekly-assignment-week">
      <div class="weekly-assignment-week-head">
        <strong>สัปดาห์ที่ ${week.week}</strong>
        <span data-week-total>${dateRange(startDate, endDate)} · ${week.topicIds.length} รายการ · ประมาณ ${formatHours(weekHours)} ชม.</span>
      </div>
      <div class="weekly-assignment-items">${assignments || '<p class="weekly-assignment-empty">ยังไม่มีหัวข้อในสัปดาห์นี้</p>'}</div>
    </section>
    <section class="weekly-topic-picker">
      <h3>เพิ่มหัวข้อลงในสัปดาห์นี้</h3>
      <div class="weekly-topic-filters">
        <label><span>วิชา</span><select class="field-input" id="assignment-subject-filter"><option value="">ทุกวิชา</option>${subjectOptions}</select></label>
        <label><span>ค้นหาหัวข้อ</span><input class="field-input" id="assignment-topic-search" type="search" value="${escapeHtml(draftTopicSearch)}" placeholder="พิมพ์ชื่อหัวข้อ" /></label>
      </div>
      <div class="weekly-topic-results" id="assignment-topic-results"></div>
      <details class="custom-topic-editor">
        <summary>＋ เพิ่มหัวข้อหรือวิชาใหม่ แล้วใส่ในสัปดาห์นี้</summary>
        <div class="custom-topic-fields">
          <label class="sr-only" for="custom-topic-subject-select">เลือกวิชาสำหรับหัวข้อใหม่</label>
          <select class="field-input" id="custom-topic-subject-select"><option value="">เลือกวิชา</option>${subjectOptions}<option value="__new_subject__">＋ เพิ่มวิชาใหม่</option></select>
          <label class="sr-only" for="custom-subject-name">ชื่อวิชาใหม่</label>
          <input class="field-input hidden" id="custom-subject-name" type="text" maxlength="60" placeholder="พิมพ์ชื่อวิชาใหม่" />
          <label class="sr-only" for="custom-topic-title">ชื่อหัวข้อใหม่</label>
          <input class="field-input" id="custom-topic-title" type="text" maxlength="100" placeholder="ชื่อหัวข้อใหม่" />
          <label class="sr-only" for="custom-topic-hours">เวลาอ่านหัวข้อนี้ต่อครั้ง</label>
          <input class="field-input" id="custom-topic-hours" type="number" min="0.5" max="40" step="0.5" value="2" />
          <button class="button button-secondary" id="add-custom-topic" type="button">＋ เพิ่มในสัปดาห์นี้</button>
        </div>
      </details>
    </section>`;
  const subjectFilter = $("#assignment-subject-filter");
  subjectFilter.value = getDraftSubjects().includes(draftSubjectFilter) ? draftSubjectFilter : "";
  renderTopicSearchResults();
}

function renderTopicSearchResults() {
  const results = $("#assignment-topic-results");
  if (!results) return;
  const query = draftTopicSearch.trim().toLocaleLowerCase("th");
  const topics = getDraftTopics().filter((topic) =>
    (!draftSubjectFilter || topic.subject === draftSubjectFilter) &&
    (!query || `${topic.title} ${topic.subject}`.toLocaleLowerCase("th").includes(query)));
  const week = draftSchedule[draftWeekIndex];
  results.innerHTML = topics.map((topic) => {
    const isRepeated = week?.topicIds.includes(topic.id);
    return `<div class="weekly-topic-result">
      <span class="weekly-topic-copy"><strong>${escapeHtml(topic.title)}</strong><small>${escapeHtml(topic.subject)}</small></span>
      <label class="weekly-topic-hours"><span>ชม./ครั้ง</span><input type="number" min="0.5" max="40" step="0.5" value="${getDraftHours(topic)}" data-topic-hours="${escapeHtml(topic.id)}" aria-label="เวลาอ่าน ${escapeHtml(topic.title)} ต่อครั้ง" /></label>
      <button class="button button-secondary" type="button" data-add-assignment-topic="${escapeHtml(topic.id)}">${isRepeated ? "เพิ่มอีกครั้ง" : "เพิ่ม"}</button>
      ${topic.id.startsWith("custom-") ? `<button class="remove-topic-button" type="button" data-delete-custom-topic="${escapeHtml(topic.id)}" aria-label="ลบหัวข้อ ${escapeHtml(topic.title)}">×</button>` : ""}
    </div>`;
  }).join("") || '<p class="weekly-assignment-empty">ไม่พบหัวข้อ ลองค้นหาคำอื่นหรือเพิ่มหัวข้อใหม่</p>';
}

function updateDraftHourDisplays(topicId) {
  const topic = getDraftTopics().find((item) => item.id === topicId);
  if (!topic) return;
  const hours = getDraftHours(topic);
  draftSchedule.forEach((week) => {
    week.hours = week.topicIds.reduce((total, id) => {
      const assignedTopic = getDraftTopics().find((item) => item.id === id);
      return total + (assignedTopic ? getDraftHours(assignedTopic) : 0);
    }, 0);
  });
  $$("[data-assignment-hours]", $("#weekly-assignment-editor"))
    .filter((element) => element.dataset.assignmentHours === topicId)
    .forEach((element) => {
      element.textContent = `${topic.subject} · ประมาณ ${hours} ชม./ครั้ง`;
    });
  const week = draftSchedule[draftWeekIndex];
  const startDate = new Date(`${week.startDate}T00:00:00`);
  const endDate = new Date(`${week.endDate}T00:00:00`);
  $("[data-week-total]", $("#weekly-assignment-editor")).textContent =
    `${dateRange(startDate, endDate)} · ${week.topicIds.length} รายการ · ประมาณ ${formatHours(week.hours)} ชม.`;
}

function addDraftWeek() {
  const previousWeek = draftSchedule[draftSchedule.length - 1];
  const startDate = previousWeek
    ? addDays(new Date(`${previousWeek.endDate}T00:00:00`), 1)
    : new Date(today);
  draftSchedule.push({
    week: draftSchedule.length + 1,
    startDate: isoDate(startDate),
    endDate: isoDate(addDays(startDate, 6)),
    topicIds: [],
    occurrenceIds: [],
    hours: 0,
  });
  draftWeekCount = draftSchedule.length;
  draftWeekIndex = draftSchedule.length - 1;
  renderWeeklyAssignmentEditor();
}

function preparePlanEditor() {
  $("#plan-error").classList.add("hidden");
  draftCustomTopics = Array.isArray(plan.customTopics)
    ? plan.customTopics.filter((topic) =>
      topic && typeof topic.id === "string" && typeof topic.title === "string" &&
      typeof topic.subject === "string" && Number.isFinite(topic.hours) && topic.hours > 0)
    : [];
  const assignedTopicIds = (plan.schedule || []).flatMap((week) => week.topicIds || []);
  draftAssignedTopicIds = new Set(assignedTopicIds.length ? assignedTopicIds : getPlanTopicIds(plan));
  const savedTopicHours = plan.topicHours && typeof plan.topicHours === "object" ? plan.topicHours : {};
  draftTopicHours = new Map(getDraftTopics().map((topic) => {
    const savedHours = savedTopicHours[topic.id];
    return [topic.id, Number.isFinite(savedHours) && savedHours > 0 ? savedHours : topic.hours];
  }));
  draftWeekCount = Array.isArray(plan.schedule) && plan.schedule.length > 0
    ? plan.schedule.length
    : Number.isInteger(plan.weekCount) && plan.weekCount > 0 ? plan.weekCount : DEFAULT_WEEK_COUNT;
  draftWeekIndex = 0;
  draftSubjectFilter = "";
  draftTopicSearch = "";
  draftSchedule = createEditableSchedule(getDraftPlan(), isoDate(today), plan.schedule || []);
  renderWeeklyAssignmentEditor();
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
$("#weekly-assignment-editor").addEventListener("click", (event) => {
  if (event.target.closest("[data-add-week]")) {
    addDraftWeek();
    return;
  }
  const weekNav = event.target.closest("[data-week-nav]");
  if (weekNav) {
    draftWeekIndex += Number(weekNav.dataset.weekNav);
    renderWeeklyAssignmentEditor();
    return;
  }
  const removeButton = event.target.closest("[data-remove-assignment-index]");
  if (removeButton) {
    const occurrenceIndex = Number(removeButton.dataset.removeAssignmentIndex);
    const week = draftSchedule[draftWeekIndex];
    if (!week || !Number.isInteger(occurrenceIndex) ||
        occurrenceIndex < 0 || occurrenceIndex >= week.topicIds.length) return;
    const [removedTopicId] = week.topicIds.splice(occurrenceIndex, 1);
    week.occurrenceIds.splice(occurrenceIndex, 1);
    const topicById = new Map(getDraftTopics().map((topic) => [topic.id, topic]));
    week.hours = week.topicIds.reduce((total, topicId) =>
      total + (topicById.has(topicId) ? getDraftHours(topicById.get(topicId)) : 0), 0);
    if (!draftSchedule.some((item) => item.topicIds.includes(removedTopicId))) {
      draftAssignedTopicIds.delete(removedTopicId);
    }
    renderWeeklyAssignmentEditor();
    return;
  }
  const deleteButton = event.target.closest("[data-delete-custom-topic]");
  if (deleteButton) {
    const topicId = deleteButton.dataset.deleteCustomTopic;
    draftCustomTopics = draftCustomTopics.filter((topic) => topic.id !== topicId);
    draftTopicHours.delete(topicId);
    draftAssignedTopicIds.delete(topicId);
    draftSchedule.forEach((week) => {
      const remaining = week.topicIds.map((id, index) => ({ id, occurrenceId: week.occurrenceIds[index] }))
        .filter((item) => item.id !== topicId);
      week.topicIds = remaining.map((item) => item.id);
      week.occurrenceIds = remaining.map((item) => item.occurrenceId);
      week.hours = week.topicIds.reduce((total, id) => {
        const topic = getDraftTopics().find((item) => item.id === id);
        return total + (topic ? getDraftHours(topic) : 0);
      }, 0);
    });
    renderWeeklyAssignmentEditor();
    return;
  }
  if (event.target.closest("#add-custom-topic")) {
    const subjectOption = $("#custom-topic-subject-select").value;
    const subject = subjectOption === "__new_subject__"
      ? $("#custom-subject-name").value.trim()
      : subjectOption;
    const title = $("#custom-topic-title").value.trim();
    const hours = Number($("#custom-topic-hours").value);
    if (!subject || !title || !Number.isFinite(hours) || hours < 0.5 || hours > 40) {
      showPlanError("เลือกหรือเพิ่มวิชา กรอกชื่อหัวข้อ และระบุเวลา 0.5–40 ชั่วโมง");
      return;
    }
    const duplicate = getDraftTopics().some((topic) =>
      topic.subject.toLocaleLowerCase("th") === subject.toLocaleLowerCase("th") &&
      topic.title.toLocaleLowerCase("th") === title.toLocaleLowerCase("th"));
    if (duplicate) {
      showPlanError("วิชานี้มีหัวข้อดังกล่าวอยู่แล้ว เลือกหัวข้อนั้นเพื่อเพิ่มซ้ำได้");
      return;
    }
    let id;
    do {
      id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    } while (getDraftTopics().some((topic) => topic.id === id));
    const topic = { id, title, subject, hours };
    draftCustomTopics.push(topic);
    draftTopicHours.set(id, hours);
    draftAssignedTopicIds.add(id);
    draftSubjectFilter = subject;
    const week = draftSchedule[draftWeekIndex];
    week.topicIds.push(id);
    week.occurrenceIds.push(createOccurrenceId());
    week.hours += hours;
    $("#custom-topic-title").value = "";
    $("#custom-subject-name").value = "";
    $("#plan-error").classList.add("hidden");
    renderWeeklyAssignmentEditor();
    showToast("เพิ่มหัวข้อในสัปดาห์นี้แล้ว");
    return;
  }
  const addButton = event.target.closest("[data-add-assignment-topic]");
  if (!addButton) return;
  const topic = getDraftTopics().find((item) => item.id === addButton.dataset.addAssignmentTopic);
  const week = draftSchedule[draftWeekIndex];
  if (!topic || !week) return;
  week.topicIds.push(topic.id);
  week.occurrenceIds.push(createOccurrenceId());
  week.hours += getDraftHours(topic);
  draftAssignedTopicIds.add(topic.id);
  $("#plan-error").classList.add("hidden");
  renderWeeklyAssignmentEditor();
});

$("#weekly-assignment-editor").addEventListener("change", (event) => {
  if (event.target.matches("#assignment-week-select")) {
    draftWeekIndex = Number(event.target.value);
    renderWeeklyAssignmentEditor();
    return;
  }
  if (event.target.matches("#assignment-subject-filter")) {
    draftSubjectFilter = event.target.value;
    renderTopicSearchResults();
    return;
  }
  if (event.target.matches("#custom-topic-subject-select")) {
    const isNewSubject = event.target.value === "__new_subject__";
    $("#custom-subject-name").classList.toggle("hidden", !isNewSubject);
    if (isNewSubject) $("#custom-subject-name").focus();
    return;
  }
  const hoursInput = event.target.closest("[data-topic-hours]");
  if (hoursInput) {
    const hours = hoursInput.valueAsNumber;
    if (!Number.isFinite(hours) || hours < 0.5 || hours > 40) {
      const topic = getDraftTopics().find((item) => item.id === hoursInput.dataset.topicHours);
      if (topic) hoursInput.value = String(getDraftHours(topic));
      showPlanError("ระบุเวลาอ่านต่อครั้งระหว่าง 0.5–40 ชั่วโมง");
      return;
    }
    draftTopicHours.set(hoursInput.dataset.topicHours, hours);
    $("#plan-error").classList.add("hidden");
    updateDraftHourDisplays(hoursInput.dataset.topicHours);
  }
});

$("#weekly-assignment-editor").addEventListener("input", (event) => {
  if (event.target.matches("#assignment-topic-search")) {
    draftTopicSearch = event.target.value;
    renderTopicSearchResults();
  }
});

$("#weekly-assignment-editor").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  if (event.target.matches("#custom-subject-name, #custom-topic-title, #custom-topic-hours")) {
    event.preventDefault();
    $("#add-custom-topic").click();
    return;
  }
  if (event.target.matches("#assignment-topic-search")) event.preventDefault();
});

$("#plan-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const error = $("#plan-error");
  const selectedTopicIds = [...new Set(draftSchedule.flatMap((week) => week.topicIds))];
  if (selectedTopicIds.length === 0) {
    showPlanError("เพิ่มอย่างน้อย 1 หัวข้อลงในสัปดาห์ใดก็ได้ก่อนบันทึก");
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
    createdAt,
    weekCount: draftSchedule.length,
    topicIds: selectedTopicIds,
    topicHours: Object.fromEntries(selectedTopicIds.map((topicId) =>
      [topicId, draftTopicHours.get(topicId)])),
    customTopics: [...draftCustomTopics],
    scheduleVersion: 6,
  };
  const topicsById = new Map(getPlanTopics(newPlan).map((topic) => [topic.id, topic]));
  const schedule = createEditableSchedule(newPlan, createdAt, draftSchedule).map((week) => ({
    ...week,
    hours: week.topicIds.reduce((total, topicId) =>
      total + (topicsById.get(topicId)?.hours || 0), 0),
  }));
  if (!schedule) {
    showPlanError("สร้างตารางไม่สำเร็จ ลองเพิ่มหัวข้อและบันทึกแผนอีกครั้ง");
    return;
  }
  const assignedCount = schedule.reduce((total, week) => total + week.topicIds.length, 0);
  if (assignedCount === 0) {
    showPlanError("เพิ่มหัวข้อในอย่างน้อยหนึ่งสัปดาห์ก่อนบันทึกแผน");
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
  showToast(`บันทึกแผนแล้ว · ${assignedCount} รายการ · ${schedule.length} สัปดาห์`);
});

$("#schedule-list").addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-topic]");
  if (!checkbox) return;
  const markedAsDone = checkbox.checked;
  const updatedCompleted = new Set(completed);
  const completionKey = topicOccurrenceKey(Number(checkbox.dataset.week), checkbox.dataset.occurrence);
  if (markedAsDone) updatedCompleted.add(completionKey);
  else updatedCompleted.delete(completionKey);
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
  renderPlan();
  if (invalidScoreCount > 0) {
    showToast("อัปเดตคำแนะนำแล้ว แต่ข้ามข้อมูลคะแนนบางรายการที่ไม่ถูกต้อง");
    return;
  }
  showToast(hasScoreData ? "อัปเดตคำแนะนำแล้ว โดยไม่เปลี่ยนตารางที่คุณจัดไว้" : "ล้างคะแนนแล้ว ตารางที่คุณจัดไว้ยังเหมือนเดิม");
});


if (!hasCompleteSchedule(plan) || plan.scheduleVersion !== 6 ||
    plan.weekCount !== plan.schedule?.length) {
  const createdAt = plan.createdAt || isoDate(today);
  const existingSchedule = Array.isArray(plan.schedule) && plan.schedule.length > 0
    ? plan.schedule
    : null;
  const weekCount = existingSchedule?.length ||
    (Number.isInteger(plan.weekCount) && plan.weekCount > 0 ? plan.weekCount : DEFAULT_WEEK_COUNT);
  const migratedPlan = { ...plan, createdAt, weekCount };
  const schedule = existingSchedule
    ? createEditableSchedule({ ...migratedPlan, topicIds: getPlanTopicIds(plan) }, createdAt, existingSchedule)
    : createSchedule(migratedPlan, createdAt);
  plan = { ...migratedPlan, schedule: schedule || [], scheduleVersion: 6 };
  delete plan.examDate;
  delete plan.weeklyHours;
  writeStorage(STORAGE_KEYS.plan, plan);
}
migrateCompletedTopicStatuses();

renderPlan();
renderWrongAnswers();
if (new URLSearchParams(location.search).get("view") === "notes") switchView("notes");
observeRevealElements();
updateReadingProgress();
