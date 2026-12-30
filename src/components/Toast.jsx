import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, Sparkles } from "lucide-react";

export default function Toast({ message, type = "success", onClose }) {
  if (!message) return null;

  return (
    <AnimatePresence>
      <motion.div
        className={`cinematic-hud-toast toast-${type}`}
        initial={{ opacity: 0, y: 25, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.22 }}
      >
        <div className="toast-icon">
          {type === "warning" ? (
            <AlertCircle size={17} className="text-amber" />
          ) : (
            <Sparkles size={17} className="text-mint" />
          )}
        </div>
        <div className="toast-content">
          <span>{message}</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
