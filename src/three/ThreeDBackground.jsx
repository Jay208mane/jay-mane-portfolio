import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';

function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftware: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftware };
  } catch {
    return { supported: false, isSoftware: true };
  }
}

const WAVE_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;

  varying float vElevation;
  varying vec2 vUv;
  varying float vFogDepth;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * 0.24 + uTime * 0.38) * cos(pos.y * 0.22 + uTime * 0.24) * 1.15;
    float wave2 = sin(pos.x * 0.52 - pos.y * 0.36 + uTime * 0.52) * 0.38;
    float ridge = cos((pos.x + pos.y) * 0.16 - uScroll * 1.6) * 0.55;

    // Gentle cursor ripple in plane space
    vec2 mousePlane = uMouse * vec2(12.0, 9.0);
    float dist = length(pos.xy - mousePlane);
    float ripple = exp(-dist * 0.26) * sin(dist * 1.35 - uTime * 2.2) * 0.68;

    float elevation = wave1 + wave2 + ridge + ripple;
    pos.z += elevation;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vElevation = elevation;
    vFogDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const WAVE_FRAGMENT_SHADER = `
  uniform vec3 uObsidian;
  uniform vec3 uSlate;
  uniform vec3 uGold;
  uniform float uTime;

  varying float vElevation;
  varying vec2 vUv;
  varying float vFogDepth;

  void main() {
    // Normalize elevation for smooth shading & contour lines
    float h = smoothstep(-2.0, 2.0, vElevation);
    vec3 base = mix(uObsidian, uSlate, h * 0.85);

    // Fine architectural topographic contour lines
    float contourCoord = vElevation * 3.2;
    float contour = abs(fract(contourCoord - 0.5) - 0.5);
    float lineWidth = 0.036;
    float line = 1.0 - smoothstep(0.0, lineWidth, contour);

    // Subtle secondary elevation glint only on higher crests
    float crestMask = smoothstep(0.28, 0.92, h);
    float shimmer = 0.65 + 0.35 * sin(vUv.x * 8.0 + uTime * 0.35);

    vec3 color = mix(base, uGold, line * (0.14 + crestMask * 0.42 * shimmer));

    // Radial edge fade so mesh melts seamlessly into #09090B canvas
    vec2 centered = vUv * 2.0 - 1.0;
    float edgeFade = 1.0 - smoothstep(0.32, 0.98, length(centered));
    float fogFade = 1.0 - smoothstep(10.0, 32.0, vFogDepth);

    float alpha = (0.28 + line * 0.58) * edgeFade * fogFade;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.85));
  }
`;

const DUST_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.25 + aPhase) * 0.45;
    pos.x += cos(uTime * 0.18 + aPhase * 1.3) * 0.28;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
    vAlpha = 0.25 + 0.55 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase * 2.0));
  }
`;

const DUST_FRAGMENT_SHADER = `
  uniform vec3 uGold;
  varying float vAlpha;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(uGold, soft * vAlpha * 0.65);
  }
`;

export default function ThreeDBackground() {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const { supported, isSoftware } = detectSoftwareWebGL();
    if (!supported) {
      setWebglAvailable(false);
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftware && !isMobile,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglAvailable(false);
      return undefined;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const pixelRatio = isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x09090b, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.045);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );
    camera.position.set(0, 6.4, 15.5);
    camera.lookAt(0, -1.2, 0);

    // 1. Sculptural Obsidian Topographic Wave Plane (custom GLSL)
    const segments = isMobile ? 56 : 112;
    const planeGeo = new THREE.PlaneGeometry(36, 28, segments, segments);
    const waveUniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uObsidian: { value: new THREE.Color('#09090B') },
      uSlate: { value: new THREE.Color('#1B1A17') },
      uGold: { value: new THREE.Color('#F59E0B') },
    };

    const planeMat = new THREE.ShaderMaterial({
      uniforms: waveUniforms,
      vertexShader: WAVE_VERTEX_SHADER,
      fragmentShader: WAVE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    const waveMesh = new THREE.Mesh(planeGeo, planeMat);
    waveMesh.rotation.x = -Math.PI * 0.44;
    waveMesh.position.set(0, -3.2, -2);
    scene.add(waveMesh);

    // 2. Soft golden bokeh dust motes
    const dustCount = isMobile ? 70 : 140;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSizes = new Float32Array(dustCount);
    const dustPhases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i += 1) {
      const i3 = i * 3;
      dustPositions[i3] = (Math.random() - 0.5) * 28;
      dustPositions[i3 + 1] = (Math.random() - 0.5) * 14 + 1;
      dustPositions[i3 + 2] = (Math.random() - 0.5) * 18 - 1;
      dustSizes[i] = 1.6 + Math.random() * 3.4;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhases, 1));

    const dustUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uGold: { value: new THREE.Color('#FBBF24') },
    };

    const dustMat = new THREE.ShaderMaterial({
      uniforms: dustUniforms,
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Pre-allocated state (zero GC in loop)
    const targetMouse = new THREE.Vector2(0, 0);
    const smoothMouse = new THREE.Vector2(0, 0);
    let targetScroll = 0;
    let smoothScroll = 0;

    const handlePointerMove = (event) => {
      if (prefersReducedMotion) return;
      targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    handleScroll();

    if (!isSoftware) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb) => {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const damp = 1 - Math.exp(-3.2 * delta);
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * damp;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * damp;
      smoothScroll += (targetScroll - smoothScroll) * damp;

      waveUniforms.uTime.value = prefersReducedMotion ? 1.5 : elapsed;
      waveUniforms.uMouse.value.copy(smoothMouse);
      waveUniforms.uScroll.value = smoothScroll;
      dustUniforms.uTime.value = prefersReducedMotion ? 1.5 : elapsed;

      // Subtle architectural camera glide with scroll & pointer
      camera.position.x = smoothMouse.x * 1.4 + Math.sin(smoothScroll * Math.PI) * 1.2;
      camera.position.y = 6.4 - smoothScroll * 2.1 + smoothMouse.y * 0.45;
      camera.position.z = 15.5 - smoothScroll * 2.8;
      camera.lookAt(0, -1.2 - smoothScroll * 0.6, -2);

      dustPoints.rotation.y = smoothScroll * 0.35 + (prefersReducedMotion ? 0 : elapsed * 0.012);

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        if (isSoftware) afterDraw(tick);
        else frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      planeGeo.dispose();
      planeMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#09090B]">
      {webglAvailable ? (
        <div ref={containerRef} className="absolute inset-0" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(245,158,11,0.08),transparent_55%)]" />
      )}
      {/* Subtle architectural vignette & grain overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(9,9,11,0.72)_100%)]" />
      <div className="film-grain absolute inset-0 opacity-[0.032]" />
    </div>
  );
}
