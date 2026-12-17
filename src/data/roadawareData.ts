export type HazardScenarioId = 'clear' | 'wildlife' | 'stray' | 'stalled' | 'accident' | 'fog';

export const OPERATING_PRINCIPLE_STEPS = [
  'Observe',
  'Detect',
  'Understand',
  'Warn',
  'Communicate',
] as const;

export const OPERATING_PRINCIPLE_STRING = OPERATING_PRINCIPLE_STEPS.join(' → ');

export interface DispatchRouteRow {
  id: string;
  hazard: string;
  authority: string;
  ledAction: string;
  riskTag: string;
}

export const DISPATCH_ROUTING_ROWS: DispatchRouteRow[] = [
  {
    id: 'accident',
    hazard: 'Accident / Collision',
    authority: '108 Ambulance + Highway Police',
    ledAction: 'Red flashing (all 3 strips)',
    riskTag: 'Critical · ~1s',
  },
  {
    id: 'wildlife',
    hazard: 'Wild Animal (Wildlife Zones)',
    authority: 'State Forest & Wildlife Department',
    ledAction: 'Double Yellow / Red + upstream cascade',
    riskTag: '300 m zone · ~1s',
  },
  {
    id: 'stray',
    hazard: 'Stray Cattle / Dogs',
    authority: 'Median Poles Only (No Forest Dept)',
    ledAction: 'Single / Double Yellow directional alert',
    riskTag: 'Local poles only',
  },
  {
    id: 'stalled-fire',
    hazard: 'Stalled Vehicle, Debris or Fire',
    authority: 'NHAI Control & Patrol / Fire & Rescue',
    ledAction: 'Red affected carriageway + Yellow upstream',
    riskTag: 'High · ~1s',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What makes RoadAware different from standard highway CCTV?',
    answer:
      'Conventional highway cameras only record passive video for post-incident review. RoadAware follows Observe → Detect → Understand → Warn → Communicate so median poles assess lane context and warn approaching drivers in real time.',
  },
  {
    question: 'What does "An object is not a hazard" mean?',
    answer:
      'A truck parked safely on a shoulder is not an emergency, whereas a vehicle stopped inside an active lane is high risk. Stray cattle trigger pole warnings without alerting forest rangers, while wildlife corridor crossings alert the State Forest & Wildlife Department.',
  },
  {
    question: 'Why are poles mounted only on the median, and at what spacing?',
    answer:
      'Two-faced poles sit along the median centre line so each face warns only approaching traffic on its own carriageway—no screens and no boom gates. Poles sit every 1 km on standard stretches and every 300 m in Wildlife and Ghat curve zones.',
  },
  {
    question: 'How does RoadAware detect hazards in fog or at night?',
    answer:
      'Each pole pairs a 360° panoramic camera with a thermal camera for heat signatures and a mmWave radar sensor for distance and relative speed in darkness, smoke, or fog pockets.',
  },
  {
    question: 'What is the current validation status of RoadAware?',
    answer:
      'Animal, pedestrian, and vehicle detection, trajectory risk scoring, structured event logs, and a bench LED pole warning prototype have been demonstrated. Live-road day/night accuracy, latency, and weather resilience await field validation.',
  },
];
