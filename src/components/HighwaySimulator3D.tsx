import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  Ambulance,
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  CloudFog,
  Eye,
  Globe,
  Layers,
  Moon,
  Radio,
  ShieldCheck,
  Sun,
  Sunset,
  Trees,
  Truck,
} from 'lucide-react';
import {
  BlockSignalState,
  LED_STATE_CONFIG,
  getLedPulseMultiplier,
} from '../config/ledStates';
import { HazardScenarioId } from '../data/roadawareData';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  CorridorZoneId,
  HazardSideId,
  LIGHTING_THEMES,
  SCENARIO_DISPATCH_META,
  TIMELINE_STAGE_LABELS,
  TimeOfDayId,
  ZONE_CONFIGS,
} from './simulator/simulatorConfig';
import {
  createAsphaltTexture,
  createSkyGradientTexture,
  createSolarPanelTexture,
} from './simulator/simulatorTextures';
import {
  createArticulatedCow,
  createArticulatedDeer,
  getCorridorCenterX,
  getCorridorYaw,
  updateBoxStripRibbonGeometry,
  updateRoadRibbonGeometry,
} from './simulator/simulatorGeometry';

type VehicleKind = 'car' | 'suv' | 'truck' | 'bus';

interface VehicleSimState {
  kind: VehicleKind;
  direction: 1 | -1; // -1 = Right carriageway northbound (-Z), +1 = Left carriageway southbound (+Z)
  laneOffset: number;
  z: number;
  baseSpeed: number;
  currentSpeed: number;
  length: number;
  width: number;
  bodyHeight: number;
  cabinHeight: number;
  cabinOffsetZ: number;
  cabinScaleZ: number;
  bodyColor: THREE.Color;
  cabinColor: THREE.Color;
}

const MAX_POLES = 6;
const ROAD_LENGTH = 160;
const ROAD_SEGMENTS = 96;
const STUD_COUNT = 36;
const VEHICLE_SPECS: Array<{
  kind: VehicleKind;
  direction: 1 | -1;
  laneOffset: number;
  z: number;
  speed: number;
  color: number;
}> = [
  // Right carriageway (northbound -Z, local X > 0)
  { kind: 'car', direction: -1, laneOffset: 2.5, z: 34, speed: 12.2, color: 0x475569 },
  { kind: 'suv', direction: -1, laneOffset: 5.5, z: 48, speed: 10.8, color: 0x3d5a40 },
  { kind: 'truck', direction: -1, laneOffset: 5.5, z: 66, speed: 9.2, color: 0x52525b },
  { kind: 'bus', direction: -1, laneOffset: 5.5, z: -26, speed: 9.6, color: 0x3f6212 },
  { kind: 'car', direction: -1, laneOffset: 2.5, z: -48, speed: 12.6, color: 0x334155 },
  { kind: 'suv', direction: -1, laneOffset: 2.5, z: 10, speed: 11.4, color: 0x78716c },
  { kind: 'car', direction: -1, laneOffset: 5.5, z: -64, speed: 11.8, color: 0x64748b },
  // Left carriageway (southbound +Z, local X < 0)
  { kind: 'car', direction: 1, laneOffset: -2.5, z: -42, speed: 12.0, color: 0x27272a },
  { kind: 'bus', direction: 1, laneOffset: -5.5, z: -64, speed: 9.4, color: 0x4d6b53 },
  { kind: 'truck', direction: 1, laneOffset: -5.5, z: -18, speed: 9.0, color: 0x64748b },
  { kind: 'suv', direction: 1, laneOffset: -2.5, z: 8, speed: 11.5, color: 0x57534e },
  { kind: 'car', direction: 1, laneOffset: -5.5, z: 32, speed: 11.0, color: 0x475569 },
  { kind: 'car', direction: 1, laneOffset: -2.5, z: 54, speed: 12.5, color: 0x334155 },
  { kind: 'truck', direction: 1, laneOffset: -5.5, z: 68, speed: 9.1, color: 0x3f3f46 },
];

const _dummy = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _followOffset = new THREE.Vector3();
const _colorTmp = new THREE.Color();

const TAIL_IDLE = new THREE.Color('#7F1D1D');
const TAIL_BRAKE = new THREE.Color('#FF1F2D');

function createVehicleDimensions(
  kind: VehicleKind,
  colorHex: number
): Omit<VehicleSimState, 'direction' | 'laneOffset' | 'z' | 'baseSpeed' | 'currentSpeed'> {
  if (kind === 'bus') {
    return {
      kind,
      length: 8.6,
      width: 2.35,
      bodyHeight: 1.35,
      cabinHeight: 1.55,
      cabinOffsetZ: 0.05,
      cabinScaleZ: 0.96,
      bodyColor: new THREE.Color(colorHex),
      cabinColor: new THREE.Color(0xe2e8f0),
    };
  }
  if (kind === 'truck') {
    return {
      kind,
      length: 7.4,
      width: 2.25,
      bodyHeight: 1.05,
      cabinHeight: 1.65,
      cabinOffsetZ: 0.25,
      cabinScaleZ: 0.72,
      bodyColor: new THREE.Color(0xdbe3ec),
      cabinColor: new THREE.Color(colorHex),
    };
  }
  if (kind === 'suv') {
    return {
      kind,
      length: 4.5,
      width: 1.92,
      bodyHeight: 0.85,
      cabinHeight: 0.68,
      cabinOffsetZ: 0.1,
      cabinScaleZ: 0.68,
      bodyColor: new THREE.Color(colorHex),
      cabinColor: new THREE.Color(0x0f172a),
    };
  }
  return {
    kind,
    length: 4.2,
    width: 1.82,
    bodyHeight: 0.68,
    cabinHeight: 0.56,
    cabinOffsetZ: 0.08,
    cabinScaleZ: 0.58,
    bodyColor: new THREE.Color(colorHex),
    cabinColor: new THREE.Color(0x0f172a),
  };
}

/**
 * Computes independent directional face signal state for pole `poleIndex`
 * based on active scenario, corridor pole count, hazard carriageway side,
 * and current 5-step Operating Principle stage (`stageIdx`).
 */
function computePoleDirectionalStates(
  poleIndex: number,
  poleCount: number,
  scenario: HazardScenarioId,
  hazardSide: HazardSideId,
  stageIdx: number
): { rightFace: BlockSignalState; leftFace: BlockSignalState } {
  if (scenario === 'clear' || stageIdx < 2) {
    return { rightFace: 'green', leftFace: 'green' };
  }

  const isFourPole = poleCount === 4;
  let rightFace: BlockSignalState = 'green';
  let leftFace: BlockSignalState = 'green';

  const applyUpstreamCascade = (distFromHazardPole: number): BlockSignalState => {
    if (distFromHazardPole < 0) return 'green';
    if (scenario === 'fog') {
      if (stageIdx >= 3 && distFromHazardPole === 0) return 'doubleYellow';
      if (distFromHazardPole <= 1) return 'singleYellow';
      return 'green';
    }
    if (distFromHazardPole === 0 && stageIdx >= 3) return 'red';
    if (distFromHazardPole === 1 && stageIdx >= 3) return 'doubleYellow';
    if (distFromHazardPole <= 2) return 'singleYellow';
    return 'green';
  };

  // Right carriageway travels +Z -> -Z (approaching lower Z).
  // So upstream poles have index <= redIdx.
  if (hazardSide === 'right' || hazardSide === 'both') {
    const rightRedIdx =
      hazardSide === 'both'
        ? isFourPole
          ? 1
          : 2
        : isFourPole
          ? 2
          : 3;
    const dist = rightRedIdx - poleIndex;
    rightFace = applyUpstreamCascade(dist);
  }

  // Left carriageway travels -Z -> +Z (approaching higher Z).
  // So upstream poles have index >= redIdx.
  if (hazardSide === 'left' || hazardSide === 'both') {
    const leftRedIdx =
      hazardSide === 'both'
        ? isFourPole
          ? 2
          : 3
        : isFourPole
          ? 1
          : 2;
    const dist = poleIndex - leftRedIdx;
    leftFace = applyUpstreamCascade(dist);
  }

  return { rightFace, leftFace };
}

