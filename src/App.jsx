import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Sparkles,
  Clock,
  ListTodo,
  Cloud,
  LogIn,
  Gauge,
  Flame,
  Bell,
  Eye,
  EyeOff,
  FileText,
  User,
  Users
} from "lucide-react";
import confetti from "canvas-confetti";

import Navigation from "./components/Navigation";
import HeroSection from "./components/HeroSection";
import ConsequencePlanner from "./components/ConsequencePlanner";
import RealityCheckEngine from "./components/RealityCheckEngine";
import AdaptiveRecoveryModal from "./components/AdaptiveRecoveryModal";
import AuthModal from "./components/AuthModal";
import CollapsibleSection from "./components/CollapsibleSection";
import SyllabusPlanner from "./components/SyllabusPlanner";
import ProfileModal from "./components/ProfileModal";
import ContactsCompare, { SAMPLE_CONTACTS } from "./components/ContactsCompare";
import LiveClockCorner from "./components/LiveClockCorner";
import WelcomeBanner from "./components/WelcomeBanner";
import TimelineView from "./components/TimelineView";
import CommitmentsManager from "./components/CommitmentsManager";
import GoalsHabits from "./components/GoalsHabits";
import SignalsFeed from "./components/SignalsFeed";
import Toast from "./components/Toast";

import {
  initialTasks,
  initialSignals,
  initialGoals,
  initialHabits
} from "./data/initialData";
import {
  getSession,
  loadUserData,
  saveUserData,
  clearUserData,
  logOut
} from "./utils/storage";
import {
  createInitialStreak,
  getDateKey,
  shiftDateKey,
  recordDailyCheckIn
} from "./utils/streak";
import { getFocusTier } from "./utils/badges";
import { isTaskMissed } from "./utils/missedTask";
import { useI18n } from "./utils/I18nContext";
import { sound } from "./utils/audio";

const THEME_KEY = "lifeos_theme_v1";

function createInitialHistory() {
  const today = getDateKey();
  return {
    [shiftDateKey(today, -1)]: { completed: 3, total: 4, focusMinutes: 165, realismScore: 86 },
    [shiftDateKey(today, -2)]: { completed: 2, total: 3, focusMinutes: 120, realismScore: 82 },
    [shiftDateKey(today, -3)]: { completed: 4, total: 4, focusMinutes: 210, realismScore: 95 },
    [shiftDateKey(today, -4)]: { completed: 2, total: 4, focusMinutes: 95, realismScore: 78 }
  };
}

function createBlankWorkspace() {
  return {
    tasks: [],
    signals: [],
    goals: [],
    habits: [],
    contacts: [],
    dailyHistory: {},
    streak: { current: 0, best: 0, activeDates: [] },
    availableMinutes: 255,
    recoveryApplied: false
  };
}

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "light";
}

