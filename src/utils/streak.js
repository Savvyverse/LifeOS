// Pure streak tracking helpers using local calendar dates (YYYY-MM-DD).

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const MILESTONES = [3, 7, 14, 21, 30, 60, 100, 180, 365];

export function getDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(key, deltaDays) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getDateKey(dt);
}

export function computeCurrentStreak(activeDates, todayKey = getDateKey()) {
  const set = new Set(activeDates || []);
  // Streak stays alive if active today or yesterday
  let cursor = set.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  if (!set.has(cursor)) return 0;

  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return count;
}

export function createInitialStreak(todayKey = getDateKey()) {
  // Seed a realistic 4-day streak ending yesterday so checking in today bumps it to 5.
  const activeDates = [
    shiftDateKey(todayKey, -12),
    shiftDateKey(todayKey, -11),
    shiftDateKey(todayKey, -10),
    shiftDateKey(todayKey, -9),
    shiftDateKey(todayKey, -8),
    shiftDateKey(todayKey, -4),
    shiftDateKey(todayKey, -3),
    shiftDateKey(todayKey, -2),
    shiftDateKey(todayKey, -1)
  ];

  const current = computeCurrentStreak(activeDates, todayKey);
  return {
    current,
    best: 12,
    activeDates
  };
}

export function recordDailyCheckIn(streak, todayKey = getDateKey()) {
  const existing = Array.isArray(streak?.activeDates) ? streak.activeDates : [];
  if (existing.includes(todayKey)) {
    const current = computeCurrentStreak(existing, todayKey);
    return {
      streak: {
        current,
        best: Math.max(streak?.best || 0, current),
        activeDates: existing
      },
      extended: false
    };
  }

  const activeDates = [...existing, todayKey].sort();
  const current = computeCurrentStreak(activeDates, todayKey);
  const best = Math.max(streak?.best || 0, current);

  return {
    streak: { current, best, activeDates },
    extended: true
  };
}

export function getLast7Days(streak, todayKey = getDateKey()) {
  const set = new Set(streak?.activeDates || []);
  const days = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const key = shiftDateKey(todayKey, offset);
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    days.push({
      key,
      label: DAY_LABELS[dt.getDay()],
      dateNum: d,
      isToday: offset === 0,
      active: set.has(key)
    });
  }
  return days;
}

export function getNextMilestone(current = 0) {
  const target = MILESTONES.find((m) => m > current) || current + 30;
  const prevTarget = [...MILESTONES].reverse().find((m) => m <= current) || 0;
  const span = Math.max(1, target - prevTarget);
  const pct = Math.min(100, Math.round(((current - prevTarget) / span) * 100));
  return {
    target,
    remaining: Math.max(0, target - current),
    pct
  };
}
