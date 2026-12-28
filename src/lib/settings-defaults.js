// The complete shape of the site settings, with the Centriz starting values.
// Whatever is saved in Admin → Settings / Menus / Appearance is merged over this.
import { THEME_DEFAULT, THEME_VERSION } from './theme.js';

const businessSetup = [
  { label: 'Mainland company formation', href: '/mainland-company-formation-dubai' },
  { label: 'Free zone company formation', href: '/uae-freezone-company-formation' },
  { label: 'Offshore company formation', href: '/uae-offshore-company-formation' },
  { label: 'Business consultancy support', href: '/business-consultancy-support-services-dubai' },
  { label: 'Trade licence issuance and renewals', href: '/trade-license-issuance-and-renewals-uae' },
  { label: 'Establishment card', href: '/establishment-card-issue-and-renewal-uae' },
  { label: 'Government approvals and NOC', href: '/government-approvals-and-noc-uae' },
];

const pro = [
  { label: 'Corporate PRO services', href: '/corporate-pro-services-dubai' },
  { label: 'Employment visa services', href: '/employment-visa-services-dubai' },
  { label: 'Golden visa services', href: '/golden-visa-services-dubai' },
  { label: 'Notarisation of legal documents', href: '/notarization-of-legal-documents-uae' },
];

const financial = [
  { label: 'Business valuation', href: '/business-valutation-dubai' },
  { label: 'Auditing services', href: '/auditing-services-dubai' },
  { label: 'Outsourced accounting', href: '/outsourced-accounting-services-dubai' },
  { label: 'Taxation services', href: '/taxation-services-dubai' },
  { label: 'Accounting package and back office', href: '/accounting-package-and-back-office-dubai' },
  { label: 'Receivable management', href: '/accounts-receivable-management-dubai' },
  { label: 'Payroll services', href: '/payroll-services-dubai' },
  { label: 'VAT registration', href: '/vat-registration-dubai' },
  { label: 'Bank account opening', href: '/bank-account-opening-dubai' },
];

const consultancy = [
  { label: 'Real estate consultancy', href: '/real-estate-consultancy-dubai' },
  { label: 'Project management consultancy', href: '/project-management-consultancy-dubai' },
  { label: 'Business advisory services', href: '/business-advisory-services-dubai' },
  { label: 'Human resource consultancy', href: '/human-resource-consultancy-dubai' },
  { label: 'Finance consultancy', href: '/finance-consultancy-dubai' },
  { label: 'Investment advisory', href: '/investment-advisory-dubai' },
];

export const SERVICE_GROUPS = { businessSetup, pro, financial, consultancy };

