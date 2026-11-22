import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StoryState } from '../../types';

interface CameraRigProps {
  storyRef: React.MutableRefObject<StoryState>;
  isReducedMotion: boolean;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  storyRef,
  isReducedMotion,
}) => {
  const targetVec = useRef(new THREE.Vector3(0, 0, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 0.35, 5.2));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state, delta) => {
    const story = storyRef.current;
    const damp = isReducedMotion ? 1 : Math.min(1, delta * 4.5);

    desiredPos.current.set(
      story.cameraPos[0],
      story.cameraPos[1],
      story.cameraPos[2]
    );

    if (!isReducedMotion) {
      // Subtle organic camera breathing + pointer parallax
      desiredPos.current.x += state.pointer.x * 0.18;
      desiredPos.current.y += state.pointer.y * 0.12;
    }

    desiredTarget.current.set(
      story.cameraTarget[0],
      story.cameraTarget[1],
      story.cameraTarget[2]
    );

    state.camera.position.lerp(desiredPos.current, damp);
    targetVec.current.lerp(desiredTarget.current, damp);
    state.camera.lookAt(targetVec.current);
  });

  return null;
};
