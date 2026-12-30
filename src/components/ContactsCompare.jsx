import React, { useState, useMemo } from "react";
import {
  UserPlus,
  Trash2,
  Flame,
  CheckCircle2,
  Clock,
  Check,
  X,
  Medal,
  Sparkles
} from "lucide-react";
import { getFocusTier } from "../utils/badges";
import { sound } from "../utils/audio";

export const SAMPLE_CONTACTS = [
  {
    id: "friend-1",
    name: "Aarav Mehta",
    handle: "@aarav",
    status: "accepted",
    streak: 7,
    completed: 4,
    focusMinutes: 195,
    realism: 92,
    isDemo: true
  },
  {
    id: "friend-2",
    name: "Diya Sharma",
    handle: "@diya",
    status: "pending_in",
    streak: 5,
    completed: 3,
    focusMinutes: 165,
    realism: 88,
    isDemo: true
  }
];

const SUGGESTED_FRIENDS = [
  {
    id: "sug-aarav",
    name: "Aarav Mehta",
    handle: "@aarav",
    streak: 7,
    completed: 4,
    focusMinutes: 195,
    realism: 92
  },
  {
    id: "sug-diya",
    name: "Diya Sharma",
    handle: "@diya",
    streak: 5,
    completed: 3,
    focusMinutes: 165,
    realism: 88
  },
  {
    id: "sug-rohan",
    name: "Rohan Verma",
    handle: "@rohan",
    streak: 11,
    completed: 5,
    focusMinutes: 310,
    realism: 94
  },
  {
    id: "sug-ananya",
    name: "Ananya Patel",
    handle: "@ananya",
    streak: 3,
    completed: 2,
    focusMinutes: 110,
    realism: 84
  },
  {
    id: "sug-kabir",
    name: "Kabir Nair",
    handle: "@kabir",
    streak: 15,
    completed: 6,
    focusMinutes: 640,
    realism: 96
  }
];

