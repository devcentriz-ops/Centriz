import { SERVICE_GROUPS } from '../settings-defaults.js';
import {
  block, page, WHATSAPP_CONSULT, contactBlock, calculatorBlock, packagesBlock, COMPARISON, VALUES, STATS,
} from './shared.js';

const SERVICE_DIRECTORY = [
  {
    title: 'Business setup',
    href: '/business-setup-services-dubai',
    text: 'Mainland, free zone and offshore company formation, trade licences, approvals and renewals.',
    links: SERVICE_GROUPS.businessSetup,
  },
  {
    title: 'PRO services',
    href: '/pro-services-dubai',
    text: 'Government paperwork handled for you: visas, labour and immigration work, notarisation.',
    links: SERVICE_GROUPS.pro,
  },
  {
    title: 'Financial services',
    href: '/financial-services-dubai',
    text: 'Accounting, audit, VAT, corporate tax, payroll and corporate bank accounts.',
    links: SERVICE_GROUPS.financial,
  },
  {
    title: 'Corporate consultancy',
    href: '/corporate-consultancy-dubai',
    text: 'Advice on property, projects, people, finance and investment as your company grows.',
    links: SERVICE_GROUPS.consultancy,
  },
];

const FORMATION_STEPS = [
  { title: 'Choose your activity and jurisdiction', text: 'We match your business activity to the right licence and compare mainland, free zone and offshore options with you.' },
  { title: 'Reserve a trade name', text: 'We check that your preferred name is available and register it with the licensing authority.' },
  { title: 'Get initial approval', text: 'The authority confirms it has no objection to your business being set up.' },
  { title: 'Prepare and sign company documents', text: 'We draft the memorandum of association and arrange signing or notarisation.' },
  { title: 'Arrange an office or flexi-desk', text: 'Mainland companies need a tenancy contract (Ejari). Free zones offer desks and offices to suit your budget.' },
  { title: 'Receive your trade licence', text: 'We submit the application, pay the government fees on your behalf and hand over your licence.' },
  { title: 'Visas, Emirates ID and bank account', text: 'With the licence issued, we process your establishment card and residence visas and help you open a corporate bank account.' },
];

const HOME_FAQ = [
  {
    q: 'How much does it cost to set up a company in Dubai?',
    a: 'It depends on the jurisdiction, your business activity, the number of visas and the office you need. Our packages start from AED 6,875. Use the cost calculator or message us and we will quote for your exact setup.',
  },
  {
    q: 'Can a foreigner own 100% of a company in the UAE?',
    a: 'Yes. Free zone and offshore companies allow full foreign ownership, and so do most mainland business activities. A small number of regulated activities still carry ownership conditions, and we check this for your activity before you apply.',
  },
  {
    q: 'Should I choose mainland or a free zone?',
    a: 'If you plan to sell directly to customers across the UAE or bid for government work, mainland is usually the better fit. If you trade internationally, sell online or want a lower-cost start, a free zone often works well. We compare both for your business before you decide.',
  },
  {
    q: 'Do I need to be in the UAE to start?',
    a: 'Not always. Many free zone and offshore companies can be formed remotely, and a notarised power of attorney can cover signing on your behalf. For a residence visa you will need to visit for the medical test and biometrics.',
  },
  {
    q: 'What taxes will my company pay?',
    a: 'The UAE has no personal income tax. Corporate tax is 0% on taxable profit up to AED 375,000 and 9% above that, and qualifying free zone companies can keep a 0% rate on qualifying income. VAT is 5%. Our tax team can confirm how the rules apply to your business.',
  },
  {
    q: 'Can you help after the licence is issued?',
    a: 'Yes. We handle visas, Emirates ID, bank account opening, accounting, VAT, corporate tax, payroll and annual licence renewals, so one team looks after the company as it grows.',
  },
];

