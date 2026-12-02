import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { babble } from '../audio/babble';
import { director, TOUR_STOPS } from '../dialogue/director';
import { useDialogue } from '../dialogue/dialogueStore';

/** Guided tour controls: Zurück · Station n/N · Weiter · Beenden. */
export function TourBar() {
  const tour = useDialogue((s) => s.tour);
  const stop = tour !== null ? TOUR_STOPS[tour] : undefined;

  return (
    <AnimatePresence>
      {tour !== null && stop && (
        <motion.nav
          key="tour"
          aria-label="Tour"
          className="tour-bar pointer-events-auto"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10, transition: { duration: 0.15 } }}
        >
          <button
            type="button"
            className="tour-btn"
            onClick={() => {
              babble.tick();
              director.tourPrev();
            }}
            disabled={tour === 0}
            aria-label="Vorherige Station"
            aria-keyshortcuts="ArrowLeft"
          >
            <ChevronLeft size={20} strokeWidth={2.8} aria-hidden="true" />
            <span className="tour-btn-label">Zurück</span>
          </button>

          <div className="tour-status" aria-live="polite">
            <span className="tour-count">
              Station {tour + 1}/{TOUR_STOPS.length}
            </span>
            <span className="tour-title">{stop.title}</span>
            <span className="tour-dots" aria-hidden="true">
              {TOUR_STOPS.map((t, i) => (
                <span key={t.id} className={`tour-dot ${i < tour ? 'is-done' : i === tour ? 'is-now' : ''}`} />
              ))}
            </span>
          </div>

          <button
            type="button"
            className="tour-btn tour-btn--primary"
            onClick={() => {
              babble.tick();
              director.tourNext();
            }}
            aria-label={tour + 1 >= TOUR_STOPS.length ? 'Tour abschließen' : 'Nächste Station'}
            aria-keyshortcuts="ArrowRight"
          >
            <span className="tour-btn-label">{tour + 1 >= TOUR_STOPS.length ? 'Fertig' : 'Weiter'}</span>
            <ChevronRight size={20} strokeWidth={2.8} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="tour-end"
            onClick={() => {
              babble.tick();
              director.backToChoosing();
            }}
            aria-label="Tour beenden"
            title="Tour beenden"
          >
            <X size={18} strokeWidth={2.8} aria-hidden="true" />
            <span className="tour-btn-label">Beenden</span>
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
