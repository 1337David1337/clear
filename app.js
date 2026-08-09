const STORAGE_KEY = "clear.debts.v1";
const META_KEY = "clear.meta.v1";

const PATH_MILESTONES = [0, 25, 50, 75, 100];

const MILESTONE_TOASTS = [
  { id: "pct_25", at: 25, label: "Четверть пути позади" },
  { id: "pct_50", at: 50, label: "Половина долгов погашена" },
  { id: "pct_75", at: 75, label: "Финишная прямая" },
  { id: "all_clear", at: 100, label: "Все долги закрыты" },
];

const els = {
  hero: document.getElementById("hero"),
  heroLine: document.getElementById("heroLine"),
  heroSub: document.getElementById("heroSub"),
  overall: document.getElementById("overall"),
  overallFill: document.getElementById("overallFill"),
  overallPercent: document.getElementById("overallPercent"),
  overallStats: document.getElementById("overallStats"),
  focusSection: document.getElementById("focusSection"),
  focusTitle: document.getElementById("focusTitle"),
  focusSub: document.getElementById("focusSub"),
  focusPayBtn: document.getElementById("focusPayBtn"),
  insightsSection: document.getElementById("insightsSection"),
  forecastDate: document.getElementById("forecastDate"),
  forecastSub: document.getElementById("forecastSub"),
  paceValue: document.getElementById("paceValue"),
  paceSub: document.getElementById("paceSub"),
  streakValue: document.getElementById("streakValue"),
  streakSub: document.getElementById("streakSub"),
  chartSection: document.getElementById("chartSection"),
  chartNote: document.getElementById("chartNote"),
  chartValue: document.getElementById("chartValue"),
  chartDelta: document.getElementById("chartDelta"),
  chartCanvas: document.getElementById("chartCanvas"),
  chartAxis: document.getElementById("chartAxis"),
  monthsValue: document.getElementById("monthsValue"),
  monthsDelta: document.getElementById("monthsDelta"),
  monthsChart: document.getElementById("monthsChart"),
  scheduleSection: document.getElementById("scheduleSection"),
  scheduleNote: document.getElementById("scheduleNote"),
  scheduleSummary: document.getElementById("scheduleSummary"),
  scheduleList: document.getElementById("scheduleList"),
  playSection: document.getElementById("playSection"),
  editGoalBtn: document.getElementById("editGoalBtn"),
  missionValue: document.getElementById("missionValue"),
  missionStatus: document.getElementById("missionStatus"),
  missionFill: document.getElementById("missionFill"),
  missionSub: document.getElementById("missionSub"),
  rewardCard: document.getElementById("rewardCard"),
  rewardKicker: document.getElementById("rewardKicker"),
  rewardTitle: document.getElementById("rewardTitle"),
  rewardSub: document.getElementById("rewardSub"),
  claimRewardBtn: document.getElementById("claimRewardBtn"),
  pathTrack: document.getElementById("pathTrack"),
  trophiesList: document.getElementById("trophiesList"),
  goalModal: document.getElementById("goalModal"),
  goalForm: document.getElementById("goalForm"),
  closeGoalModal: document.getElementById("closeGoalModal"),
  cancelGoalModal: document.getElementById("cancelGoalModal"),
  debtsSection: document.getElementById("debtsSection"),
  closedSection: document.getElementById("closedSection"),
  activeList: document.getElementById("activeList"),
  closedList: document.getElementById("closedList"),
  activitySection: document.getElementById("activitySection"),
  activityNote: document.getElementById("activityNote"),
  activityList: document.getElementById("activityList"),
  addDebtBtn: document.getElementById("addDebtBtn"),
  addDebtBtnSecondary: document.getElementById("addDebtBtnSecondary"),
  exportBtn: document.getElementById("exportBtn"),
  importBtn: document.getElementById("importBtn"),
  importFile: document.getElementById("importFile"),
  themeBtn: document.getElementById("themeBtn"),
  reminder: document.getElementById("reminder"),
  reminderText: document.getElementById("reminderText"),
  reminderPayBtn: document.getElementById("reminderPayBtn"),
  reminderClose: document.getElementById("reminderClose"),
  debtModal: document.getElementById("debtModal"),
  debtForm: document.getElementById("debtForm"),
  modalTitle: document.getElementById("modalTitle"),
  closeDebtModal: document.getElementById("closeDebtModal"),
  cancelDebtModal: document.getElementById("cancelDebtModal"),
  payModal: document.getElementById("payModal"),
  payForm: document.getElementById("payForm"),
  payHint: document.getElementById("payHint"),
  quickAmounts: document.getElementById("quickAmounts"),
  closePayModal: document.getElementById("closePayModal"),
  cancelPayModal: document.getElementById("cancelPayModal"),
  summaryModal: document.getElementById("summaryModal"),
  summaryTitle: document.getElementById("summaryTitle"),
  summaryHint: document.getElementById("summaryHint"),
  summaryGrid: document.getElementById("summaryGrid"),
  closeSummaryModal: document.getElementById("closeSummaryModal"),
  summaryOkBtn: document.getElementById("summaryOkBtn"),
  toast: document.getElementById("toast"),
};

/** @typedef {{ id: string, amount: number, at: string, kind?: string }} Payment */
/** @typedef {{ id: string, name: string, original: number, remaining: number, rate: number|null, minPayment: number|null, paymentDay: number|null, paymentDay2: number|null, createdAt: string, closedAt: string|null, payments: Payment[] }} Debt */

/** @type {Debt[]} */
let debts = load().map(normalizeDebt);
let meta = loadMeta();
let editingId = null;
let payingId = null;
let focusAmount = 0;
let toastTimer = null;
let reminderDebtId = null;
let shouldAnimateBars = false;

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function currentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function emptyMeta() {
  return {
    unlocked: [],
    monthlyGoal: null,
    monthlyGoalMonth: null,
    rewardName: "",
    rewardCost: null,
    rewardClaimedMonth: null,
    rewardHistory: [],
    theme: "light",
    monthSummarySeen: null,
    reminderDismissedKey: null,
    payTimesPerMonth: 2,
  };
}

function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return emptyMeta();
    const parsed = JSON.parse(raw);
    return {
      ...emptyMeta(),
      unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : [],
      monthlyGoal: Number.isFinite(parsed.monthlyGoal) ? parsed.monthlyGoal : null,
      monthlyGoalMonth: parsed.monthlyGoalMonth || null,
      rewardName: typeof parsed.rewardName === "string" ? parsed.rewardName : "",
      rewardCost: Number.isFinite(parsed.rewardCost) ? parsed.rewardCost : null,
      rewardClaimedMonth: parsed.rewardClaimedMonth || null,
      rewardHistory: Array.isArray(parsed.rewardHistory) ? parsed.rewardHistory : [],
      theme: parsed.theme === "dark" ? "dark" : "light",
      monthSummarySeen: parsed.monthSummarySeen || null,
      reminderDismissedKey: parsed.reminderDismissedKey || null,
      payTimesPerMonth: parsed.payTimesPerMonth === 1 ? 1 : 2,
    };
  } catch {
    return emptyMeta();
  }
}

function applyTheme() {
  const dark = meta.theme === "dark";
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  els.themeBtn.setAttribute("aria-label", dark ? "Светлая тема" : "Тёмная тема");
  els.themeBtn.title = dark ? "Светлая тема" : "Тёмная тема";
}