function getPeakCarriagewayState(
  scenario: HazardScenarioId,
  hazardSide: HazardSideId,
  stageIdx: number,
  targetSide: 'left' | 'right'
): BlockSignalState {
  if (scenario === 'clear' || stageIdx < 2) return 'green';
  if (hazardSide !== 'both' && hazardSide !== targetSide) return 'green';
  if (scenario === 'fog') {
    return stageIdx >= 3 ? 'doubleYellow' : 'singleYellow';
  }
  return stageIdx >= 3 ? 'red' : 'singleYellow';
}

export const HighwaySimulator3D: React.FC = () => {
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [scenario, setScenario] = useState<HazardScenarioId>('clear');
  const [hazardSide, setHazardSide] = useState<HazardSideId>('right');
  const [zone, setZone] = useState<CorridorZoneId>('standard');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayId>('day');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('orbit');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [timelineStageIdx, setTimelineStageIdx] = useState<number>(4);
  const [dispatchElapsed, setDispatchElapsed] = useState<number>(0);
  const [dispatchComplete, setDispatchComplete] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const scenarioRef = useRef<HazardScenarioId>('clear');
  const hazardSideRef = useRef<HazardSideId>('right');
  const zoneRef = useRef<CorridorZoneId>('standard');
  const timeOfDayRef = useRef<TimeOfDayId>('day');
  const cameraPresetRef = useRef<CameraPresetId>('orbit');
  const cascadeStageRef = useRef<number>(4);
  const reducedMotionRef = useRef<boolean>(false);

  const transitionGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.orbit.position),
    target: new THREE.Vector3(...CAMERA_PRESETS.orbit.target),
  });

  const handleSelectScenario = (nextScenario: HazardScenarioId) => {
    setScenario(nextScenario);
    const meta = SCENARIO_DISPATCH_META[nextScenario];
    setHazardSide(meta.defaultSide);
    hazardSideRef.current = meta.defaultSide;
    if (nextScenario === 'wildlife' && zone === 'standard') {
      setZone('wildlife');
    }
  };

  useEffect(() => {
    hazardSideRef.current = hazardSide;
  }, [hazardSide]);

  useEffect(() => {
    zoneRef.current = zone;
  }, [zone]);

  useEffect(() => {
    timeOfDayRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    cameraPresetRef.current = cameraPreset;
  }, [cameraPreset]);

  // Synchronized ~1.0s Operating Principle timeline
  useEffect(() => {
    scenarioRef.current = scenario;
    if (scenario === 'clear') {
      cascadeStageRef.current = 4;
      setTimelineStageIdx(4);
      setDispatchElapsed(0);
      setDispatchComplete(false);
      return;
    }

    const targetTime = SCENARIO_DISPATCH_META[scenario].latencySec;
    cascadeStageRef.current = 0;
    setTimelineStageIdx(0);
    setDispatchElapsed(0.1);
    setDispatchComplete(false);

    const startTs = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - startTs) / 1000;
      const ratio = Math.min(1, elapsed / targetTime);

      const stage =
        ratio < 0.22 ? 0 : ratio < 0.45 ? 1 : ratio < 0.72 ? 2 : ratio < 0.95 ? 3 : 4;
      cascadeStageRef.current = stage;
      setTimelineStageIdx(stage);

      if (elapsed >= targetTime) {
        setDispatchElapsed(targetTime);
        setDispatchComplete(true);
        window.clearInterval(timer);
      } else {
        setDispatchElapsed(Number(elapsed.toFixed(1)));
      }
    }, 55);

    return () => window.clearInterval(timer);
  }, [scenario]);

  const handleSelectCameraPreset = (presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    cameraPresetRef.current = presetId;
    const cfg = CAMERA_PRESETS[presetId];
    transitionGoalRef.current.pos.set(...cfg.position);
    transitionGoalRef.current.target.set(...cfg.target);
    transitionGoalRef.current.active = true;
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mediaQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    const mount = canvasMountRef.current;
    if (!mount) {
      return () => mediaQuery.removeEventListener('change', handleMotionChange);
    }

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return () => mediaQuery.removeEventListener('change', handleMotionChange);
    }

    const initialW = mount.clientWidth || 1000;
    const initialH = mount.clientHeight || 560;

    const isMobileScreen = window.innerWidth < 768;
    renderer.setSize(initialW, initialH);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_THEMES.day.exposure;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();

    const skyTextures: Record<TimeOfDayId, THREE.CanvasTexture> = {
      day: createSkyGradientTexture(LIGHTING_THEMES.day.skyTop, LIGHTING_THEMES.day.skyBottom),
      dusk: createSkyGradientTexture(LIGHTING_THEMES.dusk.skyTop, LIGHTING_THEMES.dusk.skyBottom),
      night: createSkyGradientTexture(LIGHTING_THEMES.night.skyTop, LIGHTING_THEMES.night.skyBottom),
    };
    scene.background = skyTextures.day;
    const fog = new THREE.FogExp2(LIGHTING_THEMES.day.fogColor, LIGHTING_THEMES.day.baseFogDensity);
    scene.fog = fog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(48, initialW / initialH, 0.1, 300);
    camera.position.set(...CAMERA_PRESETS.orbit.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.orbit.target);
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 6;
    controls.maxDistance = 95;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;

    const cancelTransition = () => {
      transitionGoalRef.current.active = false;
    };
    controls.addEventListener('start', cancelTransition);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_THEMES.day.hemiSky,
      LIGHTING_THEMES.day.hemiGround,
      LIGHTING_THEMES.day.hemiIntensity
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      LIGHTING_THEMES.day.sunColor,
      LIGHTING_THEMES.day.sunIntensity
    );
    sunLight.position.set(28, 42, 22);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 140;
      const d = 55;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
    }
    scene.add(sunLight);

    // Terrain
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3b4e38, roughness: 0.96 });
    const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 220), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.05;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Road, Verge & Median Divider Ribbons
    const asphaltTex = createAsphaltTexture(maxAnisotropy);
    const roadGeo = new THREE.BufferGeometry();
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.86, metalness: 0.05 })
    );
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    const vergeGeo = new THREE.BufferGeometry();
    const vergeMesh = new THREE.Mesh(
      vergeGeo,
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
    );
    vergeMesh.receiveShadow = true;
    scene.add(vergeMesh);

    const medianGeo = new THREE.BufferGeometry();
    const medianMesh = new THREE.Mesh(
      medianGeo,
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 })
    );
    medianMesh.castShadow = true;
    medianMesh.receiveShadow = true;
    scene.add(medianMesh);

    // Smart road studs along lane borders
    const studInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.18, 0.05, 0.45),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
      STUD_COUNT * 2
    );
    scene.add(studInst);

    // Natural perimeter trees (strictly outside highway edges, never poles)
    const treeCount = 26;
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.26, 2.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 }),
      treeCount
    );
    const foliageInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.55, 4.1, 8),
      new THREE.MeshStandardMaterial({ color: 0x2f5d32, roughness: 0.88 }),
      treeCount
    );
    foliageInst.castShadow = true;
    scene.add(trunkInst);
    scene.add(foliageInst);

    // --- MEDIAN-ONLY TWO-FACED POLES (LIGHTS ONLY — NO SCREENS OR DISPLAY BOARDS) ---
    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xd9e1e8,
      metalness: 0.76,
      roughness: 0.24,
    });
    const anodizedDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e2421,
      metalness: 0.4,
      roughness: 0.45,
    });
    const solarTex = createSolarPanelTexture(maxAnisotropy);
    const solarMat = new THREE.MeshStandardMaterial({
      map: solarTex,
      metalness: 0.25,
      roughness: 0.25,
      emissive: new THREE.Color(0x1f4d2b),
      emissiveIntensity: LIGHTING_THEMES.day.solarGlow,
    });

    // 1. Cylindrical brushed-aluminium mast
    const mastInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.15, 0.2, 5.1, 16),
      brushedSilverMat,
      MAX_POLES
    );
    mastInst.castShadow = true;
    scene.add(mastInst);

    // 2. Base mounting collar flange
    const flangeInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.24, 14),
      anodizedDarkMat,
      MAX_POLES
    );
    scene.add(flangeInst);

    // 3. Angled solar canopy
    const solarInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.45, 0.06, 1.05),
      solarMat,
      MAX_POLES
    );
    solarInst.castShadow = true;
    scene.add(solarInst);

    // 4. Sweeping 360° camera + thermal + radar sensor pod at pole top
    const headSensorInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.46, 0.26, 0.46),
      anodizedDarkMat,
      MAX_POLES
    );
    scene.add(headSensorInst);

    // 5. Sleek two-faced vertical LED strip carrier housing (no screens)
    const ledHousingInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.76, 2.55, 0.28),
      anodizedDarkMat,
      MAX_POLES
    );
    ledHousingInst.castShadow = true;
    scene.add(ledHousingInst);

    // 6. THREE vertical LED strips per face (+Z face = Right carriageway, -Z face = Left carriageway)
    const ledStripInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.085, 2.32, 0.045),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
      MAX_POLES * 6
    );
    scene.add(ledStripInst);

    // Expanding cyan ground radar rings per median pole
    const poleRadarRings: Array<{
      group: THREE.Group;
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
    }> = [];
    const radarGeo = new THREE.RingGeometry(0.65, 0.88, 36);
    for (let i = 0; i < MAX_POLES; i++) {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(radarGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = -0.84;
      group.add(mesh);
      scene.add(group);
      poleRadarRings.push({ group, mesh, mat });
    }

    // Directional Red ground laser stop lines (Right carriageway & Left carriageway)
    const makeStopLineGroup = (xCenter: number) => {
      const grp = new THREE.Group();
      const lineMat = new THREE.MeshBasicMaterial({
        color: 0xff2432,
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.05, 0.26), lineMat);
      beam.position.set(xCenter, 0.04, 0);
      grp.add(beam);

      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.7), glowMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(xCenter, 0.025, 0);
      grp.add(glow);
      grp.visible = false;
      scene.add(grp);
      return { grp, lineMat, glowMat };
    };

    const stopLineRight = makeStopLineGroup(4.1);
    const stopLineLeft = makeStopLineGroup(-4.1);

    // --- TRAFFIC VEHICLES (INSTANCED) ---
    const activeVehicleSpecs = isMobileScreen
      ? [
          ...VEHICLE_SPECS.filter((s) => s.direction === -1).slice(0, 3),
          ...VEHICLE_SPECS.filter((s) => s.direction === 1).slice(0, 3),
        ]
      : VEHICLE_SPECS;

    const vehicles: VehicleSimState[] = activeVehicleSpecs.map((spec) => ({
      ...createVehicleDimensions(spec.kind, spec.color),
      direction: spec.direction,
      laneOffset: spec.laneOffset,
      z: spec.z,
      baseSpeed: spec.speed,
      currentSpeed: spec.speed,
    }));
    const vCount = vehicles.length;

    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
    wheelGeo.rotateZ(Math.PI / 2);

    const vehicleBodyInst = new THREE.InstancedMesh(
      unitBoxGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.35 }),
      vCount
    );
    vehicleBodyInst.castShadow = true;
    scene.add(vehicleBodyInst);

    const vehicleCabinInst = new THREE.InstancedMesh(
      unitBoxGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.24, metalness: 0.45 }),
      vCount
    );
    vehicleCabinInst.castShadow = true;
    scene.add(vehicleCabinInst);

    const vehicleWheelInst = new THREE.InstancedMesh(
      wheelGeo,
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }),
      vCount * 4
    );
    scene.add(vehicleWheelInst);

    const vehicleHeadlightInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.28, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, toneMapped: false }),
      vCount * 2
    );
    scene.add(vehicleHeadlightInst);

    const vehicleHeadlightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const vehicleHeadlightBeamInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(2.1, 7.5),
      vehicleHeadlightBeamMat,
      vCount
    );
    scene.add(vehicleHeadlightBeamInst);

    const vehicleTaillightInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
      vCount * 2
    );
    scene.add(vehicleTaillightInst);

    vehicles.forEach((v, idx) => {
      vehicleBodyInst.setColorAt(idx, v.bodyColor);
      vehicleCabinInst.setColorAt(idx, v.cabinColor);
      vehicleTaillightInst.setColorAt(idx * 2, TAIL_IDLE);
      vehicleTaillightInst.setColorAt(idx * 2 + 1, TAIL_IDLE);
    });
    if (vehicleBodyInst.instanceColor) vehicleBodyInst.instanceColor.needsUpdate = true;
    if (vehicleCabinInst.instanceColor) vehicleCabinInst.instanceColor.needsUpdate = true;
    if (vehicleTaillightInst.instanceColor) vehicleTaillightInst.instanceColor.needsUpdate = true;

    // --- HAZARD ACTORS ---
    const deer = createArticulatedDeer();
    deer.group.visible = false;
    scene.add(deer.group);

    const cow = createArticulatedCow();
    cow.group.visible = false;
    scene.add(cow.group);

    const stalledGroup = new THREE.Group();
    const stalledChassis = new THREE.Mesh(
      new THREE.BoxGeometry(2.25, 0.9, 6.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 })
    );
    stalledChassis.position.y = 0.85;
    stalledChassis.castShadow = true;
    stalledGroup.add(stalledChassis);

    const stalledCargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.65, 4.6),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 })
    );
    stalledCargo.position.set(0, 2.05, 0.8);
    stalledCargo.castShadow = true;
    stalledGroup.add(stalledCargo);

    const stalledCab = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 1.45, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
    );
    stalledCab.position.set(0, 1.8, -2.35);
    stalledCab.castShadow = true;
    stalledGroup.add(stalledCab);

    const blinkerMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a, toneMapped: false });
    [
      [-0.85, 1.0, 3.42],
      [0.85, 1.0, 3.42],
      [-0.85, 2.65, -2.35],
      [0.85, 2.65, -2.35],
    ].forEach(([bx, by, bz]) => {
      const bMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), blinkerMat);
      bMesh.position.set(bx, by, bz);
      stalledGroup.add(bMesh);
    });
    stalledGroup.visible = false;
    scene.add(stalledGroup);

    const accidentGroup = new THREE.Group();
    const wreckA = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.85, 4.1),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    wreckA.position.set(-1.1, 0.65, -0.8);
    wreckA.rotation.y = 0.55;
    wreckA.castShadow = true;
    accidentGroup.add(wreckA);

    const wreckB = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.0, 4.3),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 })
    );
    wreckB.position.set(1.2, 0.72, 0.7);
    wreckB.rotation.y = -0.68;
    wreckB.castShadow = true;
    accidentGroup.add(wreckB);

    const smokePuffs: THREE.Mesh[] = [];
    const smokeMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.48,
      roughness: 1,
    });
    for (let s = 0; s < 6; s++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 + s * 0.1, 10, 10), smokeMat);
      puff.position.set(s % 2 === 0 ? -0.3 : 0.35, 1.4 + s * 0.65, 0);
      accidentGroup.add(puff);
      smokePuffs.push(puff);
    }
    accidentGroup.visible = false;
    scene.add(accidentGroup);

    const fogCloudGroup = new THREE.Group();
    const fogPuffMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      roughness: 1,
    });
    const fogClouds: THREE.Mesh[] = [];
    for (let f = 0; f < 10; f++) {
      const cloud = new THREE.Mesh(
        new THREE.SphereGeometry(4.8 + (f % 3) * 1.4, 14, 10),
        fogPuffMat
      );
      cloud.scale.set(1.8, 0.42, 2.2);
      cloud.position.set(f % 2 === 0 ? -3.8 : 4.2, 1.4 + (f % 3) * 0.55, -26 + f * 5.2);
      fogCloudGroup.add(cloud);
      fogClouds.push(cloud);
    }
    fogCloudGroup.visible = false;
    scene.add(fogCloudGroup);

    let appliedZone: CorridorZoneId | null = null;
    let appliedSide: HazardSideId | null = null;
    let appliedTime: TimeOfDayId | null = null;

    const positionStaticProps = (activeZone: CorridorZoneId, activeSide: HazardSideId) => {
      const cfg = ZONE_CONFIGS[activeZone];
      const amp = cfg.curveAmplitude;

      // Stop lines follow carriageway geometry & side
      const stopZRight = activeSide === 'both' ? 6.5 : -1.5;
      stopLineRight.grp.position.set(getCorridorCenterX(stopZRight, amp), 0, stopZRight);
      stopLineRight.grp.rotation.y = getCorridorYaw(stopZRight, amp);

      const stopZLeft = activeSide === 'both' ? -6.5 : 1.5;
      stopLineLeft.grp.position.set(getCorridorCenterX(stopZLeft, amp), 0, stopZLeft);
      stopLineLeft.grp.rotation.y = getCorridorYaw(stopZLeft, amp);

      const sideSign = activeSide === 'left' ? -1 : 1;
      const stalledZ = activeSide === 'both' ? 0 : activeSide === 'left' ? 14 : -14;
      const stalledYaw = getCorridorYaw(stalledZ, amp);
      const stalledCx = getCorridorCenterX(stalledZ, amp);
      stalledGroup.position.set(
        stalledCx + Math.cos(stalledYaw) * (sideSign * 5.4),
        0,
        stalledZ - Math.sin(stalledYaw) * (sideSign * 5.4)
      );
      stalledGroup.rotation.y = activeSide === 'left' ? stalledYaw + Math.PI : stalledYaw;

      const accZ = activeSide === 'both' ? 0 : activeSide === 'left' ? 14 : -14;
      const accYaw = getCorridorYaw(accZ, amp);
      const accCx = getCorridorCenterX(accZ, amp);
      const accLateral = activeSide === 'both' ? 0 : sideSign * 4.2;
      accidentGroup.position.set(
        accCx + Math.cos(accYaw) * accLateral,
        0,
        accZ - Math.sin(accYaw) * accLateral
      );
      accidentGroup.rotation.y = accYaw;
    };

    const rebuildZoneLayout = (activeZone: CorridorZoneId, activeSide: HazardSideId) => {
      const cfg = ZONE_CONFIGS[activeZone];
      const amp = cfg.curveAmplitude;

      updateRoadRibbonGeometry(roadGeo, 16.4, ROAD_LENGTH, ROAD_SEGMENTS, amp, 0);
      updateRoadRibbonGeometry(vergeGeo, 21.8, ROAD_LENGTH, ROAD_SEGMENTS, amp, -0.02);
      updateBoxStripRibbonGeometry(medianGeo, 0.85, 0.9, ROAD_LENGTH, ROAD_SEGMENTS, amp, 0);

      for (let t = 0; t < treeCount; t++) {
        const zPos = -72 + (t / (treeCount - 1)) * 144;
        const side = t % 2 === 0 ? 1 : -1;
        const cx = getCorridorCenterX(zPos, amp);
        const distOut = 13.8 + (t % 3) * 2.4;
        const scaleTree = activeZone === 'wildlife' ? 1.18 : 0.95;

        _dummy.position.set(cx + side * distOut, 1.05, zPos);
        _dummy.rotation.set(0, t * 0.7, 0);
        _dummy.scale.setScalar(scaleTree);
        _dummy.updateMatrix();
        trunkInst.setMatrixAt(t, _dummy.matrix);

        _dummy.position.set(cx + side * distOut, 3.6, zPos);
        _dummy.updateMatrix();
        foliageInst.setMatrixAt(t, _dummy.matrix);
      }
      trunkInst.instanceMatrix.needsUpdate = true;
      foliageInst.instanceMatrix.needsUpdate = true;

      const zList = cfg.poleZPositions;
      for (let i = 0; i < MAX_POLES; i++) {
        const visible = i < zList.length;
        const z = visible ? zList[i] : 9999;
        const cx = visible ? getCorridorCenterX(z, amp) : 9999;
        const yaw = visible ? getCorridorYaw(z, amp) : 0;
        const s = visible ? 1 : 0.0001;

        poleRadarRings[i].group.visible = visible;
        poleRadarRings[i].group.position.set(cx, 0.9, z);
        poleRadarRings[i].group.rotation.y = yaw;

        // Cylindrical mast
        _dummy.position.set(cx, 3.45, z);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        mastInst.setMatrixAt(i, _dummy.matrix);

        // Base flange
        _dummy.position.set(cx, 1.02, z);
        _dummy.updateMatrix();
        flangeInst.setMatrixAt(i, _dummy.matrix);

        // Angled solar canopy at pole top
        _dummy.position.set(cx, 6.1, z);
        _dummy.rotation.set(0.21, yaw, 0);
        _dummy.updateMatrix();
        solarInst.setMatrixAt(i, _dummy.matrix);

        // Slim vertical light-bar housing (NO screen/board)
        _dummy.position.set(cx, 3.55, z);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.updateMatrix();
        ledHousingInst.setMatrixAt(i, _dummy.matrix);
      }

      mastInst.instanceMatrix.needsUpdate = true;
      flangeInst.instanceMatrix.needsUpdate = true;
      solarInst.instanceMatrix.needsUpdate = true;
      ledHousingInst.instanceMatrix.needsUpdate = true;

      positionStaticProps(activeZone, activeSide);
    };

    const applyLightingTheme = (activeTime: TimeOfDayId, activeScenario: HazardScenarioId) => {
      const theme = LIGHTING_THEMES[activeTime];
      scene.background = skyTextures[activeTime];
      fog.color.setHex(theme.fogColor);
      fog.density = activeScenario === 'fog' ? theme.baseFogDensity * 3.1 : theme.baseFogDensity;

      sunLight.color.setHex(theme.sunColor);
      sunLight.intensity = theme.sunIntensity;
      hemiLight.color.setHex(theme.hemiSky);
      hemiLight.groundColor.setHex(theme.hemiGround);
      hemiLight.intensity = theme.hemiIntensity;
      renderer.toneMappingExposure = theme.exposure;
      solarMat.emissiveIntensity = theme.solarGlow;
      vehicleHeadlightBeamMat.opacity =
        activeTime === 'night' ? 0.32 : activeTime === 'dusk' ? 0.2 : 0.05;
    };

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 1000;
      const h = mount.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    const clock = new THREE.Clock();
    let frameId = 0;
    let isPaused = document.hidden;

    const handleVisibilityChange = () => {
      isPaused = document.hidden;
      if (!isPaused) {
        clock.getDelta();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isPaused) {
          frameId = window.setTimeout(poll, 120);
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
    }

    function tick() {
      if (isPaused) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const rawDelta = Math.min(clock.getDelta(), 0.08);
      const motionScale = reducedMotionRef.current ? 0.35 : 1.0;
      const delta = rawDelta * motionScale;
      const elapsed = clock.getElapsedTime();

      const activeScenario = scenarioRef.current;
      const activeSide = hazardSideRef.current;
      const activeZone = zoneRef.current;
      const activeTime = timeOfDayRef.current;
      const stageIdx = cascadeStageRef.current;
      const zoneCfg = ZONE_CONFIGS[activeZone];
      const curveAmp = zoneCfg.curveAmplitude;

      if (activeZone !== appliedZone) {
        rebuildZoneLayout(activeZone, activeSide);
        appliedZone = activeZone;
        appliedSide = activeSide;
      } else if (activeSide !== appliedSide) {
        positionStaticProps(activeZone, activeSide);
        appliedSide = activeSide;
      }

      if (activeTime !== appliedTime) {
        applyLightingTheme(activeTime, activeScenario);
        appliedTime = activeTime;
      } else {
        const baseDensity = LIGHTING_THEMES[activeTime].baseFogDensity;
        fog.density = THREE.MathUtils.damp(
          fog.density,
          activeScenario === 'fog' ? baseDensity * 3.1 : baseDensity,
          3.5,
          rawDelta
        );
      }

      // Active hazard actors
      deer.group.visible = activeScenario === 'wildlife';
      cow.group.visible = activeScenario === 'stray';
      stalledGroup.visible = activeScenario === 'stalled';
      accidentGroup.visible = activeScenario === 'accident';
      fogCloudGroup.visible = activeScenario === 'fog';

      const showStopLines =
        activeScenario !== 'clear' && activeScenario !== 'fog' && stageIdx >= 3;
      stopLineRight.grp.visible =
        showStopLines && (activeSide === 'right' || activeSide === 'both');
      stopLineLeft.grp.visible =
        showStopLines && (activeSide === 'left' || activeSide === 'both');

      // Update median two-faced directional poles (3 vertical LED strips per face)
      const zList = zoneCfg.poleZPositions;
      const ledOffsetsX = [-0.21, 0, 0.21];

      for (let i = 0; i < MAX_POLES; i++) {
        const visible = i < zList.length;
        const z = visible ? zList[i] : 9999;
        const cx = visible ? getCorridorCenterX(z, curveAmp) : 9999;
        const yaw = visible ? getCorridorYaw(z, curveAmp) : 0;
        const s = visible ? 1 : 0.0001;

        const sweepYaw = yaw + Math.sin(elapsed * 0.9 + i * 0.7) * 0.55;
        _dummy.position.set(cx, 5.55, z);
        _dummy.rotation.set(0, sweepYaw, 0);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        headSensorInst.setMatrixAt(i, _dummy.matrix);

        const { rightFace, leftFace } = computePoleDirectionalStates(
          i,
          zList.length,
          activeScenario,
          activeSide,
          stageIdx
        );

        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);

        // face 0 = +Z face (Right carriageway traffic approaching -Z)
        // face 1 = -Z face (Left carriageway traffic approaching +Z)
        for (let face = 0; face < 2; face++) {
          const faceState = face === 0 ? rightFace : leftFace;
          const faceCfg = LED_STATE_CONFIG[faceState];
          const faceZSign = face === 0 ? 1 : -1;
          const intensity = getLedPulseMultiplier(
            faceCfg.animation,
            elapsed,
            i * 0.65,
            reducedMotionRef.current
          );

          for (let strip = 0; strip < 3; strip++) {
            const instIdx = i * 6 + face * 3 + strip;
            // Flip lateral X on -Z face so driver sees identical L->R strip symmetry
            const lx = faceZSign * ledOffsetsX[strip];
            const lz = faceZSign * 0.16;
            const wx = cx + lx * cosY + lz * sinY;
            const wz = z - lx * sinY + lz * cosY;

            _dummy.position.set(wx, 3.55, wz);
            _dummy.rotation.set(0, yaw, 0);
            _dummy.scale.setScalar(s);
            _dummy.updateMatrix();
            ledStripInst.setMatrixAt(instIdx, _dummy.matrix);

            _colorTmp.set(faceCfg.stripHexes[strip]);
            if (faceCfg.litStrips[strip]) {
              _colorTmp.multiplyScalar(intensity);
            }
            ledStripInst.setColorAt(instIdx, _colorTmp);
          }
        }

        // Expanding cyan ground radar wave
        const radarSpeed = activeScenario === 'clear' ? 0.35 : 0.75;
        const rt = (elapsed * radarSpeed + i * 0.27) % 1;
        const radarScale = 1 + rt * (activeScenario === 'clear' ? 5.2 : 8.5);
        poleRadarRings[i].mesh.scale.set(radarScale, radarScale, 1);
        poleRadarRings[i].mat.opacity = (1 - rt) * (activeScenario === 'clear' ? 0.32 : 0.7);
      }

      headSensorInst.instanceMatrix.needsUpdate = true;
      ledStripInst.instanceMatrix.needsUpdate = true;
      if (ledStripInst.instanceColor) ledStripInst.instanceColor.needsUpdate = true;

      // Animate smart road studs
      for (let st = 0; st < STUD_COUNT; st++) {
        const zBase = -75 + (st / STUD_COUNT) * 150;
        const zPos = ((zBase - elapsed * 4 * motionScale + 75) % 150) - 75;
        const cx = getCorridorCenterX(zPos, curveAmp);
        const yaw = getCorridorYaw(zPos, curveAmp);
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);

        _dummy.position.set(cx + cosY * 7.6, 0.03, zPos - sinY * 7.6);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        studInst.setMatrixAt(st * 2, _dummy.matrix);

        _dummy.position.set(cx - cosY * 7.6, 0.03, zPos + sinY * 7.6);
        _dummy.updateMatrix();
        studInst.setMatrixAt(st * 2 + 1, _dummy.matrix);
      }
      studInst.instanceMatrix.needsUpdate = true;

      const linePulse = reducedMotionRef.current ? 0.85 : 0.78 + Math.sin(elapsed * 8) * 0.2;
      if (stopLineRight.grp.visible) {
        stopLineRight.lineMat.opacity = linePulse;
        stopLineRight.glowMat.opacity = 0.25 + (linePulse - 0.75) * 0.4;
      }
      if (stopLineLeft.grp.visible) {
        stopLineLeft.lineMat.opacity = linePulse;
        stopLineLeft.glowMat.opacity = 0.25 + (linePulse - 0.75) * 0.4;
      }

      // Animate wildlife / stray hazards positioned on active side or crossing
      const animalBaseX = activeSide === 'both' ? 0 : activeSide === 'left' ? -4.4 : 4.4;
      const animalSwingAmp = activeSide === 'both' ? 6.2 : 2.5;
      const animalZ = activeSide === 'both' ? 0 : activeSide === 'left' ? 14 : -14;

      if (activeScenario === 'wildlife') {
        const cx = getCorridorCenterX(animalZ, curveAmp);
        const yaw = getCorridorYaw(animalZ, curveAmp);
        const lateral = animalBaseX + Math.sin(elapsed * 1.1) * animalSwingAmp;
        const heading = Math.cos(elapsed * 1.1) > 0 ? Math.PI / 2 : -Math.PI / 2;

        deer.group.position.set(
          cx + Math.cos(yaw) * lateral,
          0,
          animalZ - Math.sin(yaw) * lateral
        );
        deer.group.rotation.y = yaw + heading;

        const stride = Math.sin(elapsed * 6.5) * 0.48;
        deer.legs[0].rotation.x = stride;
        deer.legs[1].rotation.x = -stride;
        deer.legs[2].rotation.x = -stride;
        deer.legs[3].rotation.x = stride;
        deer.headGroup.rotation.x = Math.sin(elapsed * 2.4) * 0.12;
      }

      if (activeScenario === 'stray') {
        const cx = getCorridorCenterX(animalZ, curveAmp);
        const yaw = getCorridorYaw(animalZ, curveAmp);
        const phase = elapsed * 0.45;
        const walkWave = Math.sin(phase);
        const pausing = Math.abs(Math.cos(phase)) < 0.22;
        const lateral = animalBaseX + walkWave * (activeSide === 'both' ? 5.2 : 1.9);
        const heading = Math.cos(phase) >= 0 ? Math.PI / 2 : -Math.PI / 2;

        cow.group.position.set(
          cx + Math.cos(yaw) * lateral,
          0,
          animalZ - Math.sin(yaw) * lateral
        );
        cow.group.rotation.y = yaw + heading;

        const stride = pausing ? 0 : Math.sin(elapsed * 3.4) * 0.26;
        cow.legs[0].rotation.x = stride;
        cow.legs[1].rotation.x = -stride;
        cow.legs[2].rotation.x = -stride;
        cow.legs[3].rotation.x = stride;
        cow.headGroup.rotation.x = pausing ? 0.25 + Math.sin(elapsed * 2) * 0.08 : 0.05;
      }

      if (activeScenario === 'stalled') {
        const flashOn = reducedMotionRef.current || Math.sin(elapsed * 9) > 0;
        blinkerMat.color.setHex(flashOn ? 0xff9f1c : 0x5c3409);
      }

      if (activeScenario === 'accident') {
        smokePuffs.forEach((puff, idx) => {
          const cycle = (elapsed * 0.55 + idx * 0.17) % 1;
          puff.position.y = 1.1 + cycle * 4.2;
          puff.scale.setScalar(0.65 + cycle * 0.95);
        });
      }

      if (activeScenario === 'fog') {
        const fogOffsetX = activeSide === 'both' ? 0 : activeSide === 'left' ? -4.2 : 4.2;
        fogClouds.forEach((cloud, idx) => {
          const localSide = activeSide === 'both' ? (idx % 2 === 0 ? -3.6 : 4.0) : fogOffsetX;
          cloud.position.x = localSide + Math.sin(elapsed * 0.35 + idx) * 1.4;
        });
      }

      // Directional traffic behavior: affected side slows/stops; unaffected side keeps full speed!
      const rightAffected =
        activeScenario !== 'clear' &&
        stageIdx >= 2 &&
        (activeSide === 'right' || activeSide === 'both');
      const leftAffected =
        activeScenario !== 'clear' &&
        stageIdx >= 2 &&
        (activeSide === 'left' || activeSide === 'both');

      const stopZRightLimit = activeSide === 'both' ? 8.8 : 0.5;
      const stopZLeftLimit = activeSide === 'both' ? -8.8 : -0.5;

      vehicles.forEach((v, idx) => {
        const isRightCarriageway = v.direction === -1;
        const sideAffected = isRightCarriageway ? rightAffected : leftAffected;
        let desiredSpeed =
          activeScenario === 'fog' && sideAffected ? v.baseSpeed * 0.52 : v.baseSpeed;

        if (sideAffected && activeScenario !== 'fog') {
          if (isRightCarriageway) {
            // Approaching from +Z toward -Z, halt cleanly before stopZRightLimit
            const distToStop = v.z - v.length / 2 - stopZRightLimit;
            if (distToStop > -1.5 && distToStop < 25) {
              desiredSpeed =
                distToStop <= 0.7 ? 0 : Math.max(0, (distToStop / 25) * v.baseSpeed);
            }
          } else {
            // Approaching from -Z toward +Z, halt cleanly before stopZLeftLimit
            const distToStop = stopZLeftLimit - (v.z + v.length / 2);
            if (distToStop > -1.5 && distToStop < 25) {
              desiredSpeed =
                distToStop <= 0.7 ? 0 : Math.max(0, (distToStop / 25) * v.baseSpeed);
            }
          }
        }

        // Same-direction headway spacing so queued cars never overlap
        for (let o = 0; o < vCount; o++) {
          if (o === idx) continue;
          const other = vehicles[o];
          if (other.direction !== v.direction) continue;
          if (Math.abs(other.laneOffset - v.laneOffset) < 1.2) {
            const gap = isRightCarriageway
              ? v.z - other.z - (v.length + other.length) / 2
              : other.z - v.z - (v.length + other.length) / 2;
            if (gap > 0 && gap < 6.8) {
              desiredSpeed = Math.min(desiredSpeed, gap < 2.2 ? 0 : other.currentSpeed);
            }
          }
        }

        v.currentSpeed = THREE.MathUtils.damp(v.currentSpeed, desiredSpeed, 4.8, rawDelta);
        v.z += v.direction * v.currentSpeed * delta;

        if (v.direction === -1 && v.z < -76) v.z = 76;
        else if (v.direction === 1 && v.z > 76) v.z = -76;

        const cx = getCorridorCenterX(v.z, curveAmp);
        const roadYaw = getCorridorYaw(v.z, curveAmp);
        const dirYaw = v.direction === 1 ? roadYaw : roadYaw + Math.PI;
        const cosRoad = Math.cos(roadYaw);
        const sinRoad = Math.sin(roadYaw);

        const vx = cx + cosRoad * v.laneOffset;
        const vz = v.z - sinRoad * v.laneOffset;

        _dummy.position.set(vx, 0.36 + v.bodyHeight / 2, vz);
        _dummy.rotation.set(0, dirYaw, 0);
        _dummy.scale.set(v.width, v.bodyHeight, v.length);
        _dummy.updateMatrix();
        vehicleBodyInst.setMatrixAt(idx, _dummy.matrix);

        const cosDir = Math.cos(dirYaw);
        const sinDir = Math.sin(dirYaw);
        _dummy.position.set(
          vx + sinDir * (v.cabinOffsetZ * v.length * 0.2),
          0.36 + v.bodyHeight + v.cabinHeight / 2 - 0.04,
          vz + cosDir * (v.cabinOffsetZ * v.length * 0.2)
        );
        _dummy.rotation.set(0, dirYaw, 0);
        _dummy.scale.set(v.width * 0.9, v.cabinHeight, v.length * v.cabinScaleZ);
        _dummy.updateMatrix();
        vehicleCabinInst.setMatrixAt(idx, _dummy.matrix);

        const wheelPairs: Array<[number, number]> = [
          [-v.width * 0.48, v.length * 0.32],
          [v.width * 0.48, v.length * 0.32],
          [-v.width * 0.48, -v.length * 0.32],
          [v.width * 0.48, -v.length * 0.32],
        ];
        wheelPairs.forEach(([lx, lz], wIdx) => {
          _dummy.position.set(
            vx + lx * cosDir + lz * sinDir,
            0.36,
            vz - lx * sinDir + lz * cosDir
          );
          _dummy.rotation.set(0, dirYaw, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          vehicleWheelInst.setMatrixAt(idx * 4 + wIdx, _dummy.matrix);
        });

        const frontZ = v.length / 2 + 0.02;
        [-v.width * 0.33, v.width * 0.33].forEach((lx, hIdx) => {
          _dummy.position.set(
            vx + lx * cosDir + frontZ * sinDir,
            0.62,
            vz - lx * sinDir + frontZ * cosDir
          );
          _dummy.rotation.set(0, dirYaw, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          vehicleHeadlightInst.setMatrixAt(idx * 2 + hIdx, _dummy.matrix);
        });

        const beamZ = v.length / 2 + 3.9;
        _dummy.position.set(vx + beamZ * sinDir, 0.035, vz + beamZ * cosDir);
        _dummy.rotation.set(-Math.PI / 2, 0, dirYaw);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        vehicleHeadlightBeamInst.setMatrixAt(idx, _dummy.matrix);

        const isBraking = v.currentSpeed < v.baseSpeed * 0.65;
        const rearZ = -v.length / 2 - 0.02;
        [-v.width * 0.34, v.width * 0.34].forEach((lx, tIdx) => {
          _dummy.position.set(
            vx + lx * cosDir + rearZ * sinDir,
            0.68,
            vz - lx * sinDir + rearZ * cosDir
          );
          _dummy.rotation.set(0, dirYaw, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          vehicleTaillightInst.setMatrixAt(idx * 2 + tIdx, _dummy.matrix);
          vehicleTaillightInst.setColorAt(
            idx * 2 + tIdx,
            isBraking ? TAIL_BRAKE : TAIL_IDLE
          );
        });
      });

      vehicleBodyInst.instanceMatrix.needsUpdate = true;
      vehicleCabinInst.instanceMatrix.needsUpdate = true;
      vehicleWheelInst.instanceMatrix.needsUpdate = true;
      vehicleHeadlightInst.instanceMatrix.needsUpdate = true;
      vehicleHeadlightBeamInst.instanceMatrix.needsUpdate = true;
      vehicleTaillightInst.instanceMatrix.needsUpdate = true;
      if (vehicleTaillightInst.instanceColor) {
        vehicleTaillightInst.instanceColor.needsUpdate = true;
      }

      if (cameraPresetRef.current === 'follow' && !transitionGoalRef.current.active) {
        const hero = vehicles[0];
        const heroCx = getCorridorCenterX(hero.z, curveAmp);
        const heroYaw = getCorridorYaw(hero.z, curveAmp);
        const hx = heroCx + Math.cos(heroYaw) * hero.laneOffset;
        const hz = hero.z - Math.sin(heroYaw) * hero.laneOffset;

        _followOffset.copy(camera.position).sub(controls.target);
        _targetLook.set(hx, 1.35, hz);
        controls.target.lerp(_targetLook, Math.min(1, rawDelta * 6));
        camera.position.copy(controls.target).add(_followOffset);
      } else if (transitionGoalRef.current.active) {
        _targetCamPos.copy(transitionGoalRef.current.pos);
        _targetLook.copy(transitionGoalRef.current.target);

        if (cameraPresetRef.current === 'pole') {
          const poleZ = zList[1] ?? 12;
          const pcx = getCorridorCenterX(poleZ, curveAmp);
          _targetCamPos.set(pcx + 5.2, 4.1, poleZ + 4.4);
          _targetLook.set(pcx, 3.55, poleZ);
        } else if (cameraPresetRef.current === 'follow') {
          const hero = vehicles[0];
          const heroCx = getCorridorCenterX(hero.z, curveAmp);
          const heroYaw = getCorridorYaw(hero.z, curveAmp);
          const hx = heroCx + Math.cos(heroYaw) * hero.laneOffset;
          const hz = hero.z - Math.sin(heroYaw) * hero.laneOffset;
          _targetCamPos.set(hx + 4.8, 3.8, hz + 9.5);
          _targetLook.set(hx, 1.35, hz);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5.5, rawDelta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5.5, rawDelta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5.5, rawDelta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.5, rawDelta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.5, rawDelta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.5, rawDelta);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.12 &&
          controls.target.distanceTo(_targetLook) < 0.12
        ) {
          transitionGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      mediaQuery.removeEventListener('change', handleMotionChange);
      controls.removeEventListener('start', cancelTransition);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });

      asphaltTex.dispose();
      solarTex.dispose();
      Object.values(skyTextures).forEach((t) => t.dispose());
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const dispatchMeta = SCENARIO_DISPATCH_META[scenario];
  const zoneMeta = ZONE_CONFIGS[zone];
  const leftCarriagewayState = getPeakCarriagewayState(
    scenario,
    hazardSide,
    timelineStageIdx,
    'left'
  );
  const rightCarriagewayState = getPeakCarriagewayState(
    scenario,
    hazardSide,
    timelineStageIdx,
    'right'
  );
  const leftStatusLabel = LED_STATE_CONFIG[leftCarriagewayState].shortLabel;
  const rightStatusLabel = LED_STATE_CONFIG[rightCarriagewayState].shortLabel;

  return (
    <div className="rounded-xl border border-[#DCE8D8] bg-white shadow-sm overflow-hidden">
      {/* Top Operating Principle & Environment Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[#DCE8D8] bg-[#F3F8F1] px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Operating principle timeline">
          {TIMELINE_STAGE_LABELS.map((step, idx) => {
            const isActive = scenario === 'clear' ? idx === 0 : idx <= timelineStageIdx;
            const isCurrent = scenario !== 'clear' && idx === timelineStageIdx;
            return (
              <React.Fragment key={step}>
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-[#1F4D2B] text-white'
                      : isActive
                        ? 'bg-[#E6F1E3] text-[#3D7A37]'
                        : 'bg-white text-slate-500 border border-[#DCE8D8]'
                  }`}
                >
                  {step}
                </span>
                {idx < TIMELINE_STAGE_LABELS.length - 1 && (
                  <span className="text-[#8FB988] text-xs" aria-hidden="true">
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#DCE8D8] bg-white p-0.5">
            {(Object.keys(ZONE_CONFIGS) as CorridorZoneId[]).map((zId) => (
              <button
                key={zId}
                type="button"
                aria-pressed={zone === zId}
                onClick={() => setZone(zId)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  zone === zId
                    ? 'bg-[#3D7A37] text-white'
                    : 'text-[#334155] hover:bg-[#F3F8F1]'
                }`}
              >
                {ZONE_CONFIGS[zId].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#DCE8D8] bg-white p-0.5">
            <button
              type="button"
              aria-pressed={timeOfDay === 'day'}
              onClick={() => setTimeOfDay('day')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                timeOfDay === 'day'
                  ? 'bg-[#1F4D2B] text-white'
                  : 'text-[#334155] hover:bg-[#F3F8F1]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Day</span>
            </button>
            <button
              type="button"
              aria-pressed={timeOfDay === 'dusk'}
              onClick={() => setTimeOfDay('dusk')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                timeOfDay === 'dusk'
                  ? 'bg-[#1F4D2B] text-white'
                  : 'text-[#334155] hover:bg-[#F3F8F1]'
              }`}
            >
              <Sunset className="h-3.5 w-3.5" />
              <span>Dusk</span>
            </button>
            <button
              type="button"
              aria-pressed={timeOfDay === 'night'}
              onClick={() => setTimeOfDay('night')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                timeOfDay === 'night'
                  ? 'bg-[#1F4D2B] text-white'
                  : 'text-[#334155] hover:bg-[#F3F8F1]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Night</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 3D Viewport Container */}
      <div className="relative h-[70vh] min-h-[420px] max-h-[600px] w-full bg-[#E6F1E3]">
        {webglUnavailable ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#1F4D2B] p-8 text-center text-white">
            <ShieldCheck className="h-10 w-10 text-[#86EFAC] mb-3" />
            <h3 className="font-display text-xl font-bold text-white">
              Virtual Block Signaling Corridor View
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#DCFCE7]">
              WebGL hardware acceleration is unavailable in this browser session. Use the scenario controls below to inspect automated multi-agency routing.
            </p>
          </div>
        ) : (
          <div
            ref={canvasMountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        )}

        {/* Top-Left Live Directional Carriageway HUD */}
        <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10 max-w-[calc(100%-24px)] sm:max-w-none rounded-lg border border-[#2F6A3E] bg-[#1F4D2B]/95 px-3.5 py-2 text-white shadow-sm">
          <div className="font-display text-xs font-bold tracking-tight text-white">
            Median Two-Faced Poles (Lights Only) · 360° Corridor
          </div>
          <div
            aria-live="polite"
            className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] font-semibold tabular-nums"
          >
            <span
              className={
                leftCarriagewayState === 'green'
                  ? 'text-[#86EFAC]'
                  : leftCarriagewayState === 'red'
                    ? 'text-[#FCA5A5]'
                    : 'text-[#FCD34D]'
              }
            >
              Left carriageway: {leftStatusLabel}
            </span>
            <span className="text-[#4B7F58]" aria-hidden="true">
              |
            </span>
            <span
              className={
                rightCarriagewayState === 'green'
                  ? 'text-[#86EFAC]'
                  : rightCarriagewayState === 'red'
                    ? 'text-[#FCA5A5]'
                    : 'text-[#FCD34D]'
              }
            >
              Right carriageway: {rightStatusLabel}
            </span>
          </div>
          <p className="mt-0.5 hidden sm:block text-[11px] text-[#DCFCE7]/85">
            Drag to orbit 360° · Scroll to zoom · Right-drag to pan
          </p>
        </div>

        {/* Top-Right Scale Bar */}
        <div className="pointer-events-none hidden sm:block absolute top-4 right-4 z-10 rounded-lg border border-[#2F6A3E] bg-[#1F4D2B]/95 px-3 py-1.5 text-white shadow-sm">
          <div className="text-[11px] font-semibold text-white tabular-nums">
            {zoneMeta.scaleLabel}
          </div>
          <div className="mt-1 flex items-center gap-1">
            <span className="h-1.5 w-0.5 bg-[#86EFAC]" />
            <span className="h-0.5 w-16 bg-[#86EFAC]" />
            <span className="h-1.5 w-0.5 bg-[#86EFAC]" />
          </div>
        </div>

        {/* Collapsible Bottom Control Dock */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 z-10 flex flex-col items-center px-3">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-[#2F6A3E] bg-[#1F4D2B] px-3 py-1 text-xs font-medium text-white shadow-sm hover:bg-[#173D22] transition-colors cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Simulator Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full max-w-[1060px] rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-lg">
              <div className="flex flex-col gap-2">
                {/* Hazard Trigger Scenarios */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-1">
                    Scenario:
                  </span>
                  <button
                    type="button"
                    aria-pressed={scenario === 'clear'}
                    onClick={() => handleSelectScenario('clear')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === 'clear'
                        ? 'bg-[#22C55E] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={scenario === 'wildlife'}
                    onClick={() => handleSelectScenario('wildlife')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === 'wildlife'
                        ? 'bg-[#FF7A1A] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Trees className="h-3.5 w-3.5" />
                    <span>Wildlife Crossing</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={scenario === 'stray'}
                    onClick={() => handleSelectScenario('stray')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === 'stray'
                        ? 'bg-[#FFB020] text-[#0E273C] shadow-sm font-semibold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Trees className="h-3.5 w-3.5" />
                    <span>Stray Cattle</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={scenario === 'stalled'}
                    onClick={() => handleSelectScenario('stalled')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === 'stalled'
                        ? 'bg-[#FF7A1A] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Truck className="h-3.5 w-3.5" />
                    <span>Stalled Truck</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={scenario === 'accident'}
                    onClick={() => handleSelectScenario('accident')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === 'accident'
                        ? 'bg-[#E5383B] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Accident</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={scenario === 'fog'}
                    onClick={() => handleSelectScenario('fog')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === 'fog'
                        ? 'bg-[#1F4D2B] text-white shadow-sm'
                        : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                    }`}
                  >
                    <CloudFog className="h-3.5 w-3.5" />
                    <span>Low Visibility / Fog</span>
                  </button>

                  {/* Hazard Side Selector: Left / Right / Both */}
                  <div className="flex items-center gap-1 border-t border-[#DCE8D8] pt-1.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2 sm:ml-auto">
                    <span className="text-[11px] font-semibold text-[#64748B] px-1 whitespace-nowrap">
                      Hazard side:
                    </span>
                    {(['left', 'right', 'both'] as HazardSideId[]).map((side) => (
                      <button
                        key={side}
                        type="button"
                        aria-pressed={hazardSide === side}
                        onClick={() => setHazardSide(side)}
                        className={`rounded-md px-2 py-1 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                          hazardSide === side
                            ? 'bg-[#3D7A37] text-white'
                            : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                        }`}
                      >
                        {side}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5 Camera Preset Controls */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-[#DCE8D8] pt-2">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
                    Camera:
                  </span>
                  <button
                    type="button"
                    aria-pressed={cameraPreset === 'orbit'}
                    onClick={() => handleSelectCameraPreset('orbit')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === 'orbit'
                        ? 'bg-[#1F4D2B] text-white'
                        : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>360° Free Orbit</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={cameraPreset === 'driver'}
                    onClick={() => handleSelectCameraPreset('driver')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === 'driver'
                        ? 'bg-[#1F4D2B] text-white'
                        : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Driver Eye-Level</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={cameraPreset === 'overhead'}
                    onClick={() => handleSelectCameraPreset('overhead')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === 'overhead'
                        ? 'bg-[#1F4D2B] text-white'
                        : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Overhead Corridor</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={cameraPreset === 'follow'}
                    onClick={() => handleSelectCameraPreset('follow')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === 'follow'
                        ? 'bg-[#1F4D2B] text-white'
                        : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                    }`}
                  >
                    <Car className="h-3.5 w-3.5" />
                    <span>Follow a Vehicle</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={cameraPreset === 'pole'}
                    onClick={() => handleSelectCameraPreset('pole')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === 'pole'
                        ? 'bg-[#1F4D2B] text-white'
                        : 'bg-slate-100 text-[#334155] hover:bg-[#E6F1E3]'
                    }`}
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Pole Close-Up</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Authority Dispatch Card */}
      <div
        className={`border-t border-[#DCE8D8] px-6 py-5 transition-colors ${
          scenario === 'clear'
            ? 'bg-white'
            : scenario === 'accident'
              ? 'bg-[#FEF2F2]'
              : 'bg-[#FFF7ED]'
        }`}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Radio
                className={`h-4 w-4 ${
                  scenario === 'clear'
                    ? 'text-[#3D7A37]'
                    : scenario === 'accident'
                      ? 'text-[#E5383B]'
                      : 'text-[#FF7A1A]'
                }`}
              />
              <span>Live Authority Dispatch Card</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#0E273C]">
                {scenario === 'clear'
                  ? 'Standby'
                  : dispatchComplete
                    ? `Dispatched in ~${dispatchMeta.latencySec.toFixed(1)} s`
                    : `Routing ${dispatchElapsed.toFixed(1)} s...`}
              </span>
            </div>
            <h3 className="mt-1 font-display text-lg font-bold text-[#0E273C]">
              {dispatchMeta.agencyPrimary}
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              {dispatchMeta.agencySecondary} · {dispatchMeta.channel}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-lg border border-[#DCE8D8] bg-white px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-[#64748B]">
                Two-Faced LED Output
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#0E273C] tabular-nums">
                Left: {leftStatusLabel} · Right: {rightStatusLabel}
              </div>
            </div>
            <div className="rounded-lg border border-[#DCE8D8] bg-white px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-[#64748B]">Exact GPS Payload</div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#0E273C] tabular-nums">
                {dispatchMeta.gps}
              </div>
            </div>
            <div className="rounded-lg border border-[#DCE8D8] bg-white px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-[#64748B]">Virtual Block Cascade</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#0E273C]">
                <Ambulance className="h-3.5 w-3.5 shrink-0 text-[#3D7A37]" />
                <span className="truncate">{dispatchMeta.badgeLabel}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-3 border-t border-[#DCE8D8] pt-2.5 text-xs text-[#334155]">
          {dispatchMeta.blockSummary} — {dispatchMeta.corridor}
        </p>
      </div>
    </div>
  );
};

export default HighwaySimulator3D;
