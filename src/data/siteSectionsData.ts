export interface ProblemStatItem {
  id: string;
  value: number;
  suffix: string;
  decimals?: number;
  indianFormat?: boolean;
  label: string;
  subtext: string;
}

export const PROBLEM_STATS: ProblemStatItem[] = [
  {
    id: 'deaths-2024',
    value: 177175,
    suffix: '',
    indianFormat: true,
    label: 'Road Deaths in 2024',
    subtext: 'From 4,87,707 recorded road accidents',
  },
  {
    id: 'national-highways',
    value: 36.6,
    suffix: '%',
    decimals: 1,
    label: 'On National Highways',
    subtext: '64,772 fatalities on national corridors',
  },
  {
    id: 'gdp-cost',
    value: 3.14,
    suffix: '% of GDP',
    decimals: 2,
    label: '3.14% of GDP, estimated economic cost (MoRTH-commissioned study)',
    subtext: 'Annual highway & crash burden',
  },
];

export const PROBLEM_HAZARDS = [
  {
    title: 'Stopped vehicles & debris',
    detail: 'Breakdowns or cargo stalled inside active high-speed lanes.',
  },
  {
    title: 'Wildlife & stray animals',
    detail: 'Sudden crossings on unlit stretches and forest corridors.',
  },
  {
    title: 'Pedestrians on expressways',
    detail: 'Foot crossings near settlements and restricted highway edges.',
  },
  {
    title: 'Low visibility conditions',
    detail: 'Winter fog pockets, heavy rain, and night glare.',
  },
];

export const FOUNDER_PROFILE = {
  initials: 'GS',
  name: 'Gyan Sharma',
  role: 'Founder & Chief Architect',
  education: '4th-year B.Tech CSE (AI & ML)',
  location: 'Gwalior, Madhya Pradesh',
  originDate: 'February 2025',
  story: [
    'In February 2025, his father was returning home at night when a cow suddenly appeared on a poorly lit road, and he was in an accident.',
    "It raised one question: why don't our roads have a system that detects such hazards and warns approaching drivers?",
    'What began as an effort to reduce animal-related accidents grew into a broader intelligent highway safety concept built around context-aware sensing and roadside block warnings.',
  ],
};