function paidInMonthKey(monthKey) {
  return allPaymentEvents()
    .filter(({ payment }) => {
      if (!isRealPayment(payment) || payment.amount <= 0) return false;
      return monthKeyFromDate(payment.at) === monthKey;
    })
    .reduce((sum, x) => sum + x.payment.amount, 0);
}

function previousMonthKey() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return monthKeyFromDate(d);
}

function previousMonthLabel() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(d);
}

function animateBarsIn() {
  const fills = document.querySelectorAll(".bar-fill");
  fills.forEach((el) => {
    const target = el.style.width || "0%";
    el.style.transition = "none";
    el.style.width = "0%";
    void el.offsetWidth;
    el.style.transition = "";
    el.style.width = target;
  });
}

function renderReminder() {
  const upcoming = buildUpcomingPayments(45).filter((i) => !i.paid);
  const soon = upcoming
    .map((item) => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const daysUntil = Math.round((item.date - now) / 86400000);
      return { ...item, daysUntil };
    })
    .filter((item) => item.daysUntil >= 0 && item.daysUntil <= 2)
    .sort((a, b) => a.daysUntil - b.daysUntil || a.date - b.date);

  if (!soon.length || !debts.some((d) => d.remaining > 0)) {
    els.reminder.hidden = true;
    reminderDebtId = null;
    return;
  }

  const next = soon[0];
  const dismissKey = `${next.debtId}:${monthKeyFromDate(next.date)}:${next.date.getDate()}`;
  if (meta.reminderDismissedKey === dismissKey) {
    els.reminder.hidden = true;
    reminderDebtId = null;
    return;
  }

  reminderDebtId = next.debtId;
  const when =
    next.daysUntil === 0 ? "сегодня" : next.daysUntil === 1 ? "завтра" : "послезавтра";
  els.reminderText.textContent = `Скоро платёж по «${next.name}» · ${when} · ${money(
    next.amount
  )}`;
  els.reminder.hidden = false;
  els.reminder.dataset.dismissKey = dismissKey;
}

function closeSummaryModal() {
  if (els.summaryModal.open) els.summaryModal.close();
}

function maybeShowMonthSummary() {
  const today = new Date();
  const day = today.getDate();
  // First days of the month — in case the app wasn't opened exactly on the 1st
  if (day > 3) return;
  const seenKey = currentMonthKey();
  if (meta.monthSummarySeen === seenKey) return;
  if (!debts.length && !(meta.rewardHistory || []).length) {
    meta.monthSummarySeen = seenKey;
    save();
    return;
  }

  const prevKey = previousMonthKey();
  const paid = paidInMonthKey(prevKey);
  const goal = meta.monthlyGoal;
  const rewardClaimed = (meta.rewardHistory || []).some((r) => r.month === prevKey);
  const closedPrev = debts.filter((d) => {
    if (!d.closedAt) return false;
    return monthKeyFromDate(d.closedAt) === prevKey;
  }).length;

  els.summaryTitle.textContent = "Итог месяца";
  els.summaryHint.textContent = previousMonthLabel();
  els.summaryGrid.innerHTML = `
    <div class="summary-item"><span>Внесено</span><strong>${money(paid)}</strong></div>
    <div class="summary-item"><span>Цель месяца</span><strong>${
      goal ? money(goal) : "не была задана"
    }</strong></div>
    <div class="summary-item"><span>Цель выполнена</span><strong>${
      goal ? (paid >= goal ? "да" : "нет") : "—"
    }</strong></div>
    <div class="summary-item"><span>Награда</span><strong>${
      rewardClaimed ? "забрана" : hasReward() ? "не забрана" : "не была задана"
    }</strong></div>
    <div class="summary-item"><span>Закрыто долгов</span><strong>${closedPrev}</strong></div>
  `;

  meta.monthSummarySeen = seenKey;
  save();
  els.summaryModal.showModal();
}

function hasReward() {
  return Boolean(meta.rewardName && meta.rewardName.trim());
}

function rewardClaimedThisMonth() {
  return meta.rewardClaimedMonth === currentMonthKey();
}

function ensureMonthlyGoal(pace) {
  const key = currentMonthKey();
  let changed = false;

  if (meta.monthlyGoalMonth !== key) {
    meta.monthlyGoalMonth = key;
    changed = true;
    // New month: keep previous goal amount if user already set one.
    if (!meta.monthlyGoal || meta.monthlyGoal <= 0) {
      meta.monthlyGoal = suggestMonthlyGoal(pace);
    }
  } else if (!meta.monthlyGoal || meta.monthlyGoal <= 0) {
    meta.monthlyGoal = suggestMonthlyGoal(pace);
    changed = true;
  }

  if (changed) save();
}

function suggestMonthlyGoal(pace) {
  const mins = debts
    .filter((d) => d.remaining > 0 && d.minPayment)
    .reduce((s, d) => s + (d.minPayment || 0), 0);
  const base = Math.max(pace || 0, mins, 5000);
  return Math.ceil(base / 1000) * 1000;
}

function monthPaidAmount() {
  const key = currentMonthKey();
  return allPaymentEvents()
    .filter(({ payment }) => {
      if (!isRealPayment(payment) || payment.amount <= 0) return false;
      const d = new Date(payment.at);
      const mk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return mk === key;
    })
    .reduce((s, x) => s + x.payment.amount, 0);
}

function daysLeftInMonth() {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return Math.max(0, end.getDate() - now.getDate());
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(debts));
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

/** @param {any} debt @returns {Debt} */
function normalizeDebt(debt) {
  const payments = Array.isArray(debt.payments) ? [...debt.payments] : [];
  const original = Number(debt.original) || 0;
  const remaining = Number(debt.remaining) || 0;
  const createdAt = debt.createdAt || new Date().toISOString();

  if (!Array.isArray(debt.payments) && original > remaining) {
    payments.push({
      id: uid(),
      amount: +(original - remaining).toFixed(2),
      at: createdAt,
      kind: "initial",
    });
  }

  let paymentDay = normalizePaymentDay(debt.paymentDay);
  let paymentDay2 = normalizePaymentDay(debt.paymentDay2);

  return {
    id: debt.id || uid(),
    name: String(debt.name || "Кредит"),
    original,
    remaining,
    rate: debt.rate ?? null,
    minPayment: debt.minPayment ?? null,
    paymentDay,
    paymentDay2,
    createdAt,
    closedAt: debt.closedAt ?? null,
    payments,
  };
}

function normalizePaymentDay(value) {
  if (value == null || value === "") return null;
  const day = clamp(Math.round(Number(value)), 1, 28);
  return Number.isFinite(day) ? day : null;
}

function payTimes() {
  return meta.payTimesPerMonth === 1 ? 1 : 2;
}

function defaultSecondPaymentDay(day1) {
  if (day1 == null) return 20;
  return clamp(((day1 - 1 + 15) % 28) + 1, 1, 28);
}

/** @param {Debt} debt */
function paymentDaysForDebt(debt) {
  const days = [];
  if (debt.paymentDay != null) days.push(debt.paymentDay);

  if (payTimes() === 2) {
    const second =
      debt.paymentDay2 != null
        ? debt.paymentDay2
        : debt.paymentDay != null
          ? defaultSecondPaymentDay(debt.paymentDay)
          : null;
    if (second != null && !days.includes(second)) days.push(second);
  }

  return days.sort((a, b) => a - b);
}

