import { useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { Color } from 'three';
import { babble } from '../audio/babble';
import type { SecretId } from '../data/nodes';
import { useDialogue } from '../dialogue/dialogueStore';
import { useSecrets } from '../state/secrets';
import { useAppStore } from '../state/store';
import type { SceneRig, SecretRig } from './setup';
import { damp, restorePart, setEmissive } from './utils';

const FRAME_PRIORITY = -34;
const FX_TIME = 1.4;
const HOVER_GLOW = 0.18;
const FLASH_GLOW = 0.6;

const FLASH: Record<SecretId, Color> = {
  terminal: new Color('#6dff9e'),
  duck: new Color('#ffe066'),
  mug: new Color('#ffb38a'),
  spool: new Color('#7fe7ff'),
  globe: new Color('#dff1ff'),
};

/** performance.now() of the last click per secret (read in the frame loop). */
const clicks = new Map<SecretId, number>();

/** Called by the room's click handler: count it, show the toast, play the effect. */
export function triggerSecret(id: SecretId): void {
  clicks.set(id, performance.now());
  babble.pop();
  useSecrets.getState().find(id);
  useAppStore.getState().play('jump');
  if (id === 'terminal') useDialogue.getState().setTerminalOpen(true);
}

interface Anim {
  r: SecretRig;
  glow: number;
  applied: number;
}

/** Click effects for the Easter eggs: hop / spin / shake, a flash and a few sparkles. */
export default function Secrets({ rig }: { rig: SceneRig }) {
  const anims = useMemo<Anim[]>(() => rig.secrets.map((r) => ({ r, glow: 0, applied: -1 })), [rig]);
  const [burst, setBurst] = useState<{ id: SecretId; key: number } | null>(null);

  useEffect(
    () => () => {
      for (const a of anims) {
        restorePart(a.r.base);
        setEmissive(a.r.slots, FLASH[a.r.id], 0);
      }
    },
    [anims],
  );

  // Sparkle burst for the latest find; removed after a moment.
  useEffect(() => {
    let last = 0;
    return useSecrets.subscribe((s) => {
      const id = s.toast?.id ?? 0;
      if (id === last) return;
      last = id;
      const newest = [...clicks.entries()].sort((a, b) => b[1] - a[1])[0];
      if (newest) setBurst({ id: newest[0], key: id });
    });
  }, []);
  useEffect(() => {
    if (!burst) return;
    const t = window.setTimeout(() => setBurst(null), FX_TIME * 1000);
    return () => window.clearTimeout(t);
  }, [burst]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const now = performance.now();
    const hovered = useAppStore.getState().hovered;
    for (const a of anims) {
      const { id, base } = a.r;
      const t0 = clicks.get(id);
      const u = t0 === undefined ? Infinity : (now - t0) / 1000;
      const live = u < FX_TIME;
      const k = live ? 1 - u / FX_TIME : 0;
      const hop = live ? Math.abs(Math.sin(u * Math.PI * 2.2)) * 0.09 * k : 0;

      const { obj, pos, rot } = base;
      obj.position.set(pos.x, pos.y + hop, pos.z);
      obj.rotation.set(rot.x, rot.y, rot.z);
      if (live) {
        if (id === 'duck' || id === 'spool') obj.rotation.y = rot.y + (1 - k * k) * Math.PI * 2;
        if (id === 'globe') obj.position.x = pos.x + Math.sin(u * 40) * 0.012 * k;
        if (id === 'mug') obj.rotation.z = rot.z + Math.sin(u * 22) * 0.18 * k;
        if (id === 'terminal') obj.position.y = pos.y + Math.abs(Math.sin(u * 30)) * 0.01 * k;
      }

      const want = live ? FLASH_GLOW * k : hovered === `secret:${id}` ? HOVER_GLOW : 0;
      a.glow = damp(a.glow, want, 10, dt);
      if (a.glow < 0.002) a.glow = 0;
      if (Math.abs(a.glow - a.applied) > 0.003 || (a.glow === 0 && a.applied !== 0)) {
        a.applied = a.glow;
        setEmissive(a.r.slots, FLASH[id], a.glow);
      }
    }
  }, FRAME_PRIORITY);

  const target = burst ? rig.secrets.find((r) => r.id === burst.id) : undefined;
  return target ? (
    <Sparkles
      key={burst?.key}
      count={18}
      position={[target.center.x, target.center.y + 0.08, target.center.z]}
      scale={[0.45, 0.45, 0.45]}
      size={5}
      speed={1.6}
      color={FLASH[target.id]}
    />
  ) : null;
}
