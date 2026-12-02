import { Component, Suspense } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { DefaultLoadingManager } from 'three';
import { useLoading } from '../state/loading';
import Room from './Room';
import ArrivalMirror from './ArrivalMirror';
import FrameDriver from './FrameDriver';
import { DPR, IS_WEAK } from './perf';

// Report download progress to the loader gate (outside the canvas).
DefaultLoadingManager.onStart = () => useLoading.setState({ active: true });
DefaultLoadingManager.onProgress = (_url, loaded, total) =>
  useLoading.setState({ progress: total > 0 ? (loaded / total) * 100 : 0, active: loaded < total });
DefaultLoadingManager.onLoad = () => useLoading.setState({ progress: 100, active: false });
DefaultLoadingManager.onError = () => useLoading.setState((s) => ({ errors: s.errors + 1 }));

/** Catches GLB load/setup errors inside the canvas; the UI shows its own error state. */
class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[scene] failed to load the room', error, info.componentStack);
    useLoading.setState((s) => ({ errors: s.errors + 1 }));
  }

  render(): ReactNode {
    // Keep walks "arriving" so the dialogue never waits on a missing scene.
    return this.state.failed ? <ArrivalMirror /> : this.props.children;
  }
}

/**
 * Full-bleed transparent 3D canvas; the page background comes from CSS.
 * Loaded lazily (own chunk with three.js), renders on demand only.
 */
export default function Experience({ stageId }: { stageId: string }) {
  return (
    <Canvas
      frameloop="demand"
      shadows={!IS_WEAK}
      dpr={DPR}
      gl={{ alpha: true, antialias: !IS_WEAK, powerPreference: 'high-performance' }}
      camera={{ fov: 30, near: 0.1, far: 150, position: [14, 11, 14] }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <FrameDriver stageId={stageId} />
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <Room shadows={!IS_WEAK} />
        </Suspense>
      </SceneErrorBoundary>
    </Canvas>
  );
}
