import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Sunset, Moon, Edit3, Check, X } from "lucide-react";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

const GUEST_NAME_KEY = "lifeos_guest_name_v1";

function getGreetingInfo(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return { key: "welcome.morning", Icon: Sun, tone: "morning" };
  }
  if (hour >= 12 && hour < 17) {
    return { key: "welcome.afternoon", Icon: Sun, tone: "afternoon" };
  }
  if (hour >= 17 && hour < 21) {
    return { key: "welcome.evening", Icon: Sunset, tone: "evening" };
  }
  return { key: "welcome.night", Icon: Moon, tone: "night" };
}

export default function WelcomeBanner({ user, pendingCount, isOverloaded }) {
  const { t, locale } = useI18n();
  const [visible, setVisible] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [guestName, setGuestName] = useState(() => {
    try {
      return window.localStorage.getItem(GUEST_NAME_KEY) || "";
    } catch {
      return "";
    }
  });
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Re-show the welcome pop-up when user logs in/signs up
  useEffect(() => {
    if (user?.name) {
      setVisible(true);
    }
  }, [user?.name]);

  const { key: greetingKey, Icon, tone } = getGreetingInfo(now);
  const greeting = t(greetingKey);
  const displayName = user?.name?.trim() || guestName.trim() || "";

  const timeFormatted = now.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit"
  });
  const dateFormatted = now.toLocaleDateString(locale, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  const startEditing = () => {
    sound.playClick();
    setDraftName(guestName);
    setEditing(true);
  };

  const saveGuestName = (e) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    setGuestName(cleaned);
    try {
      if (cleaned) {
        window.localStorage.setItem(GUEST_NAME_KEY, cleaned);
      } else {
        window.localStorage.removeItem(GUEST_NAME_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    sound.playSuccess();
    setEditing(false);
  };

  return (
    <div className="welcome-popup-anchor">
      <AnimatePresence>
        {visible && (
          <motion.div
            className="min-welcome-banner"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="welcome-left">
              <span className={`welcome-time-icon tone-${tone}`} aria-hidden="true">
                <Icon size={16} />
              </span>

              <div className="welcome-copy">
                <div className="welcome-greeting-row">
                  <h2 className="welcome-greeting">
                    {greeting}
                    {displayName ? (
                      <>
                        , <span className="welcome-name">{displayName}</span>
                      </>
                    ) : null}
                    .
                  </h2>

                  {!user && !editing && (
                    <button
                      type="button"
                      className="welcome-edit-name-btn"
                      onClick={startEditing}
                      title={displayName ? "Edit your name" : "Add your name"}
                    >
                      <Edit3 size={12} />
                      <span>{displayName ? t("welcome.editName") : t("welcome.addName")}</span>
                    </button>
                  )}
                </div>

                {editing && (
                  <form className="welcome-name-form" onSubmit={saveGuestName}>
                    <input
                      type="text"
                      placeholder="Enter your name..."
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      autoFocus
                      maxLength={40}
                    />
                    <button type="submit" className="welcome-name-save" aria-label="Save name">
                      <Check size={13} />
                    </button>
                    <button
                      type="button"
                      className="welcome-name-cancel"
                      onClick={() => setEditing(false)}
                      aria-label="Cancel"
                    >
                      <X size={13} />
                    </button>
                  </form>
                )}

                <p className="welcome-meta">
                  <span>{dateFormatted}</span>
                  <span className="welcome-sep">·</span>
                  <span>{timeFormatted}</span>
                  <span className="welcome-sep">·</span>
                  <span>
                    {pendingCount === 0
                      ? t("welcome.allDone")
                      : t("welcome.pending", { count: pendingCount })}
                  </span>
                  {isOverloaded && (
                    <>
                      <span className="welcome-sep">·</span>
                      <span className="text-amber">{t("welcome.recoverySuggested")}</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="welcome-dismiss-btn"
              onClick={() => {
                sound.playClick();
                setVisible(false);
              }}
              aria-label="Dismiss welcome message"
              title="Dismiss"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
