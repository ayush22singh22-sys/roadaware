export type NavIconId =
  | 'orbit'
  | 'layers'
  | 'radio'
  | 'compass'
  | 'shield-alert'
  | 'cpu'
  | 'user'
  | 'target';

export interface NavDropdownItem {
  label: string;
  to: string;
  description: string;
  icon: NavIconId;
}

export interface NavGroupItem {
  id: 'home' | 'technology' | 'coverage' | 'about';
  label: string;
  to: string;
  items?: NavDropdownItem[];
}

export const PRIMARY_NAV_ITEMS: NavGroupItem[] = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
  },
  {
    id: 'technology',
    label: 'Technology',
    to: '/technology',
    items: [
      {
        label: '3D Simulator',
        to: '/technology#simulator',
        description: 'Interactive 360° two-faced median pole corridor twin.',
        icon: 'orbit',
      },
      {
        label: 'How It Works',
        to: '/technology#how-it-works',
        description: 'Multi-layer median stack and zone spacing rules.',
        icon: 'layers',
      },
      {
        label: 'Authority Dispatch',
        to: '/technology#dispatch',
        description: 'Context-aware multi-agency routing within ~1 second.',
        icon: 'radio',
      },
      {
        label: 'Corridor Planner',
        to: '/technology#planner',
        description: 'Estimate pole counts and channels by highway stretch.',
        icon: 'compass',
      },
    ],
  },
  {
    id: 'coverage',
    label: 'Coverage',
    to: '/coverage',
    items: [
      {
        label: 'Highway Hazards',
        to: '/coverage?tab=hazards',
        description: 'Six active roadway hazards monitored day and night.',
        icon: 'shield-alert',
      },
      {
        label: 'Platform Stack',
        to: '/coverage?tab=platform',
        description: 'Five sensing, edge AI, mesh, solar, and cloud layers.',
        icon: 'cpu',
      },
    ],
  },
  {
    id: 'about',
    label: 'About',
    to: '/about',
    items: [
      {
        label: 'Founder',
        to: '/about#founder',
        description: 'Origin story and Gyan Sharma’s work from Gwalior.',
        icon: 'user',
      },
      {
        label: 'Vision & Mission',
        to: '/about#vision',
        description: 'Proactive corridor safety and validation roadmap.',
        icon: 'target',
      },
    ],
  },
];

export const FOOTER_SITEMAP_COLUMNS = [
  {
    title: 'Technology',
    links: [
      { label: 'Overview', to: '/technology' },
      { label: '3D Simulator', to: '/technology#simulator' },
      { label: 'How It Works', to: '/technology#how-it-works' },
      { label: 'Authority Dispatch', to: '/technology#dispatch' },
      { label: 'Corridor Planner', to: '/technology#planner' },
    ],
  },
  {
    title: 'Coverage',
    links: [
      { label: 'All Modules', to: '/coverage' },
      { label: 'Highway Hazards', to: '/coverage?tab=hazards' },
      { label: 'Platform Stack', to: '/coverage?tab=platform' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'Founder', to: '/about#founder' },
      { label: 'Vision & Mission', to: '/about#vision' },
      { label: 'FAQ', to: '/about#faq' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Contact Us', to: '/contact' },
      { label: 'Privacy Notice', to: '/privacy' },
    ],
  },
] as const;
