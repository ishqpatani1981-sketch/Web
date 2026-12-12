import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../engine/theme';

/**
 * Virtual camera. (x, y) is the world point placed at frame centre; zoom > 1
 * pushes in. Default frames the 1080x1920 world 1:1.
 */
export const Camera: React.FC<{x?: number; y?: number; zoom?: number; rot?: number; children: React.ReactNode}> = ({
  x = W / 2,
  y = H / 2,
  zoom = 1,
  rot = 0,
  children,
}) => (
  <AbsoluteFill
    style={{
      transform: `translate(${W / 2}px, ${H / 2}px) rotate(${rot}deg) scale(${zoom}) translate(${-x}px, ${-y}px)`,
      transformOrigin: '0 0',
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Gentle hand-held drift so static shots never feel frozen. */
export const drift = (frame: number, amp = 6, seed = 0) => ({
  x: W / 2 + Math.sin(frame / 53 + seed) * amp,
  y: H / 2 + Math.cos(frame / 61 + seed * 2) * amp * 0.7,
});
