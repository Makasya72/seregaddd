const DAY_MS = 24 * 60 * 60 * 1000;
const SERVICE_DAYS = 365;
const startDate = new Date(2026, 6, 9, 0, 0, 0, 0);
const demobDate = new Date(2027, 6, 9, 0, 0, 0, 0);

const monthNames = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const monthNamesGenitive = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

const quotes = [
  "Не считай дни — делай так, чтобы каждый день считался.",
  "Каждое утро — ещё один шаг в сторону дома.",
  "Время идёт. Дембель становится ближе каждый день.",
  "Терпение сегодня — свобода завтра.",
  "365 дней — это не вечность. Главное, что отсчёт уже идёт.",
  "Дом ждёт. Календарь не врёт.",
  "Ещё один день позади — ещё одна победа.",
  "Сила не в том, чтобы не уставать, а в том, чтобы продолжать.",
  "До дембеля меньше, чем было вчера.",
  "Держись, Серёга. Всё обязательно пройдёт."
];

let shownMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

const els = {
  daysLeft: document.getElementById("daysLeft"),
  daysWord: document.getElementById("daysWord"),
  hoursLeft: document.getElementById("hoursLeft"),
  minutesLeft: document.getElementById("minutesLeft"),
  secondsLeft: document.getElementById("secondsLeft"),
  servedDays: document.getElementById("servedDays"),
  remainingDays: document.getElementById("remainingDays"),
  progressPercent: document.getElementById("progressPercent"),
  serviceDay: document.getElementById("serviceDay"),
  progressLabel: document.getElementById("progressLabel"),
  progressFill: document.getElementById("progressFill"),
  progressMarker: document.getElementById("progressMarker"),
  monthTitle: document.getElementById("monthTitle"),
  calendarGrid: document.getElementById("calendarGrid"),
  prevMonth: document.getElementById("prevMonth"),
  nextMonth: document.getElementById("nextMonth"),
  monthProgressText: document.getElementById("monthProgressText"),
  monthProgressFill: document.getElementById("monthProgressFill"),
  dailyQuote: document.getElementById("dailyQuote"),
  shareButton: document.getElementById("shareButton"),
  toast: document.getElementById("toast")
};

function atStartOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayDiff(from, to) {
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((utcTo - utcFrom) / DAY_MS);
}

function pluralDays(number) {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return "дней";
  if (n1 > 1 && n1 < 5) return "дня";
  if (n1 === 1) return "день";
  return "дней";
}

function getServiceState(now = new Date()) {
  const today = atStartOfDay(now);

  if (today < startDate) {
    return {
      phase: "before",
      served: 0,
      remaining: SERVICE_DAYS,
      serviceDay: 0,
      progress: 0
    };
  }

  if (today >= demobDate) {
    return {
      phase: "finished",
      served: SERVICE_DAYS,
      remaining: 0,
      serviceDay: SERVICE_DAYS,
      progress: 100
    };
  }

  const served = dayDiff(startDate, today);
  const remaining = dayDiff(today, demobDate);

  return {
    phase: "active",
    served,
    remaining,
    serviceDay: served + 1,
    progress: (served / SERVICE_DAYS) * 100
  };
}

function updateCountdown() {
  const now = new Date();
  const state = getServiceState(now);
  let target = demobDate;

  if (state.phase === "before") target = startDate;

  let ms = Math.max(0, target.getTime() - now.getTime());
  const totalDays = Math.ceil(ms / DAY_MS);
  const daysFloor = Math.floor(ms / DAY_MS);
  ms -= daysFloor * DAY_MS;
  const hours = Math.floor(ms / (60 * 60 * 1000));
  ms -= hours * 60 * 60 * 1000;
  const minutes = Math.floor(ms / (60 * 1000));
  ms -= minutes * 60 * 1000;
  const seconds = Math.floor(ms / 1000);

  if (state.phase === "finished") {
    els.daysLeft.textContent = "0";
    els.daysWord.textContent = "ДЕМБЕЛЬ!";
    els.hoursLeft.textContent = "00";
    els.minutesLeft.textContent = "00";
    els.secondsLeft.textContent = "00";
  } else {
    els.daysLeft.textContent = state.phase === "before" ? totalDays : state.remaining;
    els.daysWord.textContent = state.phase === "before" ? "до начала" : pluralDays(state.remaining);
    els.hoursLeft.textContent = String(hours).padStart(2, "0");
    els.minutesLeft.textContent = String(minutes).padStart(2, "0");
    els.secondsLeft.textContent = String(seconds).padStart(2, "0");
  }

  els.servedDays.textContent = state.served;
  els.remainingDays.textContent = state.remaining;
  els.progressPercent.textContent = `${state.progress.toFixed(1).replace(".0", "")}%`;
  els.serviceDay.textContent = state.serviceDay || "—";
  els.progressLabel.textContent = `${state.served} из ${SERVICE_DAYS}`;

  const safeProgress = Math.max(0, Math.min(100, state.progress));
  els.progressFill.style.width = `${safeProgress}%`;
  els.progressMarker.style.left = `${safeProgress}%`;
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function isInsideService(date) {
  return date >= startDate && date < demobDate;
}

function getMonthServiceDates(year, month) {
  const dates = [];
  const lastDay = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= lastDay; day += 1) {
    const date = new Date(year, month, day);
    if (isInsideService(date) || isSameDay(date, demobDate)) dates.push(date);
  }
  return dates;
}

