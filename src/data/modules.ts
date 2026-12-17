import { BlockSignalState } from '../config/ledStates';
import { TechnicalDrawingHazard } from '../components/MedianPlan';
import { HazardSideId } from '../components/simulator/simulatorConfig';
import { OPERATING_PRINCIPLE_STRING } from './roadawareData';

export type ModuleCategory = 'hazard' | 'platform';
export type ModuleStatus = 'Demonstrated' | 'Under development' | 'Planned';

export interface RoadAwareModuleItem {
  id: string;
  category: ModuleCategory;
  categoryLabel: string;
  status?: ModuleStatus;
  title: string;
  description: string;
  routing: string;
  action: string;
  illustration: {
    drawingKind: 'plan' | 'elevation';
    hazard: TechnicalDrawingHazard;
    hazardSide: HazardSideId;
    leftFaceState: BlockSignalState;
    rightFaceState: BlockSignalState;
    spacingMode?: '1km' | '300m';
    alt: string;
  };
}

export const MODULES_DATA: RoadAwareModuleItem[] = [
  // HIGHWAY HAZARDS (7)
  {
    id: 'stopped-vehicles-debris',
    category: 'hazard',
    categoryLabel: 'Vehicle Hazard',
    title: 'Stopped Vehicles & Debris',
    description:
      'Distinguishes a vehicle stopped inside an active high-speed lane or fallen debris from safe shoulder parking, preventing secondary rear-end collisions.',
    routing: 'NHAI Control Room + Patrol & Recovery',
    action: 'Red Active Lane Warning',
    illustration: {
      drawingKind: 'plan',
      hazard: 'vehicle',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'red',
      spacingMode: '1km',
      alt: 'Top-down median corridor plan showing Red warning on the right carriageway for a stalled vehicle while the left carriageway remains steady Green',
    },
  },
  {
    id: 'wildlife-stray-animals',
    category: 'hazard',
    categoryLabel: 'Animal Hazard',
    title: 'Wildlife & Stray Animals',
    description:
      'Uses panoramic vision and thermal heat signatures to spot animals near highways. Wild animal crossings alert the Forest Department; stray cattle or dogs trigger pole warnings only.',
    routing: 'Forest Dept (Wildlife) / Pole Only (Stray)',
    action: 'Yellow / Red Context Alert',
    illustration: {
      drawingKind: 'plan',
      hazard: 'wildlife',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'doubleYellow',
      spacingMode: '300m',
      alt: 'Top-down 300 m wildlife zone plan showing Double Yellow warning faces toward a wild animal crossing on the right carriageway while keeping the left side Green',
    },
  },
  {
    id: 'accident-collision-detection',
    category: 'hazard',
    categoryLabel: 'Traffic Hazard',
    title: 'Accident & Collision Detection',
    description:
      'Identifies collision events, logs structured incident evidence, and activates immediate Red warnings across upstream median poles.',
    routing: '108 Ambulance + Highway Police',
    action: 'Red Stop (flashing all 3 LED strips)',
    illustration: {
      drawingKind: 'plan',
      hazard: 'accident',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'red',
      spacingMode: '1km',
      alt: 'Top-down plan showing Red warning cascade upstream of a right-carriageway collision with the opposite carriageway staying Green',
    },
  },
  {
    id: 'pedestrians-on-highway',
    category: 'hazard',
    categoryLabel: 'Human Hazard',
    title: 'Pedestrians on Highway',
    description:
      'Detects pedestrians entering restricted high-speed carriageways near crossings, bus bays and unlit highway edges.',
    routing: 'Highway Police + Upstream Poles',
    action: 'Double Yellow / Red Warning',
    illustration: {
      drawingKind: 'plan',
      hazard: 'pedestrian',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'doubleYellow',
      spacingMode: '1km',
      alt: 'Top-down corridor plan activating Double Yellow warning faces on the right carriageway as a pedestrian enters the high-speed lane',
    },
  },
  {
    id: 'pothole-surface-damage',
    category: 'hazard',
    categoryLabel: 'Surface Condition',
    status: 'Planned',
    title: 'Pothole & Surface Damage',
    description:
      'Planned surface-anomaly detection to locate severe carriageway craters and washed-out edges for maintenance teams.',
    routing: 'NHAI Maintenance Teams',
    action: 'Single Yellow Advisory',
    illustration: {
      drawingKind: 'plan',
      hazard: 'pothole',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'singleYellow',
      spacingMode: '1km',
      alt: 'Top-down plan showing Single Yellow advisory faces on the right carriageway ahead of severe surface damage',
    },
  },
  {
    id: 'waterlogging-flooding',
    category: 'hazard',
    categoryLabel: 'Weather Hazard',
    status: 'Planned',
    title: 'Waterlogging & Flooding',
    description:
      'Planned carriageway water-depth monitoring for underpasses and low-lying dips during monsoon surges.',
    routing: 'NHAI Control Room + Patrol',
    action: 'Red Underpass Warning',
    illustration: {
      drawingKind: 'plan',
      hazard: 'flooding',
      hazardSide: 'both',
      leftFaceState: 'red',
      rightFaceState: 'red',
      spacingMode: '1km',
      alt: 'Top-down corridor plan showing Red warnings on both carriageways due to deep monsoon waterlogging across the highway',
    },
  },
  {
    id: 'fog-low-visibility',
    category: 'hazard',
    categoryLabel: 'Environmental Risk',
    status: 'Planned',
    title: 'Fog & Low Visibility',
    description:
      'Planned thermal and radar visibility-drop warning mode to guide drivers through sudden winter fog pockets and traffic queues.',
    routing: 'NHAI Control Room + Toll Patrol',
    action: 'Sequential Yellow Caution Guide',
    illustration: {
      drawingKind: 'plan',
      hazard: 'fog',
      hazardSide: 'both',
      leftFaceState: 'doubleYellow',
      rightFaceState: 'doubleYellow',
      spacingMode: '300m',
      alt: 'Top-down 300 m zone plan showing Double Yellow warnings across both carriageways inside a dense highway fog pocket',
    },
  },

  // PLATFORM STACK (4)
  {
    id: 'median-roadside-pole',
    category: 'platform',
    categoryLabel: 'Physical Hardware',
    status: 'Under development',
    title: 'Median Roadside Pole',
    description:
      'Two-faced brushed-aluminium median pole with angled solar canopy, LiFePO4 battery backup, 360° and thermal cameras, mmWave radar, GPS/GNSS, and three vertical LED warning strips per face.',
    routing: 'Mesh / Cellular Uplink',
    action: 'Green / Yellow / Red LED Strips',
    illustration: {
      drawingKind: 'elevation',
      hazard: 'hardware',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'doubleYellow',
      alt: 'Flat technical elevation of one brushed-silver cylindrical RoadAware median pole showing angled solar canopy, sensor head, and three vertical LED strips mounted directly on left and right faces without screens',
    },
  },
  {
    id: 'edge-ai-detection-scoring',
    category: 'platform',
    categoryLabel: 'Edge Intelligence',
    status: 'Demonstrated',
    title: 'Edge AI Detection & Risk Scoring',
    description:
      'Demonstrated animal, pedestrian and vehicle detection with object tracking and context-based risk scoring before alerts trigger.',
    routing: 'Local Edge Node → Cloud',
    action: OPERATING_PRINCIPLE_STRING,
    illustration: {
      drawingKind: 'plan',
      hazard: 'edge-ai',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'singleYellow',
      spacingMode: '1km',
      alt: 'Top-down corridor coverage plan showing Edge AI sensor zone tracking an object before raising a Single Yellow directional state',
    },
  },
  {
    id: 'bench-led-warning-system',
    category: 'platform',
    categoryLabel: 'Roadside Warning',
    status: 'Demonstrated',
    title: 'Bench LED Warning System',
    description:
      'Demonstrated physical pole section with vertical LED strips mounted directly on the mast body and warning logic calibrated for approaching traffic.',
    routing: 'Direct Driver Visibility',
    action: 'Green · 1× Yellow · 2× Yellow · Red',
    illustration: {
      drawingKind: 'elevation',
      hazard: 'led-system',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'red',
      alt: 'Front elevation of a single RoadAware pole showing Left carriageway face on steady Green and Right carriageway face on flashing Red three-strip LEDs without any screen',
    },
  },
  {
    id: 'cloud-platform-authority-routing',
    category: 'platform',
    categoryLabel: 'Cloud Coordination',
    status: 'Planned',
    title: 'Cloud Platform & Authority Routing',
    description:
      'Planned centralized coordination layer connecting poles, structured event logs, and emergency authority routing within about 1 second.',
    routing: '108, Police, NHAI, Fire, Forest',
    action: 'Multi-Pole Cascade Sync',
    illustration: {
      drawingKind: 'plan',
      hazard: 'cloud',
      hazardSide: 'right',
      leftFaceState: 'green',
      rightFaceState: 'red',
      spacingMode: '1km',
      alt: 'Top-down corridor plan showing synchronized multi-pole cascade alerts across median units alongside cloud routing',
    },
  },
];
