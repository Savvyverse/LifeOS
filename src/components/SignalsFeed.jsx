import React from "react";
import { AlertTriangle, Clock, ShieldCheck, ArrowRight } from "lucide-react";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function SignalsFeed({ signals, onTriggerRecovery }) {
  const { t } = useI18n();
  const getIcon = (tone) => {
    if (tone === "amber") return AlertTriangle;
    if (tone === "violet") return Clock;
    return ShieldCheck;
  };

  return (
    <div className="min-side-card signals-card">
      <div className="sub-title-row">
        <span className="sub-title">{t("signals.title")}</span>
        <span className="signal-badge">{signals.length}</span>
      </div>

      <div className="signals-compact-list">
        {signals.length === 0 ? (
          <p className="min-empty-inline">
            {t("signals.empty")}
          </p>
        ) : (
          signals.map((sig) => {
            const Icon = getIcon(sig.tone);

            return (
              <div key={sig.id} className={`signal-item tone-${sig.tone}`}>
                <div className="icon-wrap">
                  <Icon size={14} />
                </div>
                <div className="copy">
                  <strong>{sig.title}</strong>
                  <p>{sig.text}</p>
                  <button
                    className="signal-action-btn"
                    onClick={() => {
                      sound.playAlert();
                      onTriggerRecovery();
                    }}
                  >
                    <span>{sig.actionLabel}</span>
                    <ArrowRight size={11} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="min-quote-card">
        <span className="demo-reflection-tag">{t("signals.demoTag")}</span>
        <p>{t("signals.quote")}</p>
        <small>LifeOS Context Principle 01</small>
      </div>
    </div>
  );
}
