import React, { useState, useRef } from "react";
import {
  FileDown,
  Sparkles,
  Upload,
  BookOpen,
  CalendarPlus,
  RotateCcw,
  AlertCircle
} from "lucide-react";
import {
  SAMPLE_SYLLABUS,
  generateSyllabusPlan
} from "../utils/syllabusPlanner";
import { exportSyllabusPlanToPdf } from "../utils/exportSyllabusPdf";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function SyllabusPlanner({ onAddTask, onNotify }) {
  const { t } = useI18n();
  const [subject, setSubject] = useState("");
  const [syllabusText, setSyllabusText] = useState("");
  const [totalDays, setTotalDays] = useState(7);
  const [dailyHours, setDailyHours] = useState(2);
  const [revisionDays, setRevisionDays] = useState(2);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef(null);

  const handleLoadSample = () => {
    sound.playClick();
    setSubject("Theory of Automata");
    setSyllabusText(SAMPLE_SYLLABUS);
    setTotalDays(7);
    setDailyHours(2);
    setRevisionDays(2);
    setError("");
    const generated = generateSyllabusPlan({
      subject: "Theory of Automata",
      rawSyllabus: SAMPLE_SYLLABUS,
      totalDays: 7,
      dailyHours: 2,
      revisionDays: 2
    });
    setPlan(generated);
    if (onNotify) onNotify("Sample syllabus loaded — ready to export as PDF.");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(txt|md|csv)$/i.test(file.name)) {
      setError("Please upload a .txt, .md, or .csv text syllabus file (or paste your syllabus below).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSyllabusText(String(reader.result || ""));
      if (!subject.trim()) {
        setSubject(file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
      }
      setError("");
      sound.playSuccess();
      if (onNotify) onNotify(`Loaded syllabus from “${file.name}”.`);
    };
    reader.onerror = () => {
      setError("Could not read that file. Please try pasting the syllabus text instead.");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    setError("");

    if (!syllabusText.trim()) {
      sound.playAlert();
      setError("Paste your syllabus topics (or click “Load sample”) to generate a plan.");
      return;
    }

    const generated = generateSyllabusPlan({
      subject: subject.trim() || "Study Plan",
      rawSyllabus: syllabusText,
      totalDays,
      dailyHours,
      revisionDays
    });

    if (generated.topicCount === 0) {
      sound.playAlert();
      setError("No topics found. Add one topic per line or use bullet points.");
      return;
    }

    sound.playSuccess();
    setPlan(generated);
    if (onNotify) {
      onNotify(`Generated ${generated.totalDays}-day plan covering ${generated.topicCount} topics.`);
    }
  };

  const handleDownloadPdf = () => {
    if (!plan) return;
    setError("");
    setExporting(true);
    try {
      const filename = exportSyllabusPlanToPdf(plan);
      sound.playSuccess();
      if (onNotify) onNotify(`Downloaded ${filename}`);
    } catch (err) {
      sound.playAlert();
      setError(err.message || "Failed to generate PDF.");
    } finally {
      setExporting(false);
    }
  };

  const handleAddDayOneToTasks = () => {
    if (!plan || !plan.days.length || !onAddTask) return;
    const firstDay = plan.days[0];
    const summaryTitle =
      firstDay.items.length > 0
        ? `${plan.subject}: ${firstDay.items[0].title}${firstDay.items.length > 1 ? ` +${firstDay.items.length - 1} more` : ""}`
        : `${plan.subject} Study Session`;

    onAddTask({
      id: Date.now(),
      title: summaryTitle,
      time: "09:00 AM",
      duration: Math.max(30, Math.round(firstDay.hours * 60)),
      tag: "EXAM",
      priority: "critical",
      priorityScore: 92,
      done: false,
      reason: `Day 1 of your ${plan.totalDays}-day ${plan.subject} syllabus plan.`,
      consequence: "Delaying Day 1 pushes subsequent syllabus units into your revision buffer.",
      dependency: `${plan.topicCount} total topics across ${plan.unitCount} units`,
      deadline: `Day ${plan.totalDays} (${plan.days[plan.days.length - 1]?.dateLabel || "Target"})`
    });
  };

  const handleClear = () => {
    sound.playClick();
    setSubject("");
    setSyllabusText("");
    setPlan(null);
    setError("");
  };

  return (
    <div className="syllabus-planner-panel">
      <form className="syllabus-form" onSubmit={handleGenerate}>
        <div className="syllabus-top-bar">
          <div>
            <span className="min-kicker syllabus-kicker">SYLLABUS TO PDF PLANNER</span>
            <p className="syllabus-intro">
              Paste your syllabus or upload a text file. LifeOS builds a day-by-day plan with revision days and exports it as a clean PDF.
            </p>
          </div>
          <div className="syllabus-quick-btns">
            <button
              type="button"
              className="min-btn-outline"
              onClick={handleLoadSample}
            >
              <BookOpen size={13} />
              <span>{t("syllabus.loadSample")}</span>
            </button>
            <button
              type="button"
              className="min-btn-outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} />
              <span>{t("syllabus.upload")}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.csv"
              onChange={handleFileUpload}
              className="sr-only-input"
              aria-label="Upload syllabus text file"
            />
          </div>
        </div>

        {/* Configuration row */}
        <div className="syllabus-config-grid">
          <div className="syllabus-field syllabus-field-wide">
            <label htmlFor="syllabus-subject">Subject / Course name</label>
            <input
              id="syllabus-subject"
              type="text"
              placeholder="e.g. Theory of Automata"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="syllabus-field">
            <label htmlFor="syllabus-days">Total days</label>
            <input
              id="syllabus-days"
              type="number"
              min="1"
              max="90"
              value={totalDays}
              onChange={(e) => setTotalDays(e.target.value)}
            />
          </div>
          <div className="syllabus-field">
            <label htmlFor="syllabus-hours">Hours / day</label>
            <input
              id="syllabus-hours"
              type="number"
              min="0.5"
              max="12"
              step="0.5"
              value={dailyHours}
              onChange={(e) => setDailyHours(e.target.value)}
            />
          </div>
          <div className="syllabus-field">
            <label htmlFor="syllabus-rev">Revision days</label>
            <input
              id="syllabus-rev"
              type="number"
              min="0"
              max="14"
              value={revisionDays}
              onChange={(e) => setRevisionDays(e.target.value)}
            />
          </div>
        </div>

        {/* Syllabus textarea */}
        <div className="syllabus-field">
          <label htmlFor="syllabus-text">Paste your syllabus (Units, headings, bullets, or one topic per line)</label>
          <textarea
            id="syllabus-text"
            rows={7}
            placeholder={"Unit 1: Finite Automata\n- DFA & NFA\n- DFA Minimization\n\nUnit 2: Regular Languages\n- Pumping Lemma"}
            value={syllabusText}
            onChange={(e) => setSyllabusText(e.target.value)}
          />
        </div>

        {error && (
          <div className="auth-error-box" role="alert">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <div className="syllabus-actions-row">
          <div className="syllabus-actions-left">
            <button type="submit" className="min-btn-primary">
              <Sparkles size={14} />
              <span>{t("syllabus.generate")}</span>
            </button>
            {(syllabusText || plan) && (
              <button
                type="button"
                className="min-btn-secondary"
                onClick={handleClear}
              >
                <RotateCcw size={13} />
                <span>Clear</span>
              </button>
            )}
          </div>

          {plan && (
            <div className="syllabus-actions-right">
              <button
                type="button"
                className="min-btn-outline"
                onClick={handleAddDayOneToTasks}
              >
                <CalendarPlus size={13} />
                <span>{t("syllabus.addDay1")}</span>
              </button>
              <button
                type="button"
                className="min-btn-pdf"
                onClick={handleDownloadPdf}
                disabled={exporting}
              >
                <FileDown size={14} />
                <span>{exporting ? "..." : t("syllabus.downloadPdf")}</span>
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Generated Plan Preview */}
      {plan && plan.days.length > 0 && (
        <div className="syllabus-preview">
          <div className="syllabus-preview-header">
            <div>
              <strong>{plan.subject} — {plan.totalDays}-Day Roadmap</strong>
              <small>
                {plan.unitCount} unit{plan.unitCount === 1 ? "" : "s"} · {plan.topicCount} topics · {plan.totalHours} total hours
              </small>
            </div>
            <span className="syllabus-note-badge">Deterministic planner · Ready to export</span>
          </div>

          <div className="syllabus-days-grid">
            {plan.days.map((day) => (
              <div key={day.dayNumber} className={`syllabus-day-card tone-${day.tone}`}>
                <div className="syllabus-day-head">
                  <div className="syllabus-day-title">
                    <span className={`syllabus-phase-dot tone-${day.tone}`} />
                    <strong>Day {day.dayNumber}</strong>
                    <span className="syllabus-day-date">{day.dateLabel}</span>
                  </div>
                  <span className={`syllabus-phase-pill tone-${day.tone}`}>
                    {day.phase}
                  </span>
                </div>

                <ul className="syllabus-topic-list">
                  {day.items.length === 0 ? (
                    <li className="muted-item">Open consolidation & buffer day</li>
                  ) : (
                    day.items.map((item, idx) => (
                      <li key={`${day.dayNumber}-${idx}`}>
                        <span className="topic-name">{item.title}</span>
                        <span className="topic-min">{item.minutes}m</span>
                      </li>
                    ))
                  )}
                </ul>

                {day.tip && <p className="syllabus-day-tip">{day.tip}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
