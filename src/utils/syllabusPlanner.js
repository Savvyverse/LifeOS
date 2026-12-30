// Deterministic syllabus parser & day-by-day study planner (modular for future backend/AI integration).

export const SAMPLE_SYLLABUS = `Unit 1: Finite Automata
- Deterministic Finite Automata (DFA)
- Non-deterministic Finite Automata (NFA)
- NFA to DFA Conversion
- DFA Minimization

Unit 2: Regular Expressions & Languages
- Regular Expressions & Identities
- Pumping Lemma for Regular Languages
- Closure Properties of Regular Languages

Unit 3: Context-Free Grammars
- CFG Design & Derivations
- Parse Trees & Ambiguity
- Chomsky Normal Form (CNF)

Unit 4: Pushdown Automata & Turing Machines
- Pushdown Automata (PDA)
- Pumping Lemma for CFL
- Turing Machine Construction
- Decidability & Halting Problem`;

function cleanLine(line) {
  return String(line || "")
    .replace(/^[-*•·–—]+\s*/, "")
    .replace(/^\d+[.)]\s*/, "")
    .trim();
}

function isUnitHeading(line) {
  return (
    /^(unit|module|chapter|week|section|part)\s*[\dIVX]+/i.test(line) ||
    /:\s*$/.test(line)
  );
}

/**
 * Parses raw syllabus text into a flat list of topics tagged with their unit/module.
 */
export function parseSyllabus(rawText) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const topics = [];
  let currentUnit = "Core Topics";

  for (const rawLine of lines) {
    // Check if the line is a heading like "Unit 1: Finite Automata"
    if (isUnitHeading(rawLine)) {
      const colonIdx = rawLine.indexOf(":");
      if (colonIdx !== -1 && colonIdx < rawLine.length - 1) {
        currentUnit = rawLine.replace(/:\s*$/, "").trim();
      } else {
        currentUnit = rawLine.replace(/:\s*$/, "").trim();
      }
      continue;
    }

    const cleaned = cleanLine(rawLine);
    if (!cleaned) continue;

    // If a single line contains comma-separated short topics and no bullet prefix, split nicely
    if (!/^[-*•·\d]/.test(rawLine) && cleaned.includes(",") && cleaned.split(",").length >= 3) {
      const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
      for (const part of parts) {
        topics.push({
          id: `t-${topics.length + 1}`,
          unit: currentUnit,
          title: part
        });
      }
      continue;
    }

    topics.push({
      id: `t-${topics.length + 1}`,
      unit: currentUnit,
      title: cleaned
    });
  }

  return topics;
}

/**
 * Generates a realistic day-by-day syllabus plan with dedicated revision days.
 */
export function generateSyllabusPlan({
  subject = "Study Plan",
  rawSyllabus = "",
  totalDays = 7,
  dailyHours = 2,
  revisionDays = 2,
  startDate = new Date()
}) {
  const topics = parseSyllabus(rawSyllabus);
  if (topics.length === 0) {
    return {
      subject: subject.trim() || "Study Plan",
      totalDays: 0,
      dailyHours,
      totalHours: 0,
      topicCount: 0,
      unitCount: 0,
      days: [],
      topics: []
    };
  }

  const safeTotalDays = Math.max(1, Math.min(90, Math.round(Number(totalDays) || 7)));
  const safeDailyHours = Math.max(0.5, Math.min(12, Number(dailyHours) || 2));
  const safeRevDays = Math.max(
    0,
    Math.min(Math.max(0, safeTotalDays - 1), Math.round(Number(revisionDays) || 0))
  );
  const studyDaysCount = Math.max(1, safeTotalDays - safeRevDays);

  const uniqueUnits = [...new Set(topics.map((t) => t.unit))];
  const days = [];

  const formatDate = (offset) => {
    const dt = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    dt.setDate(dt.getDate() + offset);
    return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  };

  // Distribute topics evenly across studyDaysCount days
  const basePerDay = Math.floor(topics.length / studyDaysCount);
  let remainder = topics.length % studyDaysCount;
  let cursor = 0;

  for (let i = 0; i < studyDaysCount; i += 1) {
    const count = basePerDay + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;

    const dayTopics = topics.slice(cursor, cursor + count);
    cursor += count;

    const dayUnits = [...new Set(dayTopics.map((t) => t.unit))];
    const minutesPerTopic = dayTopics.length
      ? Math.max(15, Math.round((safeDailyHours * 60) / dayTopics.length))
      : 0;

    days.push({
      dayNumber: i + 1,
      dateLabel: formatDate(i),
      phase: i === 0 ? "Foundation" : i >= studyDaysCount - 1 ? "Wrap-up" : "Deep Study",
      tone: "brand",
      focus: dayUnits.join(" · ") || "Core review",
      hours: safeDailyHours,
      items: dayTopics.map((t) => ({
        title: t.title,
        unit: t.unit,
        minutes: minutesPerTopic
      })),
      tip:
        dayTopics.length === 0
          ? "Use this day to reinforce tricky concepts and solve practice questions."
          : dayTopics.length === 1
            ? "Spend half the session on concepts and half solving 3–5 problems."
            : "Study the hardest topic first, then skim-test recall at the end."
    });
  }

  // Add reserved revision & mock test days
  for (let r = 0; r < safeRevDays; r += 1) {
    const dayIndex = studyDaysCount + r;
    const isFinal = r === safeRevDays - 1;
    const revItems = isFinal
      ? [
          {
            title: "Timed full-syllabus mock test",
            unit: "Final Prep",
            minutes: Math.round(safeDailyHours * 60 * 0.6)
          },
          {
            title: "Review mistakes, formulas & weak areas",
            unit: "Final Prep",
            minutes: Math.round(safeDailyHours * 60 * 0.4)
          }
        ]
      : uniqueUnits.map((u) => ({
          title: `Active recall & past questions — ${u}`,
          unit: u,
          minutes: Math.max(20, Math.round((safeDailyHours * 60) / Math.max(1, uniqueUnits.length)))
        }));

    days.push({
      dayNumber: dayIndex + 1,
      dateLabel: formatDate(dayIndex),
      phase: isFinal ? "Mock & Final" : "Revision",
      tone: isFinal ? "goal" : "priority",
      focus: isFinal ? "Full-syllabus readiness check" : "All units — active recall",
      hours: safeDailyHours,
      items: revItems,
      tip: isFinal
        ? "Avoid brand-new topics today. Sleep well to lock in memory."
        : "Quiz yourself without notes first; revisit only what you missed."
    });
  }

  return {
    subject: subject.trim() || "Study Plan",
    totalDays: safeTotalDays,
    dailyHours: safeDailyHours,
    totalHours: Math.round(safeTotalDays * safeDailyHours * 10) / 10,
    topicCount: topics.length,
    unitCount: uniqueUnits.length,
    revisionDays: safeRevDays,
    days,
    topics,
    generatedAt: new Date().toISOString()
  };
}
