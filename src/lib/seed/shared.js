import { createBlock } from '../../blocks/registry.js';

export const block = (type, data) => createBlock(type, data);

export const page = (slug, title, blocks, seo = {}) => ({
  slug,
  title,
  status: 'published',
  blocks,
  seo: { title: '', description: '', image: '', noindex: false, ...seo },
});

export const WHATSAPP_CONSULT = 'whatsapp:Hello Centriz, I would like a free consultation about business setup in the UAE.';

export const ENQUIRY_SERVICES = [
  'Mainland company formation',
  'Free zone company formation',
  'Offshore company formation',
  'Trade licence renewal',
  'PRO services',
  'Employment or golden visa',
  'Accounting, audit or tax',
  'Bank account opening',
  'Corporate consultancy',
  'Something else',
].join('\n');

export const ACTIVITIES = [
  'Accounting & Bookkeeping', 'Advertising', 'Agriculture', 'Apparel', 'Architecture', 'Automobile Trading',
  'Aviation Consultancy', 'Banking', 'Biotechnology', 'Business Consultancy', 'Chemicals', 'Communications',
  'Construction', 'Consulting', 'Contracting', 'Corporate Services', 'Crypto', 'Delivery Services',
  'Design Services', 'Digital Marketing', 'E-commerce', 'Education', 'Electronics', 'Energy', 'Engineering',
  'Entertainment', 'Environmental', 'Event Management', 'Facilities Management', 'Fashion Design Consultancy',
  'Finance', 'Food & Beverage Trading', 'Forex Trading', 'General Trading', 'Goods Wholesalers', 'Healthcare',
  'Hospitality', 'Other',
].join('\n');

export const CALCULATOR_SERVICES = [
  'Residence visas',
  'Corporate bank account',
  'Office or flexi-desk',
  'PRO services',
  'Accounting and bookkeeping',
  'VAT and corporate tax registration',
  'Golden visa',
  'Document notarisation and attestation',
].join('\n');

export const contactBlock = (overrides = {}) =>
  block('contact', {
    heading: 'Talk to a setup advisor',
    text: 'Tell us a little about your plans. We reply with clear next steps and costs, and the first consultation is free.',
    anchor: 'enquire',
    tone: 'mist',
    formTitle: 'Send an enquiry',
    services: ENQUIRY_SERVICES,
    showMap: false,
    ...overrides,
  });

export const calculatorBlock = (overrides = {}) =>
  block('calculator', {
    heading: 'Free cost calculation',
    text: 'Answer a few questions about the company you want to set up. We reply with a cost breakdown for your exact setup.',
    anchor: 'cost-calculator',
    tone: 'mist',
    activities: ACTIVITIES,
    services: CALCULATOR_SERVICES,
    ...overrides,
  });

export const PACKAGES = [
  {
    name: 'General trading and e-commerce licence',
    note: 'Sharjah free zone',
    price: 'AED 6,875',
    priceNote: 'starting from',
    features: [
      'Up to 5 business activities',
      'Flexi-desk with lease agreement',
      'Eligible for visa allocation',
      'Free business consultation',
      'No hidden charges',
    ].join('\n'),
    ctaLabel: 'Enquire on WhatsApp',
    ctaHref: 'whatsapp:Enquiry about the General Trading and E-Commerce licence',
    featured: false,
  },
  {
    name: 'Dubai free zone',
    note: 'A Dubai government free zone',
    price: 'AED 13,500',
    priceNote: 'starting from',
    features: [
      '100% ownership',
      'Trade name issued with the LLC FZ suffix',
      '3 activity groups',
      'Option to open a mainland office with an NOC',
      'No personal income tax',
    ].join('\n'),
    ctaLabel: 'Enquire on WhatsApp',
    ctaHref: 'whatsapp:Enquiry about Dubai free zone business setup',
    featured: true,
  },
  {
    name: 'Dubai mainland',
    note: 'Licensed by Dubai DET',
    price: 'AED 15,000',
    priceNote: 'starting from',
    features: [
      '100% foreign ownership',
      'Do business anywhere in the UAE',
      'Own or rent office space in mainland Dubai',
      'Work with government entities',
      'No personal income tax',
    ].join('\n'),
    ctaLabel: 'Enquire on WhatsApp',
    ctaHref: 'whatsapp:Enquiry about Dubai mainland business setup',
    featured: false,
  },
];

export const packagesBlock = (overrides = {}) =>
  block('packages', {
    heading: 'Business setup packages',
    text: 'Three popular starting points. Each one includes a free consultation, and the price you are quoted is the price you pay.',
    anchor: 'packages',
    tone: 'white',
    items: PACKAGES,
    footnote: 'Terms and conditions apply. Final cost depends on your business activity, visas and office requirements.',
    ...overrides,
  });

export const COMPARISON = {
  heading: 'Mainland, free zone or offshore?',
  text: 'The right jurisdiction depends on who your customers are and where they are. Here is how the three compare.',
  anchor: 'jurisdictions',
  tone: 'white',
  colA: 'Mainland',
  colB: 'Free zone',
  colC: 'Offshore',
  rows: [
    {
      label: 'Where you can trade',
      a: 'Anywhere in the UAE and internationally',
      b: 'Inside the free zone and internationally. Mainland sales usually go through a distributor or a mainland branch.',
      c: 'Outside the UAE only',
    },
    { label: 'Foreign ownership', a: '100% for most activities', b: '100%', c: '100%' },
    {
      label: 'Office',
      a: 'Physical office with a tenancy contract (Ejari)',
      b: 'Flexi-desk, shared or private office inside the zone',
      c: 'No office needed. A registered agent address is used.',
    },
    { label: 'Residence visas', a: 'Yes, linked to office size', b: 'Yes, quota depends on your package', c: 'No' },
    { label: 'Government contracts', a: 'Can bid for government tenders', b: 'Not usually', c: 'No' },
    {
      label: 'A good fit for',
      a: 'Retail, services, contracting and anyone selling to the local market',
      b: 'Trading, e-commerce, consulting and startups that want lower setup costs',
      c: 'Holding assets, international trade and invoicing',
    },
  ],
  footnote: 'Rules vary by authority and business activity. We confirm the exact requirements before you commit.',
};

export const VALUES = [
  { icon: 'Target', title: 'Client focus', text: 'We start with what your business needs and build the setup around it.', href: '' },
  { icon: 'Clock', title: 'Time and budget', text: 'We agree timelines and costs up front, then keep to them.', href: '' },
  { icon: 'ShieldCheck', title: 'Integrity and transparency', text: 'Clear fees, clear advice, and a straight answer when something cannot be done.', href: '' },
  { icon: 'Lightbulb', title: 'Innovation', text: 'We track rule changes and new licence options so clients benefit early.', href: '' },
  { icon: 'Users', title: 'Empowered people', text: 'A motivated team that takes ownership of your file from start to finish.', href: '' },
  { icon: 'TrendingUp', title: 'Profit and growth', text: 'We measure our work by how your company does after the licence is issued.', href: '' },
];

export const STATS = [
  { value: '12', suffix: '+', label: 'Years in business' },
  { value: '9', suffix: 'K+', label: 'Companies incorporated' },
  { value: '5.0', suffix: '', label: 'Google rating' },
  { value: '95', suffix: '%', label: 'Client retention rate' },
  { value: '24', suffix: '/7', label: 'Client support' },
];
