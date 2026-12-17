import { BlockSignalState } from '../../config/ledStates';
import { HazardScenarioId, OPERATING_PRINCIPLE_STEPS } from '../../data/roadawareData';

export type CameraPresetId = 'orbit' | 'driver' | 'overhead' | 'follow' | 'pole';
export type TimeOfDayId = 'day' | 'dusk' | 'night';
export type CorridorZoneId = 'standard' | 'wildlife' | 'ghat';
export type HazardSideId = 'left' | 'right' | 'both';

export type { BlockSignalState };

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  orbit: {
    id: 'orbit',
    label: '360° Free Orbit',
    position: [24, 15, 32],
    target: [0, 1.8, 0],
  },
  driver: {
    id: 'driver',
    label: 'Driver Eye-Level',
    position: [3.6, 1.85, 28],
    target: [1.8, 1.6, -16],
  },
  overhead: {
    id: 'overhead',
    label: 'Overhead Corridor',
    position: [0, 48, 14],
    target: [0, 0, 0],
  },
  follow: {
    id: 'follow',
    label: 'Follow a Vehicle',
    position: [7.5, 4.8, 22],
    target: [2.4, 1.2, 10],
  },
  pole: {
    id: 'pole',
    label: 'Pole Close-Up',
    position: [5.4, 4.2, 15.8],
    target: [0, 3.4, 12],
  },
};

export interface ZoneConfig {
  id: CorridorZoneId;
  label: string;
  scaleLabel: string;
  poleZPositions: number[];
  curveAmplitude: number;
}

export const ZONE_CONFIGS: Record<CorridorZoneId, ZoneConfig> = {
  standard: {
    id: 'standard',
    label: 'Standard (1 km)',
    scaleLabel: '1 km (not to scale)',
    poleZPositions: [36, 12, -12, -36],
    curveAmplitude: 0,
  },
  wildlife: {
    id: 'wildlife',
    label: 'Wildlife Zone (300 m)',
    scaleLabel: '300 m zone (not to scale)',
    poleZPositions: [36, 22, 8, -6, -20, -34],
    curveAmplitude: 0,
  },
  ghat: {
    id: 'ghat',
    label: 'Ghat Curve (300 m)',
    scaleLabel: '300 m zone (not to scale)',
    poleZPositions: [36, 22, 8, -6, -20, -34],
    curveAmplitude: 3.4,
  },
};

export interface DispatchLiveMeta {
  agencyPrimary: string;
  agencySecondary: string;
  channel: string;
  gps: string;
  corridor: string;
  latencySec: number;
  blockSummary: string;
  badgeLabel: string;
  alertForest: boolean;
  defaultSide: HazardSideId;
}

