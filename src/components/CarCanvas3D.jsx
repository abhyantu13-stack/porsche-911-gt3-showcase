import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { playEngineRev } from '../utils/engineSound';
import {
  createCarbonTexture,
  createBrakeRotorTexture,
  buildGT3SwanNeckWing,
  buildGT3BrakeDiscs,
} from '../utils/gt3Parts';
import { Camera, Volume2, Eye, Activity, Sparkles, RotateCcw, Compass, Wind, Check, Lightbulb, MapPin, X, ChevronRight } from 'lucide-react';

// Interactive 3D engineering hotspots pinned directly onto the Porsche 911 GT3 RS
const HOTSPOTS = [
  {
    id: 'wing',
    num: 1,
    title: 'Swan-Neck Rear Wing',
    tag: 'ACTIVE AERO',
    preset: 'aero',
    pos: [0, 1.18, -1.96],
    statLabel: 'DOWNFORCE',
    detail: 'Top-mounted carbon-fiber airfoil tracks cursor angle in real time for DRS vs high-downforce balance.',
  },
  {
    id: 'brakes',
    num: 2,
    title: 'PCCB Ceramic Brakes',
    tag: 'STOPPING POWER',
    preset: 'brakes',
    pos: [-0.94, 0.38, 1.24],
    statLabel: '408 MM ROTORS',
    detail: 'Cross-drilled carbon-ceramic discs paired with fixed monobloc calipers matched to your active trim.',
  },
  {
    id: 'engine',
    num: 3,
    title: '4.0L Flat-Six Boxer',
    tag: 'POWERTRAIN',
    preset: 'engine',
    pos: [0, 0.88, -1.25],
    statLabel: '525 HP / 9K RPM',
    detail: 'Naturally aspirated motorsport flat-six with individual throttle bodies and titanium connecting rods.',
  },
  {
    id: 'splitter',
    num: 4,
    title: 'Front Splitter & Axle',
    tag: 'CHASSIS',
    preset: 'front',
    pos: [0, 0.34, 2.18],
    statLabel: 'DOUBLE WISHBONE',
    detail: 'Race-bred front suspension geometry with sculpted splitter vents channeling air smoothly under the floor.',
  },
];

// Smooth camera keyframes in spherical coordinates around the grounded car
// Azimuth 0 = front (+Z), +PI/2 = driver side (+X), PI = rear (-Z), -PI/2 = passenger side (-X)
const CAMERA_PRESETS = {
  hero:   { azimuth: -0.58, elevation: 0.17, radius: 7.4, lookAt: [0, 0.56, 0] },
  aero:   { azimuth: -2.42, elevation: 0.25, radius: 6.2, lookAt: [0, 0.64, -0.35] },
  engine: { azimuth: Math.PI, elevation: 0.40, radius: 5.6, lookAt: [0, 0.60, -0.6] },
  side:   { azimuth: Math.PI / 2, elevation: 0.11, radius: 6.9, lookAt: [0, 0.56, 0] },
  front:  { azimuth: 0.0, elevation: 0.15, radius: 5.9, lookAt: [0, 0.54, 0.15] },
  brakes: { azimuth: -1.28, elevation: 0.14, radius: 4.9, lookAt: [-0.45, 0.40, 1.15] },
  aerial: { azimuth: -0.78, elevation: 0.56, radius: 7.9, lookAt: [0, 0.35, 0] },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function smoothStep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function sampleScrollCamera(p) {
  // Continuous monotonic 360° orbit arc around the car (no sudden direction flips!)
  const stops = [
    { at: 0.00, ...CAMERA_PRESETS.hero },   // -0.58 rad (front-left 3/4)
    { at: 0.12, ...CAMERA_PRESETS.hero },   // -0.58 rad
    { at: 0.28, ...CAMERA_PRESETS.aero },   // -2.42 rad (rear-left 3/4 wing showcase)
    { at: 0.44, ...CAMERA_PRESETS.engine }, //  3.14 rad (rear straight-on)
    { at: 0.62, ...CAMERA_PRESETS.side },   // +1.57 rad (driver side profile)
    { at: 0.80, ...CAMERA_PRESETS.front },  //  0.00 rad (front straight-on)
    { at: 1.00, ...CAMERA_PRESETS.aerial }, // -0.78 rad (elevated 3/4 departure)
  ];

  const clamped = Math.max(0, Math.min(1, p));
  for (let i = 0; i < stops.length - 1; i++) {
    const s0 = stops[i];
    const s1 = stops[i + 1];
    if (clamped >= s0.at && clamped <= s1.at) {
      const t = smoothStep(s0.at, s1.at, clamped);
      return {
        azimuth: lerpAngle(s0.azimuth, s1.azimuth, t),
        elevation: lerp(s0.elevation, s1.elevation, t),
        radius: lerp(s0.radius, s1.radius, t),
        lookAt: [
          lerp(s0.lookAt[0], s1.lookAt[0], t),
          lerp(s0.lookAt[1], s1.lookAt[1], t),
          lerp(s0.lookAt[2], s1.lookAt[2], t),
        ],
      };
    }
  }
  return CAMERA_PRESETS.hero;
}

function getPaintConfig(hexColor) {
  const c = hexColor.toLowerCase();
  if (c === '#1c1e20') {
    // Satin Black — velvety anodized sheen with subtle edge highlights
    return { metalness: 0.42, roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.24, envMapIntensity: 1.35 };
  }
  if (c === '#b2b7bb') {
    // GT Silver Metallic — liquid-metal Porsche showroom flake
    return { metalness: 0.90, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.65 };
  }
  if (c === '#f2f4f5') {
    // Carrera White — rich two-stage pearl dielectric clearcoat so softbox strips carve every curve
    return { metalness: 0.10, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.025, envMapIntensity: 1.40 };
  }
  // Guards Red, Shark Blue, Racing Yellow, Python Green — deep wet-look motorsport clearcoat
  return { metalness: 0.22, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.025, envMapIntensity: 1.50 };
}

/**
 * Procedural automotive photo-studio softbox environment baked via PMREM.
 * Uses a dark horizon band + HDR-bright overhead & flank LED strips so
 * clearcoat bodywork, smoked glass, and forged wheels show crisp showroom reflections.
 */
function buildShowroomEnvironment(pmremGenerator) {
  const studio = new THREE.Scene();
  const disposables = [];

  // Smooth studio backdrop sphere (cool bright zenith -> crisp dark horizon -> soft floor bounce)
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 4;
  bgCanvas.height = 256;
  const bCtx = bgCanvas.getContext('2d');
  const grad = bCtx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#c8d2de'); // soft skylight zenith
  grad.addColorStop(0.32, '#8b96a3');
  grad.addColorStop(0.47, '#1b2026'); // dark negative-fill horizon carves fender creases!
  grad.addColorStop(0.54, '#242a32');
  grad.addColorStop(0.68, '#5f6770'); // grounded light floor bounce
  grad.addColorStop(1.0, '#9aa2ab');
  bCtx.fillStyle = grad;
  bCtx.fillRect(0, 0, 4, 256);
  const bgTex = new THREE.CanvasTexture(bgCanvas);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(bgTex);

  const domeGeo = new THREE.SphereGeometry(28, 32, 24);
  const domeMat = new THREE.MeshBasicMaterial({ map: bgTex, side: THREE.BackSide, toneMapped: false });
  disposables.push(domeGeo, domeMat);
  studio.add(new THREE.Mesh(domeGeo, domeMat));

  const addSoftbox = (w, h, pos, rot, colorHex, intensity) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    studio.add(mesh);
    disposables.push(geo, mat);
  };

  // Overhead main softbox canopy (wraps smoothly across roof, hood & decklid)
  addSoftbox(5.5, 16, [0, 10.5, 0], [Math.PI / 2, 0, 0], '#f8fbff', 3.4);
  // Twin slender angled shoulder strips for iconic 911 rear-haunch specular ribbons
  addSoftbox(1.3, 18, [5.6, 8.2, 0], [Math.PI / 2, 0.52, 0], '#ffffff', 4.0);
  addSoftbox(1.3, 18, [-5.6, 8.2, 0], [Math.PI / 2, -0.52, 0], '#e8f1ff', 3.6);
  // Crisp side horizon reflection strips (sculpts door creases & wheel arches)
  addSoftbox(18, 1.35, [11.5, 3.3, 0], [0, -Math.PI / 2, 0], '#ffffff', 3.0);
  addSoftbox(18, 1.25, [-11.5, 3.1, 0], [0, Math.PI / 2, 0], '#dce9f9', 2.6);
  // Front specular bar illuminating headlights & hood crest
  addSoftbox(12, 2.2, [0, 4.4, 12.0], [0.22, Math.PI, 0], '#fffdf8', 2.8);
  // Subtle warm-white rear edge strip separating wing & tail silhouette
  addSoftbox(10, 1.6, [0, 3.8, -12.0], [-0.2, 0, 0], '#ffeede', 2.5);
  // Dark negative-fill cards low on flanks for deep obsidian rocker reflections
  addSoftbox(16, 2.8, [9.0, 1.1, 0], [0, -Math.PI / 2, 0], '#0a0c0e', 1.0);
  addSoftbox(16, 2.8, [-9.0, 1.1, 0], [0, Math.PI / 2, 0], '#0a0c0e', 1.0);

  const envTarget = pmremGenerator.fromScene(studio, 0.02);
  disposables.forEach((d) => d.dispose());
  return envTarget;
}

/**
 * Subtle procedural micro-grain rubber texture for realistic tire sidewalls & tread sheen.
 */
function createTireTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#181a1d';
  ctx.fillRect(0, 0, size, size);

  // Fine molded rubber grain noise
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 18 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle fine tread-channel ribs
  ctx.fillStyle = 'rgba(8, 9, 10, 0.55)';
  for (let y = 0; y < size; y += 28) {
    ctx.fillRect(0, y, size, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

function createSmokeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(235, 238, 242, 0.55)');
  grad.addColorStop(0.45, 'rgba(215, 220, 226, 0.28)');
  grad.addColorStop(1.0, 'rgba(200, 206, 212, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createFlowStreakTexture() {
  const w = 256;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Two crisp rushing streak pulses per tile (tail fades smoothly -> bright luminous head)
  const drawStreak = (startX, len) => {
    const grad = ctx.createLinearGradient(startX, 0, startX + len, 0);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.76, 'rgba(255,255,255,0.88)');
    grad.addColorStop(0.92, 'rgba(255,255,255,1.0)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(startX, 0, len, h);
  };
  drawStreak(6, 108);
  drawStreak(138, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;
  return tex;
}

function createStudioGridTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Subtle architectural grid lines
  const step = size / 32;
  ctx.strokeStyle = 'rgba(25, 25, 25, 0.14)';
  ctx.lineWidth = 1.5;

  for (let i = 0; i <= 32; i++) {
    const pos = i * step;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  // Concentric calibration rings
  ctx.strokeStyle = 'rgba(25, 25, 25, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 8]);
  [size * 0.22, size * 0.36].forEach((r) => {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Smooth radial edge fade so the grid melts cleanly into the white studio
  ctx.globalCompositeOperation = 'destination-in';
  const fade = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.49);
  fade.addColorStop(0.0, 'rgba(0, 0, 0, 1)');
  fade.addColorStop(0.55, 'rgba(0, 0, 0, 0.75)');
  fade.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export default function CarCanvas3D({
  activeTheme,
  activeColor,
  resolvedTheme,
  scanMode,
  setScanMode,
  scrollProgress,
  manualCamView,
  setManualCamView,
  driftTrigger = 0,
  onReplayDrift,
  introReady = true,
  onModelLoaded,
  onLoadProgress,
}) {
  const mountRef = useRef(null);
  const paintMaterialRef = useRef(null);
  const accentMaterialRef = useRef(null);
  const rimLightRef = useRef(null);
  const scanMatsRef = useRef([]);
  const [revActive, setRevActive] = useState(false);
  const [loadStatus, setLoadStatus] = useState('loading');
  const [hasDragged, setHasDragged] = useState(false);
  const [aeroFlow, setAeroFlow] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [isDriftingUi, setIsDriftingUi] = useState(false);
  const [scanHud, setScanHud] = useState({ pct: 0, zone: 'FRONT SPLITTER', checked: 0 });

  const aeroFlowRef = useRef(aeroFlow);
  const lightsOnRef = useRef(lightsOn);
  const showHotspotsRef = useRef(showHotspots);
  const hotspotBtnRefs = useRef([]);
  const revBarFillRef = useRef(null);
  const revRpmTextRef = useRef(null);
  useEffect(() => {
    aeroFlowRef.current = aeroFlow;
  }, [aeroFlow]);
  useEffect(() => {
    lightsOnRef.current = lightsOn;
  }, [lightsOn]);
  useEffect(() => {
    showHotspotsRef.current = showHotspots;
  }, [showHotspots]);

  const targetAccentColor = resolvedTheme?.accent || (activeTheme === 'green' ? '#70B82D' : '#D5001C');
  const targetAccentFg = resolvedTheme?.accentFg || '#FFFFFF';
  const targetCaliperColor = resolvedTheme?.caliper || targetAccentColor;
  const targetFogColor = resolvedTheme?.sceneFog || '#FDFDFD';

  // Mutable refs so the requestAnimationFrame loop NEVER suffers stale closures
  const scanModeRef = useRef(scanMode);
  const activeColorRef = useRef(activeColor);
  const activeThemeRef = useRef(activeTheme);
  const targetAccentRef = useRef(new THREE.Color(targetAccentColor));
  const targetCaliperRef = useRef(new THREE.Color(targetCaliperColor));
  const targetFogRef = useRef(new THREE.Color(targetFogColor));
  const scrollProgressRef = useRef(scrollProgress || 0);
  const manualCamViewRef = useRef(manualCamView);
  const revTimerRef = useRef(0);

  // Drift animation state
  const isDriftingRef = useRef(true);
  const driftProgressRef = useRef(0);
  const introReadyRef = useRef(introReady);

  useEffect(() => {
    introReadyRef.current = introReady;
  }, [introReady]);

  // Mouse parallax + smooth 360° orbit drag offset
  const mousePosRef = useRef({ x: 0, y: 0 });
  const dragOffsetRef = useRef({ azimuth: 0, elevation: 0 });
  const isDraggingRef = useRef(false);

  // Current smooth spherical camera state
  const camStateRef = useRef({
    azimuth: CAMERA_PRESETS.hero.azimuth,
    elevation: CAMERA_PRESETS.hero.elevation,
    radius: CAMERA_PRESETS.hero.radius,
    lookAt: new THREE.Vector3(...CAMERA_PRESETS.hero.lookAt),
  });

  const themeAccentHex = targetAccentColor;

  // Keep refs in sync with latest React props
  const onModelLoadedRef = useRef(onModelLoaded);
  const onLoadProgressRef = useRef(onLoadProgress);
  useEffect(() => {
    onModelLoadedRef.current = onModelLoaded;
    onLoadProgressRef.current = onLoadProgress;
  }, [onModelLoaded, onLoadProgress]);

  useEffect(() => {
    scanModeRef.current = scanMode;
  }, [scanMode]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress || 0;
    // Cancel active drift if user scrolls far away from hero
    if (isDriftingRef.current && (scrollProgress || 0) > 0.12) {
      isDriftingRef.current = false;
      driftProgressRef.current = 1;
    }
    // Auto-close hotspot detail card as soon as user leaves the Hero section
    if ((scrollProgress || 0) >= 0.055 && activeHotspotId !== null) {
      setActiveHotspotId(null);
    }
  }, [scrollProgress, activeHotspotId]);

  useEffect(() => {
    manualCamViewRef.current = manualCamView;
    if (manualCamView && manualCamView !== 'hero' && isDriftingRef.current) {
      isDriftingRef.current = false;
      driftProgressRef.current = 1;
    }
    dragOffsetRef.current = { azimuth: 0, elevation: 0 };
  }, [manualCamView]);

  // Replay drift entrance whenever driftTrigger increments — immediately clears Aero & Scan!
  useEffect(() => {
    if (driftTrigger > 0) {
      setAeroFlow(false);
      aeroFlowRef.current = false;
      setActiveHotspotId(null);
      setIsDriftingUi(true);
      isDriftingRef.current = true;
      driftProgressRef.current = 0;
      dragOffsetRef.current = { azimuth: 0, elevation: 0 };
    }
  }, [driftTrigger]);

  // Sync car body paint color & physical finish properties
  useEffect(() => {
    activeColorRef.current = activeColor;
    const mat = paintMaterialRef.current;
    if (!mat) return;
    const cfg = getPaintConfig(activeColor);
    mat.color.set(activeColor);
    mat.metalness = cfg.metalness;
    mat.roughness = cfg.roughness;
    mat.clearcoat = cfg.clearcoat;
    mat.clearcoatRoughness = cfg.clearcoatRoughness;
    mat.envMapIntensity = cfg.envMapIntensity;
    mat.needsUpdate = true;
  }, [activeColor]);

  // Sync resolved theme accent (calipers, rim light, LiDAR scanner, studio fog)
  useEffect(() => {
    activeThemeRef.current = activeTheme;
    targetAccentRef.current.set(targetAccentColor);
    targetCaliperRef.current.set(targetCaliperColor);
    targetFogRef.current.set(targetFogColor);
  }, [activeTheme, targetAccentColor, targetCaliperColor, targetFogColor]);

  // Main Three.js Scene Setup (mounts once; StrictMode safe)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xfdfdfD, 16, 38);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const initialCam = CAMERA_PRESETS.hero;
    camera.position.set(
      Math.sin(initialCam.azimuth) * Math.cos(initialCam.elevation) * initialCam.radius,
      Math.sin(initialCam.elevation) * initialCam.radius + initialCam.lookAt[1],
      Math.cos(initialCam.azimuth) * Math.cos(initialCam.elevation) * initialCam.radius
    );
    camera.lookAt(...initialCam.lookAt);

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    // 3. Custom Automotive Softbox Studio HDRI Reflections (far sharper than plain RoomEnvironment!)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const envTarget = buildShowroomEnvironment(pmremGenerator);
    scene.environment = envTarget.texture;

    // 4. Sculpted Studio Lighting Rig tuned for crisp highlights & deep grounded shadows
    const hemiLight = new THREE.HemisphereLight(0xf6f9fc, 0x9aa3ad, 0.58);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 2.55);
    keyLight.position.set(6, 11.5, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.018;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcfe2ff, 0.78);
    fillLight.position.set(-7.5, 5.2, 4.5);
    scene.add(fillLight);

    // Crisp front specular kicker so hood creases, crest & headlights sparkle realistically
    const specFill = new THREE.DirectionalLight(0xffffff, 0.72);
    specFill.position.set(1.5, 6.2, 10.5);
    scene.add(specFill);

    const accentHex = activeThemeRef.current === 'green' ? '#70B82D' : '#D5001C';
    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), 0.85);
    rimLight.position.set(-5, 4.2, -8.5);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    // 5. Refined Studio Floor (Radial-fade blueprint grid + real soft shadows)
    const gridTex = createStudioGridTexture();
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshBasicMaterial({
      map: gridTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.001;
    scene.add(floorMesh);

    const shadowGeo = new THREE.PlaneGeometry(24, 24);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.30 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 5b. Deep Grounded Contact Ambient Occlusion (AO) Shadow Blob + Soft Underglow + Calibration Rings
    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = 256;
    aoCanvas.height = 256;
    const aoCtx = aoCanvas.getContext('2d');
    const aoGrad = aoCtx.createRadialGradient(128, 128, 16, 128, 128, 122);
    aoGrad.addColorStop(0.0, 'rgba(6, 8, 12, 0.74)');
    aoGrad.addColorStop(0.38, 'rgba(10, 12, 16, 0.44)');
    aoGrad.addColorStop(0.72, 'rgba(12, 16, 20, 0.14)');
    aoGrad.addColorStop(1.0, 'rgba(12, 16, 20, 0.0)');
    aoCtx.fillStyle = aoGrad;
    aoCtx.fillRect(0, 0, 256, 256);
    const aoTex = new THREE.CanvasTexture(aoCanvas);

    const aoGeo = new THREE.PlaneGeometry(2.58, 5.05);
    const aoMat = new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: 0.80,
      depthWrite: false,
    });
    const aoShadowMesh = new THREE.Mesh(aoGeo, aoMat);
    aoShadowMesh.rotation.x = -Math.PI / 2;
    aoShadowMesh.position.y = 0.004;
    aoShadowMesh.visible = false; // Stay hidden until car.glb actually mounts!
    scene.add(aoShadowMesh);

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gCtx = glowCanvas.getContext('2d');
    const gGrad = gCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
    gGrad.addColorStop(0.0, 'rgba(255,255,255,0.55)');
    gGrad.addColorStop(0.45, 'rgba(255,255,255,0.22)');
    gGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    gCtx.fillStyle = gGrad;
    gCtx.fillRect(0, 0, 256, 256);
    const underglowTex = new THREE.CanvasTexture(glowCanvas);

    const underglowMat = new THREE.MeshBasicMaterial({
      map: underglowTex,
      color: new THREE.Color(accentHex),
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const underglowGeo = new THREE.PlaneGeometry(4.4, 6.2);
    const underglowMesh = new THREE.Mesh(underglowGeo, underglowMat);
    underglowMesh.rotation.x = -Math.PI / 2;
    underglowMesh.position.y = 0.009;
    underglowMesh.visible = false; // Stay hidden until car.glb actually mounts!
    scene.add(underglowMesh);

    const ringOuterGeo = new THREE.RingGeometry(2.85, 2.885, 96, 1, 0, Math.PI * 1.4);
    const ringOuterMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentHex),
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringOuter = new THREE.Mesh(ringOuterGeo, ringOuterMat);
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.y = 0.005;
    scene.add(ringOuter);

    const ringInnerGeo = new THREE.RingGeometry(2.42, 2.445, 72, 1, 0.8, Math.PI * 0.9);
    const ringInnerMat = new THREE.MeshBasicMaterial({
      color: 0x24363f,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringInner = new THREE.Mesh(ringInnerGeo, ringInnerMat);
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.y = 0.005;
    scene.add(ringInner);

    // 5c. Delicate Floating 3D Studio Aero Micro-Particles (lighter count on mobile for 60fps!)
    const isNarrowMobile = window.innerWidth < 640;
    const particleCount = isNarrowMobile ? 42 : 68;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 9.5;
      pPositions[i * 3 + 1] = 0.25 + Math.random() * 2.4;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 9.5;
      pSpeeds[i] = 0.25 + Math.random() * 0.55;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: new THREE.Color(accentHex),
      size: 0.045,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const studioParticles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(studioParticles);

    // 5d. Upgraded 9-Ribbon Animated Wind-Tunnel Aero Simulation (scrolling flow streaks + wingtip vortices!)
    const aeroFlowTex = createFlowStreakTexture();
    const aeroGroup = new THREE.Group();
    aeroGroup.name = 'gt3_aero_streamlines';
    const aeroGeos = [];
    const aeroMats = [];
    const aeroPulses = [];
    const streamCurves = [];

    // 5 over-body streamlines flowing splitter -> hood -> roof -> swan-neck wing
    [-0.72, -0.36, 0, 0.36, 0.72].forEach((lx) => {
      const cf = 1 - Math.abs(lx) * 0.55;
      streamCurves.push({
        radius: 0.015,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(lx, 0.30, 3.25),
          new THREE.Vector3(lx, 0.56 + cf * 0.14, 1.95),
          new THREE.Vector3(lx, 1.04 + cf * 0.30, 0.65),
          new THREE.Vector3(lx, 1.25 + cf * 0.20, -0.25),
          new THREE.Vector3(lx, 1.04 + cf * 0.05, -1.25),
          new THREE.Vector3(lx, 1.18, -2.08),
          new THREE.Vector3(lx, 1.32, -3.25),
        ]),
      });
    });

    // 2 lower side-flank streamlines hugging front fender vents & side skirts
    [-1.02, 1.02].forEach((lx) => {
      const sign = lx < 0 ? -1 : 1;
      streamCurves.push({
        radius: 0.012,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(lx * 0.88, 0.26, 3.15),
          new THREE.Vector3(lx * 1.06, 0.34, 1.65),
          new THREE.Vector3(lx * 1.08, 0.42, 0.2),
          new THREE.Vector3(lx * 1.10, 0.52, -1.2),
          new THREE.Vector3(lx * 0.92 + sign * 0.05, 0.64, -2.25),
          new THREE.Vector3(lx * 0.76, 0.78, -3.2),
        ]),
      });
    });

    // 2 trailing wingtip vortex spirals curling smoothly aft of the GT3 endplates
    [-0.90, 0.90].forEach((lx) => {
      const sign = lx < 0 ? -1 : 1;
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const t = s / 12;
        const z = -1.75 - t * 1.75;
        const spiralR = 0.04 + t * 0.14;
        const ang = t * Math.PI * 3.0 * sign;
        pts.push(new THREE.Vector3(lx + Math.cos(ang) * spiralR, 1.04 + t * 0.22 + Math.sin(ang) * spiralR, z));
      }
      streamCurves.push({
        radius: 0.011,
        curve: new THREE.CatmullRomCurve3(pts),
      });
    });

    const pulseSphereGeo = new THREE.SphereGeometry(0.032, 10, 10);
    aeroGeos.push(pulseSphereGeo);

    const streamMatList = [];
    streamCurves.forEach(({ curve, radius }, idx) => {
      const tubeGeo = new THREE.TubeGeometry(curve, 72, radius, 6, false);
      const streamMat = new THREE.MeshBasicMaterial({
        map: aeroFlowTex,
        color: new THREE.Color(accentHex),
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(tubeGeo, streamMat);
      aeroGroup.add(mesh);
      aeroGeos.push(tubeGeo);
      aeroMats.push(streamMat);
      streamMatList.push(streamMat);

      // Add 3 glowing rushing airflow particles per streamline (27 total — lighter on small phones!)
      const orbCount = isNarrowMobile ? 2 : 3;
      for (let k = 0; k < orbCount; k++) {
        const pm = new THREE.MeshBasicMaterial({
          color: new THREE.Color(accentHex),
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const orb = new THREE.Mesh(pulseSphereGeo, pm);
        aeroGroup.add(orb);
        aeroMats.push(pm);
        aeroPulses.push({
          mesh: orb,
          mat: pm,
          curve,
          offset: (idx * 0.13 + k / orbCount) % 1,
          speedMul: idx >= 7 ? 1.25 : 1.0,
        });
      }
    });
    const aeroContainer = new THREE.Group();
    aeroContainer.add(aeroGroup);
    scene.add(aeroContainer);

    // 6. Car Hierarchy: carGroup (drift & rev chassis motion) -> modelPivot (normalized & grounded)
    const carGroup = new THREE.Group();
    scene.add(carGroup);
    const modelPivot = new THREE.Group();
    carGroup.add(modelPivot);

    // Prepare dedicated automotive PBR paint material
    const initialPaintCfg = getPaintConfig(activeColorRef.current);
    const paintMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(activeColorRef.current),
      metalness: initialPaintCfg.metalness,
      roughness: initialPaintCfg.roughness,
      clearcoat: initialPaintCfg.clearcoat,
      clearcoatRoughness: initialPaintCfg.clearcoatRoughness,
      envMapIntensity: initialPaintCfg.envMapIntensity,
    });
    paintMaterialRef.current = paintMaterial;

    // Brake caliper accent material (Acid Green / Pyro Red / active theme color)
    const caliperMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentHex),
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 0.18,
      metalness: 0.25,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    accentMaterialRef.current = caliperMaterial;

    // Woven lacquered motorsport carbon-fiber material for GT3 swan-neck wing & uprights
    const carbonTex = createCarbonTexture();
    const rotorTex = createBrakeRotorTexture();
    const tireTex = createTireTexture();
    const carbonMaterial = new THREE.MeshPhysicalMaterial({
      map: carbonTex,
      bumpMap: carbonTex,
      bumpScale: 0.008,
      color: 0x3b4047,
      metalness: 0.28,
      roughness: 0.34,
      clearcoat: 0.88,
      clearcoatRoughness: 0.10,
      envMapIntensity: 1.5,
    });

    // Live references to active aero wing pivot, spinning wheel axles & procedural part disposers
    let wingPivotRef = null;
    let wingDisposer = null;
    let brakeDisposer = null;
    let wheelPivots = [];
    let rearTireOffsets = [
      new THREE.Vector3(-0.82, 0.08, -1.32),
      new THREE.Vector3(0.82, 0.08, -1.32),
    ];
    let currentWingPitch = 0.04;
    let currentWingRoll = 0.0;

    // Photorealistic secondary PBR materials for car.glb parts
    const tireMaterial = new THREE.MeshStandardMaterial({
      color: 0x181a1d,
      map: tireTex,
      bumpMap: tireTex,
      bumpScale: 0.006,
      metalness: 0.04,
      roughness: 0.72,
      envMapIntensity: 0.85,
    });
    const plasticMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x101215,
      metalness: 0.16,
      roughness: 0.38,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
      envMapIntensity: 1.2,
    });
    const underbodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x0a0b0d,
      metalness: 0.12,
      roughness: 0.62,
      envMapIntensity: 0.9,
    });
    const alloyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd6dbe1,
      metalness: 0.94,
      roughness: 0.17,
      clearcoat: 0.55,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65,
    });
    const windowMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x05090f,
      metalness: 0.24,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      envMapIntensity: 1.95,
      transparent: true,
      opacity: 0.90,
      depthWrite: true,
    });
    const glassLensMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf0f6fc,
      metalness: 0.08,
      roughness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      envMapIntensity: 2.1,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
    });

    // Track car normalized dimensions for LiDAR scan frame & X-Ray wireframe overlay
    const carBounds = { width: 2.0, height: 1.32, length: 4.57 };
    let isModelMounted = false;
    const scanWireMeshes = [];
    const scanWireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentHex),
      wireframe: true,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });

    // 7. Sleek Volumetric LiDAR Scan Frame (attached to carGroup so it sweeps accurately along the car!)
    const scanGroup = new THREE.Group();
    scanGroup.visible = false;
    carGroup.add(scanGroup);

    const scanCurtainMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentHex),
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const scanLineMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentHex),
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    scanMatsRef.current = [scanCurtainMat, scanLineMat, scanWireMat];

    const buildScanFrame = (w, h) => {
      while (scanGroup.children.length > 0) {
        const child = scanGroup.children[0];
        child.geometry.dispose();
        scanGroup.remove(child);
      }
      const padX = w + 0.35;
      const padY = h + 0.22;
      const t = 0.028;

      const curtain = new THREE.Mesh(new THREE.PlaneGeometry(padX, padY), scanCurtainMat);
      curtain.position.y = padY / 2;
      scanGroup.add(curtain);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(padX, t, t), scanLineMat);
      topBar.position.y = padY;
      scanGroup.add(topBar);

      const botBar = new THREE.Mesh(new THREE.BoxGeometry(padX, t, t), scanLineMat);
      botBar.position.y = 0.02;
      scanGroup.add(botBar);

      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(t, padY, t), scanLineMat);
      leftBar.position.set(-padX / 2, padY / 2, 0);
      scanGroup.add(leftBar);

      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(t, padY, t), scanLineMat);
      rightBar.position.set(padX / 2, padY / 2, 0);
      scanGroup.add(rightBar);

      // Horizontal precision LiDAR laser cross-scan lines for crisp engineering look
      [0.32, 0.66].forEach((ratio) => {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(padX, 0.012, 0.012), scanLineMat);
        cross.position.y = padY * ratio;
        scanGroup.add(cross);
      });
    };
    buildScanFrame(carBounds.width, carBounds.height);

    // 8. Realistic Tire Smoke Sprite System (radial gradient puffs)
    const smokeTex = createSmokeTexture();
    const smokePool = [];
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        color: 0xe6e9ee,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      scene.add(sprite);
      smokePool.push({
        sprite,
        life: 0,
        maxLife: 1,
        vel: new THREE.Vector3(),
      });
    }
    let smokeEmitAccum = 0;

    // 8b. Subtle Warm Twin Exhaust Pulse Glow during 9,000 RPM Rev
    const exhaustGlowTex = underglowTex;
    const exhaustGlowMat = new THREE.SpriteMaterial({
      map: exhaustGlowTex,
      color: 0xff6b2b,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const exhaustGlowSprite = new THREE.Sprite(exhaustGlowMat);
    exhaustGlowSprite.scale.set(0.75, 0.32, 1);
    exhaustGlowSprite.position.set(0, 0.24, -2.32);
    carGroup.add(exhaustGlowSprite);

    // 8c. Interactive Porsche LED Headlight DRL Flares & Crimson Tail/Brake Lightbar
    const lightsGroup = new THREE.Group();
    lightsGroup.name = 'gt3_led_lights';
    carGroup.add(lightsGroup);

    const headlightMats = [];
    [-0.66, 0.66].forEach((hx) => {
      const hm = new THREE.SpriteMaterial({
        map: underglowTex,
        color: 0xeef6ff,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sp = new THREE.Sprite(hm);
      sp.scale.set(0.56, 0.36, 1);
      sp.position.set(hx, 0.56, 1.88);
      lightsGroup.add(sp);
      headlightMats.push(hm);
    });

    // Subtle soft crimson taillight bloom halos seated directly onto car.glb's rear light lenses
    const tailLightMats = [];
    [-0.60, 0.60].forEach((tx) => {
      const tm = new THREE.SpriteMaterial({
        map: underglowTex,
        color: 0xff1426,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sp = new THREE.Sprite(tm);
      sp.scale.set(0.52, 0.22, 1);
      sp.position.set(tx, 0.68, -1.96);
      lightsGroup.add(sp);
      tailLightMats.push(tm);
    });
    // Zero floating tail geometry — brake/tail light glow hugs the authentic car.glb rear lamps!
    const tailBarGeo = null;
    const tailBarMat = null;

    // Pre-allocated vectors for silky 3D->2D hotspot pin projection (zero GC pressure!)
    const projVec = new THREE.Vector3();
    const hotspotLocalVecs = HOTSPOTS.map((h) => new THREE.Vector3(...h.pos));

    const emitSmokePuff = (worldPos, carVelX) => {
      const item = smokePool.find((s) => s.life <= 0);
      if (!item) return;
      item.life = 0.001;
      item.maxLife = 0.65 + Math.random() * 0.45;
      item.sprite.position.copy(worldPos);
      item.sprite.position.x += (Math.random() - 0.5) * 0.25;
      item.sprite.position.z += (Math.random() - 0.5) * 0.25;
      item.sprite.position.y = 0.14 + Math.random() * 0.08;
      const startScale = 0.45 + Math.random() * 0.25;
      item.sprite.scale.set(startScale, startScale, 1);
      item.sprite.visible = true;
      item.vel.set(
        -carVelX * 0.18 + (Math.random() - 0.3) * 0.7,
        0.45 + Math.random() * 0.4,
        (Math.random() - 0.5) * 0.55
      );
    };

    // 9. Load Authentic Draco-Compressed Porsche 911 GLB & Clean Every Part
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.5/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const disposeObjectMaterials = [];
    disposeObjectMaterials.push(
      paintMaterial,
      caliperMaterial,
      carbonMaterial,
      tireMaterial,
      plasticMaterial,
      underbodyMaterial,
      alloyMaterial,
      windowMaterial,
      glassLensMaterial,
      floorMat,
      shadowMat,
      scanCurtainMat,
      scanLineMat,
      scanWireMat
    );

    const modelUrl = `${import.meta.env.BASE_URL}models/car.glb`;
    gltfLoader.load(
      modelUrl,
      (gltf) => {
        if (isDisposed) return;

        const loadedModel = gltf.scene;
        const bodyMeshes = [];
        loadedModel.traverse((child) => {
          if (!child.isMesh) return;

          const meshName = (child.name || '').toLowerCase();
          const matName = ((child.material && child.material.name) || '').toLowerCase();
          child.userData.origMatName = matName;

          // Hide baked Sketchfab floor/signature plane, duplicate hazy clearcoat shell, and front/rear license plates
          if (
            meshName === 'plane_0' ||
            meshName === 'plane.005_0' ||
            meshName === 'plane.006_0' ||
            matName === 'material' ||
            matName === 'coat' ||
            matName === 'license'
          ) {
            child.visible = false;
            child.castShadow = false;
            child.receiveShadow = false;
            return;
          }

          child.castShadow = true;
          child.receiveShadow = true;

          // Map each GLB material strictly to its physically accurate counterpart
          if (matName === 'paint') {
            child.material = paintMaterial;
            bodyMeshes.push(child);
          } else if (matName === 'material.001') {
            // Brake calipers — linked dynamically to active theme bar color
            child.material = caliperMaterial;
          } else if (matName === 'rubber') {
            child.material = tireMaterial;
          } else if (matName === 'plastic') {
            child.material = plasticMaterial;
          } else if (matName === 'full_black') {
            child.material = underbodyMaterial;
            bodyMeshes.push(child);
          } else if (matName === 'silver') {
            child.material = alloyMaterial;
          } else if (matName === 'window') {
            child.material = windowMaterial;
          } else if (matName === 'glass') {
            child.material = glassLensMaterial;
            child.castShadow = false;
          } else if (matName === 'lights') {
            if (child.material && child.material.clone) {
              const lm = child.material.clone();
              lm.roughness = 0.08;
              lm.metalness = 0.15;
              child.material = lm;
              disposeObjectMaterials.push(lm);
            }
          }
          // Preserve 'logo', 'license', and 'tex_shiny' original textures intact!
        });

        // Build inside a detached identity-transform assembly so carGroup's off-stage drift
        // position/rotation NEVER contaminates raycasts or wheel brake disc coordinates!
        const assemblyGroup = new THREE.Group();
        assemblyGroup.name = 'gt3_rigid_assembly';
        assemblyGroup.add(loadedModel);
        assemblyGroup.updateMatrixWorld(true);

        // Normalize model strictly by visible meshes so car length = 4.57m and tires rest at y = 0
        const box = new THREE.Box3();
        const tempBox = new THREE.Box3();
        loadedModel.traverse((child) => {
          if (child.isMesh && child.visible) {
            tempBox.setFromObject(child);
            box.union(tempBox);
          }
        });

        if (!box.isEmpty()) {
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxHorizontal = Math.max(size.x, size.z, 0.001);
          const scaleFactor = 4.57 / maxHorizontal;
          loadedModel.scale.multiplyScalar(scaleFactor);
          assemblyGroup.updateMatrixWorld(true);

          const scaledBox = new THREE.Box3();
          loadedModel.traverse((child) => {
            if (child.isMesh && child.visible) {
              tempBox.setFromObject(child);
              scaledBox.union(tempBox);
            }
          });
          scaledBox.getCenter(center);
          scaledBox.getSize(size);

          loadedModel.position.set(-center.x, -scaledBox.min.y, -center.z);
          assemblyGroup.updateMatrixWorld(true);

          carBounds.width = size.x;
          carBounds.height = size.y;
          carBounds.length = size.z;
        }

        // Attach fitted GT3 Swan-Neck Rear Wing & Ducktail Lip using identity-space raycasts
        const wingResult = buildGT3SwanNeckWing({
          carBounds,
          bodyMeshes,
          paintMaterial,
          carbonMaterial,
          accentMaterial: caliperMaterial,
        });
        assemblyGroup.add(wingResult.wingGroup);
        wingPivotRef = wingResult.wingPivot;
        wingDisposer = wingResult.dispose;

        // Attach cross-drilled GT3 brake rotors, centerlock hub rings & spinning wheel axle pivots in identity space
        const brakeResult = buildGT3BrakeDiscs({
          assemblyGroup,
          loadedModel,
          rotorTexture: rotorTex,
          accentMaterial: caliperMaterial,
        });
        wheelPivots = brakeResult.wheelPivots || [];
        if (brakeResult.rearTireOffsets && brakeResult.rearTireOffsets.length >= 2) {
          rearTireOffsets = brakeResult.rearTireOffsets;
        }
        brakeDisposer = brakeResult.dispose;

        // Create a subtle CAD wireframe X-ray shell over the body paint meshes (lights up during LiDAR Scan!)
        bodyMeshes.forEach((bm) => {
          if (bm.userData.origMatName !== 'paint' || !bm.geometry) return;
          const wireClone = new THREE.Mesh(bm.geometry, scanWireMat);
          wireClone.name = 'gt3_lidar_wire_overlay';
          wireClone.visible = false;
          wireClone.scale.setScalar(1.004);
          bm.add(wireClone);
          scanWireMeshes.push(wireClone);
        });

        // Mount the welded rigid assembly onto modelPivot only AFTER all coordinates are finalized
        modelPivot.add(assemblyGroup);
        isModelMounted = true;
        aoShadowMesh.visible = true;
        underglowMesh.visible = true;

        // Recompute LiDAR scan frame height to include the GT3 rear wing
        buildScanFrame(carBounds.width, carBounds.height + 0.14);
        setLoadStatus('loaded');
        if (onLoadProgressRef.current) onLoadProgressRef.current(100);
        if (onModelLoadedRef.current) onModelLoadedRef.current();
      },
      (progressEvent) => {
        if (isDisposed || !onLoadProgressRef.current) return;
        if (progressEvent && progressEvent.lengthComputable && progressEvent.total > 0) {
          const pct = Math.min(96, Math.round((progressEvent.loaded / progressEvent.total) * 100));
          onLoadProgressRef.current(pct);
        }
      },
      (error) => {
        if (isDisposed) return;
        console.error('Failed to load /models/car.glb:', error);
        setLoadStatus('error');
        if (onModelLoadedRef.current) onModelLoadedRef.current();
      }
    );

    // 10. Pointer-Capture 360° Drag Orbit & Subtle Parallax (zero text selection!)
    let activePointerId = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = 'pan-y';
    canvasEl.style.userSelect = 'none';
    canvasEl.style.webkitUserSelect = 'none';
    canvasEl.style.cursor = 'grab';

    const stopDragging = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      if (activePointerId !== null) {
        try {
          if (canvasEl.hasPointerCapture(activePointerId)) {
            canvasEl.releasePointerCapture(activePointerId);
          }
        } catch {
          // Ignore if already released
        }
        activePointerId = null;
      }
      document.body.classList.remove('is-orbiting');
      canvasEl.style.cursor = 'grab';
    };

    const handleMouseMove = (e) => {
      mousePosRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mousePosRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      // Prevent native browser text selection while initiating 3D orbit drag
      e.preventDefault();
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.removeAllRanges) sel.removeAllRanges();

      isDraggingRef.current = true;
      activePointerId = e.pointerId;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      setHasDragged(true);

      document.body.classList.add('is-orbiting');
      canvasEl.style.cursor = 'grabbing';
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // Fallback safely if browser denies capture
      }
    };

    const handlePointerMove = (e) => {
      if (!isDraggingRef.current || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      dragOffsetRef.current.azimuth -= dx * 0.0095;
      dragOffsetRef.current.elevation = Math.max(
        -0.12,
        Math.min(0.55, dragOffsetRef.current.elevation + dy * 0.005)
      );
    };

    const handleDoubleClick = () => {
      dragOffsetRef.current = { azimuth: 0, elevation: 0 };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', stopDragging);
    canvasEl.addEventListener('pointerdown', handlePointerDown);
    canvasEl.addEventListener('pointermove', handlePointerMove);
    canvasEl.addEventListener('pointerup', stopDragging);
    canvasEl.addEventListener('pointercancel', stopDragging);
    canvasEl.addEventListener('dblclick', handleDoubleClick);

    // 11. Handle Window Resize
    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 12. Frame-Rate Independent Animation Loop
    const clock = new THREE.Clock();
    let animationFrameId;
    let smoothedScroll = scrollProgressRef.current;
    let prevRawScroll = scrollProgressRef.current;
    let scrollDecayTimer = 0;
    let wasDrifting = false;
    let wheelCoastSpeed = 0;
    let scanElapsed = 0;
    let wasScanning = false;
    let lastHudUpdate = 0;
    let lastHudPct = -1;
    const tempRearWorld = new THREE.Vector3();

    const animate = () => {
      if (isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const smoothFactor = 1 - Math.exp(-5.0 * delta);
      const chassisSmooth = 1 - Math.exp(-6.5 * delta);

      // --- A. Silky C2-Continuous Right-to-Left Drift Entrance Physics ---
      if (isDriftingRef.current) {
        if (!introReadyRef.current || !isModelMounted) {
          // Hold cleanly off-stage until BOTH preloader curtain opens AND car.glb finishes mounting!
          // Prevents ANY ghost shadow, ghost smoke, or empty-floor drift.
          carGroup.position.set(11.5, 0, -1.6);
          carGroup.rotation.set(0, -1.08, 0);
          wasDrifting = false;
          wheelCoastSpeed = 0;
        } else {
          if (!wasDrifting) {
            wasDrifting = true;
            wheelCoastSpeed = 0;
          }
          const driftDuration = 2.35; // smooth unhurried cinematic entrance
          driftProgressRef.current = Math.min(1, driftProgressRef.current + delta / driftDuration);
          const p = driftProgressRef.current;
          const q = 1 - p;

          // Quintic-style smooth glide from right (+11.5) to center (0) with zero endpoint snap
          const carX = 11.5 * Math.pow(q, 3.2);
          const carZ = -1.6 * Math.pow(q, 2.5);

          // Analytical derivatives -> smooth velocity with zero frame-to-frame delta spikes
          const dXdt = -(11.5 * 3.2 * Math.pow(q, 2.2)) / driftDuration;
          const dZdt = (1.6 * 2.5 * Math.pow(q, 1.5)) / driftDuration;
          const groundSpeed = Math.hypot(dXdt, dZdt);
          wheelCoastSpeed = groundSpeed;

          // Single continuous power-slide yaw: faces left (-1.08) -> subtle counter-steer (+0.11) -> 0
          const slideYaw = -1.08 * Math.pow(q, 2.35) + 0.14 * Math.sin(p * Math.PI) * Math.pow(p, 1.2) * q * 4.0;

          // Subtle damped suspension body roll & braking dive
          const rollEnv = Math.sin(p * Math.PI) * Math.pow(q, 1.15);
          carGroup.position.set(carX, 0, carZ);
          carGroup.rotation.set(rollEnv * 0.022, slideYaw, -rollEnv * 0.036);

          // Spin ALL 4 wheels, alloy rims & cross-drilled brake rotors (calipers stay bolted stationary!)
          const driftSpinBoost = 5.5 * Math.sin(p * Math.PI) * q;
          for (let i = 0; i < wheelPivots.length; i++) {
            const wp = wheelPivots[i];
            const spinSpeed = groundSpeed + (wp.isRear ? driftSpinBoost : 0);
            wp.pivot.rotation.x += (spinSpeed / Math.max(wp.radius, 0.25)) * delta;
          }

          // Emit soft billowing tire smoke from the true rear tire contact patches
          if (p < 0.80 && groundSpeed > 0.7) {
            smokeEmitAccum += delta;
            if (smokeEmitAccum >= 0.032) {
              smokeEmitAccum = 0;
              carGroup.updateMatrixWorld(true);
              for (let i = 0; i < rearTireOffsets.length; i++) {
                tempRearWorld.copy(rearTireOffsets[i]).applyMatrix4(carGroup.matrixWorld);
                emitSmokePuff(tempRearWorld, dXdt);
              }
            }
          }

          if (p >= 1) {
            isDriftingRef.current = false;
            wasDrifting = false;
            setIsDriftingUi(false);
          }
        }
      } else {
        wasDrifting = false;
        // Glide smoothly onto exact resting pose (zero sudden snap!)
        carGroup.position.x = lerp(carGroup.position.x, 0, chassisSmooth);
        carGroup.position.z = lerp(carGroup.position.z, 0, chassisSmooth);
        carGroup.rotation.y = lerpAngle(carGroup.rotation.y, 0, chassisSmooth);

        // Smoothly coast wheels down to a natural stop
        if (wheelCoastSpeed > 0.02) {
          wheelCoastSpeed *= Math.exp(-5.0 * delta);
          for (let i = 0; i < wheelPivots.length; i++) {
            const wp = wheelPivots[i];
            wp.pivot.rotation.x += (wheelCoastSpeed / Math.max(wp.radius, 0.25)) * delta;
          }
        } else {
          wheelCoastSpeed = 0;
        }

        // Subtle chassis rev vibration when 9,000 RPM Rev button is pressed
        if (revTimerRef.current > 0) {
          revTimerRef.current = Math.max(0, revTimerRef.current - delta);
          const revIntensity = Math.sin((revTimerRef.current / 2.4) * Math.PI);
          const engineVib = Math.sin(elapsed * 58) * 0.006 * revIntensity;
          carGroup.position.y = Math.abs(engineVib) * 0.35;
          carGroup.rotation.x = -0.015 * revIntensity; // rear squat on throttle
          carGroup.rotation.z = engineVib * 0.85;
        } else {
          carGroup.position.y = lerp(carGroup.position.y, 0, chassisSmooth);
          carGroup.rotation.x = lerp(carGroup.rotation.x, 0, chassisSmooth);
          carGroup.rotation.z = lerp(carGroup.rotation.z, 0, chassisSmooth);
        }
      }

      // --- B. Update Tire Smoke Sprites ---
      for (let i = 0; i < smokePool.length; i++) {
        const s = smokePool[i];
        if (s.life <= 0) continue;
        s.life += delta;
        const lifeT = s.life / s.maxLife;
        if (lifeT >= 1) {
          s.life = 0;
          s.sprite.visible = false;
          s.sprite.material.opacity = 0;
          continue;
        }
        s.sprite.position.addScaledVector(s.vel, delta);
        s.vel.multiplyScalar(0.95);
        const expand = 0.5 + lifeT * 1.45;
        s.sprite.scale.set(expand, expand, 1);
        s.sprite.material.opacity = (1 - lifeT) * (1 - lifeT) * 0.5;
      }

      // Sync grounded ambient occlusion shadow blob strictly underneath car chassis
      aoShadowMesh.visible = isModelMounted;
      underglowMesh.visible = isModelMounted;
      aoShadowMesh.position.x = carGroup.position.x;
      aoShadowMesh.position.z = carGroup.position.z;
      aoShadowMesh.rotation.z = carGroup.rotation.y;

      // Subtle living exhaust pulse glow + live 9,000 RPM rev bar during Rev + gentle suspension breath
      const isBrakingOrRev = isDriftingRef.current || revTimerRef.current > 0;
      if (revTimerRef.current > 0) {
        const revRatio = Math.sin((revTimerRef.current / 2.4) * Math.PI);
        exhaustGlowMat.opacity = revRatio * (0.62 + Math.sin(elapsed * 42) * 0.22);
        const gs = 0.78 + revRatio * 0.38;
        exhaustGlowSprite.scale.set(gs, gs * 0.44, 1);
        if (revBarFillRef.current) {
          revBarFillRef.current.style.transform = `scaleX(${Math.max(0.05, revRatio).toFixed(3)})`;
        }
        if (revRpmTextRef.current) {
          const liveRpm = Math.round(900 + revRatio * 8100);
          revRpmTextRef.current.textContent = `${liveRpm.toLocaleString()} RPM`;
        }
      } else {
        exhaustGlowMat.opacity = lerp(exhaustGlowMat.opacity, 0, Math.min(1, delta * 8));
      }

      // Sync Interactive LED Headlights & Crimson Tail/Brake Halos (auto-flare during Drift/Rev!)
      lightsGroup.visible = isModelMounted;
      const headTargetOp = lightsOnRef.current ? 0.52 : 0.0;
      const tailTargetOp = isBrakingOrRev ? 0.88 : lightsOnRef.current ? 0.42 : 0.0;
      const lightLerp = 1 - Math.exp(-9.0 * delta);
      headlightMats.forEach((m) => { m.opacity = lerp(m.opacity, headTargetOp, lightLerp); });
      tailLightMats.forEach((m) => { m.opacity = lerp(m.opacity, tailTargetOp, lightLerp); });

      modelPivot.position.y = isDriftingRef.current ? 0 : Math.sin(elapsed * 1.45) * 0.003;

      // --- B2. Smoothly Transition Studio Atmosphere Colors & Dynamic 3D Effects ---
      const colorLerp = 1 - Math.exp(-6.0 * delta);
      if (scene.fog) {
        scene.fog.color.lerp(targetFogRef.current, colorLerp);
      }
      if (rimLightRef.current) {
        rimLightRef.current.color.lerp(targetAccentRef.current, colorLerp);
      }
      if (accentMaterialRef.current) {
        // Thermal brake/caliper glow boosts slightly during hard drift or 9,000 RPM rev!
        const isHot = isDriftingRef.current || revTimerRef.current > 0;
        const heatColor = isHot ? new THREE.Color('#FF5A1F') : targetCaliperRef.current;
        accentMaterialRef.current.color.lerp(targetCaliperRef.current, colorLerp);
        accentMaterialRef.current.emissive.lerp(heatColor, colorLerp);
        accentMaterialRef.current.emissiveIntensity = lerp(
          accentMaterialRef.current.emissiveIntensity,
          isHot ? 0.52 : 0.18,
          colorLerp
        );
      }
      scanMatsRef.current.forEach((m) => {
        if (m && m.color) m.color.lerp(targetAccentRef.current, colorLerp);
      });

      // Sync underglow halo, turntable rings & floating particles to active theme/package
      underglowMat.color.lerp(targetAccentRef.current, colorLerp);
      underglowMat.opacity =
        (activeThemeRef.current === 'red' ? 0.40 : 0.28) + Math.sin(elapsed * 2.2) * 0.06;
      underglowMesh.position.x = carGroup.position.x;
      underglowMesh.position.z = carGroup.position.z;
      underglowMesh.rotation.z = carGroup.rotation.y;

      ringOuterMat.color.lerp(targetAccentRef.current, colorLerp);
      ringOuter.rotation.z = elapsed * 0.14;
      ringInner.rotation.z = -elapsed * 0.18;

      particlesMat.color.lerp(targetAccentRef.current, colorLerp);
      const pAttr = particlesGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let pz = pAttr.getZ(i) - pSpeeds[i] * delta * (revTimerRef.current > 0 ? 3.2 : 1.0);
        if (pz < -4.75) pz = 4.75;
        pAttr.setZ(i, pz);
        pAttr.setY(i, pAttr.getY(i) + Math.sin(elapsed * 0.9 + i) * 0.0008);
      }
      pAttr.needsUpdate = true;

      // Sync upgraded 9-ribbon wind-tunnel aero streamlines — STRICTLY HIDDEN during Drift!
      aeroContainer.position.copy(carGroup.position);
      aeroContainer.rotation.copy(carGroup.rotation);
      const isRevving = revTimerRef.current > 0;
      const showAero =
        !isDriftingRef.current &&
        (aeroFlowRef.current || manualCamViewRef.current === 'aero' || isRevving);
      const aeroFadeLerp = isDriftingRef.current ? 1 : colorLerp;

      if (showAero) {
        aeroFlowTex.offset.x -= delta * (isRevving ? 2.45 : 1.15);
      }

      aeroMats.forEach((m) => {
        m.color.lerp(targetAccentRef.current, colorLerp);
      });
      for (let i = 0; i < streamMatList.length; i++) {
        const sm = streamMatList[i];
        const targetOp = showAero ? (i >= 7 ? 0.72 : 0.86) : 0.0;
        sm.opacity = lerp(sm.opacity, targetOp, aeroFadeLerp);
      }
      for (let i = 0; i < aeroPulses.length; i++) {
        const ap = aeroPulses[i];
        ap.mat.opacity = lerp(ap.mat.opacity, showAero ? 0.96 : 0.0, aeroFadeLerp);
        const speed = (isRevving ? 1.35 : 0.62) * ap.speedMul;
        const u = (elapsed * speed + ap.offset) % 1;
        ap.curve.getPointAt(u, ap.mesh.position);
        const pScale = 0.85 + 0.35 * Math.sin(elapsed * 9 + i);
        ap.mesh.scale.setScalar(pScale);
      }
      aeroGroup.visible = showAero || (streamMatList[0]?.opacity || 0) > 0.005;

      // --- B3. Active Aero GT3 Swan-Neck Wing Tracking Mouse Arrow ---
      if (wingPivotRef) {
        // Mouse Y pitches wing realistically between low-drag DRS (-6°) and high-downforce (+12°)
        let targetPitch = THREE.MathUtils.lerp(-0.10, 0.21, (mousePosRef.current.y + 1) * 0.5);
        // Pyro Red (Clubsport Track Pack) adds aggressive +5° downforce rake compared to Acid Green!
        if (activeThemeRef.current === 'red') {
          targetPitch += 0.085;
        }
        const targetRoll = -mousePosRef.current.x * 0.032;
        if (isDriftingRef.current || revTimerRef.current > 0) {
          targetPitch += 0.08;
        }
        const wingLerp = 1 - Math.exp(-9.0 * delta);
        currentWingPitch = lerp(currentWingPitch, targetPitch, wingLerp);
        currentWingRoll = lerp(currentWingRoll, targetRoll, wingLerp);
        wingPivotRef.rotation.x = currentWingPitch;
        wingPivotRef.rotation.z = currentWingRoll;
      }

      // --- C. Smooth Spherical Camera Orbit (Smoothed Scroll OR Manual Preset + 360° Drag) ---
      const rawScroll = scrollProgressRef.current;
      if (Math.abs(rawScroll - prevRawScroll) > 0.0015 && !isDraggingRef.current) {
        // User is scrolling — smoothly blend any previous manual drag offset back to 0
        scrollDecayTimer = 0.65;
      }
      prevRawScroll = rawScroll;

      if (scrollDecayTimer > 0 && !isDraggingRef.current) {
        scrollDecayTimer = Math.max(0, scrollDecayTimer - delta);
        const decay = Math.exp(-5.5 * delta);
        dragOffsetRef.current.azimuth *= decay;
        dragOffsetRef.current.elevation *= decay;
        if (Math.abs(dragOffsetRef.current.azimuth) < 0.002) dragOffsetRef.current.azimuth = 0;
        if (Math.abs(dragOffsetRef.current.elevation) < 0.002) dragOffsetRef.current.elevation = 0;
      }

      smoothedScroll = lerp(smoothedScroll, rawScroll, 1 - Math.exp(-8.5 * delta));
      const activePreset = manualCamViewRef.current;
      const targetCam = activePreset && CAMERA_PRESETS[activePreset]
        ? CAMERA_PRESETS[activePreset]
        : sampleScrollCamera(smoothedScroll);

      // Pause mouse parallax while user is actively dragging so camera feels locked to hand
      const parallaxScale = isDraggingRef.current ? 0 : 1;
      const parallaxAzimuth = mousePosRef.current.x * 0.05 * parallaxScale;
      const parallaxElev = -mousePosRef.current.y * 0.028 * parallaxScale;
      const camLerp = isDraggingRef.current ? 1 - Math.exp(-16.0 * delta) : smoothFactor;

      const cs = camStateRef.current;
      cs.azimuth = lerpAngle(
        cs.azimuth,
        targetCam.azimuth + dragOffsetRef.current.azimuth + parallaxAzimuth,
        camLerp
      );
      cs.elevation = Math.max(
        0.06,
        Math.min(
          0.95,
          lerp(
            cs.elevation,
            targetCam.elevation + dragOffsetRef.current.elevation + parallaxElev,
            camLerp
          )
        )
      );
      cs.radius = lerp(cs.radius, targetCam.radius, smoothFactor);
      cs.lookAt.lerp(
        new THREE.Vector3(targetCam.lookAt[0], targetCam.lookAt[1], targetCam.lookAt[2]),
        smoothFactor
      );

      // Pull camera back proportionally on narrow portrait mobile screens so the entire
      // Porsche (splitter -> GT3 rear wing) fits comfortably inside the clear center stage!
      const isPortrait = camera.aspect < 0.85;
      const aspectAdjust = camera.aspect < 1.0
        ? Math.min(2.25, 1.12 / Math.max(camera.aspect, 0.44))
        : camera.aspect < 1.25
          ? 1.18
          : 1.0;
      const effectiveRadius = cs.radius * aspectAdjust;
      // Nudge vertical center slightly on portrait mobile so car sits cleanly above bottom spec strip
      const mobileLookY = isPortrait ? cs.lookAt.y - 0.12 : cs.lookAt.y;

      camera.position.set(
        cs.lookAt.x + Math.sin(cs.azimuth) * Math.cos(cs.elevation) * effectiveRadius,
        mobileLookY + Math.sin(cs.elevation) * effectiveRadius,
        cs.lookAt.z + Math.cos(cs.azimuth) * Math.cos(cs.elevation) * effectiveRadius
      );
      camera.lookAt(cs.lookAt.x, mobileLookY, cs.lookAt.z);

      // --- D. Volumetric LiDAR Laser Scan Sweep + CAD Wireframe X-Ray — STRICTLY HIDDEN while Drifting! ---
      const isScanning = scanModeRef.current && !isDriftingRef.current && isModelMounted;
      if (isScanning) {
        if (!wasScanning) {
          wasScanning = true;
          scanElapsed = 0;
          lastHudPct = -1;
        }
        scanElapsed += delta;
        scanGroup.visible = true;

        // Smooth front (+Z) -> rear (-Z) -> front ping-pong sweep
        const halfLen = carBounds.length * 0.54;
        const scanU = 0.5 - 0.5 * Math.cos(scanElapsed * 1.45);
        scanGroup.position.z = lerp(halfLen, -halfLen, scanU);

        // Pulse the CAD wireframe X-ray overlay and laser curtain cleanly
        scanWireMat.opacity = 0.34 + Math.sin(elapsed * 5.0) * 0.10;
        scanCurtainMat.opacity = 0.14 + Math.sin(elapsed * 7.5) * 0.04;
        scanLineMat.opacity = 0.88 + Math.sin(elapsed * 12.0) * 0.10;
        for (let i = 0; i < scanWireMeshes.length; i++) {
          scanWireMeshes[i].visible = true;
        }

        // Throttled live diagnostics HUD readout synced directly to beam Z (~12 Hz max)
        if (elapsed - lastHudUpdate > 0.08) {
          const pct = Math.max(0, Math.min(100, Math.round(scanU * 100)));
          if (pct !== lastHudPct) {
            lastHudPct = pct;
            lastHudUpdate = elapsed;
            let zone = 'FRONT SPLITTER';
            let checked = 1;
            if (pct >= 80) {
              zone = 'SWAN-NECK WING';
              checked = 4;
            } else if (pct >= 54) {
              zone = '4.0L FLAT-SIX';
              checked = 3;
            } else if (pct >= 26) {
              zone = 'CHASSIS & CABIN';
              checked = 2;
            }
            setScanHud({ pct, zone, checked });
          }
        }
      } else {
        wasScanning = false;
        scanGroup.visible = false;
        scanWireMat.opacity = 0.0;
        for (let i = 0; i < scanWireMeshes.length; i++) {
          scanWireMeshes[i].visible = false;
        }
      }

      renderer.render(scene, camera);

      // Project 3D Hotspot Pins onto 2D viewport via direct DOM transforms — STRICTLY inside Hero section!
      const rawScrollP = scrollProgressRef.current || 0;
      const scrollFade = rawScrollP <= 0.025 ? 1 : Math.max(0, 1 - (rawScrollP - 0.025) / 0.03);
      const pinsAllowed =
        isModelMounted &&
        showHotspotsRef.current &&
        !isDriftingRef.current &&
        !scanModeRef.current &&
        scrollFade > 0.02;
      const vw = canvasEl.clientWidth || window.innerWidth;
      const vh = canvasEl.clientHeight || window.innerHeight;
      if (pinsAllowed) carGroup.updateMatrixWorld(true);
      for (let i = 0; i < hotspotLocalVecs.length; i++) {
        const el = hotspotBtnRefs.current[i];
        if (!el) continue;
        if (!pinsAllowed) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        projVec.copy(hotspotLocalVecs[i]).applyMatrix4(carGroup.matrixWorld).project(camera);
        if (projVec.z >= -1 && projVec.z <= 1) {
          const sx = (projVec.x * 0.5 + 0.5) * vw;
          const sy = (-projVec.y * 0.5 + 0.5) * vh;
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = scrollFade.toFixed(3);
          el.style.pointerEvents = scrollFade > 0.35 ? 'auto' : 'none';
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    };

    animate();

    // 13. Full Cleanup on Unmount
    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);
      stopDragging();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', stopDragging);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('pointerdown', handlePointerDown);
      canvasEl.removeEventListener('pointermove', handlePointerMove);
      canvasEl.removeEventListener('pointerup', stopDragging);
      canvasEl.removeEventListener('pointercancel', stopDragging);
      canvasEl.removeEventListener('dblclick', handleDoubleClick);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);

      smokePool.forEach((s) => {
        s.sprite.material.dispose();
        scene.remove(s.sprite);
      });
      exhaustGlowMat.dispose();
      headlightMats.forEach((m) => m.dispose());
      tailLightMats.forEach((m) => m.dispose());
      if (tailBarGeo) tailBarGeo.dispose();
      if (tailBarMat) tailBarMat.dispose();
      aoTex.dispose();
      aoGeo.dispose();
      aoMat.dispose();
      smokeTex.dispose();
      gridTex.dispose();
      underglowTex.dispose();
      underglowGeo.dispose();
      underglowMat.dispose();
      ringOuterGeo.dispose();
      ringOuterMat.dispose();
      ringInnerGeo.dispose();
      ringInnerMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      aeroGeos.forEach((g) => g.dispose());
      aeroMats.forEach((m) => m.dispose());
      aeroFlowTex.dispose();
      carbonTex.dispose();
      rotorTex.dispose();
      tireTex.dispose();
      if (wingDisposer) wingDisposer();
      if (brakeDisposer) brakeDisposer();
      floorGeo.dispose();
      shadowGeo.dispose();
      scanGroup.children.forEach((c) => c.geometry.dispose());
      disposeObjectMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      pmremGenerator.dispose();
      dracoLoader.dispose();
      renderer.dispose();

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleEngineRev = () => {
    playEngineRev();
    revTimerRef.current = 2.4;
    setRevActive(true);
    setTimeout(() => setRevActive(false), 2400);
  };

  // Motorsport keyboard shortcuts (desktop delight!)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'r') handleEngineRev();
      else if (k === 'd') onReplayDrift && onReplayDrift();
      else if (k === 'w') setAeroFlow((prev) => !prev);
      else if (k === 's') setScanMode(!scanModeRef.current);
      else if (k === 'l') setLightsOn((prev) => !prev);
      else if (k === 'h') setShowHotspots((prev) => !prev);
      else if (k === '1') setManualCamView('hero');
      else if (k === '2') setManualCamView('aero');
      else if (k === '3') setManualCamView('engine');
      else if (k === '4') setManualCamView('side');
      else if (k === 'escape') setActiveHotspotId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onReplayDrift, setScanMode, setManualCamView]);

  const activeHotspot = HOTSPOTS.find((h) => h.id === activeHotspotId) || null;
  const handleSelectHotspot = (spot) => {
    setActiveHotspotId(spot.id);
    setManualCamView(spot.preset);
  };
  const handleNextHotspot = () => {
    if (!activeHotspot) return;
    const idx = HOTSPOTS.findIndex((h) => h.id === activeHotspot.id);
    const next = HOTSPOTS[(idx + 1) % HOTSPOTS.length];
    handleSelectHotspot(next);
  };

  const presetButtonClass = (preset) =>
    `flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap transition-all cursor-pointer shrink-0 leading-none ${
      manualCamView === preset
        ? 'shadow-md font-semibold'
        : 'text-white/80 hover:text-white hover:bg-white/10'
    }`;

  return (
    <>
      <div className="fixed inset-0 pointer-events-auto z-10 select-none">
        <div ref={mountRef} className="w-full h-full select-none" />
      </div>

      {/* Live 3D-Projected Interactive Hotspot Pins (track the exact car part at 60fps!) */}
      <div className="fixed inset-0 z-30 pointer-events-none select-none overflow-hidden">
        {HOTSPOTS.map((spot, idx) => {
          const isSelected = activeHotspotId === spot.id;
          return (
            <button
              key={spot.id}
              ref={(el) => { hotspotBtnRefs.current[idx] = el; }}
              type="button"
              onClick={() => handleSelectHotspot(spot)}
              style={{
                opacity: 0,
                pointerEvents: 'none',
                borderColor: isSelected ? themeAccentHex : 'rgba(255,255,255,0.85)',
                backgroundColor: isSelected ? themeAccentHex : 'rgba(16,20,23,0.82)',
                color: isSelected ? targetAccentFg : '#FFFFFF',
              }}
              className="absolute top-0 left-0 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 shadow-lg backdrop-blur-sm flex items-center justify-center font-mono text-[9px] sm:text-[10px] font-bold transition-colors duration-200 cursor-pointer will-change-transform"
              title={`Inspect ${spot.title}`}
              aria-label={`Inspect ${spot.title}`}
            >
              {!isSelected && (
                <span
                  className="absolute inset-0 rounded-full animate-ping opacity-45"
                  style={{ backgroundColor: themeAccentHex }}
                />
              )}
              <span className="relative z-10">{spot.num}</span>
            </button>
          );
        })}
      </div>

      {/* Active Hotspot Engineering Inspection Card (Hero section only — never overlaps text!) */}
      {activeHotspot && showHotspots && !scanMode && !isDriftingUi && (scrollProgress || 0) < 0.055 && (
        <div className="fixed left-1/2 -translate-x-1/2 z-40 top-[9.0rem] sm:top-[4.75rem] w-[92vw] max-w-[330px] sm:max-w-[360px] rounded-2xl bg-[#101417]/90 backdrop-blur-md border border-white/15 p-3 sm:p-3.5 shadow-2xl text-white pointer-events-auto select-none animate-in fade-in duration-200">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span
                className="font-mono text-[9px] uppercase tracking-widest font-bold block"
                style={{ color: themeAccentHex }}
              >
                0{activeHotspot.num} // {activeHotspot.tag}
              </span>
              <h3 className="text-sm sm:text-base font-bold tracking-tight leading-snug">
                {activeHotspot.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspotId(null)}
              className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 cursor-pointer shrink-0"
              aria-label="Close hotspot details"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-white/75 leading-relaxed">
            {activeHotspot.detail}
          </p>
          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider">
            <span className="text-white/90 font-semibold">
              {activeHotspot.id === 'wing'
                ? `${activeTheme === 'red' ? '890' : '860'} KG ${activeHotspot.statLabel}`
                : activeHotspot.statLabel}
            </span>
            <button
              type="button"
              onClick={handleNextHotspot}
              className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              Next <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Live 9,000 RPM Rev Throttle Bar (pops up cleanly while revving!) */}
      {revActive && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40 top-[9.1rem] sm:top-auto sm:bottom-[4.35rem] w-[86vw] max-w-[300px] sm:max-w-[360px] rounded-full bg-[#101417]/90 backdrop-blur-md border border-[#D5001C]/40 px-3.5 py-2 shadow-2xl text-white font-mono pointer-events-none select-none"
        >
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-widest mb-1">
            <span className="text-[#FF4D5E] font-bold">4.0L FLAT-SIX</span>
            <span ref={revRpmTextRef} className="tabular-nums font-bold text-white">9,000 RPM</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              ref={revBarFillRef}
              className="h-full w-full rounded-full origin-left"
              style={{
                transform: 'scaleX(0.1)',
                background: 'linear-gradient(90deg, #70B82D 0%, #F59E0B 55%, #D5001C 100%)',
              }}
            />
          </div>
        </div>
      )}

      {/* Subtle First-Load Orbit Hint (responsive for BOTH desktop AND mobile!) */}
      {loadStatus === 'loaded' && !hasDragged && !scanMode && !aeroFlow && !revActive && !activeHotspot && (scrollProgress || 0) < 0.08 && (
        <div className="fixed top-[8.8rem] sm:top-auto sm:bottom-20 left-1/2 -translate-x-1/2 z-30 px-3 sm:px-3.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-[rgba(36,54,63,0.12)] font-mono text-[8px] sm:text-[10px] uppercase tracking-widest text-[#24363F]/75 pointer-events-none select-none transition-opacity duration-500 whitespace-nowrap">
          <span className="hidden sm:inline">Drag 360° • Tap pins • Keys: R Rev • L Lights • W Wind • S Scan</span>
          <span className="sm:hidden">Drag 360° • Tap numbered pins</span>
        </div>
      )}

      {/* Live LiDAR Diagnostics HUD Card (visible while scanning & not drifting) */}
      {scanMode && !isDriftingUi && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40 top-[9.1rem] sm:top-auto sm:bottom-[4.35rem] w-[92vw] max-w-[340px] sm:max-w-[520px] rounded-2xl bg-[#101417]/90 backdrop-blur-md border border-white/15 px-3.5 py-2 sm:py-2.5 shadow-2xl text-white pointer-events-none select-none transition-all duration-300"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full animate-pulse shrink-0"
                style={{ backgroundColor: themeAccentHex }}
              />
              <span className="font-bold text-white/95 truncate">
                LiDAR • {scanHud.zone}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-white/45 text-[8px] sm:text-[9px]">
                <span className="hidden sm:inline">1.24M PTS/S • </span>±0.02 MM
              </span>
              <span
                className="font-bold tabular-nums text-[11px]"
                style={{ color: themeAccentHex }}
              >
                {scanHud.pct}%
              </span>
            </div>
          </div>

          <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-100 ease-linear"
              style={{
                width: `${scanHud.pct}%`,
                backgroundColor: themeAccentHex,
                boxShadow: `0 0 10px ${themeAccentHex}`,
              }}
            />
          </div>

          <div className="mt-2 grid grid-cols-4 gap-1 text-[8px] sm:text-[9px] font-mono uppercase tracking-wide">
            {[
              { id: 1, label: 'Splitter' },
              { id: 2, label: 'Chassis' },
              { id: 3, label: 'Flat-Six' },
              { id: 4, label: 'Wing' },
            ].map((item) => {
              const done = scanHud.checked > item.id || (scanHud.checked === item.id && scanHud.pct >= 96);
              const active = scanHud.checked === item.id && !done;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-center gap-1 rounded-full px-1.5 py-0.5 border transition-colors ${
                    done
                      ? 'bg-white/10 border-white/25 text-white'
                      : active
                        ? 'bg-white/5 text-white'
                        : 'border-white/10 text-white/35'
                  }`}
                  style={active ? { borderColor: themeAccentHex, color: themeAccentHex } : undefined}
                >
                  {done && <Check className="w-2.5 h-2.5 shrink-0" style={{ color: themeAccentHex }} />}
                  <span className="truncate">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Wind-Tunnel Telemetry Pill (visible when Wind is active & not scanning/drifting) */}
      {aeroFlow && !scanMode && !isDriftingUi && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40 top-[9.1rem] sm:top-auto sm:bottom-[4.35rem] flex items-center gap-1.5 sm:gap-3.5 max-w-[95vw] rounded-full bg-[#101417]/90 backdrop-blur-md border border-white/15 px-2.5 sm:px-4 py-1.5 shadow-2xl text-white font-mono text-[8px] sm:text-[10px] uppercase tracking-wider pointer-events-none select-none whitespace-nowrap"
        >
          <span className="flex items-center gap-1 font-bold" style={{ color: themeAccentHex }}>
            <Wind className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            Tunnel
          </span>
          <span className="w-px h-3 bg-white/15" />
          <span className="tabular-nums text-white/90">
            <strong className="text-white">{revActive ? '302' : '240'}</strong> KM/H
          </span>
          <span className="w-px h-3 bg-white/15" />
          <span className="tabular-nums text-white/90">
            <strong className="text-white">{activeTheme === 'red' ? '890' : '860'}</strong> KG
          </span>
          <span className="w-px h-3 bg-white/15" />
          <span className="text-white/75">
            0.34 CD<span className="hidden sm:inline"> • 9 STREAMS</span>
          </span>
        </div>
      )}

      {/* Compact Single-Row Floating 3D Telemetry & Camera Dock (fits cleanly on 360px+ phones!) */}
      <div
        className="fixed left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 sm:gap-1 bg-[#141719]/90 backdrop-blur-md px-1.5 sm:px-2.5 py-1.5 rounded-full border border-white/15 shadow-2xl pointer-events-auto max-w-[96vw] overflow-x-auto no-scrollbar select-none"
        style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <button
          onClick={() => setManualCamView(manualCamView === 'hero' ? null : 'hero')}
          className={presetButtonClass('hero')}
          style={manualCamView === 'hero' ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="3/4 Front Hero Angle (1)"
        >
          <Camera className="w-3.5 h-3.5 shrink-0" />
          <span>Hero</span>
        </button>

        <button
          onClick={() => setManualCamView(manualCamView === 'aero' ? null : 'aero')}
          className={presetButtonClass('aero')}
          style={manualCamView === 'aero' ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="Rear 3/4 Aero View"
        >
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span>Aero</span>
        </button>

        <button
          onClick={() => setManualCamView(manualCamView === 'engine' ? null : 'engine')}
          className={presetButtonClass('engine')}
          style={manualCamView === 'engine' ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="Rear 4.0L Engine Decklid View"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Eng</span>
        </button>

        <button
          onClick={() => setManualCamView(manualCamView === 'side' ? null : 'side')}
          className={presetButtonClass('side')}
          style={manualCamView === 'side' ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="Side Profile Stance"
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>Side</span>
        </button>

        {manualCamView && (
          <button
            onClick={() => setManualCamView(null)}
            className="px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[8px] sm:text-[10px] font-mono uppercase whitespace-nowrap text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0"
            title="Resume Scroll Camera Choreography"
          >
            Auto
          </button>
        )}

        <div className="w-px h-4 bg-white/20 mx-0.5 sm:mx-1 shrink-0" />

        <button
          onClick={() => onReplayDrift && onReplayDrift()}
          className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0 leading-none"
          title="Replay Right-to-Left Drift Entrance"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Drift</span>
        </button>

        <button
          onClick={handleEngineRev}
          className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 bg-[#D5001C] text-white rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap tracking-wider hover:bg-[#b00017] transition-all shadow-md active:scale-95 cursor-pointer font-bold shrink-0 leading-none ${
            revActive ? 'ring-2 ring-white/60 scale-[1.03]' : ''
          }`}
          title="Rev 4.0L Flat-6 Boxer Engine to 9,000 RPM"
        >
          <Volume2 className={`w-3.5 h-3.5 shrink-0 ${revActive ? 'animate-ping' : ''}`} />
          <span>{revActive ? '9K!' : 'Rev'}</span>
        </button>

        <button
          onClick={() => setLightsOn((prev) => !prev)}
          className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap transition-all shrink-0 cursor-pointer text-white/80 hover:text-white hover:bg-white/10 leading-none"
          style={lightsOn ? { backgroundColor: '#F59E0B', color: '#111827' } : undefined}
          title="Toggle LED Headlights & Tail Lights (L)"
        >
          <Lightbulb className="w-3.5 h-3.5 shrink-0" />
          <span className="sm:hidden">Lts</span>
        </button>

        <button
          onClick={() => {
            setShowHotspots((prev) => {
              if (prev) setActiveHotspotId(null);
              return !prev;
            });
          }}
          className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap transition-all shrink-0 cursor-pointer text-white/80 hover:text-white hover:bg-white/10 leading-none"
          style={showHotspots ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="Toggle Interactive 3D Hotspots (H)"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="sm:hidden">Pins</span>
        </button>

        <button
          onClick={() => setAeroFlow((prev) => !prev)}
          className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap transition-all shrink-0 cursor-pointer text-white/80 hover:text-white hover:bg-white/10 leading-none"
          style={aeroFlow ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="Toggle Wind-Tunnel Aero Airflow Streams (W)"
        >
          <Wind className="w-3.5 h-3.5 shrink-0" />
          <span className="sm:hidden">Wind</span>
        </button>

        <button
          onClick={() => setScanMode(!scanMode)}
          className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full text-[7px] sm:text-[11px] font-mono uppercase whitespace-nowrap transition-all shrink-0 cursor-pointer text-white/80 hover:text-white hover:bg-white/10 leading-none"
          style={scanMode ? { backgroundColor: themeAccentHex, color: targetAccentFg } : undefined}
          title="Toggle LiDAR Telemetry Laser Scan (S)"
        >
          <Activity className="w-3.5 h-3.5 shrink-0" />
          <span className="sm:hidden">Scan</span>
        </button>
      </div>
    </>
  );
}
