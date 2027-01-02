const key = "gready-results";

export function readResults() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved?.latest?.questions) && Number.isFinite(saved.xp) && saved.xp >= 0) return saved;
  } catch {
    // A damaged or unavailable local store should not block navigation.
  }
  return { latest: null, xp: 0 };
}

export function recordResult(attempt) {
  const { xp, latest } = readResults();
  if (latest?.id === attempt.id) return;
  const correct = attempt.questions.filter(q => q.selectedAnswer != null && q.selectedAnswer === q.correctAnswer);
  localStorage.setItem(key, JSON.stringify({ latest: attempt, xp: xp + 10 * correct.length }));

  const wrong = attempt.questions.filter(q => q.selectedAnswer != null && q.selectedAnswer !== q.correctAnswer);
  if (!wrong.length) return;
  const notebookKey = "gready-wrong-answers";
  const previous = JSON.parse(localStorage.getItem(notebookKey)) ?? [];
  const newIds = new Set(wrong.map(q => q.questionId));
  const entries = wrong.map(q => ({ ...q, reviewed: false, attemptedAt: new Date().toISOString() }));
  localStorage.setItem(notebookKey, JSON.stringify([...entries, ...previous.filter(q => !newIds.has(q.questionId))]));
}