const home = page(
  'home',
  'Home',
  [
    block('hero', {
      heading: 'Set up your company in Dubai, without the runaround',
      text: 'Centriz handles the licence, visas, bank account and paperwork for mainland, free zone and offshore companies, so you can start trading sooner.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '/contact',
      secondaryLabel: 'WhatsApp us',
      secondaryHref: WHATSAPP_CONSULT,
      stats: [
        { value: '12+', label: 'years in business' },
        { value: '9K+', label: 'companies incorporated' },
        { value: '5.0', label: 'Google rating' },
      ],
      showPreview: true,
      previewTitle: 'Where will you do business?',
      options: [
        {
          name: 'Mainland',
          legalForm: 'Limited liability company (LLC)',
          issuedBy: 'Dubai DET (formerly DED)',
          scope: 'Anywhere in the UAE and abroad',
          ownership: '100% foreign for most activities',
          office: 'Office with tenancy contract (Ejari)',
          visas: 'Yes, linked to office size',
          bestFor: 'Selling to customers across the UAE and bidding for government work.',
        },
        {
          name: 'Free zone',
          legalForm: 'Free zone company (FZE / FZ-LLC)',
          issuedBy: 'The free zone authority',
          scope: 'Inside the zone and internationally',
          ownership: '100% foreign',
          office: 'Flexi-desk or private office',
          visas: 'Yes, quota depends on package',
          bestFor: 'Trading, e-commerce and consulting with a lower-cost start.',
        },
        {
          name: 'Offshore',
          legalForm: 'Offshore company',
          issuedBy: 'JAFZA Offshore, RAK ICC or Ajman Offshore',
          scope: 'Outside the UAE only',
          ownership: '100% foreign',
          office: 'Not required',
          visas: 'Not available',
          bestFor: 'Holding assets and running international trade.',
        },
      ],
      previewLabel: 'Get this setup costed',
      previewHref: '#cost-calculator',
    }),
    packagesBlock(),
    block('serviceIndex', {
      heading: 'One team, from licence to year-end accounts',
      text: 'Most clients come to us for a licence and stay for everything after it. Setup, government paperwork, finance and advice all sit under one roof.',
      anchor: 'services',
      tone: 'mist',
      groups: SERVICE_DIRECTORY,
    }),
    block('steps', {
      heading: 'How company formation works',
      text: 'The order changes slightly between authorities, but most setups follow these steps. We manage each one and tell you exactly what we need from you.',
      anchor: 'process',
      tone: 'white',
      items: FORMATION_STEPS,
      ctaLabel: 'Start with a free consultation',
      ctaHref: '/contact',
    }),
    block('comparison', { ...COMPARISON, tone: 'mist' }),
    block('priorities', {}),
    block('stats', {
      heading: 'More than a decade of getting companies licensed',
      text: 'Entrepreneurs, SMEs and international groups have set up in the UAE with Centriz.',
      tone: 'dark',
      items: STATS,
    }),
    block('cards', {
      heading: 'What you can expect from us',
      text: 'The values our team has worked by since day one.',
      anchor: '',
      tone: 'white',
      columns: '3',
      items: VALUES,
    }),
    calculatorBlock(),
    {
      ...block('testimonials', {
        heading: 'What clients say',
        text: 'Reviews from business owners who set up with Centriz.',
        tone: 'white',
        items: [
          { quote: 'Paste a real client review here, exactly as the client wrote it.', name: 'Client name', role: 'Google review', photo: '' },
          { quote: 'Paste a second real review here.', name: 'Client name', role: 'Google review', photo: '' },
          { quote: 'Paste a third real review here.', name: 'Client name', role: 'Google review', photo: '' },
        ],
      }),
      // Hidden until real client reviews are added in the page editor.
      hidden: true,
    },
    block('faq', {
      heading: 'Questions we hear most',
      text: 'Short answers to what founders ask before they set up. For anything else, message us.',
      anchor: 'faq',
      tone: 'white',
      items: HOME_FAQ,
    }),
    block('blogList', {
      heading: 'Guides for founders',
      text: 'Plain-language explainers on company structures, licences and compliance in the UAE.',
      tone: 'mist',
      count: 3,
      showAll: true,
      allHref: '/blogs',
    }),
    block('cta', {
      heading: 'Tell us about your business. We will tell you the best way to set it up.',
      text: 'The first consultation is free, and you will speak to an advisor who handles setups every day.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '/contact',
      secondaryLabel: 'Call +971 52 865 2718',
      secondaryHref: 'tel:+971528652718',
    }),
  ],
  {
    title: 'Business Setup in Dubai, UAE | Centriz Corporate Services',
    description:
      'Set up a mainland, free zone or offshore company in Dubai with Centriz. Licences, visas, PRO, accounting and tax from one team. Free consultation.',
  }
);