function uid() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `d_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function money(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function progressOf(debt) {
  if (debt.original <= 0) return 0;
  return clamp(((debt.original - debt.remaining) / debt.original) * 100, 0, 100);
}

function showToast(message) {
  els.toast.hidden = false;
  els.toast.textContent = message;
  requestAnimationFrame(() => els.toast.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove("show");
    setTimeout(() => {
      els.toast.hidden = true;
    }, 250);
  }, 2600);
}

function isRealPayment(p) {
  return !p.kind || p.kind === "payment";
}

function allPaymentEvents() {
  /** @type {{ debt: Debt, payment: Payment }[]} */
  const items = [];
  for (const debt of debts) {
    for (const payment of debt.payments) {
      items.push({ debt, payment });
    }
  }
  return items.sort((a, b) => new Date(b.payment.at) - new Date(a.payment.at));
}

function weekKey(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  // ISO-ish week: Thursday-based
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const week =
    1 +
    Math.round(
      ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
    );
  return `${d.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

function computeStreak() {
  const weeks = new Set(
    allPaymentEvents()
      .filter(({ payment }) => isRealPayment(payment) && payment.amount > 0)
      .map(({ payment }) => weekKey(payment.at))
  );

  if (!weeks.size) return 0;

  let streak = 0;
  const cursor = new Date();
  // Count contiguous weeks ending this week or last week (grace).
  for (let i = 0; i < 104; i++) {
    const key = weekKey(cursor);
    if (weeks.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 7);
      continue;
    }
    if (i === 0) {
      cursor.setDate(cursor.getDate() - 7);
      continue;
    }
    break;
  }
  return streak;
}

function computeMonthlyPace() {
  const now = Date.now();
  const windowMs = 90 * 86400000;
  const real = allPaymentEvents().filter(
    ({ payment }) =>
      isRealPayment(payment) &&
      payment.amount > 0 &&
      now - new Date(payment.at).getTime() <= windowMs
  );

  if (real.length) {
    const sum = real.reduce((s, x) => s + x.payment.amount, 0);
    const oldest = Math.min(...real.map((x) => new Date(x.payment.at).getTime()));
    const days = Math.max(30, (now - oldest) / 86400000);
    return { pace: (sum / days) * 30, source: "fact" };
  }

  const mins = debts
    .filter((d) => d.remaining > 0 && d.minPayment)
    .reduce((s, d) => s + (d.minPayment || 0), 0);

  if (mins > 0) return { pace: mins, source: "mins" };
  return { pace: 0, source: "none" };
}

function computeForecast(pace) {
  const remaining = debts.reduce((s, d) => s + d.remaining, 0);
  if (remaining <= 0) {
    return { date: new Date(), months: 0, remaining: 0 };
  }
  if (pace <= 0) return null;
  const months = remaining / pace;
  const date = new Date();
  date.setDate(date.getDate() + Math.ceil(months * 30.437));
  return { date, months, remaining };
}

function pickFocusDebt() {
  const active = debts.filter((d) => d.remaining > 0);
  if (!active.length) return null;

  // Snowball: smallest remaining first. Tie-breaker: higher rate.
  return active.slice().sort((a, b) => {
    if (a.remaining !== b.remaining) return a.remaining - b.remaining;
    return (b.rate || 0) - (a.rate || 0);
  })[0];
}

function recommendAmount(debt, pace) {
  const times = payTimes();
  const recent = debt.payments
    .filter((p) => isRealPayment(p) && p.amount > 0)
    .slice(-Math.max(3, times + 1));
  const avg =
    recent.length > 0
      ? recent.reduce((s, p) => s + p.amount, 0) / recent.length
      : 0;

  const goalSlice = meta.monthlyGoal ? meta.monthlyGoal / times : 0;
  const paceSlice = pace > 0 ? pace / times : 0;
  const minSlice = debt.minPayment || 0;

  const base = Math.max(minSlice, avg, paceSlice * 0.85, goalSlice * 0.85, 3000 / times);
  const step = times === 2 ? 500 : 500;
  const nice = Math.ceil(base / step) * step;
  return Math.min(debt.remaining, nice);
}

function openDebtModal(debt = null) {
  editingId = debt?.id ?? null;
  els.modalTitle.textContent = debt ? "Редактировать" : "Новый кредит";
  const form = els.debtForm;
  form.name.value = debt?.name ?? "";
  form.original.value = debt?.original ?? "";
  form.remaining.value = debt?.remaining ?? debt?.original ?? "";
  form.rate.value = debt?.rate ?? "";
  form.minPayment.value = debt?.minPayment ?? "";
  form.paymentDay.value = debt?.paymentDay ?? "";
  form.paymentDay2.value =
    debt?.paymentDay2 ??
    (debt?.paymentDay != null ? defaultSecondPaymentDay(debt.paymentDay) : "");
  els.debtModal.showModal();
  form.name.focus();
}

function closeDebtModal() {
  if (els.debtModal.open) els.debtModal.close();
  editingId = null;
}

function openPayModal(debt, presetAmount) {
  payingId = debt.id;
  const { pace } = computeMonthlyPace();
  const recommended = presetAmount ?? recommendAmount(debt, pace);
  focusAmount = recommended;

  els.payHint.textContent = `${debt.name} · остаток ${money(debt.remaining)}`;
  els.payForm.amount.value = String(recommended);

  const quick = [
    debt.minPayment,
    recommended,
    Math.min(debt.remaining, recommended * 2),
    debt.remaining,
  ]
    .filter((v) => v != null && v > 0)
    .map((v) => +Number(v).toFixed(2));

  const unique = [...new Set(quick)].slice(0, 4);
  els.quickAmounts.innerHTML = unique
    .map(
      (v) =>
        `<button type="button" class="ghost-btn" data-quick="${v}">${
          v === debt.remaining ? "Закрыть" : money(v)
        }</button>`
    )
    .join("");

  els.payModal.showModal();
  els.payForm.amount.focus();
  els.payForm.amount.select();
}

function closePayModal() {
  if (els.payModal.open) els.payModal.close();
  payingId = null;
}

function buildRemainingSeries() {
  /** @type {{ at: number, delta: number }[]} */
  const events = [];

  for (const debt of debts) {
    const start = new Date(debt.createdAt).getTime();
    events.push({ at: start, delta: debt.original });
    for (const payment of debt.payments) {
      const t = new Date(payment.at).getTime();
      if (!Number.isFinite(t)) continue;
      events.push({ at: t, delta: -payment.amount });
    }
  }

  if (!events.length) return [];

  events.sort((a, b) => a.at - b.at);

  /** @type {{ at: number, remaining: number }[]} */
  const points = [];
  let remaining = 0;

  for (const event of events) {
    remaining = Math.max(0, +(remaining + event.delta).toFixed(2));
    const last = points[points.length - 1];
    if (last && last.at === event.at) last.remaining = remaining;
    else points.push({ at: event.at, remaining });
  }

  const now = Date.now();
  const live = debts.reduce((sum, d) => sum + d.remaining, 0);
  const peak = debts.reduce((sum, d) => sum + d.original, 0);
  const last = points[points.length - 1];
  if (!last || last.at < now - 1000) points.push({ at: now, remaining: live });
  else last.remaining = live;

  if (points.length === 1 && peak > live) {
    points.unshift({ at: points[0].at - 86400000, remaining: peak });
  }

  return points;
}

function buildForecastSeries(points, pace) {
  if (!points.length || pace <= 0) return [];
  const live = points[points.length - 1].remaining;
  if (live <= 0) return [];

  const months = Math.min(36, Math.ceil(live / pace));
  const startT = points[points.length - 1].at;
  /** @type {{ at: number, remaining: number }[]} */
  const forecast = [{ at: startT, remaining: live }];
  for (let i = 1; i <= months; i++) {
    const remaining = Math.max(0, live - pace * i);
    forecast.push({
      at: startT + i * 30.437 * 86400000,
      remaining,
    });
    if (remaining <= 0) break;
  }
  return forecast;
}

