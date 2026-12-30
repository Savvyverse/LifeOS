import React, { useState, useEffect } from "react";
import { useI18n } from "../utils/I18nContext";

export default function LiveClockCorner() {
  const { locale } = useI18n();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const timeStr = now.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const dateStr = now.toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return (
    <aside
      className="min-live-clock"
      aria-label="Current local date and time"
      title={now.toLocaleString(locale)}
    >
      <span className="live-clock-dot" aria-hidden="true" />
      <div className="live-clock-copy">
        <time className="live-clock-time" dateTime={now.toISOString()}>
          {timeStr}
        </time>
        <span className="live-clock-date">{dateStr}</span>
      </div>
    </aside>
  );
}
