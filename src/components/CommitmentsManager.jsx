import React, { useState } from "react";
import { Plus, Check, Trash2, X, Clock, AlertTriangle } from "lucide-react";
import confetti from "canvas-confetti";
import { isTaskMissed } from "../utils/missedTask";
import MissedTaskBanner from "./MissedTaskBanner";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function CommitmentsManager({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onToggleMissed,
  onTriggerRecovery
}) {
  const { t } = useI18n();
  const [filter, setFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("PROJECT");
  const [duration, setDuration] = useState(45);
  const [priority, setPriority] = useState("high");
  const [time, setTime] = useState("03:00 PM");
  const [reason, setReason] = useState("");

  const missedCount = tasks.filter((item) => isTaskMissed(item)).length;

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "missed") return isTaskMissed(t);
    if (filter === "done") return t.done;
    if (filter === "critical") return t.priority === "critical";
    return true;
  });

  const handleToggle = (task) => {
    sound.playSuccess();
    if (!task.done) {
      try {
        confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
      } catch (e) { }
    }
    onToggleTask(task.id);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    sound.playClick();
    onAddTask({
      id: Date.now(),
      title: title.trim(),
      tag,
      duration: Number(duration) || 30,
      priority,
      priorityScore: priority === "critical" ? 95 : priority === "high" ? 80 : 60,
      time: time || "Flexible",
      done: false,
      reason: reason.trim() || "User commitment added into day's cognitive load window.",
      consequence: "Delay may impact remaining buffer.",
      dependency: "Active schedule item",
      deadline: "Today"
    });
    setTitle("");
    setReason("");
    setShowAdd(false);
  };

  return (
    <div className="min-commitments-card">
      <div className="commitments-header-row">
        <div>
          <span className="min-kicker">ACTIVE COMMITMENTS</span>
          <h3 className="card-title">{t("commitments.title")}</h3>
        </div>

        <div className="commitments-actions">
          <div className="min-filter-bar">
            {["all", "active", "missed", "done", "critical"].map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => {
                  sound.playClick();
                  setFilter(f);
                }}
              >
                {f === "missed" && missedCount > 0
                  ? `Missed (${missedCount})`
                  : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <button
            className="min-primary-btn"
            onClick={() => {
              sound.playClick();
              setShowAdd(true);
            }}
          >
            <Plus size={13} />
            <span>{t("commitments.add")}</span>
          </button>
        </div>
      </div>

      <div className="commitments-clean-list">
        {filtered.length === 0 ? (
          <div className="min-empty-state">
            <strong>{t("commitments.emptyTitle")}</strong>
            <p>{t("commitments.emptyDesc")}</p>
          </div>
        ) : (
          filtered.map((task) => {
            const missed = isTaskMissed(task);
            return (
              <div key={task.id} className={`clean-task-card ${missed ? "is-missed" : ""}`}>
                <div className={`clean-task-row ${task.done ? "done" : ""} ${missed ? "is-missed" : ""}`}>
                  <button
                    className={`checkbox ${task.done ? "checked" : ""}`}
                    onClick={() => handleToggle(task)}
                  >
                    {task.done && <Check size={11} />}
                  </button>

                  <div className="task-body">
                    <div className="top-line">
                      <strong className="title">{task.title}</strong>
                      <span className={`tag tag-${task.tag.toLowerCase()}`}>{task.tag}</span>
                      {missed && <span className="missed-mini-pill">MISSED</span>}
                    </div>
                    <div className="sub-line">
                      <span><Clock size={11} /> {task.time}</span>
                      <span>•</span>
                      <span>{task.duration} min</span>
                      <span>•</span>
                      <span className="reason-snippet">{task.reason}</span>
                    </div>
                  </div>

                  {!task.done && onToggleMissed && (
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

                  <button
                    className="btn-trash"
                    onClick={() => {
                      sound.playAlert();
                      onDeleteTask(task.id);
                    }}
                    title="Delete task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {missed && (
                  <MissedTaskBanner
                    task={task}
                    onRecover={onTriggerRecovery}
                    onRestore={onToggleMissed}
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      {showAdd && (
        <div className="min-modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="min-modal add-task-modal" onClick={(e) => e.stopPropagation()}>
            <div className="min-modal-top">
              <span className="min-kicker">NEW COMMITMENT</span>
              <button className="min-modal-close" onClick={() => setShowAdd(false)}><X size={15} /></button>
            </div>
            <h3 className="modal-heading">Add to your schedule</h3>

            <form onSubmit={handleCreate} className="min-form">
              <input
                type="text"
                placeholder="What do you need to protect?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />

              <div className="form-cols">
                <select value={tag} onChange={(e) => setTag(e.target.value)}>
                  <option value="EXAM">EXAM</option>
                  <option value="PROJECT">PROJECT</option>
                  <option value="SKILL">SKILL</option>
                  <option value="HEALTH">HEALTH</option>
                </select>

                <input
                  type="number"
                  min="15"
                  max="240"
                  step="15"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Minutes"
                />

                <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="normal">Normal</option>
                </select>
              </div>

              <textarea
                rows="2"
                placeholder="Why does this matter? (Context for priority engine)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />

              <div className="min-modal-actions">
                <button type="button" className="min-btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="min-btn-primary">Add Commitment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
