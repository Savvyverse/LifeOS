import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

const TAG_COLORS = {
  EXAM: "#e08a0b",
  PROJECT: "#7c3aed",
  SKILL: "#0284c7",
  HEALTH: "#10a37f",
  "DEEP WORK": "#8b5cf6"
};

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function OrbitalCore({
  tasks = [],
  availableMinutes = 255,
  onEnterDashboard,
  onTriggerRecovery
}) {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const dialTasks = useMemo(() => {
    return tasks.slice(0, 4).map((t) => ({
      id: t.id,
      label: t.title.split("—")[0].split(":")[0].trim().slice(0, 14),
      title: t.title,
      time: t.time || "Flexible",
      minutes: t.duration || 30,
      color: TAG_COLORS[t.tag] || "#7c3aed",
      tag: t.tag || "TASK",
      reason: t.reason || "Scheduled commitment."
    }));
  }, [tasks]);

  const totalMinutes = useMemo(
    () => tasks.reduce((sum, t) => sum + (t.duration || 0), 0),
    [tasks]
  );
  const diffMinutes = totalMinutes - availableMinutes;
  const activeId = hoveredId || selectedId;
  const activeTask = dialTasks.find((t) => t.id === activeId) || null;

  // Dial geometry
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const gapPx = 28;
  const scaleTotal = Math.max(totalMinutes, availableMinutes, 60);

  const arcs = useMemo(() => {
    if (dialTasks.length === 0) return [];
    let offset = 0;
    return dialTasks.map((task) => {
      const rawLength = (task.minutes / scaleTotal) * circumference;
      const length = Math.max(8, rawLength - gapPx);
      const segment = {
        ...task,
        length,
        dashOffset: -(offset + gapPx / 2)
      };
      offset += rawLength;
      return segment;
    });
  }, [dialTasks, circumference, scaleTotal]);

  const ticks = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * 360;
      const isMajor = i % 6 === 0;
      return { angle, isMajor, index: i };
    });
  }, []);

  const handleSelect = (id) => {
    sound.playClick();
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="focus-dial-card">
      {/* Header */}
      <div className="dial-header">
        <span className="dial-eyebrow">{t("dial.title")}</span>
        <span className={`dial-status ${diffMinutes > 0 ? "warn" : "ok"}`}>
          {diffMinutes > 0
            ? t("dial.over", { min: diffMinutes })
            : t("dial.free", { time: formatDuration(Math.abs(diffMinutes)) })}
        </span>
      </div>

      {/* Apple Watch–style precision dial */}
      <div className="dial-stage">
        <svg
          className="dial-svg"
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Focus budget dial showing ${formatDuration(totalMinutes)} planned of ${formatDuration(availableMinutes)} available`}
        >
          {ticks.map((t) => (
            <line
              key={t.index}
              x1={cx}
              y1={t.isMajor ? 10 : 14}
              x2={cx}
              y2={t.isMajor ? 22 : 20}
              transform={`rotate(${t.angle} ${cx} ${cy})`}
              className={`dial-tick ${t.isMajor ? "major" : ""}`}
            />
          ))}

          <circle cx={cx} cy={cy} r={radius} className="dial-track" />

          <g transform={`rotate(-90 ${cx} ${cy})`}>
            {arcs.map((arc) => {
              const isActive = activeId === arc.id;
              const isDimmed = activeId && !isActive;

              return (
                <motion.circle
                  key={arc.id}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeLinecap="round"
                  strokeDasharray={`${arc.length} ${circumference}`}
                  strokeDashoffset={arc.dashOffset}
                  className="dial-arc"
                  initial={false}
                  animate={{
                    strokeWidth: isActive ? 20 : 16,
                    opacity: isDimmed ? 0.28 : 1
                  }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => setHoveredId(arc.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleSelect(arc.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${arc.title}, ${arc.minutes} minutes at ${arc.time}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelect(arc.id);
                    }
                  }}
                />
              );
            })}
          </g>
        </svg>

        {/* Center readout */}
        <div className="dial-center" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {activeTask ? (
              <motion.div
                key={activeTask.id}
                className="dial-center-inner"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <span className="dial-center-tag" style={{ color: activeTask.color }}>
                  {activeTask.tag}
                </span>
                <strong className="dial-center-value">
                  {formatDuration(activeTask.minutes)}
                </strong>
                <span className="dial-center-sub">{activeTask.time}</span>
              </motion.div>
            ) : (
              <motion.div
                key="summary"
                className="dial-center-inner"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <span className="dial-center-tag">{t("dial.planned")}</span>
                <strong className="dial-center-value">
                  {formatDuration(totalMinutes)}
                </strong>
                <span className="dial-center-sub">
                  {t("dial.ofBudget", { budget: formatDuration(availableMinutes) })}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Clickable legend or clean empty state */}
      {dialTasks.length > 0 ? (
        <div className="dial-legend">
          {dialTasks.map((task) => {
            const isActive = activeId === task.id;
            return (
              <button
                key={task.id}
                type="button"
                className={`dial-legend-btn ${isActive ? "active" : ""}`}
                onMouseEnter={() => setHoveredId(task.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleSelect(task.id)}
              >
                <span className="dial-legend-dot" style={{ background: task.color }} />
                <span className="dial-legend-label">{task.label}</span>
                <span className="dial-legend-min">{task.minutes}m</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="dial-empty-legend">
          {t("dial.emptyLegend")}
        </div>
      )}

      {/* Subtle contextual footer */}
      <div className="dial-footer">
        <span className="dial-footer-note">
          {dialTasks.length === 0
            ? t("dial.readyNote")
            : activeTask
              ? `${activeTask.title} — ${activeTask.reason}`
              : t("dial.inspectNote")}
        </span>
        <button
          type="button"
          className="dial-footer-link"
          onClick={() => {
            sound.playClick();
            if (dialTasks.length === 0) {
              onEnterDashboard();
            } else {
              onTriggerRecovery();
            }
          }}
        >
          <span>{dialTasks.length === 0 ? t("dial.addTasks") : t("dial.balance")}</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
