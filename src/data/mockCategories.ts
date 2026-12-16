import { CategoryDefinition } from '../types';

export const MOCK_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'cat-data',
    name: 'Data Entry & Clean-up',
    track: 'DIGITAL',
    iconName: 'FileSpreadsheet',
    description:
      'Excel modeling, CRM hygiene, GST reconciliation, and structured business spreadsheets.',
    subcategories: ['Excel Modeling', 'Data Cleaning', 'Sales Reporting'],
    attributes: [
      {
        key: 'softwareStack',
        label: 'Primary Software',
        type: 'select',
        options: ['Microsoft Excel', 'Google Sheets', 'Power BI', 'Tally Prime'],
        required: true,
      },
      {
        key: 'maxRows',
        label: 'Row Capacity per Turnaround',
        type: 'number',
        placeholder: 'e.g. 5000',
        required: false,
      },
    ],
    active: true,
  },
  {
    id: 'cat-design',
    name: 'UI/UX & Video Design',
    track: 'DIGITAL',
    iconName: 'Palette',
    description:
      'Figma wireframes, high-converting D2C storefronts, video editing, and motion assets.',
    subcategories: ['Figma Wireframes', 'Design Systems', 'Video Editing'],
    attributes: [
      {
        key: 'designTool',
        label: 'Primary Design Tool',
        type: 'select',
        options: ['Figma', 'Framer', 'Adobe Premiere Pro', 'After Effects'],
        required: true,
      },
      {
        key: 'revisionsIncluded',
        label: 'Revisions Included',
        type: 'number',
        placeholder: 'e.g. 2',
        required: true,
      },
    ],
    active: true,
  },
  {
    id: 'cat-dev',
    name: 'Full-Stack Development',
    track: 'DIGITAL',
    iconName: 'Code2',
    description:
      'React, TypeScript, Next.js frontends, landing pages, and REST API integrations.',
    subcategories: ['Frontend React', 'API Integration', 'Landing Pages'],
    attributes: [
      {
        key: 'techStack',
        label: 'Tech Stack',
        type: 'text',
        placeholder: 'e.g. React, TypeScript, Tailwind',
        required: true,
      },
    ],
    active: true,
  },
  {
    id: 'cat-tutoring',
    name: 'Academic Tutoring & Coaching',
    track: 'DIGITAL',
    iconName: 'GraduationCap',
    description:
      'One-on-one live remote or neighborhood tutoring across CBSE, ICSE, and Commerce boards.',
    subcategories: ['Mathematics', 'Accountancy & Commerce', 'Spoken English'],
    attributes: [
      {
        key: 'subject',
        label: 'Subject',
        type: 'text',
        placeholder: 'e.g. Accountancy / Mathematics',
        required: true,
      },
      {
        key: 'gradeLevel',
        label: 'Grade / Level',
        type: 'select',
        options: ['Class 6–8', 'Class 9–10', 'Class 11–12', 'Undergraduate'],
        required: true,
      },
      {
        key: 'board',
        label: 'Board / Curriculum',
        type: 'select',
        options: ['CBSE', 'ICSE / ISC', 'State Board', 'University'],
        required: true,
      },
    ],
    active: true,
  },
  {
    id: 'cat-home',
    name: 'Home Organizing & Deep Cleaning',
    track: 'HOME_LOCAL',
    iconName: 'Home',
    description:
      'Deep kitchen & wardrobe organizing, apartment reset, and eco-friendly home care.',
    subcategories: ['Home Organizing', 'Deep Cleaning', 'Cooking & Meal Prep'],
    attributes: [
      {
        key: 'toolsOwned',
        label: 'Kit & Supplies',
        type: 'select',
        options: ['Brings Own Complete Kit', 'Uses Client Supplies'],
        required: true,
      },
      {
        key: 'travelRadius',
        label: 'Max Travel Radius (km)',
        type: 'number',
        placeholder: 'e.g. 15',
        required: true,
      },
    ],
    active: true,
  },
  {
    id: 'cat-electrical',
    name: 'Electrical & Plumbing Repair',
    track: 'HOME_LOCAL',
    iconName: 'Wrench',
    description:
      'Certified technicians for appliance wiring, MCB checks, plumbing leaks, and fittings.',
    subcategories: ['Electrical Repair', 'Plumbing', 'Appliance Setup'],
    attributes: [
      {
        key: 'licenseId',
        label: 'Technician License / ITI ID',
        type: 'text',
        placeholder: 'e.g. WB-ELEC-8841',
        required: true,
      },
      {
        key: 'toolsOwned',
        label: 'Safety & Diagnostic Tools',
        type: 'select',
        options: ['Full Multimeter & Safety Kit', 'Standard Hand Tools'],
        required: true,
      },
      {
        key: 'travelRadius',
        label: 'Travel Radius (km)',
        type: 'number',
        placeholder: 'e.g. 12',
        required: true,
      },
    ],
    active: true,
  },
  {
    id: 'cat-biz',
    name: 'Business Support & Event Ops',
    track: 'BUSINESS_SUPPORT',
    iconName: 'Briefcase',
    description:
      'Event registration desks, warehouse inventory audits, retail sales assistants, and tele-calling.',
    subcategories: ['Event Registration Staff', 'Inventory Audit', 'Retail Sales Assistant'],
    attributes: [
      {
        key: 'shiftLength',
        label: 'Standard Shift Hours',
        type: 'select',
        options: ['4 Hours (Half-Day)', '8 Hours (Full-Day)', '10 Hours (Event Day)'],
        required: true,
      },
    ],
    active: true,
  },
];