function formatHm(mins = 0) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function ContactsCompare({
  user,
  tasks,
  streak,
  realismScore,
  contacts = [],
  onAddContact,
  onAcceptContact,
  onRemoveContact,
  onNotify
}) {
  const [activeMetric, setActiveMetric] = useState("streak");
  const [dismissedIds, setDismissedIds] = useState([]);

  const myCompleted = tasks.filter((t) => t.done).length;
  const myFocusMinutes = tasks
    .filter((t) => t.done)
    .reduce((sum, t) => sum + (t.duration || 0), 0);

  const acceptedFriends = useMemo(
    () => contacts.filter((c) => c.status === "accepted" || !c.status),
    [contacts]
  );

  const incomingRequests = useMemo(
    () => contacts.filter((c) => c.status === "pending_in"),
    [contacts]
  );

  const suggestions = useMemo(() => {
    const existingHandles = new Set(
      contacts.map((c) => (c.handle || c.name || "").toLowerCase())
    );
    return SUGGESTED_FRIENDS.filter(
      (s) =>
        !dismissedIds.includes(s.id) &&
        !existingHandles.has(s.handle.toLowerCase()) &&
        !existingHandles.has(s.name.toLowerCase())
    );
  }, [contacts, dismissedIds]);

  const meEntry = useMemo(
    () => ({
      id: "me",
      name: user?.name ? `${user.name} (You)` : "You",
      handle: user?.email || "Your workspace",
      status: "accepted",
      streak: streak?.current ?? 0,
      completed: myCompleted,
      focusMinutes: myFocusMinutes,
      realism: realismScore,
      isMe: true
    }),
    [user, streak, myCompleted, myFocusMinutes, realismScore]
  );

  const leaderboard = useMemo(() => {
    const list = [meEntry, ...acceptedFriends];
    return list.sort((a, b) => (b[activeMetric] || 0) - (a[activeMetric] || 0));
  }, [meEntry, acceptedFriends, activeMetric]);

  const maxMetricVal = useMemo(() => {
    if (activeMetric === "realism") return 100;
    return Math.max(1, ...leaderboard.map((e) => e[activeMetric] || 0));
  }, [leaderboard, activeMetric]);

  const handleAddSuggestion = (person) => {
    sound.playSuccess();
    onAddContact({
      id: `friend-${Date.now()}-${person.id}`,
      name: person.name,
      handle: person.handle,
      status: "accepted",
      streak: person.streak,
      completed: person.completed,
      focusMinutes: person.focusMinutes,
      realism: person.realism,
      isDemo: true
    });
    if (onNotify) {
      onNotify(`${person.name} added to your friend list.`);
    }
  };

  return (
    <div className="contacts-compare-panel">
      {/* Friend List */}
      <div className="contacts-board">
        <div className="contacts-board-head">
          <span className="min-kicker">
            FRIEND LIST ({acceptedFriends.length})
          </span>
          <div className="min-filter-bar">
            {[
              { id: "streak", label: "Streak" },
              { id: "completed", label: "Tasks" },
              { id: "focusMinutes", label: "Focus" },
              { id: "realism", label: "Realism" }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={`filter-btn ${activeMetric === m.id ? "active" : ""}`}
                onClick={() => {
                  sound.playClick();
                  setActiveMetric(m.id);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="contacts-rank-list">
          {leaderboard.map((person, index) => {
            const val = person[activeMetric] || 0;
            const pct = Math.min(100, Math.round((val / maxMetricVal) * 100));
            const valLabel =
              activeMetric === "streak"
                ? `${val}d`
                : activeMetric === "completed"
                  ? `${val} done`
                  : activeMetric === "focusMinutes"
                    ? formatHm(val)
                    : `${val}/100`;

            const tier = getFocusTier({
              totalFocusMins: person.focusMinutes || 0,
              bestStreak: person.streak || 0
            }).current;

            return (
              <div
                key={person.id}
                className={`contact-rank-row ${person.isMe ? "is-me" : ""}`}
              >
                <span className="rank-num">#{index + 1}</span>
                <div className="contact-info">
                  <div className="contact-name-line">
                    <strong>{person.name}</strong>
                    <span
                      className="contact-tier-badge"
                      style={{ color: tier.color, background: tier.bg }}
                      title={`${tier.name} focus tier`}
                    >
                      <Medal size={10} />
                      <span>{tier.name}</span>
                    </span>
                    <small>{person.handle}</small>
                  </div>
                  <div className="contact-bar-track">
                    <div
                      className={`contact-bar-fill ${person.isMe ? "me" : ""}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="contact-mini-stats">
                    <span><Flame size={11} /> {person.streak}d</span>
                    <span><CheckCircle2 size={11} /> {person.completed}</span>
                    <span><Clock size={11} /> {formatHm(person.focusMinutes)}</span>
                  </div>
                </div>

                <strong className="rank-metric-val">{valLabel}</strong>

                {!person.isMe && (
                  <button
                    type="button"
                    className="btn-trash"
                    onClick={() => {
                      sound.playAlert();
                      onRemoveContact(person.id);
                    }}
                    title="Remove friend"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {acceptedFriends.length === 0 && (
          <p className="contacts-empty-hint">
            No friends added yet — pick from suggestions below to compare progress.
          </p>
        )}
      </div>

      {/* Friend Suggestions */}
      <div className="suggestions-section">
        <div className="contacts-board-head">
          <span className="min-kicker">
            <Sparkles size={11} style={{ marginRight: 5, verticalAlign: "-1px" }} />
            SUGGESTIONS ({incomingRequests.length + suggestions.length})
          </span>
        </div>

        {incomingRequests.length + suggestions.length === 0 ? (
          <p className="contacts-empty-hint">All suggested friends have been added.</p>
        ) : (
          <div className="suggestions-list">
            {incomingRequests.map((req) => {
              const tier = getFocusTier({
                totalFocusMins: req.focusMinutes || 0,
                bestStreak: req.streak || 0
              }).current;
              return (
                <div key={req.id} className="suggestion-row">
                  <div className="suggestion-avatar">
                    {req.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="suggestion-info">
                    <div className="contact-name-line">
                      <strong>{req.name}</strong>
                      <span
                        className="contact-tier-badge"
                        style={{ color: tier.color, background: tier.bg }}
                      >
                        <Medal size={10} />
                        <span>{tier.name}</span>
                      </span>
                      <small>{req.handle}</small>
                    </div>
                    <span className="suggestion-meta">
                      Sent you a friend request
                    </span>
                  </div>
                  <div className="suggestion-actions">
                    <button
                      type="button"
                      className="btn-accept-req"
                      onClick={() => {
                        sound.playSuccess();
                        onAcceptContact(req.id);
                      }}
                    >
                      <Check size={13} />
                      <span>Accept</span>
                    </button>
                    <button
                      type="button"
                      className="btn-decline-req"
                      onClick={() => {
                        sound.playClick();
                        onRemoveContact(req.id);
                      }}
                      title="Dismiss"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              );
            })}

            {suggestions.map((person) => {
              const tier = getFocusTier({
                totalFocusMins: person.focusMinutes || 0,
                bestStreak: person.streak || 0
              }).current;
              return (
                <div key={person.id} className="suggestion-row">
                  <div className="suggestion-avatar">
                    {person.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="suggestion-info">
                    <div className="contact-name-line">
                      <strong>{person.name}</strong>
                      <span
                        className="contact-tier-badge"
                        style={{ color: tier.color, background: tier.bg }}
                      >
                        <Medal size={10} />
                        <span>{tier.name}</span>
                      </span>
                      <small>{person.handle}</small>
                    </div>
                    <span className="suggestion-meta">
                      {person.streak}d streak · {formatHm(person.focusMinutes)} focused
                    </span>
                  </div>
                  <div className="suggestion-actions">
                    <button
                      type="button"
                      className="btn-accept-req"
                      onClick={() => handleAddSuggestion(person)}
                    >
                      <UserPlus size={13} />
                      <span>Add</span>
                    </button>
                    <button
                      type="button"
                      className="btn-decline-req"
                      onClick={() => {
                        sound.playClick();
                        setDismissedIds((prev) => [...prev, person.id]);
                      }}
                      title="Hide suggestion"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