const about = page(
  'about',
  'About us',
  [
    block('pageHeader', {
      heading: 'About Centriz',
      text: 'A Dubai corporate services firm that has spent more than a decade helping founders and companies set up, stay compliant and grow in the UAE.',
      primaryLabel: 'Talk to us',
      primaryHref: '/contact',
    }),
    block('split', {
      heading: 'Who we are',
      body:
        '<p>Centriz Corporate Services is a business consultancy based in Dubai. We help entrepreneurs, SMEs and international companies form their business in the UAE, on the mainland, in free zones and offshore.</p>' +
        '<p>Company registration is where most clients begin. From there we look after licensing, visas, office arrangements, accounting, tax and the government paperwork that keeps a company in good standing. Our advisors know the local regulations and procedures well, and they keep clients informed at every step.</p>' +
        '<p>We have worked with organisations of every size, and many of them still rely on us years after their licence was issued.</p>',
      bulletsTitle: 'What sets Centriz apart',
      bullets: [
        'A reliable local partner with transparent fees',
        'One point of contact for every document and approval',
        'Working relationships with licensing and immigration authorities',
        'Up to date with every regulatory change',
        'Mainland, free zone and offshore expertise under one roof',
        'Support that continues long after setup',
      ].join('\n'),
      side: 'right',
      tone: 'white',
    }),
    block('cards', {
      heading: 'Vision and mission',
      text: '',
      tone: 'mist',
      columns: '2',
      items: [
        {
          icon: 'Compass',
          title: 'Our vision',
          text: 'To be the leading provider of corporate services in the UAE, helping organisations grow through innovation and close attention to every client.',
          href: '',
        },
        {
          icon: 'Target',
          title: 'Our mission',
          text: 'To deliver corporate services that simplify how our clients operate, make good use of technology, build lasting partnerships and hold to integrity and reliability.',
          href: '',
        },
      ],
    }),
    block('cards', {
      heading: 'Our values',
      text: 'These have shaped how we work from day one, and they do not change with the situation or the client.',
      tone: 'white',
      columns: '3',
      items: VALUES,
    }),
    block('stats', { heading: 'Centriz in numbers', text: '', tone: 'dark', items: STATS }),
    block('team', {
      heading: 'Leadership',
      text: 'The people who lead Centriz and look after our clients.',
      tone: 'white',
      items: [
        { name: 'Shanoob', role: 'Chairman and Managing Director', photo: '', bio: '' },
        { name: 'Shahin Ali', role: 'Director and Chief Financial Officer', photo: '', bio: '' },
        { name: 'Mohammed Niyas', role: 'Deputy Managing Director', photo: '', bio: '' },
        { name: 'Yousef Ibrahim', role: 'Project Director', photo: '', bio: '' },
        { name: 'Asfina Ashraf', role: 'General Manager', photo: '', bio: '' },
      ],
    }),
    block('cta', {
      heading: 'Planning a company in the UAE?',
      text: 'Speak to an advisor about the right structure, licence and costs for your business.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '/contact',
      secondaryLabel: 'WhatsApp us',
      secondaryHref: WHATSAPP_CONSULT,
    }),
  ],
  {
    title: 'About Centriz Corporate Services | Business Consultants in Dubai',
    description:
      'Centriz is a Dubai corporate services firm helping founders and companies set up and grow in the UAE. Meet the team and see how we work.',
  }
);