function shortDate(ts) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
  }).format(new Date(ts));
}

function formatMonthYear(date) {
  return new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function pluralMonths(n) {
  if (!Number.isFinite(n) || n <= 0) return "меньше месяца";
  if (n < 1) return "меньше месяца";
  const x = Math.max(1, Math.round(n));
  const mod10 = x % 10;
  const mod100 = x % 100;
  if (mod10 === 1 && mod100 !== 11) return `${x} месяц`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${x} месяца`;
  return `${x} месяцев`;
}

function pluralWeeks(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} неделя`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} недели`;
  return `${n} недель`;
}

function pluralRu(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

function renderChart(pace) {
  const points = buildRemainingSeries();
  const forecast = buildForecastSeries(points, pace);
  const hasDebts = debts.length > 0;
  els.chartSection.hidden = !hasDebts;
  if (!hasDebts) return;

  const current = debts.reduce((sum, d) => sum + d.remaining, 0);
  const first = points[0]?.remaining ?? current;
  const delta = first - current;
  const paymentCount = debts.reduce((sum, d) => sum + d.payments.length, 0);

  els.chartValue.textContent = money(current);
  els.chartNote.textContent = paymentCount ? `${paymentCount} событий` : "Старт";

  if (Math.abs(delta) < 0.01) {
    els.chartDelta.textContent = "Пока без изменений";
    els.chartDelta.className = "chart-delta";
  } else if (delta > 0) {
    els.chartDelta.textContent = `−${money(delta)} с начала`;
    els.chartDelta.className = "chart-delta is-down";
  } else {
    els.chartDelta.textContent = `+${money(Math.abs(delta))} с начала`;
    els.chartDelta.className = "chart-delta is-up";
  }

  if (points.length < 2) {
    els.chartCanvas.innerHTML =
      '<div class="chart-empty">Внеси первый платёж —<br />и здесь появится кривая</div>';
    els.chartAxis.innerHTML = "";
    renderMonthBars();
    return;
  }

  const width = 640;
  const height = 200;
  const padX = 8;
  const padY = 18;
  const all = [...points, ...forecast];
  const minT = all[0].at;
  const maxT = all[all.length - 1].at;
  const maxY = Math.max(...all.map((p) => p.remaining), 1);
  const spanT = Math.max(maxT - minT, 1);

  const xy = (p) => {
    const x = padX + ((p.at - minT) / spanT) * (width - padX * 2);
    const y = padY + (1 - p.remaining / maxY) * (height - padY * 2);
    return [x, y];
  };

  const coords = points.map(xy);
  const line = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)},${c[1].toFixed(1)}`)
    .join(" ");
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${height - 4} L${coords[0][0].toFixed(1)},${height - 4} Z`;
  const last = coords[coords.length - 1];

  let forecastPath = "";
  if (forecast.length > 1) {
    const fcoords = forecast.map(xy);
    forecastPath = `<path class="forecast" d="${fcoords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)},${c[1].toFixed(1)}`)
      .join(" ")}"></path>`;
  }

  const gridYs = [0.25, 0.5, 0.75]
    .map((t) => {
      const y = padY + t * (height - padY * 2);
      return `<line class="grid" x1="${padX}" x2="${width - padX}" y1="${y}" y2="${y}" />`;
    })
    .join("");

  els.chartCanvas.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--chart-line)" stop-opacity="0.28" />
          <stop offset="100%" stop-color="var(--chart-line)" stop-opacity="0" />
        </linearGradient>
      </defs>
      ${gridYs}
      <path class="area" d="${area}"></path>
      <path class="line" d="${line}"></path>
      ${forecastPath}
      <circle class="dot" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="5"></circle>
    </svg>
  `;

  els.chartAxis.innerHTML = `
    <span>${shortDate(points[0].at)}</span>
    <span>${forecast.length > 1 ? "прогноз → " + shortDate(maxT) : shortDate(maxT)}</span>
  `;

  renderMonthBars();
}

function monthKeyFromDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function shortMonthLabel(date) {
  return new Intl.DateTimeFormat("ru-RU", { month: "short" })
    .format(date)
    .replace(".", "");
}

function buildMonthlyTotals(count = 6) {
  const now = new Date();
  /** @type {{ key: string, label: string, total: number, current: boolean }[]} */
  const months = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: monthKeyFromDate(d),
      label: shortMonthLabel(d),
      total: 0,
      current: i === 0,
    });
  }

  for (const { payment } of allPaymentEvents()) {
    if (!isRealPayment(payment) || payment.amount <= 0) continue;
    const key = monthKeyFromDate(payment.at);
    const bucket = months.find((m) => m.key === key);
    if (bucket) bucket.total += payment.amount;
  }

  return months.map((m) => ({ ...m, total: +m.total.toFixed(2) }));
}

function renderMonthBars() {
  const months = buildMonthlyTotals(6);
  const max = Math.max(...months.map((m) => m.total), 1);
  const current = months[months.length - 1];
  const prev = months[months.length - 2];

  els.monthsValue.textContent = money(current.total);
  if (prev && prev.total > 0) {
    const diff = current.total - prev.total;
    if (Math.abs(diff) < 0.01) {
      els.monthsDelta.textContent = "как в прошлом месяце";
      els.monthsDelta.className = "chart-delta";
    } else if (diff > 0) {
      els.monthsDelta.textContent = `+${money(diff)} к прошлому`;
      els.monthsDelta.className = "chart-delta is-down";
    } else {
      els.monthsDelta.textContent = `${money(diff)} к прошлому`;
      els.monthsDelta.className = "chart-delta is-up";
    }
  } else {
    els.monthsDelta.textContent = "этот месяц";
    els.monthsDelta.className = "chart-delta";
  }

  els.monthsChart.innerHTML = months
    .map((m) => {
      const h = m.total > 0 ? Math.max(8, Math.round((m.total / max) * 100)) : 4;
      return `
        <div class="month-col ${m.current ? "is-current" : ""}" title="${money(m.total)}">
          <div class="month-bar-wrap">
            <div class="month-bar" style="height:${h}%"></div>
          </div>
          <span class="month-label">${escapeHtml(m.label)}</span>
        </div>
      `;
    })
    .join("");
}

function nextPaymentDate(dayOfMonth, from = new Date()) {
  const day = clamp(Math.round(dayOfMonth), 1, 28);
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  let candidate = new Date(start.getFullYear(), start.getMonth(), day);
  if (candidate < start) {
    candidate = new Date(start.getFullYear(), start.getMonth() + 1, day);
  }
  return candidate;
}

function coveredAroundDue(debt, dueDate) {
  const days = paymentDaysForDebt(debt);
  const lookback = days.length >= 2 ? 12 : 16;
  const start = new Date(dueDate);
  start.setDate(start.getDate() - lookback);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dueDate);
  end.setDate(end.getDate() + 2);
  end.setHours(23, 59, 59, 999);

  return debt.payments
    .filter((p) => {
      if (!isRealPayment(p) || p.amount <= 0) return false;
      const t = new Date(p.at).getTime();
      return t >= start.getTime() && t <= end.getTime();
    })
    .reduce((sum, p) => sum + p.amount, 0);
}

function buildUpcomingPayments(horizonDays = 45) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setDate(end.getDate() + horizonDays);

  /** @type {{ debtId: string, name: string, date: Date, amount: number, paid: boolean, dueSoon: boolean }[]} */
  const items = [];

  for (const debt of debts.filter((d) => d.remaining > 0)) {
    if (!debt.minPayment || debt.minPayment <= 0) continue;
    const days = paymentDaysForDebt(debt);
    if (!days.length) continue;

    /** @type {Date[]} */
    const dates = [];
    for (const day of days) {
      let cursor = nextPaymentDate(day, now);
      for (let i = 0; i < 3; i++) {
        if (cursor <= end) dates.push(new Date(cursor));
        cursor = nextPaymentDate(
          day,
          new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1)
        );
      }
    }

    dates.sort((a, b) => a - b);

    for (const date of dates) {
      if (date > end) continue;
      const amount = Math.min(debt.minPayment, debt.remaining);
      const covered = coveredAroundDue(debt, date);
      const paid = covered + 0.009 >= amount;
      const daysUntil = Math.round((date - now) / 86400000);
      items.push({
        debtId: debt.id,
        name: debt.name,
        date,
        amount,
        paid,
        dueSoon: !paid && daysUntil <= 3,
      });
    }
  }

  // Dedupe same debt+date
  const seen = new Set();
  return items
    .filter((item) => {
      const key = `${item.debtId}:${item.date.toISOString().slice(0, 10)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.date - b.date || a.name.localeCompare(b.name, "ru"));
}

