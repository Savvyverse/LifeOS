// Focus Tier & Achievement Badges computed from real focus time, tasks, and streak.

export const FOCUS_TIERS = [
  {
    id: "starter",
    name: "Starter",
    minFocusMins: 0,
    minStreak: 0,
    color: "#64748b",
    bg: "rgba(100, 116, 139, 0.14)",
    perk: "Begin your first focus block"
  },
  {
    id: "bronze",
    name: "Bronze",
    minFocusMins: 60,
    minStreak: 1,
    color: "#cd7f32",
    bg: "rgba(205, 127, 50, 0.15)",
    perk: "1h+ focused or 1-day streak"
  },
  {
    id: "silver",
    name: "Silver",
    minFocusMins: 300,
    minStreak: 3,
    color: "#94a3b8",
    bg: "rgba(148, 163, 184, 0.18)",
    perk: "5h+ focused or 3-day streak"
  },
  {
    id: "gold",
    name: "Gold",
    minFocusMins: 900,
    minStreak: 7,
    color: "#e08a0b",
    bg: "rgba(224, 138, 11, 0.16)",
    perk: "15h+ focused or 7-day streak"
  },
  {
    id: "platinum",
    name: "Platinum",
    minFocusMins: 1800,
    minStreak: 14,
    color: "#0284c7",
    bg: "rgba(2, 132, 199, 0.16)",
    perk: "30h+ focused or 14-day streak"
  },
  {
    id: "diamond",
    name: "Diamond",
    minFocusMins: 3600,
    minStreak: 30,
    color: "#7c3aed",
    bg: "rgba(124, 58, 237, 0.16)",
    perk: "60h+ focused or 30-day streak"
  }
];

export function getFocusTier({ totalFocusMins = 0, bestStreak = 0 }) {
  let currentIdx = 0;
  for (let i = 0; i < FOCUS_TIERS.length; i += 1) {
    const tier = FOCUS_TIERS[i];
    if (totalFocusMins >= tier.minFocusMins || bestStreak >= tier.minStreak) {
      currentIdx = i;
    }
  }

  const current = FOCUS_TIERS[currentIdx];
  const next = FOCUS_TIERS[currentIdx + 1] || null;

  let progressPct = 100;
  let hint = "Top focus tier unlocked";
  if (next) {
    const focusRatio = next.minFocusMins > 0 ? totalFocusMins / next.minFocusMins : 1;
    const streakRatio = next.minStreak > 0 ? bestStreak / next.minStreak : 1;
    progressPct = Math.min(99, Math.round(Math.max(focusRatio, streakRatio) * 100));
    const minsLeft = Math.max(0, next.minFocusMins - totalFocusMins);
    const daysLeft = Math.max(0, next.minStreak - bestStreak);
    hint = `${minsLeft}m focus or ${daysLeft}d streak to ${next.name}`;
  }

  return {
    current,
    next,
    currentIdx,
    progressPct,
    hint
  };
}

export function getAchievementBadges({
  totalFocusMins = 0,
  totalTasksDone = 0,
  bestStreak = 0,
  realismScore = 0,
  acceptedFriendsCount = 0
}) {
  return [
    {
      id: "first-step",
      title: "First Block",
      desc: "Complete your first commitment",
      unlocked: totalTasksDone >= 1,
      tone: "bronze"
    },
    {
      id: "deep-hour",
      title: "Deep Hour",
      desc: "Log 60+ minutes of focus",
      unlocked: totalFocusMins >= 60,
      tone: "bronze"
    },
    {
      id: "streak-3",
      title: "3-Day Momentum",
      desc: "Keep a 3-day active streak",
      unlocked: bestStreak >= 3,
      tone: "silver"
    },
    {
      id: "realistic",
      title: "Realistic Planner",
      desc: "Reach 90+ plan realism score",
      unlocked: realismScore >= 90 && totalTasksDone >= 1,
      tone: "gold"
    },
    {
      id: "social-circle",
      title: "Accountability",
      desc: "Connect with an accepted friend",
      unlocked: acceptedFriendsCount >= 1,
      tone: "platinum"
    },
    {
      id: "streak-7",
      title: "Unbroken Week",
      desc: "Reach a 7-day focus streak",
      unlocked: bestStreak >= 7,
      tone: "diamond"
    }
  ];
}
