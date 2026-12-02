import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect } from 'react';
import { useDirector } from './dialogue/useDirector';
import { startEnvironment } from './state/environment';
import { useAppStore } from './state/store';
import { LoaderGate } from './ui/LoaderGate';
import { Overlay } from './ui/Overlay';

/** three.js + the room live in their own chunk; the loader gate shows progress meanwhile. */
const Experience = lazy(() => import('./scene/Experience'));

const STAGE_ID = 'stage';

export default function App() {
  useDirector();
  const running = useAppStore((s) => s.phase === 'running');

  useEffect(() => startEnvironment(), []);

  // The plain-text CV below the room scrolls only once the visitor is inside.
  useEffect(() => {
    document.documentElement.classList.toggle('is-gated', !running);
  }, [running]);

  return (
    <MotionConfig reducedMotion="user">
      <div id={STAGE_ID} className="app-shell stage">
        {/* 3D room behind everything */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={null}>
            <Experience stageId={STAGE_ID} />
          </Suspense>
        </div>
        <div className="grain pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />
        <Overlay />
      </div>
      <LoaderGate />
    </MotionConfig>
  );
}