function renderSchedule() {
  const hasDebts = debts.some((d) => d.remaining > 0);
  els.scheduleSection.hidden = !hasDebts;
  if (!hasDebts) return;

  const items = buildUpcomingPayments(45);
  const configured = debts.filter(
    (d) => d.remaining > 0 && paymentDaysForDebt(d).length && d.minPayment && d.minPayment > 0
  ).length;
  const activeCount = debts.filter((d) => d.remaining > 0).length;
  const times = payTimes();

  if (!items.length) {
    els.scheduleNote.textContent = "нет данных";
    els.scheduleSummary.textContent =
      configured === 0
        ? "Чтобы построить прогноз, укажи мин. платёж и день платежа в кредите"
        : "На ближайшие 45 дней обязательных платежей нет";
    els.scheduleList.innerHTML = `
      <div class="schedule-empty">
        Открой кредит → укажи день платежа (1–28) и минимальный платёж
      </div>
    `;
    return;
  }

  const open = items.filter((i) => !i.paid);
  const dueTotal = open.reduce((sum, i) => sum + i.amount, 0);
  els.scheduleNote.textContent = times === 2 ? "2× в месяц" : `${items.length}`;
  els.scheduleSummary.textContent =
    open.length > 0
      ? `Ещё обязательных: ${money(dueTotal)} · ${pluralRu(
          open.length,
          "платёж",
          "платежа",
          "платежей"
        )}${times === 2 ? " · режим 2 взносов" : ""}`
      : `Все ближайшие минималки закрыты · кредитов с графиком: ${configured}/${activeCount}`;

  els.scheduleList.innerHTML = items
    .map((item) => {
      const status = item.paid ? "внесено" : item.dueSoon ? "скоро" : "ожидает";
      return `
        <button type="button" class="schedule-item ${item.paid ? "is-paid" : ""} ${
          item.dueSoon ? "is-due" : ""
        }" data-schedule-debt="${item.debtId}" data-schedule-amount="${item.amount}">
          <div>
            <p class="schedule-name">${escapeHtml(item.name)}</p>
            <p class="schedule-meta">${formatDate(item.date.toISOString())}</p>
          </div>
          <div>
            <p class="schedule-amount">${money(item.amount)}</p>
            <p class="schedule-status">${status}</p>
          </div>
        </button>
      `;
    })
    .join("");
}

function lastRealPayment(debt) {
  for (let i = debt.payments.length - 1; i >= 0; i--) {
    const payment = debt.payments[i];
    if (isRealPayment(payment) && payment.amount > 0) return payment;
  }
  return null;
}

