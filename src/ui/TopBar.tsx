import { motion } from 'framer-motion';
import { FileText, Footprints, Gamepad2, Search, Volume2, VolumeX } from 'lucide-react';
import { babble } from '../audio/babble';
import { SECRET_IDS } from '../data/nodes';
import { director } from '../dialogue/director';
import { useDialogue } from '../dialogue/dialogueStore';
import { progressText, useSecrets } from '../state/secrets';
import { useAppStore } from '../state/store';

export function TopBar() {
  const muted = useAppStore((s) => s.muted);
  const setCvOpen = useDialogue((s) => s.setCvOpen);
  const setGames = useDialogue((s) => s.setGames);
  const inTour = useDialogue((s) => s.tour !== null);

  const toggleSound = () => {
    const next = !muted;
    useAppStore.getState().setMuted(next);
    babble.setMuted(next);
    if (!next) babble.tick();
  };

  return (
    <motion.header
      className="top-bar pointer-events-none"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <SecretCounter />
      <div className="pointer-events-auto flex gap-2">
        {!inTour && (
          <button
            type="button"
            className="glass-btn glass-btn--wide"
            onClick={() => {
              babble.tick();
              director.startTour(0);
            }}
            title="Tour starten"
          >
            <Footprints size={18} strokeWidth={2.4} aria-hidden="true" />
            <span className="hidden sm:inline">Tour</span>
            <span className="sr-only sm:hidden">Tour starten</span>
          </button>
        )}
        <button
          type="button"
          className="glass-btn"
          onClick={toggleSound}
          aria-pressed={!muted}
          aria-label={muted ? 'Ton einschalten' : 'Ton ausschalten'}
          title={muted ? 'Ton an' : 'Ton aus'}
        >
          {muted ? (
            <VolumeX size={20} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Volume2 size={20} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className="glass-btn"
          onClick={() => {
            babble.tick();
            setGames('menu');
          }}
          aria-label="Momos Spielekiste"
          aria-haspopup="dialog"
          title="Spielekiste"
        >
          <Gamepad2 size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="glass-btn"
          onClick={() => setCvOpen(true)}
          aria-label="Lebenslauf als Text"
          aria-haspopup="dialog"
          title="Lebenslauf als Text"
        >
          <FileText size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </motion.header>
  );
}

/** "3 von 5 Geheimnissen gefunden" — top left. */
function SecretCounter() {
  const found = useSecrets((s) => s.found);
  const all = found.length >= SECRET_IDS.length;
  return (
    <div className={`secret-counter ${all ? 'is-complete' : ''}`} title={progressText(found)}>
      <Search size={15} strokeWidth={2.6} aria-hidden="true" />
      <span className="secret-pips" aria-hidden="true">
        {SECRET_IDS.map((id) => (
          <span key={id} className={`secret-pip ${found.includes(id) ? 'is-found' : ''}`} />
        ))}
      </span>
      <span className="secret-count">
        <span className="secret-count-short" aria-hidden="true">
          {found.length}/{SECRET_IDS.length}
        </span>
        <span className="secret-count-long">
          {found.length} von {SECRET_IDS.length}
          <span className="hidden sm:inline"> Geheimnissen</span>
          <span className="sr-only sm:hidden"> Geheimnissen</span> gefunden
        </span>
      </span>
    </div>
  );
}
