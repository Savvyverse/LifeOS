import React, { useState, useRef, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Plus,
  LogIn,
  LogOut,
  RotateCcw,
  ChevronDown,
  Sun,
  Moon,
  Flame,
  Globe,
  Check,
  User
} from "lucide-react";
import LifeOSLogo from "./LifeOSLogo";
import TierEmblem from "./TierEmblem";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

function formatSavedTime(iso) {
  if (!iso) return "Not saved yet";
  const diffSec = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 10) return "Saved just now";
  if (diffSec < 60) return `Saved ${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `Saved ${diffMin}m ago`;
  return `Saved at ${new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

export default function Navigation({
  currentView,
  onViewChange,
  onOpenRecovery,
  onOpenAdd,
  isOverloaded,
  user,
  lastSavedAt,
  onOpenAuth,
  onSaveNow,
  onResetData,
  onLogout,
  theme,
  onToggleTheme,
  streakCount = 0,
  checkedInToday = false,
  onCheckInToday,
  onOpenProfile,
  focusTier
}) {
  const { lang, setLang, languages, t } = useI18n();
  const [muted, setMuted] = useState(sound.muted);
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const menuRef = useRef(null);
  const langRef = useRef(null);

  useEffect(() => {
    if (!menuOpen && !langOpen) return undefined;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen, langOpen]);

  const toggleSound = () => {
    const next = sound.toggleMute();
    setMuted(next);
  };

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "U";
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : "Account";

  return (
    <header className="min-nav">
      <div className="min-nav-left" onClick={() => onViewChange("hero")}>
        <LifeOSLogo size={30} className="min-nav-logo" />
        <span className="min-brand-name">
          LifeOS<span className="dot">.</span>
        </span>
        <span className="min-brand-tag">v2.4</span>
      </div>

      <nav className="min-nav-tabs">
        <button
          className={`min-tab ${currentView === "hero" ? "active" : ""}`}
          onClick={() => {
            sound.playClick();
            onViewChange("hero");
          }}
        >
          {t("nav.overview")}
        </button>
        <button
          className={`min-tab ${currentView === "dashboard" ? "active" : ""}`}
          onClick={() => {
            sound.playClick();
            onViewChange("dashboard");
          }}
        >
          {t("nav.dashboard")}
        </button>
        <button
          className={`min-tab ${currentView === "profile" ? "active" : ""}`}
          onClick={() => {
            sound.playClick();
            if (onOpenProfile) onOpenProfile();
          }}
        >
          {t("nav.profile")}
        </button>
        <button
          className="min-tab recovery-tab"
          onClick={() => {
            sound.playAlert();
            onOpenRecovery();
          }}
        >
          <span>{t("nav.recovery")}</span>
          {isOverloaded && <span className="min-warn-dot" />}
        </button>
      </nav>

      <div className="min-nav-right">
        {focusTier && (
          <button
            type="button"
            className="min-tier-pill"
            style={{
              color: focusTier.current.color,
              background: focusTier.current.bg,
              borderColor: `${focusTier.current.color}44`
            }}
            onClick={() => {
              sound.playClick();
              if (onOpenProfile) onOpenProfile();
            }}
            title={`Focus tier: ${focusTier.current.name} — ${focusTier.hint}`}
          >
            <TierEmblem tierId={focusTier.current.id} unlocked size={18} />
            <span>{focusTier.current.name}</span>
          </button>
        )}

        <button
          type="button"
          className={`min-streak-pill ${checkedInToday ? "lit" : ""}`}
          onClick={onCheckInToday}
          title={
            checkedInToday
              ? `${streakCount}-day streak active (checked in today)`
              : `Click to check in and extend your ${streakCount}-day streak`
          }
        >
          <Flame size={13} />
          <span>{streakCount}d</span>
        </button>

        <div className={`min-status-badge ${isOverloaded ? "warning" : "ok"}`}>
          <span className="status-indicator" />
          <span>{isOverloaded ? t("nav.overloaded") : t("nav.balanced")}</span>
        </div>

        {/* Language Selector */}
        <div className="min-lang-menu" ref={langRef}>
          <button
            type="button"
            className="min-lang-btn"
            onClick={() => {
              sound.playClick();
              setLangOpen((prev) => !prev);
            }}
            title={t("nav.language")}
            aria-label={t("nav.language")}
            aria-expanded={langOpen}
            aria-haspopup="menu"
          >
            <Globe size={14} />
            <span>{lang.toUpperCase()}</span>
          </button>

          {langOpen && (
            <div className="min-lang-dropdown" role="menu">
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang === item.code}
                  className={`lang-option ${lang === item.code ? "active" : ""}`}
                  onClick={() => {
                    sound.playClick();
                    setLang(item.code);
                    setLangOpen(false);
                  }}
                >
                  <span className="lang-native">{item.nativeLabel}</span>
                  <span className="lang-code">{item.code.toUpperCase()}</span>
                  {lang === item.code && <Check size={12} className="text-violet" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          className="min-icon-btn"
          onClick={onToggleTheme}
          title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button
          className="min-icon-btn"
          onClick={toggleSound}
          title={muted ? "Unmute Audio" : "Mute Audio"}
          aria-label={muted ? "Unmute Audio" : "Mute Audio"}
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {user ? (
          <div className="min-user-menu" ref={menuRef}>
            <button
              className="min-user-trigger"
              onClick={() => {
                sound.playClick();
                setMenuOpen((prev) => !prev);
              }}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span className="min-user-avatar">{userInitial}</span>
              <span className="min-user-name">{firstName}</span>
              <ChevronDown size={13} className={`min-user-chev ${menuOpen ? "open" : ""}`} />
            </button>

            {menuOpen && (
              <div className="min-user-dropdown" role="menu">
                <div className="dropdown-header">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                  <span className="dropdown-saved-status">
                    <span className="saved-dot" />
                    {formatSavedTime(lastSavedAt)}
                  </span>
                </div>

                <div className="dropdown-divider" />

                <button
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    if (onOpenProfile) onOpenProfile();
                    setMenuOpen(false);
                  }}
                >
                  <User size={13} />
                  <span>{t("nav.profile")}</span>
                </button>

                <button
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    onResetData();
                    setMenuOpen(false);
                  }}
                >
                  <RotateCcw size={13} />
                  <span>{t("nav.clearAll")}</span>
                </button>

                <div className="dropdown-divider" />

                <button
                  className="dropdown-item danger"
                  role="menuitem"
                  onClick={() => {
                    onLogout();
                    setMenuOpen(false);
                  }}
                >
                  <LogOut size={13} />
                  <span>{t("nav.logout")}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            className="min-login-btn"
            onClick={() => {
              sound.playClick();
              onOpenAuth("login");
            }}
          >
            <LogIn size={13} />
            <span>{t("nav.login")}</span>
          </button>
        )}

        <button
          className="min-primary-btn"
          onClick={() => {
            sound.playClick();
            onOpenAdd();
          }}
        >
          <Plus size={14} />
          <span>{t("nav.newTask")}</span>
        </button>
      </div>
    </header>
  );
}
