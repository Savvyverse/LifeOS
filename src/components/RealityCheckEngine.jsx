import React from "react";
import { motion } from "framer-motion";
import { Gauge, AlertTriangle, CheckCircle2, Minus, Plus, ArrowRight } from "lucide-react";
import { sound } from "../utils/audio";

export default function RealityCheckEngine({
  tasks,
  availableMinutes,
  onUpdateAvailable,
  onTriggerRecovery
}) {
  const totalPlannedMinutes = tasks.reduce((acc, t) => acc + (t.duration || 0), 0);
  const diff = totalPlannedMinutes - availableMinutes;
  const isOverloaded = diff > 0;
  const percent = Math.min(130, Math.round((totalPlannedMinutes / availableMinutes) * 100));

  const formatTime = (mins) => {
    const h = Math.floor(Math.abs(mins) / 60);
    const m = Math.abs(mins) % 60;
    return `${h}h ${m > 0 ? `${m}m` : ""}`.trim();
  };

  const handleStep = (delta) => {
    sound.playClick();
    onUpdateAvailable(Math.max(120, Math.min(480, availableMinutes + delta)));
  };

  return (
    <div className={`min-card reality-card ${isOverloaded ? "is-overloaded" : "is-balanced"}`}>
      <div className="min-card-top">
        <div className="min-pill-eyebrow">
          <Gauge size={13} className={isOverloaded ? "text-amber" : "text-mint"} />
          <span>SIGNATURE CAPABILITY</span>
          <span className="bullet">/</span>
          <span>REALITY CHECK ENGINE</span>
        </div>
        <span className={`min-tag-status ${isOverloaded ? "warning" : "ok"}`}>
          {percent}% Capacity Load
        </span>
      </div>

      <div className="reality-head-row">
        <div>
          <h2 className="reality-title">Does your day actually fit?</h2>
          <p className="reality-sub">
            Continuous cognitive work without decompression windows triggers schedule breakdown.
          </p>
        </div>

        {/* Action Button */}
        {isOverloaded && (
          <button
            className="min-btn-warn"
            onClick={() => {
              sound.playAlert();
              onTriggerRecovery();
            }}
          >
            <span>Auto-Recover Day</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Clean 3-Metric Summary */}
      <div className="reality-metric-grid">
        <div className="metric-box">
          <small>PLANNED WORKLOAD</small>
          <strong>{formatTime(totalPlannedMinutes)}</strong>
          <span>Across {tasks.length} commitments</span>
        </div>

        <div className="metric-box interactive">
          <div className="metric-stepper-label">
            <small>AVAILABLE FOCUS</small>
            <div className="stepper-btns">
              <button onClick={() => handleStep(-15)} title="Decrease by 15m"><Minus size={10} /></button>
              <button onClick={() => handleStep(15)} title="Increase by 15m"><Plus size={10} /></button>
            </div>
          </div>
          <strong className="text-ice">{formatTime(availableMinutes)}</strong>
          <span>Calibrated energy limit</span>
        </div>

        <div className="metric-box">
          <small>CAPACITY STATUS</small>
          <strong className={isOverloaded ? "text-amber" : "text-mint"}>
            {isOverloaded ? `+${diff}m Overload` : `${Math.abs(diff)}m Buffer`}
          </strong>
          <span>{isOverloaded ? "Schedule will break" : "Sustainable buffer"}</span>
        </div>
      </div>

      {/* Minimal Sleek Capacity Bar */}
      <div className="min-capacity-bar-wrap">
        <div className="capacity-bar-track">
          <motion.div
            className={`capacity-bar-fill ${isOverloaded ? "bar-overloaded" : "bar-balanced"}`}
            initial={false}
            animate={{ width: `${Math.min(100, (totalPlannedMinutes / Math.max(availableMinutes, totalPlannedMinutes)) * 100)}%` }}
            transition={{ duration: 0.4 }}
          />
          {isOverloaded && (
            <motion.div
              className="capacity-overflow-stripe"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(25, (diff / availableMinutes) * 100)}%` }}
            />
          )}
        </div>

        <div className="capacity-bar-labels">
          <span>0h</span>
          <span className="center-mark">Limit: {formatTime(availableMinutes)}</span>
          <span>6h</span>
        </div>
      </div>

      {/* Warning message if overloaded */}
      {isOverloaded && (
        <div className="min-reality-advisory">
          <AlertTriangle size={15} className="text-amber flex-shrink-0" />
          <p>
            <strong>{diff} minutes over capacity:</strong> Your schedule plans {formatTime(totalPlannedMinutes)} of
            intense focus, leaving zero buffer before your Automata revision. Apply recovery to rebalance your day.
          </p>
        </div>
      )}
    </div>
  );
}
