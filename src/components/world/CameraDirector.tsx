import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import {
  STATIONS,
  getCameraPose,
  getFocusPose,
  CameraPose,
} from '../../world/journey';

const _lookMat = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();
const _rollQuat = new THREE.Quaternion();
const _zAxis = new THREE.Vector3(0, 0, 1);
const _up = new THREE.Vector3(0, 1, 0);

export const CameraDirector: React.FC = () => {
  const { camera, scene } = useThree();
  const isFinePointerRef = useRef(true);

  const pathPoseRef = useRef<CameraPose>({
    pos: new THREE.Vector3(0, 1.9, 41),
    target: new THREE.Vector3(0, 2.2, 0),
    fov: 36,
    roll: 0,
  });
  const focusPoseRef = useRef<CameraPose>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: 36,
    roll: 0,
  });
  const finalPosRef = useRef(new THREE.Vector3(0, 1.9, 41));
  const finalTargetRef = useRef(new THREE.Vector3(0, 2.2, 0));
  const parallaxRef = useRef(new THREE.Vector2(0, 0));
  const initializedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      isFinePointerRef.current = window.matchMedia('(pointer: fine)').matches;
    }
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const cam = camera as THREE.PerspectiveCamera;

    if (world.reduced) {
      const st =
        STATIONS.find((s) => s.id === world.station) ?? STATIONS[0];
      const p = st.rest;
      getCameraPose(p, pathPoseRef.current, world.isMobile);

      if (world.focus.active && world.focus.index >= 0) {
        getFocusPose(world.focus.index, focusPoseRef.current, world.isMobile);
        cam.position.copy(focusPoseRef.current.pos);
        finalTargetRef.current.copy(focusPoseRef.current.target);
        if (Math.abs(cam.fov - focusPoseRef.current.fov) > 0.05) {
          cam.fov = focusPoseRef.current.fov;
          cam.updateProjectionMatrix();
        }
      } else {
        cam.position.copy(pathPoseRef.current.pos);
        finalTargetRef.current.copy(pathPoseRef.current.target);
        if (Math.abs(cam.fov - pathPoseRef.current.fov) > 0.05) {
          cam.fov = pathPoseRef.current.fov;
          cam.updateProjectionMatrix();
        }
      }
      cam.lookAt(finalTargetRef.current);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.far = p > 0.95 ? 185 : 125;
      }
      return;
    }

    // Damp focus blend
    const targetBlend = world.focus.active && world.focus.index >= 0 ? 1 : 0;
    world.focus.blend = THREE.MathUtils.damp(
      world.focus.blend,
      targetBlend,
      4,
      dt
    );

    const pathPose = getCameraPose(
      world.progress,
      pathPoseRef.current,
      world.isMobile
    );

    let desiredPos = pathPose.pos;
    let desiredTarget = pathPose.target;
    let desiredFov = pathPose.fov;

    if (world.focus.blend > 0.001 && world.focus.index >= 0) {
      const focusPose = getFocusPose(
        world.focus.index,
        focusPoseRef.current,
        world.isMobile
      );
      finalPosRef.current
        .copy(pathPose.pos)
        .lerp(focusPose.pos, world.focus.blend);
      finalTargetRef.current
        .copy(pathPose.target)
        .lerp(focusPose.target, world.focus.blend);
      desiredPos = finalPosRef.current;
      desiredTarget = finalTargetRef.current;
      desiredFov = THREE.MathUtils.lerp(
        pathPose.fov,
        focusPose.fov,
        world.focus.blend
      );
    }

    // Fine pointer parallax when not focused
    const allowParallax =
      isFinePointerRef.current && !world.focus.active && world.focus.blend < 0.05;
    const targetPx = allowParallax ? state.pointer.x * 0.35 : 0;
    const targetPy = allowParallax ? state.pointer.y * 0.2 : 0;
    parallaxRef.current.x = THREE.MathUtils.damp(
      parallaxRef.current.x,
      targetPx,
      5,
      dt
    );
    parallaxRef.current.y = THREE.MathUtils.damp(
      parallaxRef.current.y,
      targetPy,
      5,
      dt
    );

    const largeJump = initializedRef.current && cam.position.distanceTo(desiredPos) > 24;

    if (!initializedRef.current || largeJump) {
      cam.position.copy(desiredPos);
      finalTargetRef.current.copy(desiredTarget);
      cam.lookAt(desiredTarget);
      cam.fov = desiredFov;
      cam.updateProjectionMatrix();
      initializedRef.current = true;
    } else {
      cam.position.x = THREE.MathUtils.damp(
        cam.position.x,
        desiredPos.x + parallaxRef.current.x,
        8,
        dt
      );
      cam.position.y = THREE.MathUtils.damp(
        cam.position.y,
        desiredPos.y + parallaxRef.current.y,
        8,
        dt
      );
      cam.position.z = THREE.MathUtils.damp(
        cam.position.z,
        desiredPos.z,
        8,
        dt
      );

      // Smooth quaternion orientation interpolation with subtle banking roll
      const lookX = THREE.MathUtils.damp(
        finalTargetRef.current.x,
        desiredTarget.x,
        9,
        dt
      );
      const lookY = THREE.MathUtils.damp(
        finalTargetRef.current.y,
        desiredTarget.y,
        9,
        dt
      );
      const lookZ = THREE.MathUtils.damp(
        finalTargetRef.current.z,
        desiredTarget.z,
        9,
        dt
      );
      finalTargetRef.current.set(lookX, lookY, lookZ);

      _lookMat.lookAt(cam.position, finalTargetRef.current, _up);
      _targetQuat.setFromRotationMatrix(_lookMat);
      const desiredRoll =
        world.focus.blend > 0.05 ? 0 : pathPose.roll ?? 0;
      _rollQuat.setFromAxisAngle(_zAxis, desiredRoll);
      _targetQuat.multiply(_rollQuat);
      cam.quaternion.slerp(_targetQuat, 1 - Math.exp(-10 * dt));

      const nextFov = THREE.MathUtils.damp(cam.fov, desiredFov, 7, dt);
      if (Math.abs(nextFov - cam.fov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }
    }

    if (scene.fog instanceof THREE.Fog) {
      const targetFar = world.progress > 0.95 ? 185 : 125;
      scene.fog.far = THREE.MathUtils.damp(scene.fog.far, targetFar, 4, dt);
    }
  });

  return null;
};
