import React from "react";
import { Flame, Check, Trophy, Sparkles } from "lucide-react";
import { getDateKey, getLast7Days, getNextMilestone } from "../utils/streak";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function GoalsHabits({
  goals,
  habits,
  streak,
  onToggleHabit,
  onCheckInToday
}) {
  const { t } = useI18n();
  const completedCount = habits.filter((h) => h.completed).length;
  const todayKey = getDateKey();
  const checkedInToday = Boolean(streak?.activeDates?.includes(todayKey));
  const currentStreak = streak?.current ?? 0;
  const bestStreak = Math.max(streak?.best ?? 0, currentStreak);
  const totalActiveDays = streak?.activeDates?.length ?? 0;
  const last7 = getLast7Days(streak, todayKey);
  const milestone = getNextMilestone(currentStreak);

  return (
    <div className="min-side-card">
      {/* Interactive Streak Tracker */}
      <div className="streak-panel">
        <div className="streak-row">
          <div className="streak-badge">
            <span className={`streak-flame-wrap ${checkedInToday ? "lit" : ""}`}>
              <Flame size={15} />
            </span>
            <div>
              <strong>{String(currentStreak).padStart(2, "0")}-Day Streak</strong>
              <small className="streak-sub-meta">
                {totalActiveDays} active days logged
              </small>
            </div>
          </div>
          <span className="streak-best-pill" title="Longest streak">
            <Trophy size={11} />
            <span>Best {bestStreak}d</span>
          </span>
        </div>

        {/* Last 7 days strip */}
        <div className="streak-week-strip" aria-label="Last 7 days streak activity">
          {last7.map((day) => (
            <div
              key={day.key}
              className={`streak-day ${day.active ? "active" : ""} ${day.isToday ? "today" : ""}`}
              title={`${day.key}${day.isToday ? " (Today)" : ""}${day.active ? " — Checked in" : " — Not logged"}`}
            >
              <span className="day-dot">
                {day.active ? <Check size={9} strokeWidth={3} /> : null}
              </span>
              <span className="day-label">{day.isToday ? "Now" : day.label}</span>
            </div>
          ))}
        </div>

        {/* Milestone progress */}
        <div className="streak-milestone">
          <div className="streak-milestone-meta">
            <span>Next milestone: {milestone.target}d</span>
            <span>{milestone.remaining}d left</span>
          </div>
          <div className="goal-bar">
            <div className="goal-fill amber-fill" style={{ width: `${milestone.pct}%` }} />
          </div>
        </div>

        <button
          type="button"
          className={`streak-checkin-btn ${checkedInToday ? "done" : ""}`}
          onClick={onCheckInToday}
          disabled={checkedInToday}
        >
          {checkedInToday ? (
            <>
              <Check size={13} />
              <span>{t("streak.checkedIn")}</span>
            </>
          ) : (
            <>
              <Sparkles size={13} />
              <span>{t("streak.checkIn")}</span>
            </>
          )}
        </button>
      </div>

      {/* Habits */}
      <div className="min-sub-section">
        <div className="sub-title-row">
          <span className="sub-title">Daily Habits</span>
          <small className="sub-count">{completedCount}/{habits.length}</small>
        </div>
        <div className="habit-list">
          {habits.length === 0 ? (
            <p className="min-empty-inline">No habits tracked yet.</p>
          ) : (
            habits.map((habit) => (
              <div
                key={habit.id}
                className={`habit-row ${habit.completed ? "done" : ""}`}
                onClick={() => {
                  sound.playSuccess();
                  onToggleHabit(habit.id);
                }}
              >
                <span className={`circle-check ${habit.completed ? "checked" : ""}`}>
                  {habit.completed && <Check size={10} />}
                </span>
                <span className="name">{habit.name}</span>
                <span className="streak-count">{habit.streak}d</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Macro Goals */}
      <div className="min-sub-section">
        <div className="sub-title-row">
          <span className="sub-title">Macro Trajectory</span>
        </div>
        <div className="goal-list">
          {goals.length === 0 ? (
            <p className="min-empty-inline">No goals set yet.</p>
          ) : (
            goals.map((goal) => (
              <div key={goal.id} className="goal-item">
                <div className="goal-head">
                  <span className="goal-name">{goal.title}</span>
                  <span className="goal-pct">{goal.progress}%</span>
                </div>
                <div className="goal-bar">
                  <div className="goal-fill" style={{ width: `${goal.progress}%` }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
