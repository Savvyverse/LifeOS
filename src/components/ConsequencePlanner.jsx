import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Clock, AlertCircle, ChevronRight, Layers, ArrowRight } from "lucide-react";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function ConsequencePlanner({ tasks, onTriggerRecovery }) {
  const { t } = useI18n();
  const [selectedTaskId, setSelectedTaskId] = useState(1);
  const [showFormula, setShowFormula] = useState(false);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || tasks[0];

  if (!selectedTask) {
    return (
      <div className="min-card consequence-card">
        <div className="min-card-top">
          <div className="min-pill-eyebrow">
            <Sparkles size={13} className="text-violet" />
            <span>SIGNATURE CAPABILITY</span>
            <span className="bullet">/</span>
            <span>CONSEQUENCE-AWARE PLANNER</span>
          </div>
          <span className="min-tag-status">Waiting for commitments</span>
        </div>

        <div className="min-empty-state">
          <strong>{t("planner.emptyTitle")}</strong>
          <p>{t("planner.emptyDesc")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-card consequence-card">
      <div className="min-card-top">
        <div className="min-pill-eyebrow">
          <Sparkles size={13} className="text-violet" />
          <span>SIGNATURE CAPABILITY</span>
          <span className="bullet">/</span>
          <span>CONSEQUENCE-AWARE PLANNER</span>
        </div>
        <span className="min-tag-status">Deterministic Graph + Semantic Context</span>
      </div>

      <div className="consequence-layout">
        <div className="consequence-main">
          <span className="consequence-kicker">PRIORITY DISCOVERY</span>
          <h2 className="consequence-heading">
            Why this <span className="text-violet">matters now</span>.
          </h2>

          <div className="consequence-task-box">
            <div className="task-box-meta">
              <span className={`min-tag tag-${selectedTask.tag.toLowerCase()}`}>
                {selectedTask.tag}
              </span>
              <span className="meta-time">
                <Clock size={12} />
                {selectedTask.time} · {selectedTask.duration} min
              </span>
              <span className="meta-deadline">Due {selectedTask.deadline}</span>
            </div>

            <h3 className="task-box-title">{selectedTask.title}</h3>
            <p className="task-box-reason">“{selectedTask.reason}”</p>

            {/* Potential Consequence */}
            <div className="min-consequence-alert">
              <AlertCircle size={15} className="text-amber" />
              <div>
                <strong>Projected Consequence of Delay:</strong>
                <span> {selectedTask.consequence}</span>
              </div>
            </div>

            {/* Clean Key Metrics */}
            <div className="min-metric-row">
              <div className="min-metric-cell">
                <small>DEADLINE PROXIMITY</small>
                <strong>{selectedTask.id === 1 ? "14 hours remaining" : "72 hours remaining"}</strong>
              </div>
              <div className="min-metric-cell">
                <small>DEPENDENCY CHAIN</small>
                <strong className="text-violet">{selectedTask.dependency}</strong>
              </div>
              <div className="min-metric-cell">
                <small>TIME REQUIRED</small>
                <strong>{selectedTask.duration} minutes focused block</strong>
              </div>
            </div>

            <div className="consequence-actions">
              <button
                className="min-btn-ghost"
                onClick={() => {
                  sound.playClick();
                  setShowFormula(!showFormula);
                }}
              >
                <Layers size={13} />
                <span>{showFormula ? "Hide Formula" : "Inspect Weighting Model"}</span>
                <ChevronRight size={13} className={`chev ${showFormula ? "rotated" : ""}`} />
              </button>

              <button
                className="min-btn-outline"
                onClick={() => {
                  sound.playAlert();
                  onTriggerRecovery();
                }}
              >
                <span>Protect in Recovery</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <AnimatePresence>
              {showFormula && (
                <motion.div
                  className="min-formula-drawer"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <code>PriorityScore = (0.45 × Urgency) + (0.30 × BlockerWeight) + (0.25 × FocusMatch)</code>
                  <small>Calculated constraints are deterministic. Semantic reasoning is contextual.</small>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Priority Gauge & Task Switcher */}
        <div className="consequence-aside">
          <div className="min-score-gauge">
            <span className="gauge-label">PRIORITY SCORE</span>
            <div className="gauge-circle-wrap">
              <svg className="gauge-svg" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" className="gauge-track" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="gauge-fill"
                  style={{
                    strokeDasharray: 264,
                    strokeDashoffset: 264 - (264 * selectedTask.priorityScore) / 100
                  }}
                />
              </svg>
              <div className="gauge-text">
                <span className="gauge-num">{selectedTask.priorityScore}</span>
                <small>/100</small>
              </div>
            </div>
            <span className={`gauge-status ${selectedTask.priority}`}>
              {selectedTask.priority.toUpperCase()} PRIORITY
            </span>
          </div>

          <div className="min-task-selector">
            <span className="selector-title">COMPARE COMMITMENTS</span>
            {tasks.map((task) => (
              <button
                key={task.id}
                className={`selector-item ${task.id === selectedTaskId ? "active" : ""}`}
                onClick={() => {
                  sound.playClick();
                  setSelectedTaskId(task.id);
                }}
              >
                <span className={`dot dot-${task.priority}`} />
                <span className="title">{task.title}</span>
                <span className="score">{task.priorityScore}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
