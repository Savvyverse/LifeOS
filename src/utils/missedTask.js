export function formatEffort(mins = 0) {
  const safe = Math.max(0, Math.round(mins));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/**
 * Parses a time string like "10:00 AM", "02:30 PM", or "14:15"
 * into minutes since midnight. Returns null for "Flexible" or invalid strings.
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const clean = timeStr.trim().toUpperCase();
  if (!clean || clean === "FLEXIBLE") return null;

  const match12 = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (match12) {
    let hour = Number(match12[1]);
    const minute = Number(match12[2]);
    const period = match12[3];
    if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
    if (period === "AM" && hour === 12) hour = 0;
    if (period === "PM" && hour !== 12) hour += 12;
    return hour * 60 + minute;
  }

  const match24 = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hour = Number(match24[1]);
    const minute = Number(match24[2]);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
    return hour * 60 + minute;
  }

  return null;
}

/**
 * Checks whether a task's scheduled block has already passed today.
 */
export function isTaskPastTime(task, now = new Date()) {
  if (!task || task.done) return false;
  const startMins = parseTimeToMinutes(task.time);
  if (startMins === null) return false;
  const endMins = startMins + (Number(task.duration) || 30);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins > endMins;
}

/**
 * A task is considered missed when:
 * - it is not done, AND
 * - explicitly marked missed (task.missed === true), OR
 * - its scheduled window has passed today and the user hasn't dismissed it (task.missed !== false).
 */
export function isTaskMissed(task, now = new Date()) {
  if (!task || task.done) return false;
  if (task.missed === true) return true;
  if (task.missed === false) return false;
  return isTaskPastTime(task, now);
}

/**
 * Computes why a missed task matters and how much effort is needed to complete it.
 */
export function getMissedTaskInsight(task) {
  const baseMins = Math.max(15, Number(task?.duration) || 30);
  const priority = (task?.priority || "normal").toLowerCase();
  const tag = (task?.tag || "").toUpperCase();

  // Realistic re-entry / catch-up buffer when picking up a missed task
  const catchUpMins =
    priority === "critical" || tag === "EXAM"
      ? 15
      : priority === "high" || tag === "PROJECT"
        ? 10
        : 5;

  const totalEffortMins = baseMins + catchUpMins;

  let effortLevel = "Light";
  let effortTone = "mint";
  if (totalEffortMins > 70) {
    effortLevel = "Heavy";
    effortTone = "amber";
  } else if (totalEffortMins > 35) {
    effortLevel = "Moderate";
    effortTone = "violet";
  }

  let sprintPlan = `1 focused ${totalEffortMins}m block`;
  if (totalEffortMins >= 90) {
    const half = Math.ceil(totalEffortMins / 2 / 5) * 5;
    sprintPlan = `2 × ${half}m sprints with a 10m break`;
  } else if (totalEffortMins >= 60) {
    sprintPlan = `2 × ${Math.ceil(totalEffortMins / 2)}m focus sprints`;
  }

  const whyItMatters =
    task?.reason ||
    "This commitment was part of your active plan for today.";

  const consequence =
    task?.consequence ||
    "Delaying it further reduces your buffer for upcoming priorities.";

  const dependency = task?.dependency || "";
  const deadline = task?.deadline || "";

  const statusText = task?.missed === true ? "Marked missed" : "Scheduled time passed";

  return {
    baseMins,
    catchUpMins,
    totalEffortMins,
    baseLabel: formatEffort(baseMins),
    catchUpLabel: formatEffort(catchUpMins),
    totalEffortLabel: formatEffort(totalEffortMins),
    effortLevel,
    effortTone,
    sprintPlan,
    whyItMatters,
    consequence,
    dependency,
    deadline,
    statusText
  };
}
