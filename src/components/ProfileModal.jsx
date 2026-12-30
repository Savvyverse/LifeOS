import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
  Calendar,
  BarChart3,
  Medal,
  Lock,
  CheckCircle2
} from "lucide-react";
import { getDateKey, shiftDateKey } from "../utils/streak";
import { FOCUS_TIERS, getFocusTier, getAchievementBadges } from "../utils/badges";
import TierEmblem from "./TierEmblem";
import { sound } from "../utils/audio";

function formatHm(mins = 0) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function DeltaPill({ todayVal, yesterdayVal, unit = "" }) {
  if (yesterdayVal === null || yesterdayVal === undefined) {
    return <span className="delta-pill neutral">No data yesterday</span>;
  }
  const diff = todayVal - yesterdayVal;
  if (diff > 0) {
    return (
      <span className="delta-pill up">
        <TrendingUp size={11} />
        <span>+{diff}{unit}</span>
      </span>
    );
  }
  if (diff < 0) {
    return (
      <span className="delta-pill down">
        <TrendingDown size={11} />
        <span>{diff}{unit}</span>
      </span>
    );
  }
  return (
    <span className="delta-pill neutral">
      <Minus size={11} />
      <span>0{unit}</span>
    </span>
  );
}

export default function ProfileModal({
  onClose,
  user,
  tasks,
  streak,
  realismScore,
  dailyHistory = {},
  acceptedFriendsCount = 0
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const todayKey = getDateKey();
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const todayCompleted = tasks.filter((t) => t.done).length;
  const todayFocusMins = tasks
    .filter((t) => t.done)
    .reduce((sum, t) => sum + (t.duration || 0), 0);
  const yesterdaySnap = dailyHistory[yesterdayKey] || null;

  const monthData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const activeSet = new Set(streak?.activeDates || []);

    const cells = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const snap = dailyHistory[key];
      const isToday = key === todayKey;
      const completed = isToday ? todayCompleted : snap?.completed ?? 0;
      const focusMins = isToday ? todayFocusMins : snap?.focusMinutes ?? 0;
      const active = activeSet.has(key) || completed > 0;

      let level = 0;
      if (completed >= 3 || focusMins >= 120) level = 3;
      else if (completed >= 1 || focusMins >= 45) level = 2;
      else if (active) level = 1;

      cells.push({ key, day, isToday, active, completed, focusMins, level });
    }

    return {
      monthLabel: now.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
      cells
    };
  }, [dailyHistory, streak, todayKey, todayCompleted, todayFocusMins]);

  const monthlyTotals = useMemo(() => {
    let activeDays = 0;
    let totalTasksDone = 0;
    let totalFocusMins = 0;
    for (const c of monthData.cells) {
      if (c.active) activeDays += 1;
      totalTasksDone += c.completed;
      totalFocusMins += c.focusMins;
    }
    return { activeDays, totalTasksDone, totalFocusMins };
  }, [monthData]);

  const bestStreak = Math.max(streak?.best || 0, streak?.current || 0);
  const tierInfo = useMemo(
    () => getFocusTier({ totalFocusMins: monthlyTotals.totalFocusMins, bestStreak }),
    [monthlyTotals.totalFocusMins, bestStreak]
  );
  const achievements = useMemo(
    () =>
      getAchievementBadges({
        totalFocusMins: monthlyTotals.totalFocusMins,
        totalTasksDone: monthlyTotals.totalTasksDone,
        bestStreak,
        realismScore,
        acceptedFriendsCount
      }),
    [monthlyTotals, bestStreak, realismScore, acceptedFriendsCount]
  );

  const chartGeom = useMemo(() => {
    const w = 780;
    const h = 180;
    const padX = 18;
    const padY = 20;
    const cells = monthData.cells;
    const maxMins = Math.max(120, ...cells.map((c) => c.focusMins));
    const stepX = cells.length > 1 ? (w - padX * 2) / (cells.length - 1) : 0;

    const points = cells.map((c, idx) => {
      const x = padX + idx * stepX;
      const y = h - padY - (c.focusMins / maxMins) * (h - padY * 2);
      return { ...c, x, y };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(h - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(h - padY).toFixed(1)} Z`
        : "";

    return { w, h, padY, points, linePath, areaPath };
  }, [monthData]);

  const comparisonBars = useMemo(() => {
    const yTasks = yesterdaySnap?.completed ?? 0;
    const yFocus = yesterdaySnap?.focusMinutes ?? 0;
    const yRealism = yesterdaySnap?.realismScore ?? 0;

    return [
      {
        id: "tasks",
        label: "Tasks Done",
        today: todayCompleted,
        yesterday: yTasks,
        hasY: Boolean(yesterdaySnap),
        todayLabel: `${todayCompleted}`,
        yLabel: yesterdaySnap ? `${yTasks}` : "—",
        max: Math.max(4, todayCompleted, yTasks),
        color: "#10a37f"
      },
      {
        id: "focus",
        label: "Focus Time",
        today: todayFocusMins,
        yesterday: yFocus,
        hasY: Boolean(yesterdaySnap),
        todayLabel: formatHm(todayFocusMins),
        yLabel: yesterdaySnap ? formatHm(yFocus) : "—",
        max: Math.max(120, todayFocusMins, yFocus),
        color: "#0284c7",
        unit: "m"
      },
      {
        id: "realism",
        label: "Plan Realism",
        today: realismScore,
        yesterday: yRealism,
        hasY: Boolean(yesterdaySnap),
        todayLabel: `${realismScore}`,
        yLabel: yesterdaySnap ? `${yRealism}` : "—",
        max: 100,
        color: "#7c3aed"
      }
    ];
  }, [todayCompleted, todayFocusMins, realismScore, yesterdaySnap]);

  const displayName = user?.name || "Guest Workspace";
  const initial = displayName.trim().charAt(0).toUpperCase() || "L";
  const inspectedDay = hoveredDay || monthData.cells.find((c) => c.isToday) || monthData.cells[0];

  return (
    <section className="profile-full-page">
      {/* Top Back & Identity Bar */}
      <div className="profile-page-topbar">
        <button
          type="button"
          className="min-btn-outline"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </button>

        <div className="profile-head-right">
          <span className="profile-stat-chip">
            <Award size={13} className="text-amber" />
            <span>Current: {streak?.current ?? 0}d · Best: {Math.max(streak?.best || 0, streak?.current || 0)}d</span>
          </span>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="profile-hero-card">
        <div className="profile-identity">
          <span className="profile-avatar-xl">{initial}</span>
          <div>
            <span className="min-kicker">PROFILE & ANALYTICS</span>
            <h1 className="profile-page-title">{displayName}</h1>
            <small className="profile-sub">
              {user?.email || "Local workspace · Log in to save monthly history per account"}
            </small>
          </div>
        </div>

        <div className="profile-summary-strip">
          <div className="profile-summary-stat">
            <small>ACTIVE DAYS</small>
            <strong>{monthlyTotals.activeDays}</strong>
          </div>
          <div className="profile-summary-stat">
            <small>MONTH TASKS</small>
            <strong>{monthlyTotals.totalTasksDone}</strong>
          </div>
          <div className="profile-summary-stat">
            <small>MONTH FOCUS</small>
            <strong>{formatHm(monthlyTotals.totalFocusMins)}</strong>
          </div>
        </div>
      </div>

      {/* Main Graphical Grid */}
      <div className="profile-charts-layout">
        {/* Graph 1: Today vs Yesterday */}
        <div className="profile-graph-card">
          <div className="profile-graph-head">
            <div className="graph-title-wrap">
              <BarChart3 size={15} className="text-violet" />
              <strong>Today vs. Yesterday</strong>
            </div>
            <div className="graph-legend-inline">
              <span><i className="dot-y" /> Yesterday</span>
              <span><i className="dot-t" /> Today</span>
            </div>
          </div>

          <div className="bars-compare-grid">
            {comparisonBars.map((bar) => {
              const yPct = bar.hasY ? Math.max(6, Math.round((bar.yesterday / bar.max) * 100)) : 0;
              const tPct = bar.today > 0 ? Math.max(6, Math.round((bar.today / bar.max) * 100)) : 3;

              return (
                <div key={bar.id} className="bar-compare-col">
                  <div className="bar-col-top">
                    <span>{bar.label}</span>
                    <DeltaPill
                      todayVal={bar.today}
                      yesterdayVal={bar.hasY ? bar.yesterday : null}
                      unit={bar.unit || ""}
                    />
                  </div>

                  <div className="bar-pair-stage tall">
                    <div className="bar-track-v">
                      <div
                        className="bar-fill-v yesterday"
                        style={{ height: `${yPct}%` }}
                        title={`Yesterday: ${bar.yLabel}`}
                      />
                    </div>
                    <div className="bar-track-v">
                      <div
                        className="bar-fill-v today"
                        style={{ height: `${tPct}%`, background: bar.color }}
                        title={`Today: ${bar.todayLabel}`}
                      />
                    </div>
                  </div>

                  <div className="bar-col-nums">
                    <small>Y: {bar.yLabel}</small>
                    <strong>T: {bar.todayLabel}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Graph 2: Monthly Focus Area Chart + Heatmap */}
        <div className="profile-graph-card">
          <div className="profile-graph-head">
            <div className="graph-title-wrap">
              <Calendar size={15} className="text-mint" />
              <strong>{monthData.monthLabel} — Focus Trend & Activity</strong>
            </div>
            {inspectedDay && (
              <div className="chart-hover-readout inline">
                <span>
                  <strong>{inspectedDay.key}</strong>
                  {inspectedDay.isToday ? " (Today)" : ""}
                </span>
                <span>·</span>
                <span>
                  {inspectedDay.completed} tasks · {formatHm(inspectedDay.focusMins)}
                </span>
              </div>
            )}
          </div>

          <div className="monthly-chart-wrap">
            <svg
              className="monthly-svg-chart tall"
              viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`}
              preserveAspectRatio="none"
              role="img"
              aria-label="Monthly focus minutes trend chart"
            >
              <defs>
                <linearGradient id="monthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75].map((ratio) => {
                const gy = chartGeom.padY + ratio * (chartGeom.h - chartGeom.padY * 2);
                return (
                  <line
                    key={ratio}
                    x1="18"
                    y1={gy}
                    x2={chartGeom.w - 18}
                    y2={gy}
                    className="chart-grid-line"
                  />
                );
              })}

              <path d={chartGeom.areaPath} fill="url(#monthAreaGrad)" />
              <path
                d={chartGeom.linePath}
                fill="none"
                stroke="#7c3aed"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {chartGeom.points.map((pt) => {
                const isFocused = inspectedDay?.key === pt.key;
                return (
                  <g key={pt.key}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isFocused ? 5.5 : pt.focusMins > 0 ? 3.2 : 2}
                      fill={pt.isToday ? "#10a37f" : isFocused ? "#7c3aed" : "var(--surface)"}
                      stroke={pt.isToday ? "#10a37f" : "#7c3aed"}
                      strokeWidth="2"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="14"
                      fill="transparent"
                      className="chart-hit-target"
                      onMouseEnter={() => setHoveredDay(pt)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="month-heatmap-grid wide" aria-label="Monthly activity calendar">
            {monthData.cells.map((cell) => (
              <div
                key={cell.key}
                className={`month-cell level-${cell.level} ${cell.isToday ? "today" : ""}`}
                onMouseEnter={() => setHoveredDay(cell)}
                title={`${cell.key}: ${cell.completed} tasks · ${formatHm(cell.focusMins)}`}
              >
                <span>{cell.day}</span>
              </div>
            ))}
          </div>

          <div className="month-heatmap-legend">
            <span>Less</span>
            <span className="legend-sq level-0" />
            <span className="legend-sq level-1" />
            <span className="legend-sq level-2" />
            <span className="legend-sq level-3" />
            <span>More</span>
          </div>
        </div>

        {/* Graph 3: Focus Tier Badges (Bronze -> Diamond) */}
        <div className="profile-graph-card">
          <div className="profile-graph-head">
            <div className="graph-title-wrap">
              <Medal size={15} style={{ color: tierInfo.current.color }} />
              <strong>Focus Badges & Tiers</strong>
            </div>
            <span
              className="tier-current-chip"
              style={{
                color: tierInfo.current.color,
                background: tierInfo.current.bg
              }}
            >
              {tierInfo.current.name} Tier
            </span>
          </div>

          {/* Progress toward next tier */}
          <div className="tier-progress-box">
            <div className="tier-progress-meta">
              <span>
                Current: <strong style={{ color: tierInfo.current.color }}>{tierInfo.current.name}</strong>
              </span>
              <small>{tierInfo.hint}</small>
            </div>
            <div className="goal-bar">
              <div
                className="goal-fill"
                style={{
                  width: `${tierInfo.progressPct}%`,
                  background: tierInfo.next ? tierInfo.next.color : tierInfo.current.color
                }}
              />
            </div>
          </div>

          {/* Tier Medals Row (Bronze through Diamond) */}
          <div className="badges-tier-grid">
            {FOCUS_TIERS.slice(1).map((tier, idx) => {
              const unlocked = tierInfo.currentIdx >= idx + 1;
              const isCurrent = tierInfo.current.id === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`tier-medal-card tier-${tier.id} ${unlocked ? "unlocked" : "locked"} ${isCurrent ? "is-current" : ""}`}
                >
                  <div className="tier-emblem-wrap">
                    <TierEmblem tierId={tier.id} unlocked={unlocked} />
                    {!unlocked && (
                      <span className="tier-lock-dot" title="Locked">
                        <Lock size={10} />
                      </span>
                    )}
                  </div>
                  <strong>{tier.name}</strong>
                  <small>{tier.perk}</small>
                </div>
              );
            })}
          </div>

          {/* Achievement Badges */}
          <div className="achievements-grid">
            {achievements.map((badge) => (
              <div
                key={badge.id}
                className={`achievement-pill ${badge.unlocked ? "unlocked" : "locked"}`}
              >
                <span className={`achievement-icon tone-${badge.tone}`}>
                  {badge.unlocked ? <CheckCircle2 size={13} /> : <Lock size={12} />}
                </span>
                <div className="achievement-copy">
                  <strong>{badge.title}</strong>
                  <small>{badge.desc}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