function paidToday(debt) {
  const last = lastRealPayment(debt);
  if (!last) return false;
  const a = new Date(last.at);
  const b = new Date();
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function renderFocus(pace) {
  const debt = pickFocusDebt();
  const active = debts.some((d) => d.remaining > 0);
  els.focusSection.hidden = !active || !debt;
  if (!debt) return;

  const amount = recommendAmount(debt, pace);
  focusAmount = amount;
  els.focusTitle.textContent = debt.name;

  if (paidToday(debt)) {
    const last = lastRealPayment(debt);
    els.focusSub.textContent = `Платёж учтён (−${money(last.amount)}) · остаток ${money(
      debt.remaining
    )}`;
    els.focusPayBtn.textContent = "Ещё";
  } else {
    const why =
      debts.filter((d) => d.remaining > 0).length > 1
        ? "самый маленький остаток — стратегия снежного кома"
        : "единственный активный долг";
    const cadence =
      payTimes() === 2 ? `один из двух взносов · ${why}` : why;
    els.focusSub.textContent = `Следующий шаг ${money(amount)} · ${cadence}`;
    els.focusPayBtn.textContent = "Внести";
  }

  els.focusPayBtn.onclick = () => openPayModal(debt, amount);
}

function renderInsights(paceInfo, streak) {
  const hasDebts = debts.length > 0;
  els.insightsSection.hidden = !hasDebts;
  if (!hasDebts) return;

  const forecast = computeForecast(paceInfo.pace);
  const remaining = debts.reduce((s, d) => s + d.remaining, 0);

  if (remaining <= 0) {
    els.forecastDate.textContent = "Уже сейчас";
    els.forecastSub.textContent = "Все долги закрыты";
  } else if (!forecast) {
    els.forecastDate.textContent = "Нужен темп";
    els.forecastSub.textContent = "Внеси платёж или укажи мин. платёж";
  } else {
    els.forecastDate.textContent = formatMonthYear(forecast.date);
    els.forecastSub.textContent = `≈ ${pluralMonths(forecast.months)} при текущем темпе`;
  }

  if (paceInfo.pace > 0) {
    els.paceValue.textContent = `${money(paceInfo.pace)}/мес`;
    els.paceSub.textContent =
      paceInfo.source === "fact" ? "по платежам за период" : "по минимальным платежам";
  } else {
    els.paceValue.textContent = "—";
    els.paceSub.textContent = "пока нет данных";
  }

  els.streakValue.textContent = streak ? pluralWeeks(streak) : "Пауза";
  els.streakSub.textContent = streak
    ? streak === 1
      ? "есть платёж на текущей неделе"
      : "недели подряд с хотя бы одним платежом"
    : "платёж на этой неделе откроет серию";
}

function renderReward(goalDone) {
  const claimed = rewardClaimedThisMonth();
  const named = hasReward();

  els.rewardCard.classList.remove("is-locked", "is-ready", "is-claimed", "is-empty");
  els.claimRewardBtn.hidden = true;

  if (!named) {
    els.rewardCard.classList.add("is-empty");
    els.rewardKicker.textContent = "Награда месяца";
    els.rewardTitle.textContent = "Добавь хотелку";
    els.rewardSub.textContent = "Маленький подарок себе — только после цели";
    return;
  }

  const costText =
    meta.rewardCost != null && meta.rewardCost > 0 ? ` · до ${money(meta.rewardCost)}` : "";
  els.rewardTitle.textContent = meta.rewardName.trim();

  if (claimed) {
    els.rewardCard.classList.add("is-claimed");
    els.rewardKicker.textContent = "Награда получена";
    els.rewardSub.textContent =
      meta.rewardCost != null && meta.rewardCost > 0
        ? `Ты это заслужил · бюджет ${money(meta.rewardCost)}`
        : "Ты это заслужил — можно наслаждаться";
    return;
  }

  if (goalDone) {
    els.rewardCard.classList.add("is-ready");
    els.rewardKicker.textContent = "Награда открыта";
    els.rewardSub.textContent = `Цель месяца выполнена — можно себя побаловать${costText}`;
    els.claimRewardBtn.hidden = false;
    return;
  }

  els.rewardCard.classList.add("is-locked");
  els.rewardKicker.textContent = "Ждёт после цели";
  els.rewardSub.textContent = `Не раньше выполнения цели месяца${costText}`;
}

function renderPlay(paidPct, pace) {
  const hasDebts = debts.length > 0;
  els.playSection.hidden = !hasDebts;
  if (!hasDebts) return;

  ensureMonthlyGoal(pace);
  const goal = meta.monthlyGoal || suggestMonthlyGoal(pace);
  const paid = monthPaidAmount();
  const pct = goal > 0 ? clamp((paid / goal) * 100, 0, 100) : 0;
  const left = Math.max(0, goal - paid);
  const days = daysLeftInMonth();
  const goalDone = paid >= goal;

  els.missionValue.textContent = `${money(paid)} / ${money(goal)}`;
  els.missionFill.style.width = `${pct}%`;

  const times = payTimes();
  const perPay = goal > 0 ? Math.ceil(goal / times / 100) * 100 : 0;

  if (goalDone) {
    els.missionStatus.textContent = "Цель взята";
    els.missionStatus.className = "mission-status is-done";
    els.missionSub.textContent = hasReward()
      ? rewardClaimedThisMonth()
        ? "Цель и награда закрыты — отличный месяц"
        : "Цель есть. Теперь можно забрать награду"
      : "Добавь хотелку — будет к чему стремиться";
  } else {
    els.missionStatus.textContent = `${Math.round(pct)}%`;
    els.missionStatus.className = "mission-status";
    const cadenceHint =
      times === 2 && perPay > 0 ? ` · ≈ ${money(perPay)} за взнос × 2` : "";
    els.missionSub.textContent =
      days > 0
        ? `Осталось ${money(left)} · ${days} дн. до конца месяца${cadenceHint}`
        : `Осталось ${money(left)} · последний день месяца${cadenceHint}`;
  }

  renderReward(goalDone);

  const nextMilestone = PATH_MILESTONES.find((m) => paidPct < m) ?? 100;
  els.pathTrack.innerHTML = PATH_MILESTONES.map((mark) => {
    const done = paidPct >= mark;
    const current = mark === nextMilestone || (paidPct >= 100 && mark === 100);
    return `
      <div class="path-step ${done ? "is-done" : ""} ${current && !done ? "is-current" : ""}">
        <div class="path-dot"></div>
        <span class="path-label">${mark}%</span>
      </div>
    `;
  }).join("");

  const closed = debts
    .filter((d) => d.remaining <= 0)
    .sort((a, b) => String(b.closedAt || "").localeCompare(String(a.closedAt || "")));

  if (!closed.length) {
    els.trophiesList.innerHTML =
      '<div class="trophy is-empty">Закрой первый долг — и он появится здесь</div>';
  } else {
    els.trophiesList.innerHTML = closed
      .map(
        (d) => `
        <div class="trophy">
          <strong>${escapeHtml(d.name)}</strong>
          <span>${d.closedAt ? formatDate(d.closedAt) : "Закрыт"} · ${money(d.original)}</span>
        </div>
      `
      )
      .join("");
  }
}

function unlockMilestones(paidPct) {
  const fresh = [];
  for (const item of MILESTONE_TOASTS) {
    const hit = item.id === "all_clear" ? paidPct >= 100 : paidPct >= item.at;
    if (hit && !meta.unlocked.includes(item.id)) {
      meta.unlocked.push(item.id);
      fresh.push(item.label);
    }
  }
  return fresh;
}

function syncPayTimesHint() {
  const hint = document.getElementById("payTimesHint");
  if (!hint) return;
  const times = Number(
    els.goalForm.querySelector('input[name="payTimes"]:checked')?.value || payTimes()
  );
  hint.textContent =
    times === 2
      ? "Цель делится на 2 взноса — удобно под аванс и зарплату"
      : "Один взнос в месяц — весь план в одном платеже";
}

function openGoalModal() {
  const { pace } = computeMonthlyPace();
  ensureMonthlyGoal(pace);
  els.goalForm.goal.value = meta.monthlyGoal || suggestMonthlyGoal(pace);
  els.goalForm.rewardName.value = meta.rewardName || "";
  els.goalForm.rewardCost.value = meta.rewardCost ?? "";
  const times = payTimes();
  const radio = els.goalForm.querySelector(`input[name="payTimes"][value="${times}"]`);
  if (radio) radio.checked = true;
  syncPayTimesHint();
  els.goalModal.showModal();
  els.goalForm.goal.focus();
  els.goalForm.goal.select();
}

function closeGoalModal() {
  if (els.goalModal.open) els.goalModal.close();
}

function renderActivity() {
  const events = allPaymentEvents().filter(({ payment }) => payment.amount !== 0);
  const hasDebts = debts.length > 0;
  els.activitySection.hidden = !hasDebts;
  if (!hasDebts) return;

  const visible = events.slice(0, 12);
  els.activityNote.textContent = events.length ? `${events.length}` : "Пусто";

  if (!visible.length) {
    els.activityList.innerHTML =
      '<div class="activity-empty">Здесь появится история платежей</div>';
    return;
  }

  els.activityList.innerHTML = visible
    .map(({ debt, payment }) => {
      const up = payment.amount < 0;
      const label =
        payment.kind === "initial"
          ? "Уже было погашено"
          : payment.kind === "adjustment"
            ? "Корректировка"
            : payment.kind === "increase"
              ? "Увеличение остатка"
              : "Платёж";
      return `
        <article class="activity-item">
          <div>
            <p class="activity-name">${escapeHtml(debt.name)}</p>
            <p class="activity-meta">${label} · ${formatDate(payment.at)}</p>
          </div>
          <p class="activity-amount ${up ? "is-up" : ""}">${up ? "+" : "−"}${money(
            Math.abs(payment.amount)
          )}</p>
        </article>
      `;
    })
    .join("");
}

function render() {
  const active = debts.filter((d) => d.remaining > 0);
  const closed = debts.filter((d) => d.remaining <= 0);
  const hasDebts = debts.length > 0;
  const paceInfo = computeMonthlyPace();
  const streak = computeStreak();

  els.hero.classList.toggle("has-debts", hasDebts);
  document.body.classList.toggle("has-debts", hasDebts);
  applyTheme();
  els.exportBtn.hidden = !hasDebts;
  els.importBtn.hidden = false;
  els.addDebtBtn.hidden = hasDebts;

  if (!hasDebts) {
    els.heroLine.textContent = "Закрывай долги. Возвращай спокойствие";
    els.heroSub.textContent = "Добавь кредиты — и прогресс станет видимым";
    els.overall.hidden = true;
    els.focusSection.hidden = true;
    els.insightsSection.hidden = true;
    els.scheduleSection.hidden = true;
    els.chartSection.hidden = true;
    els.playSection.hidden = true;
    els.activitySection.hidden = true;
    els.debtsSection.hidden = true;
    els.closedSection.hidden = true;
    els.reminder.hidden = true;
    els.activeList.innerHTML = "";
    els.closedList.innerHTML = "";
    maybeShowMonthSummary();
    return;
  }

  const totalOriginal = debts.reduce((sum, d) => sum + d.original, 0);
  const totalRemaining = debts.reduce((sum, d) => sum + d.remaining, 0);
  const totalPaid = Math.max(0, totalOriginal - totalRemaining);
  const overallPct = totalOriginal > 0 ? (totalPaid / totalOriginal) * 100 : 0;

  els.heroLine.textContent =
    active.length === 0
      ? "Все долги закрыты"
      : active.length === 1
        ? "Остался один активный долг"
        : `${pluralRu(active.length, "активный долг", "активных долга", "активных долгов")} в работе`;

  els.heroSub.textContent =
    active.length === 0
      ? "Красивый финал. Можно начать новый цикл — или просто выдохнуть"
      : `Погашено ${money(totalPaid)} из ${money(totalOriginal)}`;

  els.overall.hidden = false;
  els.overallPercent.textContent = `${overallPct.toFixed(overallPct >= 10 ? 0 : 1)}%`;
  els.overallFill.style.width = `${overallPct}%`;
  els.overallFill.parentElement.setAttribute("aria-valuenow", String(Math.round(overallPct)));
  els.overallStats.textContent = `Осталось выплатить ${money(totalRemaining)} · закрыто ${closed.length}`;

  renderFocus(paceInfo.pace);
  renderInsights(paceInfo, streak);
  renderSchedule();
  renderChart(paceInfo.pace);
  renderPlay(overallPct, paceInfo.pace);
  renderActivity();
  renderReminder();

  els.debtsSection.hidden = active.length === 0;
  els.closedSection.hidden = closed.length === 0;

  els.activeList.innerHTML = active
    .slice()
    .sort((a, b) => a.remaining - b.remaining)
    .map((d, i) => debtCard(d, i, pickFocusDebt()?.id))
    .join("");

  els.closedList.innerHTML = closed
    .slice()
    .sort((a, b) => String(b.closedAt).localeCompare(String(a.closedAt)))
    .map((d, i) => debtCard(d, i))
    .join("");

  if (shouldAnimateBars) {
    shouldAnimateBars = false;
    requestAnimationFrame(() => animateBarsIn());
  }

  maybeShowMonthSummary();
}

function debtCard(debt, index, focusId) {
  const pct = progressOf(debt);
  const closed = debt.remaining <= 0;
  const tags = [];
  if (debt.id === focusId) tags.push("в фокусе");
  if (debt.rate != null) tags.push(`${debt.rate}%`);
  if (debt.minPayment != null) tags.push(`мин. ${money(debt.minPayment)}`);
  const days = paymentDaysForDebt(debt);
  if (days.length) tags.push(days.map((d) => `${d}-го`).join(" и "));
  if (debt.payments.length) tags.push(`${debt.payments.length} плт.`);

  return `
    <article class="debt ${closed ? "is-closed" : ""}" style="animation-delay:${index * 40}ms" data-id="${debt.id}">
      <div class="debt-top">
        <div>
          <h3 class="debt-name">${escapeHtml(debt.name)}</h3>
          ${tags.length ? `<div class="debt-tags">${tags.join(" · ")}</div>` : ""}
          ${closed ? `<div class="closed-badge">Закрыт${debt.closedAt ? ` · ${formatDate(debt.closedAt)}` : ""}</div>` : ""}
        </div>
        <div class="debt-actions">
          ${
            closed
              ? ""
              : `<button type="button" class="ghost-btn" data-action="pay">Платёж</button>`
          }
          <button type="button" class="ghost-btn" data-action="edit">Изменить</button>
          <button type="button" class="ghost-btn danger" data-action="delete">Удалить</button>
        </div>
      </div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}">
        <div class="bar-fill" style="width:${pct}%"></div>
      </div>
      <div class="bar-meta">
        <span>Прогресс</span>
        <strong>${pct.toFixed(pct >= 10 ? 0 : 1)}%</strong>
      </div>
      <div class="amount-row">
        <span>Остаток <b>${money(debt.remaining)}</b></span>
        <span>Было <b>${money(debt.original)}</b></span>
      </div>
    </article>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function parseOptionalNumber(value) {
  if (value === "" || value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

els.addDebtBtn.addEventListener("click", () => openDebtModal());
els.addDebtBtnSecondary.addEventListener("click", () => openDebtModal());
els.closeDebtModal.addEventListener("click", closeDebtModal);
els.cancelDebtModal.addEventListener("click", closeDebtModal);
els.closePayModal.addEventListener("click", closePayModal);
els.cancelPayModal.addEventListener("click", closePayModal);

els.quickAmounts.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-quick]");
  if (!btn) return;
  els.payForm.amount.value = btn.dataset.quick;
  els.payForm.amount.focus();
});

els.debtForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = els.debtForm;
  const name = form.name.value.trim();
  const original = Number(form.original.value);
  let remaining = Number(form.remaining.value);
  const rate = parseOptionalNumber(form.rate.value);
  const minPayment = parseOptionalNumber(form.minPayment.value);
  let paymentDay = normalizePaymentDay(form.paymentDay.value);
  let paymentDay2 = normalizePaymentDay(form.paymentDay2.value);
  if (paymentDay != null && paymentDay2 != null && paymentDay === paymentDay2) {
    paymentDay2 = defaultSecondPaymentDay(paymentDay);
  }

  if (!name || !Number.isFinite(original) || original <= 0 || !Number.isFinite(remaining)) {
    showToast("Проверь суммы");
    return;
  }

  remaining = clamp(remaining, 0, original);
  const now = new Date().toISOString();

  if (editingId) {
    debts = debts.map((d) => {
      if (d.id !== editingId) return d;
      const nextPayments = [...d.payments];
      const diff = +(d.remaining - remaining).toFixed(2);
      if (Math.abs(diff) >= 0.01) {
        nextPayments.push({
          id: uid(),
          amount: diff,
          at: now,
          kind: diff > 0 ? "adjustment" : "increase",
        });
      }
      return {
        ...d,
        name,
        original,
        remaining,
        rate,
        minPayment,
        paymentDay,
        paymentDay2,
        payments: nextPayments,
        closedAt: remaining <= 0 ? d.closedAt || now : null,
      };
    });
    showToast("Сохранено");
  } else {
    /** @type {Payment[]} */
    const payments = [];
    const alreadyPaid = +(original - remaining).toFixed(2);
    if (alreadyPaid > 0) {
      payments.push({
        id: uid(),
        amount: alreadyPaid,
        at: now,
        kind: "initial",
      });
    }

    debts.push({
      id: uid(),
      name,
      original,
      remaining,
      rate,
      minPayment,
      paymentDay,
      paymentDay2,
      createdAt: now,
      closedAt: remaining <= 0 ? now : null,
      payments,
    });
    showToast("Кредит добавлен");
  }

  save();
  closeDebtModal();
  render();
});

els.payForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(els.payForm.amount.value);
  const debt = debts.find((d) => d.id === payingId);
  if (!debt || !Number.isFinite(amount) || amount <= 0) {
    showToast("Введи сумму");
    return;
  }

  const applied = Math.min(amount, debt.remaining);
  const next = Math.max(0, +(debt.remaining - applied).toFixed(2));
  const closedNow = debt.remaining > 0 && next === 0;
  const now = new Date().toISOString();

  debts = debts.map((d) =>
    d.id === debt.id
      ? {
          ...d,
          remaining: next,
          closedAt: next === 0 ? d.closedAt || now : null,
          payments: [
            ...d.payments,
            {
              id: uid(),
              amount: applied,
              at: now,
              kind: "payment",
            },
          ],
        }
      : d
  );

  const totalOriginal = debts.reduce((sum, d) => sum + d.original, 0);
  const totalRemaining = debts.reduce((sum, d) => sum + d.remaining, 0);
  const paidPct =
    totalOriginal > 0 ? ((totalOriginal - totalRemaining) / totalOriginal) * 100 : 0;

  const { pace } = computeMonthlyPace();
  ensureMonthlyGoal(pace);
  const freshMilestones = unlockMilestones(paidPct);
  const paidMonth = monthPaidAmount();
  const goal = meta.monthlyGoal || 0;
  const leftToGoal = Math.max(0, goal - paidMonth);

  save();
  closePayModal();
  shouldAnimateBars = true;
  render();

  if (closedNow) {
    showToast(`«${debt.name}» закрыт`);
  } else if (freshMilestones.length) {
    showToast(freshMilestones[0]);
  } else if (goal > 0 && leftToGoal <= 0) {
    showToast(
      hasReward() && !rewardClaimedThisMonth()
        ? `Цель месяца! Можно забрать: ${meta.rewardName.trim()}`
        : `−${money(applied)} · цель месяца выполнена`
    );
  } else if (goal > 0) {
    showToast(`−${money(applied)} · ещё ${money(leftToGoal)} до цели месяца`);
  } else {
    showToast(`−${money(applied)}`);
  }
});

function onListClick(event) {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const card = btn.closest("[data-id]");
  if (!card) return;
  const debt = debts.find((d) => d.id === card.dataset.id);
  if (!debt) return;

  const action = btn.dataset.action;
  if (action === "pay") openPayModal(debt);
  if (action === "edit") openDebtModal(debt);
  if (action === "delete") {
    const ok = confirm(`Удалить «${debt.name}»?`);
    if (!ok) return;
    debts = debts.filter((d) => d.id !== debt.id);
    save();
    render();
    showToast("Удалено");
  }
}

els.activeList.addEventListener("click", onListClick);
els.closedList.addEventListener("click", onListClick);

els.scheduleList.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-schedule-debt]");
  if (!btn) return;
  const debt = debts.find((d) => d.id === btn.dataset.scheduleDebt);
  if (!debt || debt.remaining <= 0) return;
  const amount = Number(btn.dataset.scheduleAmount);
  openPayModal(debt, Number.isFinite(amount) && amount > 0 ? amount : undefined);
});

els.debtForm.original.addEventListener("input", () => {
  if (!editingId && document.activeElement !== els.debtForm.remaining) {
    if (!els.debtForm.remaining.value || els.debtForm.remaining.dataset.restored !== "1") {
      els.debtForm.remaining.value = els.debtForm.original.value;
    }
  }
});

els.exportBtn.addEventListener("click", () => {
  const payload = { debts, meta, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `clear-debts-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Экспорт готов");
});

