import React, { useId } from "react";

const PALETTES = {
  starter: { a: "#94a3b8", b: "#475569", rim: "#cbd5e1", ribbon: "#64748b" },
  bronze: { a: "#e39d5c", b: "#9c5518", rim: "#f3c08d", ribbon: "#b45309" },
  silver: { a: "#e2e8f0", b: "#64748b", rim: "#f8fafc", ribbon: "#475569" },
  gold: { a: "#fde047", b: "#b45309", rim: "#fef08a", ribbon: "#d97706" },
  platinum: { a: "#7dd3fc", b: "#0369a1", rim: "#bae6fd", ribbon: "#0284c7" },
  diamond: { a: "#c4b5fd", b: "#5b21b6", rim: "#ede9fe", ribbon: "#7c3aed" }
};

export default function TierEmblem({ tierId = "starter", unlocked = true, size = 46 }) {
  const uid = useId();
  const p = PALETTES[tierId] || PALETTES.bronze;
  const gradId = `tier-grad-${tierId}-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className="tier-emblem-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.a} />
          <stop offset="100%" stopColor={p.b} />
        </linearGradient>
      </defs>
      <path d="M16 5H22L24 13H18L16 5Z" fill={p.ribbon} opacity="0.85" />
      <path d="M32 5H26L24 13H30L32 5Z" fill={p.ribbon} opacity="0.65" />
      <circle cx="24" cy="27" r="15" fill={`url(#${gradId})`} stroke={p.rim} strokeWidth="1.8" />
      <circle cx="24" cy="27" r="10.5" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      {tierId === "diamond" ? (
        <path d="M24 19.5L30 26L24 34.5L18 26L24 19.5Z" fill="rgba(255,255,255,0.9)" />
      ) : tierId === "platinum" ? (
        <path
          d="M24 19L27.2 24.4L33 25.4L28.8 29.5L29.6 35L24 32.3L18.4 35L19.2 29.5L15 25.4L20.8 24.4L24 19Z"
          fill="rgba(255,255,255,0.9)"
        />
      ) : tierId === "gold" ? (
        <path d="M17.5 31L19 23L24 26.5L29 23L30.5 31H17.5Z" fill="rgba(255,255,255,0.92)" />
      ) : tierId === "silver" ? (
        <path d="M24 20.5L29 27L24 33.5L19 27L24 20.5Z" fill="rgba(255,255,255,0.88)" />
      ) : (
        <circle cx="24" cy="27" r="4.5" fill="rgba(255,255,255,0.85)" />
      )}
      {!unlocked && <circle cx="24" cy="27" r="15" fill="rgba(15, 23, 42, 0.25)" />}
    </svg>
  );
}
