import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useSecrets } from '../state/secrets';

const SHOW_MS = 6500;

/** "Gefunden!" toast under the counter, after clicking a secret. */
export function SecretToast() {
  const toast = useSecrets((s) => s.toast);
  const dismiss = useSecrets((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismiss, SHOW_MS);
    return () => window.clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="secret-toast-wrap" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="secret-toast pointer-events-auto"
            role="status"
            onClick={dismiss}
            initial={{ opacity: 0, y: -12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          >
            <p className="secret-toast-line">
              <span aria-hidden="true">✨ </span>
              {toast.line}
            </p>
            <p className="secret-toast-progress">{toast.progress}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
