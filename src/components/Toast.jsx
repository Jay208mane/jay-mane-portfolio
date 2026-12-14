import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[9000] max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto glass-panel-strong rounded-2xl p-4 shadow-glow-dual flex items-start gap-3"
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-[#00D4FF]" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="h-5 w-5 text-rose-400" />
              ) : (
                <Info className="h-5 w-5 text-[#8B5CF6]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm font-semibold text-[#F8FAFC]">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#CBD5E1]">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close notification"
              className="rounded-lg p-1 text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-white/5 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