const services = page(
  'services',
  'Services',
  [
    block('pageHeader', {
      heading: 'Corporate services in Dubai and the UAE',
      text: 'Everything a company needs to start, operate and grow, from the first licence to the annual audit.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '/contact',
    }),
    block('serviceIndex', { heading: 'All services', text: 'Choose a service to see what is included.', anchor: '', tone: 'white', groups: SERVICE_DIRECTORY }),
    contactBlock(),
  ],
  {
    title: 'Corporate Services in Dubai | Business Setup, PRO, Accounting',
    description: 'Business setup, PRO services, accounting, tax, audit and corporate consultancy for companies in Dubai and the UAE.',
  }
);

const contact = page(
  'contact',
  'Contact',
  [
    block('pageHeader', {
      heading: 'Contact Centriz',
      text: 'Call, message or send the form. An advisor will come back to you with clear answers.',
    }),
    contactBlock({ heading: 'Send us a message', text: 'Tell us what you need help with and how to reach you.', tone: 'white', showMap: true }),
    calculatorBlock({ heading: 'Prefer a cost estimate?', text: 'Answer a few quick questions and we will send a cost breakdown for your setup.' }),
  ],
  {
    title: 'Contact Centriz | Business Setup Consultants in Dubai',
    description: 'Contact Centriz Corporate Services in Dubai by phone, WhatsApp or email for business setup, PRO and accounting services.',
  }
);

const blogs = page(
  'blogs',
  'Blog',
  [
    block('pageHeader', {
      heading: 'Guides and updates',
      text: 'Practical explainers on company formation, licences, visas and compliance in the UAE.',
    }),
    block('blogList', { heading: '', text: '', tone: 'white', count: 12, showAll: false, allHref: '/blogs' }),
    block('cta', {
      heading: 'Have a question we have not covered?',
      text: 'Ask an advisor directly. It is free and there is no obligation.',
      primaryLabel: 'Ask a question',
      primaryHref: '/contact',
      secondaryLabel: '',
      secondaryHref: '',
    }),
  ],
  { title: 'Blog | UAE Business Setup Guides', description: 'Guides from Centriz on company structures, licence renewals and business in the UAE.' }
);

const partners = page(
  'partners',
  'Partners',
  [
    block('pageHeader', {
      heading: 'Partners',
      text: 'We work with licensing authorities, free zones, banks and specialist providers across the UAE so that client applications move quickly.',
    }),
    block('cards', {
      heading: 'Who we work with',
      text: '',
      tone: 'white',
      columns: '3',
      items: [
        { icon: 'Landmark', title: 'Government departments', text: 'Licensing, immigration and labour authorities that issue the approvals a company needs.', href: '' },
        { icon: 'Building2', title: 'Free zone authorities', text: 'Free zones across the UAE, so we can recommend the one that fits your activity and budget.', href: '' },
        { icon: 'Banknote', title: 'Banks and service providers', text: 'Banks, insurers, auditors and office providers our clients rely on after setup.', href: '' },
      ],
    }),
    {
      ...block('logos', {
        heading: 'Proud to work with leading organisations in the UAE',
        text: '',
        tone: 'mist',
        items: [
          { name: 'Partner name', href: '', image: '' },
          { name: 'Partner name', href: '', image: '' },
          { name: 'Partner name', href: '', image: '' },
          { name: 'Partner name', href: '', image: '' },
        ],
      }),
      // Hidden until partner logos are uploaded in the page editor.
      hidden: true,
    },
    block('cta', {
      heading: 'Interested in partnering with Centriz?',
      text: 'We are open to referral and service partnerships that help our clients.',
      primaryLabel: 'Contact us',
      primaryHref: '/contact',
      secondaryLabel: '',
      secondaryHref: '',
    }),
  ],
  { title: 'Partners | Centriz Corporate Services', description: 'The authorities, free zones, banks and providers Centriz works with across the UAE.' }
);

