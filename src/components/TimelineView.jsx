import React from "react";
import { Check, Plus, Minus, AlertTriangle } from "lucide-react";
import { isTaskMissed } from "../utils/missedTask";
import MissedTaskBanner from "./MissedTaskBanner";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function TimelineView({
  tasks,
  onToggleTask,
  onUpdateDuration,
  onToggleMissed,
  onTriggerRecovery
}) {
  const { t } = useI18n();
  const handleToggle = (id) => {
    sound.playSuccess();
    onToggleTask(id);
  };

  const handleStep = (id, delta, e) => {
    e.stopPropagation();
    sound.playClick();
    onUpdateDuration(id, delta);
  };

  return (
    <div className="min-timeline-card">
      <div className="timeline-card-header">
        <span className="min-kicker">CHRONOLOGICAL FLOW</span>
        <h3 className="card-title">Today's Schedule</h3>
      </div>

      <div className="min-timeline-list">
        {tasks.length === 0 ? (
          <div className="min-empty-state">
            <strong>{t("timeline.emptyTitle")}</strong>
            <p>{t("timeline.emptyDesc")}</p>
          </div>
        ) : (
          tasks.map((task) => {
          const isDone = task.done;
          const missed = isTaskMissed(task);

          return (
            <div key={task.id} className={`min-timeline-item ${isDone ? "done" : ""} ${missed ? "is-missed" : ""}`}>
              <div className="time-col">
                <span className="clock">{task.time}</span>
                <span className="duration">{task.duration}m</span>
              </div>

              <div className="spine-col">
                <span className={`dot dot-${task.priority} ${isDone ? "done" : ""} ${missed ? "missed" : ""}`} />
                <span className="line" />
              </div>

              <div className="task-col">
                <div className="task-top">
                  <button
                    className={`checkbox ${isDone ? "checked" : ""}`}
                    onClick={() => handleToggle(task.id)}
                  >
                    {isDone && <Check size={11} />}
                  </button>
                  <strong className="title">{task.title}</strong>
                  <span className={`tag tag-${task.tag.toLowerCase()}`}>{task.tag}</span>
                  {missed && <span className="missed-mini-pill">MISSED</span>}

                  <div className="duration-stepper">
                    <button onClick={(e) => handleStep(task.id, -15, e)}><Minus size={10} /></button>
                    <span>{task.duration}m</span>
                    <button onClick={(e) => handleStep(task.id, 15, e)}><Plus size={10} /></button>
                  </div>

                  {!isDone && onToggleMissed && (
                    <button
                      type="button"
                      className={`btn-mark-missed ${missed ? "active" : ""}`}
                      onClick={() => {
                        sound.playAlert();
                        onToggleMissed(task.id);
                      }}
                      title={missed ? "Dismiss missed status" : "Mark as missed to see why it matters & effort needed"}
                    >
                      <AlertTriangle size={11} />
                      <span>{missed ? "Active" : "Missed?"}</span>
                    </button>
                  )}
                </div>

                <p className="reason">{task.reason}</p>

                {missed && (
                  <MissedTaskBanner
                    task={task}
                    onRecover={onTriggerRecovery}
                    onRestore={onToggleMissed}
                    compact
                  />
                )}
              </div>
            </div>
          );
        })
        )}
      </div>
    </div>
  );
}
