/* eslint-disable react/no-unknown-property */
import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import {
  BallCollider,
  CuboidCollider,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier';
import type { RapierRigidBody as RapierBody } from '@react-three/rapier';
import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

import { drawBackCard, drawFrontCard } from './lanyardCardDrawing';
import { createCardFaceGeometry, useCardTexture } from './lanyardCardGeometry';
import { LanyardCardMesh } from './LanyardCardMesh';
import {
  BACK_CARD_UV,
  FRONT_CARD_UV,
  MATHCO_PURPLE_DARK,
} from './lanyardConstants';
import { initMeshLine } from './lanyardSetup';
import type {
  LanyardCardNodes,
  LanyardRigidBody,
  MeshLineGeometryWithPoints,
} from './lanyardTypes';
import { useCardPressFlip } from './useCardPressFlip';

import { useSharedState } from '@/app';
import mathcoLogoPic from '@/assets/images/companies/mathco_logo.webp';
import profilePic from '@/assets/images/my/me-2.webp';
import cardGLB from '@/assets/models/card.glb';

initMeshLine();

export interface LanyardBandProps {
  maxSpeed?: number;
  minSpeed?: number;
  isMobile?: boolean;
}

export function LanyardBand({ maxSpeed = 50, minSpeed = 0, isMobile = false }) {
  const { isDarkTheme } = useSharedState();
  // Rapier's joint hooks expect non-null body refs and only read them after
  // mount, so the bodies are typed non-null here instead of cast per call.
  const band = useRef<THREE.Mesh | null>(null),
    fixed = useRef<RapierBody>(null!),
    j1 = useRef<LanyardRigidBody>(null!),
    j2 = useRef<LanyardRigidBody>(null!),
    j3 = useRef<RapierBody>(null!),
    card = useRef<RapierBody>(null!),
    cardVisual = useRef<THREE.Group | null>(null);

  const vec = useMemo(() => new THREE.Vector3(), []),
    ang = useMemo(() => new THREE.Vector3(), []),
    rot = useMemo(() => new THREE.Vector3(), []),
    dir = useMemo(() => new THREE.Vector3(), []);

  const segmentProps = {
    type: 'dynamic' as const,
    canSleep: true,
    colliders: false as const,
    angularDamping: 4,
    linearDamping: 4,
  };

  const { nodes } = useGLTF(cardGLB) as unknown as { nodes: LanyardCardNodes };
  // const texture = useTexture(lanyard);
  const profileTexture = useTexture(profilePic);
  const mathcoLogoTexture = useTexture(mathcoLogoPic);

  const profileImage = profileTexture.image as HTMLImageElement;
  const mathcoLogoImage = mathcoLogoTexture.image as HTMLImageElement;
  const drawFront = useCallback(
    (ctx: CanvasRenderingContext2D) =>
      drawFrontCard(ctx, profileImage, mathcoLogoImage, isDarkTheme),
    [profileImage, mathcoLogoImage, isDarkTheme],
  );
  const drawBack = useCallback(
    (ctx: CanvasRenderingContext2D) => drawBackCard(ctx, isDarkTheme),
    [isDarkTheme],
  );
  const frontTexture = useCardTexture(drawFront, FRONT_CARD_UV);
  const backTexture = useCardTexture(drawBack, BACK_CARD_UV);
  const { frontGeometry, backGeometry } = useMemo(
    () => ({
      frontGeometry: createCardFaceGeometry(nodes.card.geometry, 1),
      backGeometry: createCardFaceGeometry(nodes.card.geometry, -1),
    }),
    [nodes.card.geometry],
  );

  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    c.curveType = 'chordal';
    return c;
  });
  // Tap to flip, drag to pull the card around (pointer logic + cursors).
  const { dragged, isFlipped, pointerHandlers } = useCardPressFlip(card);
  const flipTargetY = isFlipped ? Math.PI : 0;

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1.125]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1.125]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1.125]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 2.25, 0],
  ]);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }
    if (
      fixed.current &&
      j1.current &&
      j2.current &&
      j3.current &&
      card.current
    ) {
      for (const ref of [j1, j2] as const) {
        const body = ref.current;
        if (!body) continue;
        if (!body.lerped) {
          body.lerped = new THREE.Vector3().copy(body.translation());
        }
        const clampedDistance = Math.max(
          0.1,
          Math.min(1, body.lerped.distanceTo(body.translation())),
        );
        body.lerped.lerp(
          body.translation(),
          delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed)),
        );
      }
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped!);
      curve.points[2].copy(j1.current.lerped!);
      curve.points[3].copy(fixed.current.translation());
      const bandGeometry = band.current?.geometry as
        | MeshLineGeometryWithPoints
        | undefined;
      bandGeometry?.setPoints(curve.getPoints(isMobile ? 16 : 32));
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel(
        { x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z },
        true,
      );
    }

    if (cardVisual.current) {
      cardVisual.current.rotation.y = THREE.MathUtils.damp(
        cardVisual.current.rotation.y,
        flipTargetY,
        10,
        delta,
      );
    }
  });

  // if (texture) {
  //   texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  //   texture.anisotropy = 16;
  // }

  return (
    <>
      <group position={[0, 6, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[1.2, 1.6875, 0.015]} />
          <group
            scale={3.375}
            position={[0, -1.8, -0.075]}
            {...pointerHandlers}
          >
            <LanyardCardMesh
              visualRef={cardVisual}
              frontGeometry={frontGeometry}
              backGeometry={backGeometry}
              frontTexture={frontTexture}
              backTexture={backTexture}
              clipGeometry={nodes.clip.geometry}
              clampGeometry={nodes.clamp.geometry}
            />
          </group>
        </RigidBody>
      </group>

      {/* ── Lanyard strap ────────────────────────────────────────── */}
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color={MATHCO_PURPLE_DARK}
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          lineWidth={isMobile ? 1.5 : 1}
        />
      </mesh>
    </>
  );
}