export const SCENARIO_DISPATCH_META: Record<HazardScenarioId, DispatchLiveMeta> = {
  clear: {
    agencyPrimary: 'No Active Incident · Corridor Clear',
    agencySecondary: 'Median Solar Telemetry Nominal',
    channel: 'RoadAware Cloud Standby',
    gps: '28.4192° N, 77.0914° E',
    corridor: 'Median Poles · All Faces Steady Green',
    latencySec: 0,
    blockSummary: 'Both carriageways steady Green (Proceed) · Normal traffic flow',
    badgeLabel: 'Green · Proceed',
    alertForest: false,
    defaultSide: 'right',
  },
  wildlife: {
    agencyPrimary: 'State Forest & Wildlife Department',
    agencySecondary: 'Upstream Median Pole Warnings',
    channel: 'Forest Range Alert Feed',
    gps: '21.1458° N, 79.0882° E',
    corridor: 'Wildlife Zone · 300 m Spacing',
    latencySec: 1.0,
    blockSummary: 'Upstream directional cascade (Single Yellow → Double Yellow → Red)',
    badgeLabel: 'Wildlife Alert',
    alertForest: true,
    defaultSide: 'both',
  },
  stray: {
    agencyPrimary: 'Upstream Pole Warnings Only',
    agencySecondary: 'No Forest Department Alert',
    channel: 'Local Corridor Pole Cascade',
    gps: '26.2140° N, 78.1850° E',
    corridor: 'Standard Stretch · 1 km Spacing',
    latencySec: 0.9,
    blockSummary: 'Directional pole LED warnings only · No Forest Dept dispatch',
    badgeLabel: 'Pole Warnings Only',
    alertForest: false,
    defaultSide: 'right',
  },
  stalled: {
    agencyPrimary: 'NHAI Control Room + Patrol & Recovery',
    agencySecondary: 'Upstream Median Pole Cascade',
    channel: 'NHAI Incident Feed',
    gps: '19.0760° N, 72.8777° E',
    corridor: 'Active Carriageway · Lane Blocked',
    latencySec: 1.0,
    blockSummary: 'Affected carriageway Red + upstream Yellow cascade · Opposite side Green',
    badgeLabel: 'Lane Blocked',
    alertForest: false,
    defaultSide: 'right',
  },
  accident: {
    agencyPrimary: '108 Ambulance + Highway Police',
    agencySecondary: 'Upstream Median Pole Lock',
    channel: 'Emergency Priority Routing',
    gps: '28.4192° N, 77.0914° E',
    corridor: 'Active Carriageway · Critical Event',
    latencySec: 1.0,
    blockSummary: 'Flashing Red on all 3 LED strips + ground stop line + upstream Yellow cascade',
    badgeLabel: 'Emergency Dispatch',
    alertForest: false,
    defaultSide: 'right',
  },
  fog: {
    agencyPrimary: 'NHAI Control Room + Toll Patrol',
    agencySecondary: 'Sequential Yellow Guidance',
    channel: 'Low-Visibility Advisory',
    gps: '28.4192° N, 77.0914° E',
    corridor: 'Fog Pocket · Reduced Speed Flow',
    latencySec: 1.0,
    blockSummary: 'Double Yellow (Attention, pulsing) + Single Yellow (Caution) upstream',
    badgeLabel: 'Low Visibility',
    alertForest: false,
    defaultSide: 'both',
  },
};

export interface LightingThemeConfig {
  skyTop: string;
  skyBottom: string;
  fogColor: number;
  baseFogDensity: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
  headlightIntensity: number;
  solarGlow: number;
}

export const LIGHTING_THEMES: Record<TimeOfDayId, LightingThemeConfig> = {
  day: {
    skyTop: '#B8D4B4',
    skyBottom: '#EDF5EA',
    fogColor: 0xe6f0e3,
    baseFogDensity: 0.0075,
    sunColor: 0xfff7e8,
    sunIntensity: 2.0,
    hemiSky: 0xf3f8f1,
    hemiGround: 0x3b4d36,
    hemiIntensity: 0.9,
    exposure: 1.06,
    headlightIntensity: 0.7,
    solarGlow: 0.14,
  },
  dusk: {
    skyTop: '#243627',
    skyBottom: '#D98A5C',
    fogColor: 0x6f685a,
    baseFogDensity: 0.01,
    sunColor: 0xffa36c,
    sunIntensity: 1.25,
    hemiSky: 0xa2b39f,
    hemiGround: 0x262d26,
    hemiIntensity: 0.58,
    exposure: 0.96,
    headlightIntensity: 1.9,
    solarGlow: 0.4,
  },
  night: {
    skyTop: '#0A120E',
    skyBottom: '#15231B',
    fogColor: 0x0d1712,
    baseFogDensity: 0.012,
    sunColor: 0xd1dfd2,
    sunIntensity: 0.55,
    hemiSky: 0x2a3b30,
    hemiGround: 0x111714,
    hemiIntensity: 0.42,
    exposure: 0.92,
    headlightIntensity: 2.8,
    solarGlow: 0.5,
  },
};

export const TIMELINE_STAGE_LABELS = OPERATING_PRINCIPLE_STEPS;
