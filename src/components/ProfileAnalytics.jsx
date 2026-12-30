import React, { useMemo } from "react";
import { TrendingUp, TrendingDown, Minus, Calendar, Award, Clock, CheckCircle2 } from "lucide-react";
import { getDateKey, shiftDateKey } from "../utils/streak";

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
        <span>+{diff}{unit} vs yesterday</span>
      </span>
    );
  }
  if (diff < 0) {
    return (
      <span className="delta-pill down">
        <TrendingDown size={11} />
        <span>{diff}{unit} vs yesterday</span>
      </span>
    );
  }
  return (
    <span className="delta-pill neutral">
      <Minus size={11} />
      <span>Same as yesterday</span>
    </span>
  );
}

export default function ProfileAnalytics({
  user,
  tasks,
  streak,
  realismScore,
  dailyHistory = {}
}) {
  const todayKey = getDateKey();
  const yesterdayKey = shiftDateKey(todayKey, -1);

  const todayCompleted = tasks.filter((t) => t.done).length;
  const todayFocusMins = tasks
    .filter((t) => t.done)
    .reduce((sum, t) => sum + (t.duration || 0), 0);

  const yesterdaySnap = dailyHistory[yesterdayKey] || null;

  // Build current month grid
  const monthGrid = useMemo(() => {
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

      cells.push({
        key,
        day,
        isToday,
        active,
        completed,
        focusMins,
        level
      });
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
    for (const c of monthGrid.cells) {
      if (c.active) activeDays += 1;
      totalTasksDone += c.completed;
      totalFocusMins += c.focusMins;
    }
    return {
      activeDays,
      totalTasksDone,
      totalFocusMins
    };
  }, [monthGrid]);

  const displayName = user?.name || "Guest Workspace";
  const initial = displayName.trim().charAt(0).toUpperCase() || "L";

  return (
    <div className="profile-analytics-panel">
      {/* Identity Header */}
      <div className="profile-top-row">
        <div className="profile-identity">
          <span className="profile-avatar-lg">{initial}</span>
          <div>
            <strong className="profile-name">{displayName}</strong>
            <small className="profile-sub">
              {user?.email || "Local workspace · Log in to save monthly history per account"}
            </small>
          </div>
        </div>

        <div className="profile-badges-row">
          <span className="profile-stat-chip">
            <Award size={13} className="text-amber" />
            <span>Best streak: {Math.max(streak?.best || 0, streak?.current || 0)}d</span>
          </span>
        </div>
      </div>

      {/* Today vs Yesterday Comparison */}
      <div className="profile-section-block">
        <span className="min-kicker">TODAY VS YESTERDAY</span>
        <div className="compare-yesterday-grid">
          <div className="compare-stat-card">
            <div className="compare-stat-head">
              <CheckCircle2 size={14} className="text-mint" />
              <span>Tasks completed</span>
            </div>
            <div className="compare-stat-nums">
              <strong>{todayCompleted}</strong>
              <small>yesterday: {yesterdaySnap ? yesterdaySnap.completed : "—"}</small>
            </div>
            <DeltaPill
              todayVal={todayCompleted}
              yesterdayVal={yesterdaySnap?.completed}
            />
          </div>

          <div className="compare-stat-card">
            <div className="compare-stat-head">
              <Clock size={14} className="text-ice" />
              <span>Focused time</span>
            </div>
            <div className="compare-stat-nums">
              <strong>{formatHm(todayFocusMins)}</strong>
              <small>
                yesterday: {yesterdaySnap ? formatHm(yesterdaySnap.focusMinutes || 0) : "—"}
              </small>
            </div>
            <DeltaPill
              todayVal={todayFocusMins}
              yesterdayVal={yesterdaySnap?.focusMinutes}
              unit="m"
            />
          </div>

          <div className="compare-stat-card">
            <div className="compare-stat-head">
              <TrendingUp size={14} className="text-violet" />
              <span>Plan realism</span>
            </div>
            <div className="compare-stat-nums">
              <strong>{realismScore}/100</strong>
              <small>
                yesterday: {yesterdaySnap ? `${yesterdaySnap.realismScore}/100` : "—"}
              </small>
            </div>
            <DeltaPill
              todayVal={realismScore}
              yesterdayVal={yesterdaySnap?.realismScore}
            />
          </div>
        </div>
      </div>

      {/* Monthly Overview & Heatmap */}
      <div className="profile-section-block">
        <div className="profile-month-head">
          <div>
            <span className="min-kicker">MONTHLY PROGRESS</span>
            <h4 className="profile-month-title">
              <Calendar size={14} />
              <span>{monthGrid.monthLabel}</span>
            </h4>
          </div>

          <div className="monthly-totals-pills">
            <span><strong>{monthlyTotals.activeDays}</strong> active days</span>
            <span><strong>{monthlyTotals.totalTasksDone}</strong> tasks done</span>
            <span><strong>{formatHm(monthlyTotals.totalFocusMins)}</strong> focused</span>
          </div>
        </div>

        <div className="month-heatmap-grid" aria-label="Monthly activity calendar">
          {monthGrid.cells.map((cell) => (
            <div
              key={cell.key}
              className={`month-cell level-${cell.level} ${cell.isToday ? "today" : ""}`}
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
    </div>
  );
}
