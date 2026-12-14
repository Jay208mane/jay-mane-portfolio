import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';

function isWebGLSupported() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function ThreeDBackground() {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (!isWebGLSupported()) {
      setWebglReady(false);
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = isMobile ? 16 : 13;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Neon cyan & purple ambient lighting
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.55);
    scene.add(ambientLight);

    const cyanLight = new THREE.PointLight(0x00d4ff, 42, 40);
    cyanLight.position.set(-7, 5, 6);
    scene.add(cyanLight);

    const purpleLight = new THREE.PointLight(0x8b5cf6, 44, 40);
    purpleLight.position.set(7, -4, 5);
    scene.add(purpleLight);

    const disposables = [];
    const floatingObjects = [];

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Wireframe geometric structures
    const icoGeo = new THREE.IcosahedronGeometry(isMobile ? 2.0 : 2.6, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    icoMesh.position.set(isMobile ? 2.2 : 5.2, isMobile ? 2.5 : 1.8, -3);
    rootGroup.add(icoMesh);
    floatingObjects.push({
      mesh: icoMesh,
      basePos: icoMesh.position.clone(),
      speed: 0.45,
      rotSpeed: { x: 0.0022, y: 0.003 },
      floatAmp: 0.45,
    });
    disposables.push(icoGeo, icoMat);

    const octGeo = new THREE.OctahedronGeometry(isMobile ? 1.4 : 1.9, 0);
    const octMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const octMesh = new THREE.Mesh(octGeo, octMat);
    octMesh.position.set(isMobile ? -2.2 : -5.4, isMobile ? -2.8 : -1.8, -2.5);
    rootGroup.add(octMesh);
    floatingObjects.push({
      mesh: octMesh,
      basePos: octMesh.position.clone(),
      speed: 0.55,
      rotSpeed: { x: -0.0025, y: 0.002 },
      floatAmp: 0.35,
    });
    disposables.push(octGeo, octMat);

    if (!isMobile) {
      const torusGeo = new THREE.TorusKnotGeometry(1.15, 0.28, 72, 12);
      const torusMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.11,
      });
      const torusMesh = new THREE.Mesh(torusGeo, torusMat);
      torusMesh.position.set(-4.2, 3.6, -5.5);
      rootGroup.add(torusMesh);
      floatingObjects.push({
        mesh: torusMesh,
        basePos: torusMesh.position.clone(),
        speed: 0.38,
        rotSpeed: { x: 0.0018, y: -0.0024 },
        floatAmp: 0.4,
      });
      disposables.push(torusGeo, torusMat);
    }

    // Floating lit 3D spheres across depth layers
    const sphereGeo = new THREE.SphereGeometry(0.45, 24, 24);
    disposables.push(sphereGeo);

    const sphereSpecs = isMobile
      ? [
          { pos: [-2.8, 3.2, -2], scale: 0.75, color: 0x00d4ff },
          { pos: [2.6, -3.1, -3], scale: 0.9, color: 0x8b5cf6 },
        ]
      : [
          { pos: [-6.5, 2.2, -1.5], scale: 0.95, color: 0x00d4ff },
          { pos: [6.4, -2.4, -2.2], scale: 1.15, color: 0x8b5cf6 },
          { pos: [2.2, 4.1, -4.5], scale: 0.65, color: 0x00d4ff },
          { pos: [-2.6, -3.7, -4.0], scale: 0.78, color: 0x8b5cf6 },
        ];

    sphereSpecs.forEach((spec, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.75,
        transparent: true,
        opacity: 0.78,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(...spec.pos);
      mesh.scale.setScalar(spec.scale);
      rootGroup.add(mesh);
      floatingObjects.push({
        mesh,
        basePos: mesh.position.clone(),
        speed: 0.5 + idx * 0.14,
        rotSpeed: { x: 0.001, y: 0.0015 },
        floatAmp: 0.32,
      });
      disposables.push(mat);
    });

    // Depth-layered glowing particles
    const particleCount = isMobile ? 180 : 420;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cyanColor = new THREE.Color(0x00d4ff);
    const purpleColor = new THREE.Color(0x8b5cf6);

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 28;
      positions[i3 + 1] = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = (Math.random() - 0.5) * 16 - 2;

      const mix = cyanColor.clone().lerp(purpleColor, Math.random());
      colors[i3] = mix.r;
      colors[i3 + 1] = mix.g;
      colors[i3 + 2] = mix.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.075 : 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particles);
    disposables.push(particleGeo, particleMat);

    // Mouse parallax state
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };

    const handlePointerMove = (event) => {
      if (prefersReducedMotion) return;
      targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    let animationFrameId = null;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.04;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.04;

      camera.position.x = currentMouse.x * 0.9;
      camera.position.y = currentMouse.y * 0.6;
      camera.lookAt(0, 0, -2);

      if (!prefersReducedMotion) {
        floatingObjects.forEach((item, index) => {
          item.mesh.rotation.x += item.rotSpeed.x;
          item.mesh.rotation.y += item.rotSpeed.y;
          item.mesh.position.y =
            item.basePos.y + Math.sin(elapsed * item.speed + index) * item.floatAmp;
        });

        particles.rotation.y = elapsed * 0.018 + currentMouse.x * 0.08;
        particles.rotation.x = currentMouse.y * 0.05;
        rootGroup.rotation.y = currentMouse.x * 0.06;
        rootGroup.rotation.x = -currentMouse.y * 0.04;
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((item) => item.dispose?.());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion]);

  if (!webglReady) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#070B14]"
      >
        <div className="absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-[#00D4FF]/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-[460px] w-[460px] rounded-full bg-[#8B5CF6]/12 blur-[130px]" />
        <div className="cyber-grid absolute inset-0 opacity-60" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,212,255,0.08),transparent_42%),radial-gradient(circle_at_80%_75%,rgba(139,92,246,0.1),transparent_45%)]" />
      <div className="cyber-grid absolute inset-0 opacity-50" />
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  );
}
