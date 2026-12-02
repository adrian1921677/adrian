import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, NeutralToneMapping, Object3D, Vector3 } from 'three';
import type { AmbientLight, DirectionalLight, HemisphereLight, PointLight, ToneMapping } from 'three';
import { useEnv } from '../state/environment';
import type { DayPhase } from '../state/environment';
import type { SceneRig } from './setup';
import { dampFactor } from './utils';

// ---- Tunables (three r169 physical units: ~PI on a light ≈ full albedo) ----
/** Neutral keeps pastel colours closer to their Blender base colour than ACES. */
const TONE_MAPPING: ToneMapping = NeutralToneMapping;
const EXPOSURE = 1.0;

/** Key light offset from the room's floor centre (upper right-front). */
const KEY_OFFSET: [number, number, number] = [6, 9, 5];
const SHADOW_EXTENT = 5;
const SHADOW_BIAS = -0.0004;
const SHADOW_NORMAL_BIAS = 0.02;
const LAMP_DISTANCE = 4.5;
const WINDOW_DISTANCE = 5;
const BLEND_K = 1.6;
const FRAME_PRIORITY = -40;

interface LightPreset {
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  ambientColor: string;
  ambient: number;
  keyColor: string;
  key: number;
  lampColor: string;
  lamp: number;
  windowColor: string;
  window: number;
}

/** Berlin time of day → room light. Night is close to the original look of the room. */
export const LIGHT_PRESETS: Record<DayPhase, LightPreset> = {
  day: {
    hemiSky: '#fff4e8',
    hemiGround: '#5a4a5e',
    hemi: 1.75,
    ambientColor: '#d8d2ff',
    ambient: 0.3,
    keyColor: '#fff1dc',
    key: 2.8,
    lampColor: '#ffc78a',
    lamp: 1.2,
    windowColor: '#cfe6ff',
    window: 4.2,
  },
  evening: {
    hemiSky: '#ffd2b0',
    hemiGround: '#4a2f4a',
    hemi: 1.35,
    ambientColor: '#c7a8ff',
    ambient: 0.25,
    keyColor: '#ffb27a',
    key: 2.1,
    lampColor: '#ffb56b',
    lamp: 4,
    windowColor: '#ff9f7a',
    window: 3,
  },
  night: {
    hemiSky: '#ffe9d6',
    hemiGround: '#3a2a4a',
    hemi: 1.15,
    ambientColor: '#b9a8ff',
    ambient: 0.25,
    keyColor: '#d9d4ff',
    key: 1.7,
    lampColor: '#ffb56b',
    lamp: 5,
    windowColor: '#9ec5ff',
    window: 2.5,
  },
};

export default function Lights({ rig, shadows }: { rig: SceneRig; shadows: boolean }) {
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);
  const keyRef = useRef<DirectionalLight>(null);
  const hemiRef = useRef<HemisphereLight>(null);
  const ambRef = useRef<AmbientLight>(null);
  const lampRef = useRef<PointLight>(null);
  const winRef = useRef<PointLight>(null);

  // Decided once at mount; resizing the shadow map later would need a re-alloc.
  const [mapSize] = useState(() => (get().size.width < 768 ? 1024 : 2048));
  const [initial] = useState(() => LIGHT_PRESETS[useEnv.getState().phase]);

  const center = useMemo(() => {
    const c = rig.roomBox.getCenter(new Vector3());
    return [c.x, rig.roomBox.min.y, c.z] as const;
  }, [rig]);
  const target = useMemo(() => new Object3D(), []);
  const tmp = useMemo(() => new Color(), []);

  useLayoutEffect(() => {
    gl.toneMapping = TONE_MAPPING;
    gl.toneMappingExposure = EXPOSURE;
  }, [gl]);

  useLayoutEffect(() => {
    keyRef.current?.shadow.camera.updateProjectionMatrix();
  }, [mapSize]);

  // Blend toward the preset of the current time of day.
  useFrame((_, rawDt) => {
    const p = LIGHT_PRESETS[useEnv.getState().phase];
    const f = dampFactor(BLEND_K, Math.min(rawDt, 0.1));
    const mix = (l: { color: Color; intensity: number } | null, color: string, intensity: number) => {
      if (!l) return;
      l.color.lerp(tmp.set(color), f);
      l.intensity += (intensity - l.intensity) * f;
    };
    mix(keyRef.current, p.keyColor, p.key);
    mix(ambRef.current, p.ambientColor, p.ambient);
    mix(lampRef.current, p.lampColor, p.lamp);
    mix(winRef.current, p.windowColor, p.window);
    const h = hemiRef.current;
    if (h) {
      mix(h, p.hemiSky, p.hemi);
      h.groundColor.lerp(tmp.set(p.hemiGround), f);
    }
  }, FRAME_PRIORITY);

  return (
    <>
      <hemisphereLight ref={hemiRef} args={[initial.hemiSky, initial.hemiGround, initial.hemi]} />
      <ambientLight ref={ambRef} color={initial.ambientColor} intensity={initial.ambient} />
      <primitive object={target} position={[center[0], center[1], center[2]]} />
      <directionalLight
        ref={keyRef}
        color={initial.keyColor}
        intensity={initial.key}
        position={[center[0] + KEY_OFFSET[0], center[1] + KEY_OFFSET[1], center[2] + KEY_OFFSET[2]]}
        target={target}
        castShadow={shadows}
        shadow-mapSize={[mapSize, mapSize]}
        shadow-camera-left={-SHADOW_EXTENT}
        shadow-camera-right={SHADOW_EXTENT}
        shadow-camera-top={SHADOW_EXTENT}
        shadow-camera-bottom={-SHADOW_EXTENT}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-bias={SHADOW_BIAS}
        shadow-normalBias={SHADOW_NORMAL_BIAS}
      />
      {rig.lamp && (
        <pointLight
          ref={lampRef}
          position={rig.lamp}
          color={initial.lampColor}
          intensity={initial.lamp}
          distance={LAMP_DISTANCE}
          decay={2}
        />
      )}
      {rig.window && (
        <pointLight
          ref={winRef}
          position={rig.window}
          color={initial.windowColor}
          intensity={initial.window}
          distance={WINDOW_DISTANCE}
          decay={2}
        />
      )}
    </>
  );
}
