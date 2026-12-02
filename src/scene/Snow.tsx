import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, CanvasTexture, Points, PointsMaterial, SRGBColorSpace, Vector3 } from 'three';
import type { Box3 } from 'three';

const COUNT_DESKTOP = 280;
const COUNT_MOBILE = 110;
const FALL = 0.32; // units per second
const FRAME_PRIORITY = -33;

function flakeTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Snow falling inside the room while it snows in Wuppertal (mounted only then). */
export default function Snow({ roomBox, mobile }: { roomBox: Box3; mobile: boolean }) {
  const count = mobile ? COUNT_MOBILE : COUNT_DESKTOP;

  const { points, speeds, phases, min, size } = useMemo(() => {
    const min = roomBox.min.clone();
    const size = roomBox.getSize(new Vector3());
    size.y = Math.max(size.y, 2.8);
    const pos = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = min.x + Math.random() * size.x;
      pos[i * 3 + 1] = min.y + Math.random() * size.y;
      pos[i * 3 + 2] = min.z + Math.random() * size.z;
      speeds[i] = 0.6 + Math.random() * 0.8;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    const mat = new PointsMaterial({
      size: 0.055,
      map: flakeTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
      color: '#ffffff',
      sizeAttenuation: true,
    });
    const points = new Points(geo, mat);
    points.frustumCulled = false;
    return { points, speeds, phases, min, size };
  }, [roomBox, count]);

  useEffect(
    () => () => {
      points.geometry.dispose();
      const m = points.material as PointsMaterial;
      m.map?.dispose();
      m.dispose();
    },
    [points],
  );

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    const attr = points.geometry.getAttribute('position') as BufferAttribute;
    const a = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      a[j + 1] -= FALL * speeds[i] * dt;
      a[j] += Math.sin(t * 0.8 + phases[i]) * 0.08 * dt;
      a[j + 2] += Math.cos(t * 0.6 + phases[i]) * 0.06 * dt;
      if (a[j + 1] < min.y) {
        a[j + 1] = min.y + size.y;
        a[j] = min.x + Math.random() * size.x;
        a[j + 2] = min.z + Math.random() * size.z;
      }
    }
    attr.needsUpdate = true;
  }, FRAME_PRIORITY);

  return <primitive object={points} />;
}
