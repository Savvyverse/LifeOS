import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowLeft,
  Check,
  AlertTriangle,
  ShieldCheck
} from "lucide-react";
import confetti from "canvas-confetti";
import { sound } from "../utils/audio";

export default function AdaptiveRecoveryModal({ onClose, onApplyRecovery }) {
  const handleApprove = () => {
    sound.playSuccess();
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}
    onApplyRecovery();
  };

  return (
    <motion.div
      className="recovery-full-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      {/* Top Bar */}
      <div className="profile-page-topbar">
        <button type="button" className="min-btn-outline" onClick={onClose}>
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </button>

        <div className="min-pill-eyebrow">
          <Sparkles size={13} className="text-violet" />
          <span>ADAPTIVE RECOVERY ENGINE</span>
        </div>
      </div>

      {/* Main Full-Page Card */}
      <div className="recovery-page-card">
        <div className="recovery-page-header">
          <h2 className="min-modal-title">
            Let's make today <span className="text-violet">fit reality</span>.
          </h2>
          <p className="min-modal-sub">
            Your day is 35 minutes over capacity. Here is an optimized plan that preserves your Automata exam preparation.
          </p>
        </div>

        {/* Diagnosis Pill */}
        <div className="min-recovery-alert">
          <AlertTriangle size={15} className="text-amber flex-shrink-0" />
          <span>
            Automata revision is deadline-critical. Non-urgent blocks will be shortened or shifted.
          </span>
        </div>

        {/* Schedule Comparison */}
        <div className="min-diff-list">
          <div className="diff-item">
            <span className="time">10:00 AM</span>
            <div className="info">
              <strong>Automata Revision</strong>
              <small>75 min · Exam Prerequisite</small>
            </div>
            <span className="tag-keep">KEEP</span>
          </div>

          <div className="diff-item highlight">
            <span className="time">12:15 PM</span>
            <div className="info">
              <strong>LifeOS Demo Flow</strong>
              <small>Shortened to 60 min (was 90m)</small>
            </div>
            <span className="tag-trim">−30 MIN</span>
          </div>

          <div className="diff-item highlight">
            <span className="time">04:00 PM</span>
            <div className="info">
              <strong>Python Practice</strong>
              <small>Moved to afternoon focus slot</small>
            </div>
            <span className="tag-move">MOVED</span>
          </div>

          <div className="diff-item">
            <span className="time">05:30 PM</span>
            <div className="info">
              <strong>Gym + Reset</strong>
              <small>60 min · Wellness baseline</small>
            </div>
            <span className="tag-keep">KEEP</span>
          </div>
        </div>

        {/* Explicit Consent Guarantee */}
        <div className="min-consent-note">
          <ShieldCheck size={14} className="text-mint flex-shrink-0" />
          <span>No schedule changes are applied without your explicit approval.</span>
        </div>

        <div className="min-modal-actions">
          <button type="button" className="min-btn-secondary" onClick={onClose}>
            Keep Current Plan
          </button>
          <button type="button" className="min-btn-primary" onClick={handleApprove}>
            <Check size={14} />
            <span>Approve Recovery Plan</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