els.importBtn.addEventListener("click", () => els.importFile.click());
els.importFile.addEventListener("change", async () => {
  const file = els.importFile.files?.[0];
  els.importFile.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : data.debts;
    if (!Array.isArray(list)) throw new Error("bad format");
    debts = list.map(normalizeDebt);
    if (data.meta) {
      meta = {
        ...emptyMeta(),
        ...data.meta,
        unlocked: data.meta.unlocked || [],
        rewardHistory: Array.isArray(data.meta.rewardHistory) ? data.meta.rewardHistory : [],
      };
    }
    save();
    render();
    showToast("Импорт выполнен");
  } catch {
    showToast("Не удалось импортировать");
  }
});

els.editGoalBtn.addEventListener("click", openGoalModal);
els.closeGoalModal.addEventListener("click", closeGoalModal);
els.cancelGoalModal.addEventListener("click", closeGoalModal);

els.themeBtn.addEventListener("click", () => {
  meta.theme = meta.theme === "dark" ? "light" : "dark";
  save();
  applyTheme();
});

els.reminderPayBtn.addEventListener("click", () => {
  const debt = debts.find((d) => d.id === reminderDebtId);
  if (!debt) return;
  const item = buildUpcomingPayments(45).find((i) => i.debtId === debt.id && !i.paid);
  openPayModal(debt, item?.amount);
});

