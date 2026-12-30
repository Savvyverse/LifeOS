import React, { useId } from "react";

/**
 * Official LifeOS brand mark.
 * - Orange dot (#e08a0b): priority — what matters now
 * - Purple loop (#7c3aed / #a78bfa): the detour around a break
 * - L base (#121828→#7c3aed in light, #f1f3f7→#a78bfa in dark): your plan carrying you to the goal
 * - Green dot (#10a37f): the goal
 *
 * `variant`: "auto" (follows light/dark theme via CSS vars) | "icon" (white mark on purple rounded square)
 */
export default function LifeOSLogo({ size = 28, variant = "auto", className = "" }) {
  const uid = useId().replace(/:/g, "");
  const baseGradId = `lifeos-base-${uid}`;

  if (variant === "icon") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`lifeos-logo-svg ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={baseGradId} x1="24" y1="52" x2="78" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d8ccfa" />
            <stop offset="55%" stopColor="#e8e0fc" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" rx="22" fill="#7c3aed" />
        {/* L base */}
        <path
          d="M25 50 V75 Q25 78 28 78 H77"
          stroke={`url(#${baseGradId})`}
          strokeWidth="13.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Upper detour loop */}
        <path
          d="M25 20 H44 A15 15 0 0 1 44 50 H25"
          stroke="#ffffff"
          strokeWidth="13.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Orange priority dot */}
        <circle cx="25" cy="35" r="6.8" fill="#e08a0b" />
        {/* Green goal dot */}
        <circle cx="77" cy="78" r="10.2" fill="#10a37f" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`lifeos-logo-svg ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={baseGradId} x1="20" y1="52" x2="80" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--logo-base-start)" />
          <stop offset="100%" stopColor="var(--logo-base-end)" />
        </linearGradient>
      </defs>
      {/* L base: carries you to the green goal */}
      <path
        d="M22 48 V75 Q22 79 26 79 H78"
        stroke={`url(#${baseGradId})`}
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Purple loop: detour around a break */}
      <path
        d="M22 18 H43 A15.5 15.5 0 0 1 43 49 H22"
        stroke="var(--logo-loop)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Orange dot: priority — what matters now */}
      <circle cx="22" cy="33.5" r="7" fill="#e08a0b" />
      {/* Green dot: the goal */}
      <circle cx="79" cy="79" r="10.5" fill="#10a37f" />
    </svg>
  );
}
