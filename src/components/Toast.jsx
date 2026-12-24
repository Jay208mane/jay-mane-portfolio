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
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto obsidian-panel rounded-xl p-4 shadow-editorial flex items-start gap-3"
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-[#F59E0B]" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="h-5 w-5 text-rose-400" />
              ) : (
                <Info className="h-5 w-5 text-[#F5F3EE]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm font-semibold text-[#F5F3EE]">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A19E95]">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close notification"
              className="rounded-md p-1 text-[#A19E95] hover:text-[#F5F3EE] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
