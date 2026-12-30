import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { sound } from "../utils/audio";

export default function CollapsibleSection({
  id,
  icon: Icon,
  iconTone = "violet",
  title,
  summary,
  badge,
  badgeTone = "neutral",
  isOpen,
  onToggle,
  children
}) {
  const handleToggle = () => {
    sound.playClick();
    onToggle();
  };

  return (
    <section
      id={id}
      className={`min-collapsible ${isOpen ? "is-open" : "is-collapsed"}`}
    >
      <button
        type="button"
        className="min-collapsible-header"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-content`}
        aria-label={`${isOpen ? "Collapse" : "Expand"} ${title}`}
      >
        <div className="min-collapsible-left">
          {Icon && (
            <span className={`min-collapsible-icon tone-${iconTone}`}>
              <Icon size={15} />
            </span>
          )}
          <div className="min-collapsible-titles">
            <span className="min-collapsible-title">{title}</span>
            {summary && <span className="min-collapsible-summary">{summary}</span>}
          </div>
        </div>

        <div className="min-collapsible-right">
          {badge && (
            <span className={`min-collapsible-badge tone-${badgeTone}`}>
              {badge}
            </span>
          )}
          <span
            className={`min-arrow-btn ${isOpen ? "open" : ""}`}
            aria-hidden="true"
          >
            <ChevronDown size={15} strokeWidth={2} className="min-arrow-icon" />
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`${id}-content`}
            className="min-collapsible-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
          >
            <div className="min-collapsible-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
