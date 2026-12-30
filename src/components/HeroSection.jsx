import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import OrbitalCore from "./OrbitalCore";
import { useI18n } from "../utils/I18nContext";
import { sound } from "../utils/audio";

export default function HeroSection({
  tasks = [],
  availableMinutes = 255,
  onEnterDashboard,
  onTriggerRecovery
}) {
  const { t } = useI18n();
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== "undefined" ? window.scrollY > 20 : false
  );
  const [showHowTip, setShowHowTip] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleEnter = () => {
    sound.playClick();
    onEnterDashboard();
  };

  const handleDemo = () => {
    sound.playAlert();
    onTriggerRecovery();
  };

  return (
    <section id="overview" className="min-hero-section">
      <div className="min-hero-container">
        {/* Left Column: Minimalist Typography & Actions */}
        <motion.div
          className="min-hero-text"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="min-headline">
            {t("hero.line1")}
            <br />
            <span className="accent-gradient">{t("hero.line2")}</span>
          </h1>

          <p className="min-subhead">
            {t("hero.sub")}
          </p>

          <div className="min-hero-actions">
            <button className="min-btn-primary" onClick={handleEnter}>
              <span>{t("hero.enter")}</span>
              <ArrowRight size={15} />
            </button>

            <div
              className="how-popover-wrap"
              onMouseEnter={() => setShowHowTip(true)}
              onMouseLeave={() => setShowHowTip(false)}
              onFocus={() => setShowHowTip(true)}
              onBlur={() => setShowHowTip(false)}
            >
              <button
                type="button"
                className={`min-btn-text-link ${showHowTip ? "is-hovered" : ""}`}
                onClick={handleDemo}
                aria-describedby={showHowTip ? "how-it-works-popover" : undefined}
              >
                <span>{t("hero.how")}</span>
              </button>

              <AnimatePresence>
                {showHowTip && (
                  <motion.div
                    id="how-it-works-popover"
                    role="tooltip"
                    className="how-popover"
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="how-popover-title">{t("hero.popTitle")}</div>
                    <ol className="how-popover-steps">
                      <li>
                        <span className="how-dot priority" aria-hidden="true" />
                        <div>
                          <strong>{t("hero.pop1Title")}</strong>
                          <span>{t("hero.pop1Desc")}</span>
                        </div>
                      </li>
                      <li>
                        <span className="how-dot brand" aria-hidden="true" />
                        <div>
                          <strong>{t("hero.pop2Title")}</strong>
                          <span>{t("hero.pop2Desc")}</span>
                        </div>
                      </li>
                      <li>
                        <span className="how-dot goal" aria-hidden="true" />
                        <div>
                          <strong>{t("hero.pop3Title")}</strong>
                          <span>{t("hero.pop3Desc")}</span>
                        </div>
                      </li>
                    </ol>
                    <div className="how-popover-foot">
                      {t("hero.popFoot")}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Serene Minimal Orbital Visualization */}
        <motion.div
          className="min-hero-visual"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <OrbitalCore
            tasks={tasks}
            availableMinutes={availableMinutes}
            onEnterDashboard={handleEnter}
            onTriggerRecovery={handleDemo}
          />
        </motion.div>
      </div>

      <div className="min-scroll-anchor">
        <AnimatePresence>
          {!isScrolled && (
            <motion.button
              type="button"
              className="min-scroll-prompt"
              onClick={handleEnter}
              aria-label="Scroll down to LifeOS system dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22 }}
            >
              <span>{t("hero.scroll")}</span>
              <ChevronDown size={15} className="scroll-chevron" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
