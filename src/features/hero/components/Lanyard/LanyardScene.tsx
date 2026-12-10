/* eslint-disable react/no-unknown-property */
'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { m } from 'framer-motion';
import { Suspense } from 'react';
import * as THREE from 'three';

import { LanyardBand } from './LanyardBand';
import { LanyardDismissButton, LanyardPullTab } from './LanyardMobileControls';
import { initMeshLine } from './lanyardSetup';
import { useLanyardMobileSequence } from './useLanyardMobileSequence';

import { useLoading } from '@/app/providers/LoadingContext';

initMeshLine();
import './Lanyard.css';

export interface LanyardSceneProps {
  position?: [number, number, number];
  gravity?: [number, number, number];
  fov?: number;
  transparent?: boolean;
}

export default function LanyardScene({
  position = [0, 0, 30],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true,
}: LanyardSceneProps) {
  const {
    isMobile,
    lanyardState,
    isLanyardDown,
    isUserOpened,
    containerTransition,
    handlePullTabClick,
    handleDismissClick,
  } = useLanyardMobileSequence();
  const { isAppReady, resolveTask } = useLoading();

  return (
    <>
      {isMobile && (
        <LanyardPullTab
          visible={lanyardState === 'retracted'}
          onActivate={handlePullTabClick}
        />
      )}

      <m.div
        className="lanyard-container"
        animate={isMobile ? { y: isLanyardDown ? 0 : '-120%' } : { y: 0 }}
        transition={containerTransition}
        // While the visitor has opened the card, lift the whole lanyard layer
        // above the hero text/stats so the card and "Snap up" can be tapped.
        data-raised={isMobile && isUserOpened ? 'true' : undefined}
        style={{
          pointerEvents: isMobile ? (isLanyardDown ? 'auto' : 'none') : 'auto',
        }}
      >
        {/* The 3D canvas is decorative; the controls beside it stay exposed
            to assistive tech. */}
        <div className="lanyard-wrapper" aria-hidden="true">
          <Canvas
            camera={{ position: position, fov: fov }}
            dpr={[1, isMobile ? 1.5 : 2]}
            gl={{ alpha: transparent }}
            onCreated={({ gl }) => {
              gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1);
              // Report readiness when WebGL context is created and ready
              resolveTask('lanyard');
            }}
          >
            <ambientLight intensity={Math.PI} />
            <Suspense fallback={null}>
              <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60} paused={!isAppReady}>
                <LanyardBand isMobile={isMobile} />
              </Physics>
            </Suspense>
            <Environment blur={0.75}>
              <Lightformer
                intensity={2}
                color="white"
                position={[0, -1, 5]}
                rotation={[0, 0, Math.PI / 3]}
                scale={[100, 0.1, 1]}
              />
              <Lightformer
                intensity={3}
                color="white"
                position={[-1, -1, 1]}
                rotation={[0, 0, Math.PI / 3]}
                scale={[100, 0.1, 1]}
              />
              <Lightformer
                intensity={3}
                color="white"
                position={[1, 1, 1]}
                rotation={[0, 0, Math.PI / 3]}
                scale={[100, 0.1, 1]}
              />
              <Lightformer
                intensity={10}
                color="white"
                position={[-10, 0, 14]}
                rotation={[0, Math.PI / 2, Math.PI / 3]}
                scale={[100, 10, 1]}
              />
            </Environment>
          </Canvas>
        </div>

        {isMobile && (
          <LanyardDismissButton
            visible={lanyardState === 'dropped'}
            onActivate={handleDismissClick}
          />
        )}
      </m.div>
    </>
  );
}
