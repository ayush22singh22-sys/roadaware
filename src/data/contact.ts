export type ContactBrandId =
  | 'email'
  | 'call'
  | 'whatsapp'
  | 'linkedin'
  | 'instagram';

export interface ContactEntry {
  id: ContactBrandId;
  label: string;
  value: string;
  href: string;
  ariaLabel: string;
  tooltip: string;
  external: boolean;
  isPhone?: boolean;
  copyValue?: string;
}

export const CONTACT_SECTION_COPY = {
  heading: "Let's make every kilometre smarter and safer.",
  subtext:
    'Reach out directly for technical discussions, validation trials, or corridor safety inquiries.',
};

export const CONTACT_EMAIL = {
  display: 'roadaware.contact@gmail.com',
  href: 'mailto:roadaware.contact@gmail.com',
} as const;

export const CONTACT_PHONE = {
  display: '+91 72229 02273',
  callHref: 'tel:+917222902273',
  whatsappHref: 'https://wa.me/917222902273',
} as const;

export const FOUNDER_LINKEDIN = {
  label: 'Gyan Sharma',
  href: 'https://www.linkedin.com/in/gyan-sharma-707503401/',
  ariaLabel: 'Gyan Sharma on LinkedIn',
} as const;

/**
 * Contact Us cards in required display order:
 * Email, Call, WhatsApp, Company LinkedIn, Instagram
 */
export const CONTACT_CARDS: ContactEntry[] = [
  {
    id: 'email',
    label: 'Email',
    value: CONTACT_EMAIL.display,
    href: CONTACT_EMAIL.href,
    ariaLabel: `Send an email to ${CONTACT_EMAIL.display}`,
    tooltip: `Email ${CONTACT_EMAIL.display}`,
    external: false,
    copyValue: CONTACT_EMAIL.display,
  },
  {
    id: 'call',
    label: 'Call',
    value: CONTACT_PHONE.display,
    href: CONTACT_PHONE.callHref,
    ariaLabel: `Call ${CONTACT_PHONE.display}`,
    tooltip: `Call ${CONTACT_PHONE.display}`,
    external: false,
    isPhone: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: CONTACT_PHONE.display,
    href: CONTACT_PHONE.whatsappHref,
    ariaLabel: `Message RoadAware on WhatsApp at ${CONTACT_PHONE.display}`,
    tooltip: 'Message on WhatsApp',
    external: true,
    isPhone: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'RoadAware on LinkedIn',
    href: 'https://www.linkedin.com/company/roadawareai',
    ariaLabel: 'RoadAware on LinkedIn',
    tooltip: 'RoadAware on LinkedIn',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '@roadaware.ai',
    href: 'https://www.instagram.com/roadaware.ai/',
    ariaLabel: 'RoadAware on Instagram (@roadaware.ai)',
    tooltip: '@roadaware.ai on Instagram',
    external: true,
  },
];

/** Social icon links used in the desktop utility bar */
export const HEADER_SOCIAL_LINKS: ContactEntry[] = CONTACT_CARDS.filter(
  (item) => item.id === 'linkedin' || item.id === 'instagram' || item.id === 'whatsapp'
);

/** Direct icon links for compact icon bars (mobile drawer & footer) */
export const ALL_CONTACT_ICON_LINKS: ContactEntry[] = CONTACT_CARDS;