export default function App() {
  const { t, locale } = useI18n();
  const [theme, setTheme] = useState(getInitialTheme);
  const [user, setUser] = useState(() => getSession());
  const [authModal, setAuthModal] = useState({ open: false, mode: "login" });
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const initialSaved = useMemo(() => {
    const active = getSession();
    if (!active) return null;
    return loadUserData(active.email) ?? createBlankWorkspace();
  }, []);

  const [view, setView] = useState("hero"); // 'hero' | 'dashboard'
  const [sectionsOpen, setSectionsOpen] = useState({
    priority: false,
    capacity: false,
    timeline: false,
    streak: false,
    signals: false,
    commitments: false,
    syllabus: false,
    profile: false,
    contacts: false
  });
  const dashboardRef = useRef(null);

  const toggleSection = (key) => {
    setSectionsOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allOpen = Object.values(sectionsOpen).every(Boolean);

  const toggleAllSections = () => {
    sound.playClick();
    const next = !allOpen;
    setSectionsOpen({
      priority: next,
      capacity: next,
      timeline: next,
      streak: next,
      signals: next,
      commitments: next,
      syllabus: next,
      profile: next,
      contacts: next
    });
  };

  const formatHm = (mins) => {
    const h = Math.floor(Math.abs(mins) / 60);
    const m = Math.abs(mins) % 60;
    return `${h}h${m > 0 ? ` ${m}m` : ""}`;
  };

  const scrollToSection = (section) => {
    setView(section);
    if (section === "profile" || section === "recovery") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (section === "dashboard") {
      window.setTimeout(() => {
        if (dashboardRef.current) {
          dashboardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 40);
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sync active nav tab as user scrolls between Hero and Dashboard
  useEffect(() => {
    const handleScroll = () => {
      if (view === "profile" || view === "recovery") return;
      if (!dashboardRef.current) return;
      const rect = dashboardRef.current.getBoundingClientRect();
      setView(rect.top <= 160 ? "dashboard" : "hero");
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [view]);

  const [tasks, setTasks] = useState(() => initialSaved?.tasks ?? initialTasks);
  const [signals, setSignals] = useState(() => initialSaved?.signals ?? initialSignals);
  const [goals, setGoals] = useState(() => initialSaved?.goals ?? initialGoals);
  const [habits, setHabits] = useState(() => initialSaved?.habits ?? initialHabits);
  const [contacts, setContacts] = useState(() => initialSaved?.contacts ?? SAMPLE_CONTACTS);
  const [dailyHistory, setDailyHistory] = useState(
    () => initialSaved?.dailyHistory ?? createInitialHistory()
  );
  const [streak, setStreak] = useState(() => initialSaved?.streak ?? createInitialStreak());

  const [availableMinutes, setAvailableMinutes] = useState(
    () => initialSaved?.availableMinutes ?? 255 // 4h 15m
  );
  const [recoveryApplied, setRecoveryApplied] = useState(
    () => initialSaved?.recoveryApplied ?? false
  );

  const [toast, setToast] = useState({ message: "", type: "success" });

  // Sync theme attribute, <meta name="theme-color">, and persistence
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#f5f6fa" : "#121828");
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    if (initialSaved?.updatedAt) {
      setLastSavedAt(initialSaved.updatedAt);
    }
  }, [initialSaved]);

  // Auto-save whenever state changes while signed in
  useEffect(() => {
    if (!user?.email) return;
    try {
      const savedAt = saveUserData(user.email, {
        tasks,
        signals,
        goals,
        habits,
        contacts,
        dailyHistory,
        streak,
        availableMinutes,
        recoveryApplied
      });
      setLastSavedAt(savedAt);
    } catch {
      // Ignore quota errors silently here; manual save surfaces feedback
    }
  }, [user, tasks, signals, goals, habits, contacts, dailyHistory, streak, availableMinutes, recoveryApplied]);

  const notify = (message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast({ message: "", type: "success" }), 2600);
  };

  const applySavedState = (saved) => {
    setTasks(saved?.tasks ?? initialTasks);
    setSignals(saved?.signals ?? initialSignals);
    setGoals(saved?.goals ?? initialGoals);
    setHabits(saved?.habits ?? initialHabits);
    setContacts(saved?.contacts ?? SAMPLE_CONTACTS);
    setDailyHistory(saved?.dailyHistory ?? createInitialHistory());
    setStreak(saved?.streak ?? createInitialStreak());
    setAvailableMinutes(saved?.availableMinutes ?? 255);
    setRecoveryApplied(saved?.recoveryApplied ?? false);
    setLastSavedAt(saved?.updatedAt ?? null);
  };

  const bumpStreakIfNeeded = (silentWhenAlreadyDone = false) => {
    const result = recordDailyCheckIn(streak);
    if (result.extended) {
      setStreak(result.streak);
      sound.playSuccess();
      try {
        confetti({
          particleCount: 45,
          spread: 55,
          origin: { y: 0.7 }
        });
      } catch {
        // Ignore confetti errors
      }
      notify(`Streak extended to ${result.streak.current} days!`);
      return true;
    }
    if (!silentWhenAlreadyDone) {
      sound.playClick();
      notify(`Already checked in today · ${result.streak.current}-day streak active.`);
    }
    return false;
  };

  const handleToggleTheme = () => {
    sound.playClick();
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleAuthSuccess = (authenticatedUser, mode) => {
    setAuthModal({ open: false, mode: "login" });

    if (mode === "signup") {
      const blank = createBlankWorkspace();
      applySavedState(blank);
      try {
        const savedAt = saveUserData(authenticatedUser.email, blank);
        setLastSavedAt(savedAt);
      } catch {
        notify("Account created, but local storage is full.", "warning");
      }
      setUser(authenticatedUser);
      scrollToSection("dashboard");
      notify(`Welcome, ${authenticatedUser.name}! Your workspace is ready.`);
      return;
    }

    const saved = loadUserData(authenticatedUser.email);
    applySavedState(saved ?? createBlankWorkspace());
    setUser(authenticatedUser);
    scrollToSection("dashboard");
    notify(
      saved
        ? `Welcome back, ${authenticatedUser.name}. Restored your saved data.`
        : `Welcome back, ${authenticatedUser.name}. Your workspace is ready.`
    );
  };

  const handleSaveNow = () => {
    if (!user?.email) {
      setAuthModal({ open: true, mode: "login" });
      return;
    }
    try {
      const savedAt = saveUserData(user.email, {
        tasks,
        signals,
        goals,
        habits,
        contacts,
        dailyHistory,
        streak,
        availableMinutes,
        recoveryApplied
      });
      setLastSavedAt(savedAt);
      sound.playSuccess();
      notify("All changes saved locally to your account.");
    } catch {
      notify("Could not save to browser storage.", "warning");
    }
  };

  const handleResetData = () => {
    if (!user?.email) return;
    const blank = createBlankWorkspace();
    clearUserData(user.email);
    applySavedState(blank);
    try {
      const savedAt = saveUserData(user.email, blank);
      setLastSavedAt(savedAt);
    } catch {
      // Ignore storage errors
    }
    sound.playAlert();
    notify("Workspace cleared. Only demo reflections remain.", "warning");
  };

  const handleLogout = () => {
    logOut();
    setUser(null);
    applySavedState(null);
    sound.playClick();
    notify("Logged out. Your saved data remains in this browser.");
  };

  const todayHeaderLabel = useMemo(() => {
    return new Date()
      .toLocaleDateString(locale, { weekday: "long", month: "short", day: "numeric" })
      .toUpperCase();
  }, [locale]);

  const totalPlannedMinutes = useMemo(() => {
    return tasks.reduce((sum, t) => sum + (t.duration || 0), 0);
  }, [tasks]);

  const isOverloaded = totalPlannedMinutes > availableMinutes;
  const capacityDiff = totalPlannedMinutes - availableMinutes;
  const completedCount = tasks.filter((t) => t.done).length;
  const missedCount = tasks.filter((t) => isTaskMissed(t)).length;
  const completionPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const completedHabitsCount = habits.filter((h) => h.completed).length;
  const topTask = useMemo(() => {
    if (!tasks.length) return null;
    return [...tasks].sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))[0];
  }, [tasks]);
  const realismScore = recoveryApplied ? 94 : isOverloaded ? 68 : 91;
  const checkedInToday = Boolean(streak?.activeDates?.includes(getDateKey()));

  // Record today's live snapshot into dailyHistory for monthly & yesterday comparison
  useEffect(() => {
    const todayKey = getDateKey();
    const doneMins = tasks
      .filter((t) => t.done)
      .reduce((sum, t) => sum + (t.duration || 0), 0);

    setDailyHistory((prev) => {
      const existing = prev[todayKey];
      if (
        existing &&
        existing.completed === completedCount &&
        existing.total === tasks.length &&
        existing.focusMinutes === doneMins &&
        existing.realismScore === realismScore
      ) {
        return prev;
      }
      return {
        ...prev,
        [todayKey]: {
          completed: completedCount,
          total: tasks.length,
          focusMinutes: doneMins,
          realismScore
        }
      };
    });
  }, [tasks, completedCount, realismScore]);

  const handleAddContact = (contact) => {
    setContacts((prev) => [contact, ...prev]);
  };

  const handleAcceptContact = (id) => {
    let acceptedName = "";
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          acceptedName = c.name;
          return { ...c, status: "accepted" };
        }
        return c;
      })
    );
    if (acceptedName) {
      notify(`${acceptedName} accepted! Their progress is now visible on your board.`);
    }
  };

  const handleRemoveContact = (id) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    notify("Contact removed.", "warning");
  };

  const handleLoadSampleContacts = () => {
    setContacts(SAMPLE_CONTACTS);
    notify("Loaded sample friends & pending request.");
  };

  const acceptedContactsCount = contacts.filter((c) => c.status === "accepted" || !c.status).length;
  const pendingContactsCount = contacts.filter(
    (c) => c.status === "pending_in" || c.status === "pending_out"
  ).length;

  const totalFocusAcrossHistory = useMemo(() => {
    const sum = Object.values(dailyHistory || {}).reduce(
      (acc, d) => acc + (d?.focusMinutes || 0),
      0
    );
    const doneToday = tasks.filter((t) => t.done).reduce((s, t) => s + (t.duration || 0), 0);
    return Math.max(sum, doneToday);
  }, [dailyHistory, tasks]);

  const focusTier = useMemo(
    () =>
      getFocusTier({
        totalFocusMins: totalFocusAcrossHistory,
        bestStreak: Math.max(streak?.best || 0, streak?.current || 0)
      }),
    [totalFocusAcrossHistory, streak]
  );

  // Handlers
  const handleToggleTask = (id) => {
    const target = tasks.find((t) => t.id === id);
    const markingDone = target ? !target.done : false;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, done: !t.done, missed: !t.done ? false : t.missed } : t
      )
    );

    if (markingDone && !checkedInToday) {
      bumpStreakIfNeeded(true);
    } else {
      notify(markingDone ? "Task completed." : "Commitment updated.");
    }
  };

  const handleToggleMissed = (id) => {
    const target = tasks.find((t) => t.id === id);
    const currentlyMissed = target ? isTaskMissed(target) : false;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, done: false, missed: !currentlyMissed } : t
      )
    );
    notify(
      currentlyMissed
        ? "Task restored to active schedule."
        : "Task marked missed — showing why it matters and effort needed.",
      currentlyMissed ? "success" : "warning"
    );
  };

  const handleUpdateDuration = (id, delta) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const next = Math.max(15, (t.duration || 30) + delta);
          return { ...t, duration: next };
        }
        return t;
      })
    );
    notify("Duration adjusted. Reality Engine recalculated.");
  };

  const handleAddTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);

    if (!checkedInToday) {
      const extended = bumpStreakIfNeeded(true);
      if (extended) {
        return;
      }
    }
    notify(`“${newTask.title}” added to schedule.`);
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    notify("Commitment removed.", "warning");
  };

  const handleToggleHabit = (id) => {
    const target = habits.find((h) => h.id === id);
    const markingDone = target ? !target.completed : false;

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const nextCompleted = !h.completed;
        const nextStreak = Math.max(0, (h.streak || 0) + (nextCompleted ? 1 : -1));
        return { ...h, completed: nextCompleted, streak: nextStreak };
      })
    );

    if (markingDone && !checkedInToday) {
      bumpStreakIfNeeded(true);
    } else {
      notify("Habit logged.");
    }
  };

  const handleApplyRecovery = () => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === 2) {
          return { ...t, time: "12:15 PM", duration: 60 };
        }
        if (t.id === 3) {
          return { ...t, time: "04:00 PM" };
        }
        return t;
      })
    );
    setRecoveryApplied(true);
    scrollToSection("dashboard");
    notify("Recovery plan applied. Schedule is realistic!");
  };

  return (
    <div className="min-app-shell">
      <Navigation
        currentView={view}
        onViewChange={scrollToSection}
        onOpenRecovery={() => scrollToSection("recovery")}
        onOpenAdd={() => {
          setSectionsOpen((prev) => ({ ...prev, commitments: true }));
          scrollToSection("dashboard");
          window.setTimeout(() => {
            const el = document.getElementById("section-commitments");
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 180);
        }}
        isOverloaded={isOverloaded}
        user={user}
        lastSavedAt={lastSavedAt}
        onOpenAuth={(mode = "login") => setAuthModal({ open: true, mode })}
        onSaveNow={handleSaveNow}
        onResetData={handleResetData}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        streakCount={streak?.current ?? 0}
        checkedInToday={checkedInToday}
        focusTier={focusTier}
        onCheckInToday={() => bumpStreakIfNeeded(false)}
        onOpenProfile={() => {
          sound.playClick();
          scrollToSection("profile");
        }}
      />

      <WelcomeBanner
        user={user}
        pendingCount={tasks.length - completedCount}
        isOverloaded={isOverloaded}
      />

      <main className="min-main-content">
        {view === "profile" ? (
          <ProfileModal
            onClose={() => scrollToSection("dashboard")}
            user={user}
            tasks={tasks}
            streak={streak}
            realismScore={realismScore}
            dailyHistory={dailyHistory}
            acceptedFriendsCount={acceptedContactsCount}
          />
        ) : view === "recovery" ? (
          <AdaptiveRecoveryModal
            onClose={() => scrollToSection("dashboard")}
            onApplyRecovery={handleApplyRecovery}
          />
        ) : (
          <>
            <HeroSection
              tasks={tasks}
              availableMinutes={availableMinutes}
              onEnterDashboard={() => scrollToSection("dashboard")}
              onTriggerRecovery={() => scrollToSection("recovery")}
            />

            <section id="system" ref={dashboardRef} className="min-dashboard-section">
          <div className="min-dashboard-container">
            {/* Top Minimal Banner */}
            <div className="min-dash-header">
              <div>
                <span className="min-kicker">{todayHeaderLabel} · {t("dash.kicker")}</span>
                <h1 className="dash-title">
                  {t("dash.titleLead")} <span className="text-violet">{t("dash.titleAccent")}</span>.
                </h1>
                <p className="dash-subtitle">
                  {t("dash.subtitle")}
                </p>
              </div>

              <div className="dash-header-actions">
                {user ? (
                  <span className="min-saved-pill" title="Changes auto-save to this browser">
                    <Cloud size={13} />
                    <span>{t("dash.autoSaved")}</span>
                  </span>
                ) : (
                  <button
                    className="min-saved-pill guest"
                    onClick={() => {
                      sound.playClick();
                      setAuthModal({ open: true, mode: "signup" });
                    }}
                  >
                    <LogIn size={13} />
                    <span>{t("dash.loginToSave")}</span>
                  </button>
                )}

                <button
                  className="min-btn-outline"
                  onClick={() => {
                    sound.playAlert();
                    scrollToSection("recovery");
                  }}
                >
                  <Sparkles size={14} className="text-violet" />
                  <span>{t("dash.simulateRecovery")}</span>
                </button>
              </div>
            </div>

            {/* Clean KPI Bar */}
            <div className="min-kpi-bar">
              <div className="kpi-item">
                <span className="label">{t("kpi.commitments")}</span>
                <div className="val">{tasks.length} <span>{t("kpi.blocks")}</span></div>
              </div>
              <div className="kpi-item">
                <span className="label">{t("kpi.completed")}</span>
                <div className="val">{completedCount} <span>/ {tasks.length} ({completionPct}%)</span></div>
              </div>
              <div className="kpi-item">
                <span className="label">{t("kpi.realism")}</span>
                <div className={`val ${recoveryApplied ? "text-mint" : "text-amber"}`}>
                  {realismScore} <span>/100</span>
                </div>
              </div>
              <div
                className="kpi-item kpi-clickable"
                onClick={() => bumpStreakIfNeeded(false)}
                title={checkedInToday ? t("kpi.checkedIn") : t("streak.checkIn")}
              >
                <span className="label">{t("kpi.streak")}</span>
                <div className="val text-amber">
                  {streak?.current ?? 0}d{" "}
                  <span>
                    {checkedInToday ? `· ${t("kpi.checkedIn")}` : `· ${t("kpi.best", { best: streak?.best ?? 0 })}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Minimal Section Controls */}
            <div className="min-sections-toolbar">
              <div className="min-sections-toolbar-left">
                <span className="min-kicker toolbar-kicker">{t("mod.eyebrow")}</span>
                <span className="min-sections-hint">
                  {t("mod.hint")}
                </span>
              </div>
              <button
                type="button"
                className="min-btn-outline"
                onClick={toggleAllSections}
              >
                {allOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{allOpen ? t("mod.hideAll") : t("mod.showAll")}</span>
              </button>
            </div>

            {/* Clean Collapsible Stack */}
            <div className="min-collapsible-stack">
              <CollapsibleSection
                id="section-priority"
                icon={Sparkles}
                iconTone="violet"
                title={t("mod.priority")}
                summary={
                  topTask
                    ? topTask.title
                    : t("mod.priorityEmpty")
                }
                badge={
                  topTask
                    ? `Score ${topTask.priorityScore}`
                    : "0"
                }
                badgeTone={topTask?.priority === "critical" ? "amber" : "violet"}
                isOpen={sectionsOpen.priority}
                onToggle={() => toggleSection("priority")}
              >
                <ConsequencePlanner
                  tasks={tasks}
                  onTriggerRecovery={() => scrollToSection("recovery")}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-capacity"
                icon={Gauge}
                iconTone={isOverloaded ? "amber" : "mint"}
                title={t("mod.capacity")}
                summary={`${formatHm(totalPlannedMinutes)} · ${formatHm(availableMinutes)}`}
                badge={
                  isOverloaded
                    ? t("reality.overload", { min: capacityDiff })
                    : t("reality.buffer", { min: Math.abs(capacityDiff) })
                }
                badgeTone={isOverloaded ? "amber" : "mint"}
                isOpen={sectionsOpen.capacity}
                onToggle={() => toggleSection("capacity")}
              >
                <RealityCheckEngine
                  tasks={tasks}
                  availableMinutes={availableMinutes}
                  onUpdateAvailable={setAvailableMinutes}
                  onTriggerRecovery={() => scrollToSection("recovery")}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-timeline"
                icon={Clock}
                iconTone="ice"
                title={t("mod.schedule")}
                summary={`${tasks.length} ${t("kpi.blocks")} · ${completedCount} ${t("kpi.completed").toLowerCase()}`}
                badge={missedCount > 0 ? `${missedCount} missed` : `${completionPct}%`}
                badgeTone={missedCount > 0 ? "amber" : completionPct === 100 ? "mint" : "neutral"}
                isOpen={sectionsOpen.timeline}
                onToggle={() => toggleSection("timeline")}
              >
                <TimelineView
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  onUpdateDuration={handleUpdateDuration}
                  onToggleMissed={handleToggleMissed}
                  onTriggerRecovery={() => scrollToSection("recovery")}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-streak"
                icon={Flame}
                iconTone="amber"
                title={t("mod.streak")}
                summary={`${streak?.current ?? 0}d · ${completedHabitsCount}/${habits.length}`}
                badge={checkedInToday ? t("streak.checkedIn") : t("streak.checkIn")}
                badgeTone={checkedInToday ? "mint" : "amber"}
                isOpen={sectionsOpen.streak}
                onToggle={() => toggleSection("streak")}
              >
                <GoalsHabits
                  goals={goals}
                  habits={habits}
                  streak={streak}
                  onToggleHabit={handleToggleHabit}
                  onCheckInToday={() => bumpStreakIfNeeded(false)}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-signals"
                icon={Bell}
                iconTone="violet"
                title={t("mod.signals")}
                summary={
                  signals.length === 0
                    ? t("signals.empty")
                    : t("signals.title")
                }
                badge={signals.length === 0 ? t("signals.demoTag") : `${signals.length}`}
                badgeTone="violet"
                isOpen={sectionsOpen.signals}
                onToggle={() => toggleSection("signals")}
              >
                <SignalsFeed
                  signals={signals}
                  onTriggerRecovery={() => scrollToSection("recovery")}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-commitments"
                icon={ListTodo}
                iconTone="mint"
                title={t("mod.commitments")}
                summary={t("mod.commitmentsSub")}
                badge={`${tasks.length}`}
                badgeTone="neutral"
                isOpen={sectionsOpen.commitments}
                onToggle={() => toggleSection("commitments")}
              >
                <CommitmentsManager
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  onAddTask={handleAddTask}
                  onDeleteTask={handleDeleteTask}
                  onToggleMissed={handleToggleMissed}
                  onTriggerRecovery={() => scrollToSection("recovery")}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-syllabus"
                icon={FileText}
                iconTone="violet"
                title={t("mod.syllabus")}
                summary={t("mod.syllabusSub")}
                badge="PDF"
                badgeTone="violet"
                isOpen={sectionsOpen.syllabus}
                onToggle={() => toggleSection("syllabus")}
              >
                <SyllabusPlanner
                  onAddTask={handleAddTask}
                  onNotify={notify}
                />
              </CollapsibleSection>

              <CollapsibleSection
                id="section-contacts"
                icon={Users}
                iconTone="mint"
                title={t("mod.contacts")}
                summary={t("mod.contactsSub")}
                badge={
                  pendingContactsCount > 0
                    ? `${acceptedContactsCount} friends · ${pendingContactsCount} pending`
                    : `${acceptedContactsCount} friends`
                }
                badgeTone={pendingContactsCount > 0 ? "amber" : "mint"}
                isOpen={sectionsOpen.contacts}
                onToggle={() => toggleSection("contacts")}
              >
                <ContactsCompare
                  user={user}
                  tasks={tasks}
                  streak={streak}
                  realismScore={realismScore}
                  contacts={contacts}
                  onAddContact={handleAddContact}
                  onAcceptContact={handleAcceptContact}
                  onRemoveContact={handleRemoveContact}
                  onLoadSampleContacts={handleLoadSampleContacts}
                  onNotify={notify}
                />
              </CollapsibleSection>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onAuthSuccess={handleAuthSuccess}
      />

      <Toast message={toast.message} type={toast.type} />
      <LiveClockCorner />
    </div>
  );
}
