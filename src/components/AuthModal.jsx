import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Eye, EyeOff, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import { logIn, signUp } from "../utils/storage";
import { sound } from "../utils/audio";

export default function AuthModal({ isOpen, initialMode = "login", onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError("");
      setPassword("");
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const switchMode = (nextMode) => {
    sound.playClick();
    setMode(nextMode);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user =
        mode === "signup"
          ? await signUp({ name, email, password })
          : await logIn({ email, password });

      sound.playSuccess();
      setName("");
      setEmail("");
      setPassword("");
      onAuthSuccess(user, mode);
    } catch (err) {
      sound.playAlert();
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="min-modal-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <motion.div
            className="min-modal auth-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <div className="min-modal-top">
              <div className="min-pill-eyebrow">
                <Lock size={13} className="text-violet" />
                <span>{mode === "signup" ? "CREATE ACCOUNT" : "SIGN IN"}</span>
              </div>
              <button className="min-modal-close" onClick={onClose} aria-label="Close login modal">
                <X size={15} />
              </button>
            </div>

            <h2 id="auth-modal-title" className="min-modal-title">
              {mode === "signup" ? (
                <>Save your <span className="text-violet">LifeOS</span> data.</>
              ) : (
                <>Welcome back to <span className="text-violet">LifeOS</span>.</>
              )}
            </h2>
            <p className="min-modal-sub">
              {mode === "signup"
                ? "Create a local account to keep your tasks, focus limit, and habits saved across refreshes."
                : "Log in to restore your saved schedule, habits, and recovery preferences."}
            </p>

            <div className="auth-mode-switch" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-mode-btn ${mode === "login" ? "active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={`auth-mode-btn ${mode === "signup" ? "active" : ""}`}
                onClick={() => switchMode("signup")}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="min-form auth-form" noValidate>
              {mode === "signup" && (
                <div className="auth-field">
                  <label htmlFor="auth-name">Full name</label>
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="e.g. Som Sahu"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    autoFocus
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  autoFocus={mode === "login"}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <div className="auth-password-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-error-box" role="alert">
                  <AlertCircle size={14} />
                  <span>{error}</span>
                </div>
              )}

              <div className="auth-storage-note">
                <ShieldCheck size={14} className="text-mint" />
                <span>
                  Accounts and schedules are stored locally in this browser (no cloud server connected yet).
                </span>
              </div>

              <div className="min-modal-actions">
                <button type="button" className="min-btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="min-btn-primary" disabled={submitting}>
                  {submitting
                    ? "Please wait..."
                    : mode === "signup"
                      ? "Create account & save"
                      : "Log in"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
