import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import type { Material, Mesh, Object3D } from 'three';
import { DAYNIGHT_MATERIALS } from '../data/nodes';
import type { TopicId } from '../data/nodes';
import { useAppStore } from '../state/store';
import { useEnv } from '../state/environment';
import type { DayPhase } from '../state/environment';
import type { SceneRig } from './setup';
import { dampFactor, hasEmissive } from './utils';
import type { EmissiveMaterial, EmissiveSlot } from './utils';

const BLEND_K = 1.6;
const FRAME_PRIORITY = -39;

type Key = keyof typeof DAYNIGHT_MATERIALS;

interface Look {
  /** Base colour (linear), or null = keep the original. */
  color: Color | null;
  /** Effective emissive = colour × strength (linear), or null = original. */
  emissive: Color | null;
  visible: boolean;
}

const lin = (r: number, g: number, b: number, k = 1) => new Color(r * k, g * k, b * k);

/** Window sky, moon/sun, stars and fairy lights per time of day. Night = as modelled. */
const LOOKS: Record<DayPhase, Partial<Record<Key, Look>>> = {
  day: {
    sky: { color: lin(0.32, 0.6, 0.95), emissive: lin(0.4, 0.68, 1.0, 1.3), visible: true },
    moon: { color: lin(1.0, 0.9, 0.5), emissive: lin(1.0, 0.86, 0.45, 5), visible: true },
    stars: { color: null, emissive: null, visible: false },
    fairy: { color: null, emissive: lin(1.0, 0.578, 0.188, 1.6), visible: true },
  },
  evening: {
    sky: { color: lin(0.6, 0.25, 0.3), emissive: lin(1.0, 0.42, 0.32, 1.1), visible: true },
    moon: { color: lin(1.0, 0.6, 0.3), emissive: lin(1.0, 0.5, 0.2, 3), visible: true },
    stars: { color: null, emissive: lin(1.0, 0.922, 0.687, 2), visible: true },
    fairy: { color: null, emissive: lin(1.0, 0.578, 0.188, 5), visible: true },
  },
  night: {},
};

interface Managed {
  key: Key;
  material: EmissiveMaterial;
  color0: Color;
  emissive0: Color;
  slot: EmissiveSlot | null;
  topic: TopicId | null;
  eff: Color;
}

function isMesh(o: Object3D): o is Mesh {
  return (o as Mesh).isMesh === true;
}

/** Recolours the room's sky/light materials to match Berlin's time of day. */
export default function DayNight({ rig, scene }: { rig: SceneRig; scene: Object3D }) {
  const managed = useMemo(() => {
    const byName = new Map<string, Key>(
      (Object.entries(DAYNIGHT_MATERIALS) as [Key, string][]).map(([k, name]) => [name, k]),
    );
    const slots = new Map<Material, { slot: EmissiveSlot; topic: TopicId }>();
    for (const h of rig.hotspots) for (const s of h.slots) slots.set(s.material, { slot: s, topic: h.topic });
    const seen = new Set<Material>();
    const out: Managed[] = [];
    scene.traverse((o) => {
      if (!isMesh(o)) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const key = byName.get(m.name);
        if (!key || seen.has(m) || !hasEmissive(m)) continue;
        seen.add(m);
        const owned = slots.get(m);
        const slot = owned?.slot ?? null;
        const emissive0 = slot ? slot.base.clone() : m.emissive.clone().multiplyScalar(m.emissiveIntensity);
        const color = (m as Material & { color?: Color }).color;
        out.push({
          key,
          material: m,
          color0: color ? color.clone() : new Color(1, 1, 1),
          emissive0,
          slot,
          topic: owned?.topic ?? null,
          eff: emissive0.clone(),
        });
      }
    });
    return out;
  }, [rig, scene]);

  const tmp = useMemo(() => new Color(), []);

  useFrame((_, rawDt) => {
    const looks = LOOKS[useEnv.getState().phase];
    const f = dampFactor(BLEND_K, Math.min(rawDt, 0.1));
    for (const m of managed) {
      const look = looks[m.key];
      const mat = m.material as EmissiveMaterial & { color?: Color };
      mat.visible = look ? look.visible : true;
      if (mat.color) mat.color.lerp(look?.color ?? m.color0, f);
      m.eff.lerp(tmp.copy(look?.emissive ?? m.emissive0), f);
      if (m.slot) {
        // Hotspot highlights add on top of slot.base; keep the base in sync.
        m.slot.base.copy(m.eff);
        const s = useAppStore.getState();
        if (s.highlight !== m.topic && s.hovered !== m.topic) {
          mat.emissive.copy(m.eff);
          mat.emissiveIntensity = 1;
        }
      } else {
        mat.emissive.copy(m.eff);
        mat.emissiveIntensity = 1;
      }
    }
  }, FRAME_PRIORITY);

  return null;
}