function renderCalendar() {
  const year = shownMonth.getFullYear();
  const month = shownMonth.getMonth();
  const today = atStartOfDay(new Date());
  const firstDay = new Date(year, month, 1);
  const lastDayNumber = new Date(year, month + 1, 0).getDate();
  const leadingEmpty = (firstDay.getDay() + 6) % 7;

  els.monthTitle.textContent = `${monthNames[month]} ${year}`;
  els.calendarGrid.innerHTML = "";

  for (let i = 0; i < leadingEmpty; i += 1) {
    const empty = document.createElement("div");
    empty.className = "day-cell day-cell--empty";
    els.calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= lastDayNumber; day += 1) {
    const date = new Date(year, month, day);
    const cell = document.createElement("div");
    const insideService = isInsideService(date);
    const isDemob = isSameDay(date, demobDate);
    const serviceIndex = insideService ? dayDiff(startDate, date) + 1 : null;

    cell.className = "day-cell";
    cell.setAttribute("role", "gridcell");

    if (!insideService && !isDemob) cell.classList.add("day-cell--outside");
    if (insideService && date < today) cell.classList.add("day-cell--passed");
    if (isSameDay(date, today)) cell.classList.add("day-cell--today");
    if (isDemob) cell.classList.add("day-cell--demob");

    const status = isDemob
      ? "Дембель"
      : insideService
        ? `${serviceIndex}-й день службы`
        : "Вне периода службы";

    cell.setAttribute("aria-label", `${day} ${monthNamesGenitive[month]} ${year}, ${status}`);

    cell.innerHTML = `
      <div class="day-cell__date">
        <span>${day}</span>
        ${isSameDay(date, today) ? "<small>сегодня</small>" : isDemob ? "<small>ДМБ</small>" : ""}
      </div>
      ${insideService ? `<span class="day-cell__service">День ${serviceIndex}</span>` : ""}
      ${insideService && date < today ? '<span class="day-cell__check">✓</span>' : ""}
      ${isDemob ? '<span class="day-cell__check">★</span>' : ""}
    `;

    els.calendarGrid.appendChild(cell);
  }

  const serviceDates = getMonthServiceDates(year, month).filter(date => !isSameDay(date, demobDate));
  const passedInMonth = serviceDates.filter(date => date < today).length;
  const totalInMonth = serviceDates.length;
  const monthPercent = totalInMonth ? Math.min(100, (passedInMonth / totalInMonth) * 100) : 0;

  els.monthProgressText.textContent = `${passedInMonth} из ${totalInMonth} ${pluralDays(totalInMonth)}`;
  els.monthProgressFill.style.width = `${monthPercent}%`;

  const minMonth = startDate.getFullYear() * 12 + startDate.getMonth();
  const maxMonth = demobDate.getFullYear() * 12 + demobDate.getMonth();
  const shownMonthIndex = year * 12 + month;
  els.prevMonth.disabled = shownMonthIndex <= minMonth;
  els.nextMonth.disabled = shownMonthIndex >= maxMonth;
}

function moveMonth(direction) {
  shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + direction, 1);
  renderCalendar();
}

function chooseInitialMonth() {
  const today = atStartOfDay(new Date());
  if (today < startDate) shownMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  else if (today > demobDate) shownMonth = new Date(demobDate.getFullYear(), demobDate.getMonth(), 1);
  else shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
}

function setDailyQuote() {
  const dayNumber = Math.max(0, dayDiff(startDate, atStartOfDay(new Date())));
  els.dailyQuote.textContent = quotes[Math.abs(dayNumber) % quotes.length];
}

async function shareCountdown() {
  const state = getServiceState();
  const text = state.phase === "finished"
    ? "Серёга Степанов — ДЕМБЕЛЬ!"
    : `Серёге Степанову осталось ${state.remaining} ${pluralDays(state.remaining)} до дембеля!`;

  if (navigator.share) {
    try {
      await navigator.share({ title: "365 дней до дембеля", text, url: window.location.href });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(`${text} ${window.location.href}`);
    showToast("Ссылка скопирована");
  } catch {
    showToast(text);
  }
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("toast--visible");
  window.setTimeout(() => els.toast.classList.remove("toast--visible"), 2200);
}

els.prevMonth.addEventListener("click", () => moveMonth(-1));
els.nextMonth.addEventListener("click", () => moveMonth(1));
els.shareButton.addEventListener("click", shareCountdown);

document.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" && !els.prevMonth.disabled) moveMonth(-1);
  if (event.key === "ArrowRight" && !els.nextMonth.disabled) moveMonth(1);
});

chooseInitialMonth();
updateCountdown();
renderCalendar();
setDailyQuote();
setInterval(updateCountdown, 1000);
setInterval(renderCalendar, 60 * 1000);
