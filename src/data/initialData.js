export const initialTasks = [
  {
    id: 1,
    title: "Revise Automata — DFA & NFA Minimization",
    time: "10:00 AM",
    duration: 75,
    tag: "EXAM",
    priority: "critical",
    priorityScore: 98,
    done: false,
    reason: "This is a mandatory prerequisite for tomorrow's 9:00 AM mock exam.",
    consequence: "Postponing this block increases tomorrow's failure probability by 42% and causes cascading delay.",
    dependency: "Blocks Algorithms Final Mock · Weight: 35% of course grade",
    deadline: "Tomorrow, 09:00 AM",
    locked: true
  },
  {
    id: 2,
    title: "Build LifeOS Adaptive Recovery Engine",
    time: "12:00 PM",
    duration: 90,
    tag: "PROJECT",
    priority: "high",
    priorityScore: 84,
    done: false,
    reason: "Core demo feature required for the upcoming hackathon presentation jury.",
    consequence: "Incomplete demo limits your presentation score. Can be split into two 45m sprints if needed.",
    dependency: "Blocks Final Slide Deck & Video Recording",
    deadline: "Thursday, 06:00 PM",
    locked: false
  },
  {
    id: 3,
    title: "Python: Vectorized Pandas Practice",
    time: "02:30 PM",
    duration: 45,
    tag: "SKILL",
    priority: "normal",
    priorityScore: 61,
    done: false,
    reason: "Maintains your 4-week active data engineering study streak.",
    consequence: "Zero immediate deadline risk. Can safely slide into evening buffer window without penalty.",
    dependency: "Flexible milestone · No immediate blockers",
    deadline: "Sunday, 11:59 PM",
    locked: false
  },
  {
    id: 4,
    title: "Gym + Kinetic Reset",
    time: "05:30 PM",
    duration: 60,
    tag: "HEALTH",
    priority: "normal",
    priorityScore: 70,
    done: false,
    reason: "Protects cognitive endurance and circadian recovery for exam day tomorrow.",
    consequence: "Skipping lowers deep focus by ~25% tomorrow morning based on sleep tracking correlations.",
    dependency: "Personal wellness baseline",
    deadline: "Daily routine",
    locked: false
  }
];

export const initialSignals = [
  {
    id: "sig-1",
    type: "conflict",
    tone: "amber",
    title: "Automata revision window is compressed",
    text: "Automata requires a 75-minute continuous deep work block, but only 60 minutes remain before your lunch/project block.",
    impact: "-15m focus deficit",
    actionLabel: "Resolve in Recovery"
  },
  {
    id: "sig-2",
    type: "overload",
    tone: "violet",
    title: "Day is 35 minutes over capacity",
    text: "Current schedule commits 4h 50m of high-intensity focus. Your calibrated capacity for today is 4h 15m.",
    impact: "114% load factor",
    actionLabel: "Rebalance day"
  },
  {
    id: "sig-3",
    type: "opportunity",
    tone: "mint",
    title: "Adaptive recovery solves both conflicts",
    text: "Shortening the project demo by 30m and shifting Python practice to 4:00 PM restores realism to 94/100.",
    impact: "+26 realism points",
    actionLabel: "Preview proposal"
  }
];

export const initialGoals = [
  {
    id: "g-1",
    title: "Automata Theory & Computability Mock",
    category: "Academics",
    progress: 78,
    targetDate: "Tomorrow, 9:00 AM",
    status: "Imminent",
    accent: "#f59e0b"
  },
  {
    id: "g-2",
    title: "LifeOS Hackathon Grand Final Prototype",
    category: "Engineering",
    progress: 88,
    targetDate: "In 2 days",
    status: "On Track",
    accent: "#a855f7"
  },
  {
    id: "g-3",
    title: "Applied Machine Learning Cert",
    category: "Career",
    progress: 42,
    targetDate: "Dec 15",
    status: "Steady",
    accent: "#38bdf8"
  }
];

export const initialHabits = [
  { id: "h-1", name: "08:00 AM Deep Morning Focus", streak: 12, completed: true, icon: "Zap" },
  { id: "h-2", name: "Cognitive Load Decompression (10m)", streak: 4, completed: true, icon: "Flame" },
  { id: "h-3", name: "Evening Schedule Synchronization", streak: 19, completed: false, icon: "Clock" },
  { id: "h-4", name: "Physical Reset / Hydration (2.5L)", streak: 7, completed: false, icon: "Activity" }
];
