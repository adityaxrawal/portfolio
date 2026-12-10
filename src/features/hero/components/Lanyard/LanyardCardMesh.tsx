/* eslint-disable react/no-unknown-property */
import type { Ref } from 'react';
import * as THREE from 'three';

interface LanyardCardMeshProps {
  /** Group LanyardBand rotates (damped) to flip the card. */
  visualRef: Ref<THREE.Group>;
  frontGeometry: THREE.BufferGeometry;
  backGeometry: THREE.BufferGeometry;
  frontTexture: THREE.Texture | null;
  backTexture: THREE.Texture | null;
  clipGeometry: THREE.BufferGeometry;
  clampGeometry: THREE.BufferGeometry;
}

/** Visual meshes of the ID card: glossy front/back faces plus metal clip & clamp. */
export function LanyardCardMesh({
  visualRef,
  frontGeometry,
  backGeometry,
  frontTexture,
  backTexture,
  clipGeometry,
  clampGeometry,
}: LanyardCardMeshProps) {
  return (
    <group ref={visualRef}>
      {/* ── FRONT FACE ───────────────────────────────────────── */}
      <mesh geometry={frontGeometry}>
        <meshPhysicalMaterial
          map={frontTexture}
          clearcoat={1}
          clearcoatRoughness={0.08}
          roughness={0.2}
          metalness={0}
          reflectivity={0.85}
          ior={1.45}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* ── BACK FACE ────────────────────────────────────────── */}
      <mesh geometry={backGeometry}>
        <meshPhysicalMaterial
          map={backTexture}
          clearcoat={1}
          clearcoatRoughness={0.08}
          roughness={0.2}
          metalness={0}
          reflectivity={0.85}
          ior={1.45}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* ── Clip & clamp (unchanged) ───────────────────────── */}
      <mesh geometry={clipGeometry}>
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={1}
          roughness={0.05}
          clearcoat={1}
          envMapIntensity={3}
        />
      </mesh>
      <mesh geometry={clampGeometry}>
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={1}
          roughness={0.05}
          clearcoat={1}
          envMapIntensity={3}
        />
      </mesh>
    </group>
  );
}
