import React from "react";
import { AlertTriangle, Flame, Clock, Sparkles, RotateCcw } from "lucide-react";
import { getMissedTaskInsight } from "../utils/missedTask";
import { sound } from "../utils/audio";

export default function MissedTaskBanner({
  task,
  onRecover,
  onRestore,
  compact = false
}) {
  const insight = getMissedTaskInsight(task);

  return (
    <div className={`missed-insight-box ${compact ? "is-compact" : ""}`}>
      <div className="missed-insight-top">
        <div className="missed-insight-badge">
          <AlertTriangle size={12} />
          <span>MISSED · {insight.statusText}</span>
        </div>

        <span className={`missed-effort-chip tone-${insight.effortTone}`}>
          <Flame size={11} />
          <span>{insight.effortLevel} effort</span>
        </span>
      </div>

      <div className="missed-insight-grid">
        <div className="missed-insight-col">
          <span className="missed-col-label">WHY IT MATTERS FOR YOU</span>
          <p className="missed-col-text">{insight.whyItMatters}</p>
          {insight.consequence && (
            <small className="missed-col-sub">{insight.consequence}</small>
          )}
          {insight.deadline && (
            <small className="missed-col-meta">Deadline: {insight.deadline}</small>
          )}
        </div>

        <div className="missed-insight-col effort-col">
          <span className="missed-col-label">EFFORT TO COMPLETE</span>
          <div className="missed-effort-value">
            <Clock size={14} />
            <strong>{insight.totalEffortLabel}</strong>
          </div>
          <small className="missed-col-sub">
            {insight.baseLabel} core + {insight.catchUpLabel} catch-up buffer
          </small>
          <small className="missed-col-meta">Suggested: {insight.sprintPlan}</small>
        </div>
      </div>

      <div className="missed-insight-actions">
        {onRecover && (
          <button
            type="button"
            className="missed-action-btn primary"
            onClick={() => {
              sound.playAlert();
              onRecover();
            }}
          >
            <Sparkles size={12} />
            <span>Recover in plan</span>
          </button>
        )}
        {onRestore && (
          <button
            type="button"
            className="missed-action-btn"
            onClick={() => {
              sound.playClick();
              onRestore(task.id);
            }}
            title="Keep as active / dismiss missed warning"
          >
            <RotateCcw size={12} />
            <span>Dismiss</span>
          </button>
        )}
      </div>
    </div>
  );
}