const career = page(
  'career',
  'Careers',
  [
    block('pageHeader', {
      heading: 'Careers at Centriz',
      text: 'Join a team that helps businesses start and grow in the UAE.',
    }),
    block('richText', {
      heading: 'Work with us',
      body:
        '<p>We are always glad to hear from people with experience in company formation, PRO work, accounting, tax and client service.</p>' +
        '<p>To apply, send your CV to <a href="mailto:info@centriz.ae">info@centriz.ae</a> and tell us which kind of role interests you, or use the form below. We keep every application on file and get in touch when a suitable position opens.</p>',
      tone: 'white',
    }),
    contactBlock({ heading: 'Ask about a role', text: 'Tell us about your experience and the kind of position you are looking for.', formTitle: 'Send your details', services: '' }),
  ],
  { title: 'Careers | Centriz Corporate Services', description: 'Career opportunities at Centriz Corporate Services in Dubai.' }
);

const privacy = page(
  'privacypolicy',
  'Privacy policy',
  [
    block('pageHeader', { heading: 'Privacy policy', text: 'How Centriz Corporate Services collects, uses and protects your information.' }),
    block('richText', {
      heading: '',
      body:
        '<h2>Information we collect</h2>' +
        '<p>When you contact us through this website, by phone, by email or on WhatsApp, we collect the details you give us. These usually include your name, phone number, email address, company name and information about the service you need.</p>' +
        '<p>Like most websites, we also collect basic technical information such as your browser type, the pages you visit and the time of your visit.</p>' +
        '<h2>How we use it</h2>' +
        '<ul><li>To reply to your enquiry and prepare a quotation</li><li>To deliver the services you ask for, including submitting applications to government authorities on your behalf</li><li>To keep you informed about the progress of your file</li><li>To improve our website and services</li></ul>' +
        '<h2>Sharing your information</h2>' +
        '<p>We do not sell your personal information. We share it only where it is needed to deliver our services, for example with licensing authorities, free zones, banks and government departments, or where the law requires us to.</p>' +
        '<h2>Cookies and analytics</h2>' +
        '<p>This website may use cookies and analytics tools to understand how visitors use it. You can block cookies in your browser settings; the website will still work.</p>' +
        '<h2>Keeping your information safe</h2>' +
        '<p>We keep personal information only for as long as we need it for the purposes above or as the law requires, and we take reasonable steps to protect it from unauthorised access.</p>' +
        '<h2>Your choices</h2>' +
        '<p>You can ask us for a copy of the personal information we hold about you, ask us to correct it, or ask us to delete it where we are not required to keep it.</p>' +
        '<h2>Contact</h2>' +
        '<p>For any question about this policy or your information, email <a href="mailto:info@centriz.ae">info@centriz.ae</a>.</p>',
      tone: 'white',
    }),
  ],
  { title: 'Privacy Policy | Centriz Corporate Services', description: 'How Centriz Corporate Services handles personal information.' }
);

const landing = page(
  'business-setup-dubai',
  'Business setup in Dubai',
  [
    block('pageHeader', {
      heading: 'Start your trading business in the UAE',
      text: 'Trade licence, visas and bank account arranged by one team, with packages from AED 6,875 and a free consultation before you commit.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '#enquire',
      secondaryLabel: 'WhatsApp us',
      secondaryHref: WHATSAPP_CONSULT,
    }),
    packagesBlock({ tone: 'white' }),
    block('stats', { heading: 'Why founders choose Centriz', text: '', tone: 'dark', items: STATS }),
    block('steps', {
      heading: 'Your company, step by step',
      text: 'We manage each stage and tell you exactly what we need from you.',
      anchor: 'process',
      tone: 'white',
      items: FORMATION_STEPS,
      ctaLabel: '',
      ctaHref: '',
    }),
    block('comparison', { ...COMPARISON, tone: 'mist' }),
    calculatorBlock({ tone: 'white' }),
    block('faq', { heading: 'Questions we hear most', text: '', anchor: 'faq', tone: 'mist', items: HOME_FAQ }),
    contactBlock({ tone: 'white' }),
  ],
  {
    title: 'Start Your Business in Dubai | Business Setup in UAE',
    description: 'Start a trading business in the UAE with Centriz. Licence packages from AED 6,875, visas and bank account support. Free consultation.',
  }
);

export const CORE_PAGES = [home, about, services, contact, blogs, partners, career, privacy, landing];
export { FORMATION_STEPS, SERVICE_DIRECTORY };