els.reminderClose.addEventListener("click", () => {
  meta.reminderDismissedKey = els.reminder.dataset.dismissKey || null;
  save();
  els.reminder.hidden = true;
});

els.closeSummaryModal.addEventListener("click", closeSummaryModal);
els.summaryOkBtn.addEventListener("click", closeSummaryModal);
els.rewardCard.addEventListener("click", (event) => {
  if (event.target.closest("#claimRewardBtn")) return;
  if (!hasReward() || els.rewardCard.classList.contains("is-empty")) {
    openGoalModal();
  }
});
els.claimRewardBtn.addEventListener("click", () => {
  if (!hasReward() || rewardClaimedThisMonth()) return;
  const paid = monthPaidAmount();
  const goal = meta.monthlyGoal || 0;
  if (paid < goal) {
    showToast("Сначала закрой цель месяца");
    return;
  }

  meta.rewardClaimedMonth = currentMonthKey();
  meta.rewardHistory = [
    {
      id: uid(),
      name: meta.rewardName.trim(),
      cost: meta.rewardCost,
      month: currentMonthKey(),
      claimedAt: new Date().toISOString(),
    },
    ...(meta.rewardHistory || []),
  ].slice(0, 24);

  save();
  render();
  const cost =
    meta.rewardCost != null && meta.rewardCost > 0 ? ` за ${money(meta.rewardCost)}` : "";
  showToast(`Награда твоя: ${meta.rewardName.trim()}${cost}`);
});
els.goalForm.addEventListener("change", (event) => {
  if (event.target?.name === "payTimes") syncPayTimesHint();
});

els.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const goal = Number(els.goalForm.goal.value);
  const rewardName = els.goalForm.rewardName.value.trim();
  const rewardCostRaw = els.goalForm.rewardCost.value;
  const rewardCost = parseOptionalNumber(rewardCostRaw);
  const times = Number(
    els.goalForm.querySelector('input[name="payTimes"]:checked')?.value || 2
  );

  if (!Number.isFinite(goal) || goal <= 0) {
    showToast("Укажи сумму цели");
    return;
  }

  if (rewardCost != null && rewardCost > goal * 0.2) {
    const ok = confirm(
      "Награда больше 20% от цели месяца. Обычно лучше маленькая хотелка — оставить так?"
    );
    if (!ok) return;
  }

  meta.monthlyGoal = Math.round(goal);
  meta.monthlyGoalMonth = currentMonthKey();
  meta.rewardName = rewardName;
  meta.rewardCost = rewardCost;
  meta.payTimesPerMonth = times === 1 ? 1 : 2;
  save();
  closeGoalModal();
  render();
  showToast(
    times === 2
      ? `Сохранено · ≈ ${money(Math.ceil(goal / 2 / 100) * 100)} за взнос`
      : rewardName
        ? "Цель и награда сохранены"
        : "Цель месяца обновлена"
  );
});

// Seed milestone unlocks silently so reloads don't re-toast.
if (debts.length) {
  const totalOriginal = debts.reduce((sum, d) => sum + d.original, 0);
  const totalRemaining = debts.reduce((sum, d) => sum + d.remaining, 0);
  const paidPct =
    totalOriginal > 0 ? ((totalOriginal - totalRemaining) / totalOriginal) * 100 : 0;
  unlockMilestones(paidPct);
  save();
}

applyTheme();
render();