export const SETTINGS_DEFAULTS = {
  general: {
    siteName: 'Centriz',
    legalName: 'Centriz Corporate Services',
    tagline: 'Corporate Services',
    logo: '', // shown on light backgrounds (header)
    logoLight: '', // shown on dark backgrounds (footer)
    favicon: '',
  },
  contact: {
    phone: '+971 52 865 2718',
    phone2: '+971 4 255 6033',
    whatsapp: '971528652718', // digits only, with country code
    email: 'info@centriz.ae',
    address: '903, Platinum Business Center, Al Nahda 2, Dubai, UAE',
    hours: '',
    mapEmbed: 'https://www.google.com/maps?q=25.2876,55.3664&z=15&output=embed',
    offices: [
      { name: 'Head office', address: '903, Platinum Business Center, Al Nahda 2, Dubai, UAE', phone: '+971 4 255 6033' },
      { name: 'Sheikh Zayed Road office', address: '803, Park Place Tower 1, Sheikh Zayed Road, Dubai, UAE', phone: '+971 52 865 2718' },
    ],
  },
  social: {
    facebook: 'https://www.facebook.com/centrizuae',
    instagram: 'https://www.instagram.com/centrizuae',
    x: 'https://x.com/centrizuae',
    linkedin: 'https://www.linkedin.com/company/centrizuae',
    youtube: '',
  },
  header: {
    showTopbar: true,
    topbarLinkLabel: 'Cost calculator',
    topbarLinkHref: '/#cost-calculator',
    ctaLabel: 'Free consultation',
    ctaHref: '/contact',
    // Up to three levels. An item whose children have their own children opens as a wide menu.
    nav: [
      { label: 'About', href: '/about', children: [] },
      {
        label: 'Services',
        href: '/services',
        children: [
          { label: 'Business setup', href: '/business-setup-services-dubai', children: businessSetup },
          { label: 'PRO services', href: '/pro-services-dubai', children: pro },
          { label: 'Financial services', href: '/financial-services-dubai', children: financial },
          { label: 'Corporate consultancy', href: '/corporate-consultancy-dubai', children: consultancy },
        ],
      },
      { label: 'Packages', href: '/#packages', children: [] },
      {
        label: 'Insights',
        href: '/blogs',
        children: [
          { label: 'Blog', href: '/blogs', children: [] },
          { label: 'Partners', href: '/partners', children: [] },
          { label: 'Careers', href: '/career', children: [] },
        ],
      },
      { label: 'Contact', href: '/contact', children: [] },
    ],
  },
  footer: {
    about:
      'Company formation, PRO, accounting and advisory services for businesses setting up and growing in the UAE.',
    columns: [
      {
        title: 'Company',
        links: [
          { label: 'About us', href: '/about' },
          { label: 'All services', href: '/services' },
          { label: 'Partners', href: '/partners' },
          { label: 'Careers', href: '/career' },
          { label: 'Blog', href: '/blogs' },
          { label: 'Contact', href: '/contact' },
        ],
      },
      { title: 'Business setup', links: businessSetup },
      { title: 'PRO and visas', links: pro },
      { title: 'Finance and tax', links: financial },
      { title: 'Consultancy', links: consultancy },
    ],
    bottomLinks: [{ label: 'Privacy policy', href: '/privacypolicy' }],
    copyright: 'Centriz Corporate Services. All rights reserved.',
  },
  seo: {
    titleSuffix: 'Centriz Corporate Services',
    defaultTitle: 'Business Setup in Dubai, UAE | Centriz Corporate Services',
    description:
      'Centriz sets up mainland, free zone and offshore companies in Dubai and the UAE, and handles licences, visas, PRO work, accounting and tax.',
    ogImage: '',
    gtmId: '',
    gaId: '',
      googleVerification: '',
    // --- SEO module ---
    pageTitleTemplate: '%title% | %site%',
    postTitleTemplate: '%title% | %site%',
    noindexSite: false, // true = ask search engines not to index the whole site
    forceHttps: false,
    robotsTxt: '', // empty = the built-in rules
    twitterHandle: '',
    bingVerification: '',
    lookerUrl: '', // Looker Studio report shown in Admin → SEO → Analytics
    schemaOrgType: 'ProfessionalService',
    schemaOpeningHours: '',
    defaultPostSchema: 'BlogPosting',
    schemaBreadcrumbs: true,
    schemaWebsite: true,
  },
  theme: { ...THEME_DEFAULT }, // colours, fonts and corners: see src/lib/theme.js
  widgets: {
    whatsappButton: true,
    whatsappMessage: 'Hello Centriz, I would like to know more about setting up a business in the UAE.',
    callbackCard: true,
    callbackDelay: 25, // seconds before the callback card slides in
    callbackHeading: 'Want a call back?',
    callbackText: 'Leave your number and a setup advisor will call you.',
  },
  leads: {
    notifyEmail: '', // falls back to the contact email
  },
};

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function merge(saved, base) {
  const out = {};
  for (const key of Object.keys(base)) {
    const b = base[key];
    const s = saved?.[key];
    if (isPlainObject(b)) out[key] = merge(isPlainObject(s) ? s : {}, b);
    else if (s === undefined || s === null) out[key] = Array.isArray(b) ? structuredClone(b) : b;
    else out[key] = s;
  }
  return out;
}

/** Deep-merge saved settings over the defaults. Arrays are replaced, not merged. */
export function mergeSettings(saved = {}, base = SETTINGS_DEFAULTS) {
  const out = merge(saved, base);
  // A theme saved before the current look was introduced is replaced by it once.
  // Saving in Admin → Appearance stamps the current version, so later changes are kept.
  if (base === SETTINGS_DEFAULTS && Number(saved?.theme?.version) !== THEME_VERSION) out.theme = { ...THEME_DEFAULT };
  return out;
}
