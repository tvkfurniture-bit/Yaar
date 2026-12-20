import { ServicePackage } from '../types';

function makeServiceBannerSvg(
  label: string,
  subtitle: string,
  bgHex: string,
  accentHex: string
): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 280'><rect width='600' height='280' fill='${bgHex}'/><circle cx='540' cy='40' r='90' fill='${accentHex}' opacity='0.12'/><circle cx='70' cy='250' r='70' fill='${accentHex}' opacity='0.08'/><rect x='36' y='110' width='320' height='14' rx='7' fill='${accentHex}' opacity='0.22'/><rect x='36' y='136' width='220' height='10' rx='5' fill='${accentHex}' opacity='0.14'/><text x='36' y='198' fill='%23242521' font-family='sans-serif' font-weight='800' font-size='22'>${label}</text><text x='36' y='224' fill='%235A5C56' font-family='sans-serif' font-weight='600' font-size='14'>${subtitle}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const MOCK_SERVICES: ServicePackage[] = [
  {
    id: 'svc-1',
    workerId: 'user-priya',
    workerName: 'Priya Sharma',
    workerSlug: 'priya-sharma-kolkata',
    categoryId: 'cat-data',
    categoryName: 'Data Entry & Clean-up',
    track: 'DIGITAL',
    workMode: 'REMOTE',
    city: 'Remote',
    title: 'Excel Sales Data Clean-up & Pivot Dashboard',
    description:
      'Clean up to 5,000 messy Tally/CRM rows, standardize GST & invoice dates, remove duplicates, and deliver a clean Excel pivot summary.',
    pricingModel: 'FIXED',
    priceInr: 1200,
    turnaroundLabel: '24 Hours',
    deliverables: [
      'Deduplicated master Excel/Google Sheet',
      'Automated state-wise & SKU pivot tables',
      '1 round of formatting revision',
    ],
    cancellationPolicy: 'Full refund if cancelled before work begins.',
    customAttributes: {
      softwareStack: 'Microsoft Excel',
      maxRows: '5000',
    },
    active: true,
    moderationStatus: 'APPROVED',
    rating: 4.9,
    bookingsCount: 28,
    coverImageUrl: makeServiceBannerSvg(
      'Excel & GST Data Clean-up',
      '5,000 Rows · Automated Pivots',
      '#EBF3EF',
      '#38765A'
    ),
    createdAt: '2025-02-10',
  },
  {
    id: 'svc-2',
    workerId: 'user-vikram',
    workerName: 'Vikram Malhotra',
    workerSlug: 'vikram-malhotra-bengaluru',
    categoryId: 'cat-design',
    categoryName: 'UI/UX & Video Design',
    track: 'DIGITAL',
    workMode: 'REMOTE',
    city: 'Remote',
    title: 'High-Converting D2C Landing Page in Figma',
    description:
      'Complete responsive Desktop + Mobile Figma design tailored for Indian D2C consumer brands, with component tokens and developer handoff.',
    pricingModel: 'FIXED',
    priceInr: 4500,
    turnaroundLabel: '3 Days',
    deliverables: [
      'Desktop & Mobile Figma wireframes + UI',
      'Reusable typography & color token kit',
      '2 revision cycles included',
    ],
    cancellationPolicy: 'Escrow protected until milestone sign-off.',
    customAttributes: {
      designTool: 'Figma',
      revisionsIncluded: '2',
    },
    active: true,
    moderationStatus: 'APPROVED',
    rating: 5.0,
    bookingsCount: 41,
    coverImageUrl: makeServiceBannerSvg(
      'D2C Figma Design System',
      'Desktop + Mobile · Dev Handoff',
      '#EFF6FF',
      '#2563EB'
    ),
    createdAt: '2025-01-24',
  },
  {
    id: 'svc-3',
    workerId: 'user-sunita',
    workerName: 'Sunita Roy',
    workerSlug: 'sunita-roy-pune',
    categoryId: 'cat-home',
    categoryName: 'Home Organizing & Deep Cleaning',
    track: 'HOME_LOCAL',
    workMode: 'ONSITE',
    city: 'Pune',
    title: 'Full-Day Home Organizing & Kitchen Reset',
    description:
      'Structured decluttering, wardrobe folding systems, and labeled pantry reset across Pune neighborhoods (Koregaon Park, Viman Nagar, Baner).',
    pricingModel: 'PER_DAY',
    priceInr: 1200,
    turnaroundLabel: '1 Day (7 hrs)',
    deliverables: [
      'Room-by-room sorting & category labeling',
      'Modular storage optimization layout',
      'Eco-friendly disposal separation',
    ],
    cancellationPolicy: 'Free reschedule up to 12 hours prior.',
    customAttributes: {
      toolsOwned: 'Brings Own Complete Kit',
      travelRadius: '18',
    },
    active: true,
    moderationStatus: 'APPROVED',
    rating: 4.85,
    bookingsCount: 64,
    coverImageUrl: makeServiceBannerSvg(
      'Home & Kitchen Reset',
      'On-Site Pune · Complete Kit',
      '#FEF3C7',
      '#D97706'
    ),
    createdAt: '2025-01-15',
  },
  {
    id: 'svc-4',
    workerId: 'user-arjun',
    workerName: 'Arjun Nair',
    workerSlug: 'arjun-nair-bengaluru',
    categoryId: 'cat-dev',
    categoryName: 'Full-Stack Development',
    track: 'DIGITAL',
    workMode: 'REMOTE',
    city: 'Remote',
    title: 'Figma-to-React + TypeScript Component Build',
    description:
      'Pixel-accurate responsive React, TypeScript, and Tailwind CSS UI implementation with clean state architecture.',
    pricingModel: 'HOURLY',
    priceInr: 800,
    turnaroundLabel: '2 Days',
    deliverables: [
      'Strict TypeScript React components',
      'Mobile-first Tailwind CSS layout',
      'Clean GitHub PR & build verification',
    ],
    cancellationPolicy: 'Billed only for approved milestone hours.',
    customAttributes: {
      techStack: 'React, TypeScript, Tailwind CSS',
    },
    active: true,
    moderationStatus: 'APPROVED',
    rating: 4.95,
    bookingsCount: 19,
    coverImageUrl: makeServiceBannerSvg(
      'React & TypeScript UI',
      'Tailwind CSS · Production PR',
      '#F0EDE5',
      '#38765A'
    ),
    createdAt: '2025-02-02',
  },
  {
    id: 'svc-5',
    workerId: 'user-priya',
    workerName: 'Priya Sharma',
    workerSlug: 'priya-sharma-kolkata',
    categoryId: 'cat-biz',
    categoryName: 'Business Support & Event Ops',
    track: 'BUSINESS_SUPPORT',
    workMode: 'ONSITE',
    city: 'Kolkata',
    title: 'On-Site Event Registration & Attendee Check-in Desk',
    description:
      'Bilingual event operations coordinator for conferences, college fests, and trade exhibitions in Salt Lake & Central Kolkata.',
    pricingModel: 'PER_DAY',
    priceInr: 1500,
    turnaroundLabel: '1 Day Shift',
    deliverables: [
      'Attendee QR check-in & badge printing',
      'End-of-day verified attendance Excel export',
    ],
    cancellationPolicy: '24-hour advance cancellation notice required.',
    customAttributes: {
      shiftLength: '8 Hours (Full-Day)',
    },
    active: true,
    moderationStatus: 'PENDING_REVIEW',
    rating: 4.9,
    bookingsCount: 11,
    coverImageUrl: makeServiceBannerSvg(
      'Event Registration Ops',
      'Kolkata On-Site · QR Check-in',
      '#EBF3EF',
      '#244E3B'
    ),
    createdAt: '2025-05-09',
  },
];
