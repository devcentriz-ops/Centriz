import { block, page, WHATSAPP_CONSULT, contactBlock, packagesBlock, COMPARISON } from './shared.js';
import { FORMATION_STEPS } from './pages.js';

// ---------------------------------------------------------------------------
// Standard service page: header → what we handle → how we work → enquiry form
// ---------------------------------------------------------------------------
const WORK_STEPS = [
  { title: 'Tell us what you need', text: 'A short call or message is enough for us to understand your situation.' },
  { title: 'We confirm scope, documents and fees', text: 'You get a clear list of what is required and what it will cost before any work starts.' },
  { title: 'We do the work', text: 'Our team prepares, submits and follows up, and keeps you updated along the way.' },
  { title: 'You receive the finished documents', text: 'Everything is handed over and explained, with reminders set for future renewals.' },
];

function servicePage({ slug, title, heading, intro, body, bullets, bulletsTitle = 'What we handle', seoTitle, seoDescription }) {
  return page(
    slug,
    title,
    [
      block('pageHeader', {
        heading: heading || title,
        text: intro,
        primaryLabel: 'Get a free consultation',
        primaryHref: '#enquire',
        secondaryLabel: 'WhatsApp us',
        secondaryHref: `whatsapp:Hello Centriz, I would like to know more about ${title.toLowerCase()}.`,
      }),
      block('split', {
        heading: `How Centriz helps`,
        body: body.map((p) => `<p>${p}</p>`).join(''),
        bulletsTitle,
        bullets: bullets.join('\n'),
        side: 'right',
        tone: 'white',
      }),
      block('steps', { heading: 'How we work with you', text: '', anchor: 'process', tone: 'mist', items: WORK_STEPS, ctaLabel: '', ctaHref: '' }),
      contactBlock({ heading: `Ask about ${title.toLowerCase()}`, tone: 'white' }),
    ],
    { title: seoTitle || `${title} | Centriz Corporate Services`, description: seoDescription || intro }
  );
}

const SERVICES = [
  // ----- Business setup -----
  {
    slug: 'business-consultancy-support-services-dubai',
    title: 'Business consultancy support services',
    intro: 'Practical advice on structure, location and licence before you spend money on setup.',
    body: [
      'The choices you make at the start, such as jurisdiction, legal form and listed activities, decide what your company can do and what it costs to run each year.',
      'Our consultants compare the options for your business and explain the trade-offs in plain language, so you set up once and set up correctly.',
    ],
    bullets: ['Jurisdiction and legal structure comparison', 'Matching business activities to the right licence', 'Cost and timeline planning', 'Feasibility and market entry advice', 'Restructuring, amendments and share transfers'],
  },
  {
    slug: 'trade-license-issuance-and-renewals-uae',
    title: 'Trade licence issuance and renewals',
    intro: 'New licences, annual renewals and amendments handled without queues or missed deadlines.',
    body: [
      'Every company in the UAE needs a valid trade licence, and it has to be renewed every year. A lapsed licence can lead to fines and can block visa and bank transactions.',
      'We prepare the application, check that your tenancy contract and approvals are in order, and track renewal dates so nothing expires unnoticed.',
    ],
    bullets: ['New commercial, professional and industrial licences', 'Annual renewals, including tenancy (Ejari) checks', 'Adding or changing business activities', 'Trade name, partner and address amendments', 'Renewal reminders well before expiry'],
  },
  {
    slug: 'establishment-card-issue-and-renewal-uae',
    title: 'Establishment card issue and renewal',
    intro: 'The establishment card registers your company with immigration. You need it before you can apply for any visa.',
    body: [
      'Once a trade licence is issued, the company must open an immigration file and obtain an establishment card. The card is renewed regularly and has to be updated whenever the licence changes.',
      'We apply for the card, renew it on time and keep the details in line with your licence so that visa applications are never held up.',
    ],
    bullets: ['New establishment card applications', 'Renewals before expiry', 'Updates after licence amendments', 'Immigration and labour file opening', 'Guidance on visa quota'],
  },
  {
    slug: 'government-approvals-and-noc-uae',
    title: 'Government approvals and NOC',
    intro: 'Some business activities need sign-off from a ministry or regulator before a licence is issued. We get the approvals in place.',
    body: [
      'Activities in sectors such as healthcare, education, food, transport and finance need an external approval or a no-objection certificate (NOC) alongside the trade licence.',
      'We identify what your activity needs, prepare the paperwork and follow up with each authority until the approval is issued.',
    ],
    bullets: ['External approvals for regulated activities', 'No-objection certificates from sponsors, landlords and authorities', 'Municipality, civil defence and sector regulator approvals', 'Document attestation and legal translation', 'Follow-up until the approval is issued'],
  },

  // ----- PRO -----
  {
    slug: 'corporate-pro-services-dubai',
    title: 'Corporate PRO services',
    intro: 'A dedicated public relations officer for your government paperwork, so your team is not spending days at service centres.',
    body: [
      'Licences, visas, labour files and attestations all involve government departments, each with its own forms and procedures. A PRO who does this daily gets it done faster and with fewer rejected applications.',
      'Use us for a single task or as your outsourced PRO department on a monthly plan.',
    ],
    bullets: ['Licence renewals and amendments', 'Immigration and labour transactions', 'Document clearing, typing and submission', 'Attestation and legal translation', 'Monthly or per-task PRO plans'],
  },
  {
    slug: 'employment-visa-services-dubai',
    title: 'Employment visa services',
    intro: 'From entry permit to Emirates ID, we manage each step of hiring staff from inside or outside the UAE.',
    body: [
      'Sponsoring an employee involves a work permit, an entry permit or status change, a medical test, Emirates ID biometrics and residence visa stamping. Missing a step or a deadline delays the hire.',
      'We run the whole process for you and tell you and your employee what is needed at each stage.',
    ],
    bullets: ['Work permit and entry permit applications', 'Status change, medical test and Emirates ID', 'Labour contracts and registration', 'Visa renewals and cancellations', 'Family visas for employees'],
  },
  {
    slug: 'golden-visa-services-dubai',
    title: 'Golden visa services',
    intro: 'Long-term UAE residence for investors, entrepreneurs, skilled professionals and other eligible applicants.',
    body: [
      'The UAE golden visa offers long-term, renewable residence without the need for a sponsor. Each category has its own eligibility rules and supporting documents.',
      'We check which category fits you, prepare the application and follow it through to Emirates ID, including visas for your family.',
    ],
    bullets: ['Eligibility assessment', 'Document preparation and attestation', 'Application and follow-up', 'Medical test and Emirates ID', 'Family member sponsorship'],
  },
  {
    slug: 'notarization-of-legal-documents-uae',
    title: 'Notarisation of legal documents',
    intro: 'Drafting, notarising and attesting company and personal documents so that UAE authorities and courts accept them.',
    body: [
      'Many company actions in the UAE only take effect once the document has been signed before a notary public, and documents issued abroad usually need attestation before they can be used here.',
      'We prepare the document in the required format, arrange the notary appointment and handle translation and attestation.',
    ],
    bullets: ['Memorandum of association and amendments', 'Powers of attorney', 'Board and shareholder resolutions', 'Agreements and declarations', 'Legal translation and attestation'],
  },

  // ----- Financial -----
  {
    slug: 'business-valutation-dubai',
    title: 'Business valuation',
    intro: 'An independent view of what your business is worth, for a sale, an investment, a merger or a change of shareholders.',
    body: [
      'A valuation that buyers, investors and partners can trust needs sound financial analysis and a clear explanation of the method used.',
      'Our finance team reviews your accounts, forecasts and market position and delivers a written valuation report you can take into negotiations.',
    ],
    bullets: ['Valuation for sale, acquisition or merger', 'Investor and fundraising valuations', 'Shareholder entry and exit', 'Financial modelling and forecasts', 'A clear written valuation report'],
    seoTitle: 'Business Valuation in Dubai | Centriz Corporate Services',
  },
  {
    slug: 'auditing-services-dubai',
    title: 'Auditing services',
    intro: 'Statutory, internal and special-purpose audits that meet UAE requirements and give owners a clear picture.',
    body: [
      'Many free zones and banks require audited financial statements, and a good audit also shows owners where controls are weak before a problem appears.',
      'We plan the audit around your business, keep disruption low and explain the findings in plain language.',
    ],
    bullets: ['Statutory (external) audits', 'Internal audits and control reviews', 'Free zone audit report submissions', 'Due diligence reviews', 'Liquidation and special-purpose audits'],
  },
  {
    slug: 'outsourced-accounting-services-dubai',
    title: 'Outsourced accounting services',
    intro: 'A full accounts function without hiring one. Bookkeeping, reporting and compliance done by our team.',
    body: [
      'UAE companies are expected to keep proper accounting records, and corporate tax and VAT filings depend on them being accurate.',
      'We keep your books up to date each month and send you reports that show how the business is doing.',
    ],
    bullets: ['Bookkeeping and reconciliations', 'Monthly management accounts', 'Year-end financial statements', 'VAT and corporate tax support', 'Cloud accounting setup'],
  },
  {
    slug: 'taxation-services-dubai',
    title: 'Taxation services',
    intro: 'Corporate tax and VAT registration, filing and advice, so you pay what you owe and nothing more.',
    body: [
      'The UAE applies corporate tax at 0% on taxable profit up to AED 375,000 and 9% above that, alongside 5% VAT. Free zone companies can keep a 0% rate on qualifying income if they meet the conditions.',
      'We register your company, prepare and file returns and advise on how the rules apply to your structure.',
    ],
    bullets: ['Corporate tax registration and return filing', 'VAT registration, returns and refunds', 'Tax impact assessment and planning', 'Free zone qualifying income review', 'Support with Federal Tax Authority queries'],
  },
  {
    slug: 'accounting-package-and-back-office-dubai',
    title: 'Accounting package and back office',
    intro: 'Accounting software set up properly, with back-office help to keep your records current.',
    body: [
      'The right accounting package saves hours each month, but only if it is configured for how your business invoices, buys and reports.',
      'We help you choose the software, set it up, train your staff and can run the day-to-day data entry for you.',
    ],
    bullets: ['Accounting software selection and setup', 'Chart of accounts and opening balances', 'Invoicing and expense workflows', 'Staff training', 'Ongoing data entry and back-office support'],
  },
  {
    slug: 'accounts-receivable-management-dubai',
    title: 'Receivable management',
    intro: 'Get paid faster with structured follow-up on what customers owe you.',
    body: [
      'Late payments tie up cash that a growing company needs. Consistent, polite follow-up makes a measurable difference to how quickly invoices are settled.',
      'We track your receivables, send statements and reminders and escalate overdue accounts according to a process you approve.',
    ],
    bullets: ['Receivables ageing and reporting', 'Customer statements and reminders', 'Collections follow-up', 'Credit control policies', 'Dispute tracking and resolution support'],
    seoTitle: 'Accounts Receivable Management in Dubai | Centriz',
  },
  {
    slug: 'payroll-services-dubai',
    title: 'Payroll services',
    intro: 'Accurate, on-time salaries that comply with UAE labour law and the Wage Protection System.',
    body: [
      'Payroll in the UAE has to account for leave, overtime, end-of-service benefits and salary transfers through the Wage Protection System (WPS).',
      'We process your payroll every month, prepare the WPS file and give each employee a clear payslip.',
    ],
    bullets: ['Monthly payroll processing', 'WPS salary file preparation', 'Leave, overtime and end-of-service calculations', 'Payslips and payroll reports', 'Confidential handling of salary data'],
  },
  {
    slug: 'vat-registration-dubai',
    title: 'VAT registration',
    intro: 'Register for VAT with the Federal Tax Authority and stay compliant afterwards.',
    body: [
      'Businesses must register for VAT once their taxable turnover passes the mandatory threshold, and can register voluntarily below it. Registering late can lead to penalties.',
      'We check whether and when you need to register, submit the application and set you up to invoice and file correctly.',
    ],
    bullets: ['Eligibility check for mandatory and voluntary registration', 'FTA account and tax registration number application', 'VAT-compliant invoicing guidance', 'Return preparation and filing', 'Amendments and deregistration'],
  },
  {
    slug: 'bank-account-opening-dubai',
    title: 'Bank account opening',
    intro: 'An introduction to the right bank and a well-prepared application for your corporate account.',
    body: [
      'UAE banks carry out detailed compliance checks before opening a corporate account. Applications that are incomplete or unclear about the business are often delayed or declined.',
      'We recommend banks that suit your activity, prepare your documents and business profile and coordinate with the bank until the account is open.',
    ],
    bullets: ['Bank and account type recommendation', 'Document checklist and business profile', 'Application preparation and submission', 'Coordination with the bank', 'Personal accounts for shareholders'],
  },

  // ----- Corporate consultancy -----
  {
    slug: 'real-estate-consultancy-dubai',
    title: 'Real estate consultancy',
    intro: 'Advice on leasing, buying and investing in UAE property for your business or your portfolio.',
    body: [
      'Your office or warehouse affects your licence, your visa quota and your running costs, so it is worth choosing with all three in mind.',
      'We help you find suitable premises, review the lease and register the tenancy, and we advise investors on property opportunities.',
    ],
    bullets: ['Office, retail and warehouse search', 'Lease review and Ejari registration', 'Investment property advice', 'Market and price research', 'Coordination with developers and agents'],
  },
  {
    slug: 'project-management-consultancy-dubai',
    title: 'Project management consultancy',
    intro: 'Planning and oversight to deliver your project on time and within budget.',
    body: [
      'Projects slip when scope, budget and responsibilities are not clear from the start.',
      'We set up a realistic plan, coordinate the people involved and report progress so that problems are dealt with early.',
    ],
    bullets: ['Project planning and scheduling', 'Budgeting and cost control', 'Vendor and contractor coordination', 'Progress reporting', 'Risk management'],
  },
  {
    slug: 'business-advisory-services-dubai',
    title: 'Business advisory services',
    intro: 'An experienced outside view on strategy, operations and growth.',
    body: [
      'Owners are often too close to the day-to-day to step back and review where the business is heading.',
      'Our advisors work with you on plans, feasibility, expansion and restructuring, and give recommendations you can act on.',
    ],
    bullets: ['Business plans and feasibility studies', 'Market entry and expansion', 'Operational reviews', 'Restructuring and turnaround', 'Mergers, acquisitions and partnerships'],
  },
  {
    slug: 'human-resource-consultancy-dubai',
    title: 'Human resource consultancy',
    intro: 'HR foundations for UAE employers: compliant contracts, clear policies and the right hires.',
    body: [
      'UAE labour law sets rules on contracts, working hours, leave and end-of-service benefits, and they change from time to time.',
      'We put the right contracts and policies in place, support recruitment and help you manage people fairly and lawfully.',
    ],
    bullets: ['Employment contracts and HR policies', 'UAE labour law compliance', 'Recruitment support', 'Performance and pay frameworks', 'Emiratisation guidance'],
  },
  {
    slug: 'finance-consultancy-dubai',
    title: 'Finance consultancy',
    intro: 'Help with funding, cash flow and financial planning as your company grows.',
    body: [
      'Growth puts pressure on cash. Knowing what is coming, and arranging funding before you need it, keeps the business in control.',
      'We build budgets and forecasts with you, review costs and help you approach banks and investors.',
    ],
    bullets: ['Cash flow planning and budgeting', 'Funding and banking facilities', 'Financial restructuring', 'Cost optimisation', 'Investor reporting'],
  },
  {
    slug: 'investment-advisory-dubai',
    title: 'Investment advisory',
    heading: 'Investment advisory wing',
    intro: 'Guidance for investors and businesses deciding where and how to put capital to work in the UAE.',
    body: [
      'The UAE offers opportunities across property, trade, technology and services, but each comes with its own rules, costs and risks.',
      'Our advisory team researches the opportunity, checks the numbers and the counterparties and helps you structure the investment.',
    ],
    bullets: ['Market and sector research', 'Investment structuring', 'Due diligence', 'Partner and opportunity sourcing', 'Ongoing portfolio reviews'],
  },
];

// ---------------------------------------------------------------------------
// Category pages
// ---------------------------------------------------------------------------
const bySlug = Object.fromEntries(SERVICES.map((s) => [s.slug, s]));
const card = (icon, title, text, href) => ({ icon, title, text, href });
const fromService = (icon, slug) => card(icon, bySlug[slug].title, bySlug[slug].intro, `/${slug}`);

function categoryPage({ slug, title, heading, intro, cardsHeading, cards, extra = [], seoTitle, seoDescription }) {
  return page(
    slug,
    title,
    [
      block('pageHeader', {
        heading,
        text: intro,
        primaryLabel: 'Get a free consultation',
        primaryHref: '#enquire',
        secondaryLabel: 'WhatsApp us',
        secondaryHref: WHATSAPP_CONSULT,
      }),
      block('cards', { heading: cardsHeading, text: '', tone: 'white', columns: '3', items: cards }),
      ...extra,
      contactBlock(),
    ],
    { title: seoTitle, description: seoDescription || intro }
  );
}

const CATEGORY_PAGES = [
  categoryPage({
    slug: 'business-setup-services-dubai',
    title: 'Business setup services',
    heading: 'Business setup services in Dubai',
    intro: 'Company formation on the mainland, in free zones and offshore, with the licences, approvals and renewals that go with it.',
    cardsHeading: 'What we set up and manage',
    cards: [
      card('Building2', 'Mainland company formation', 'Trade anywhere in the UAE with a licence from Dubai DET.', '/mainland-company-formation-dubai'),
      card('Globe', 'Free zone company formation', 'Full foreign ownership and flexible office options in a UAE free zone.', '/uae-freezone-company-formation'),
      card('Ship', 'Offshore company formation', 'A structure for holding assets and trading internationally.', '/uae-offshore-company-formation'),
      fromService('Lightbulb', 'business-consultancy-support-services-dubai'),
      fromService('FileCheck', 'trade-license-issuance-and-renewals-uae'),
      fromService('IdCard', 'establishment-card-issue-and-renewal-uae'),
      fromService('Stamp', 'government-approvals-and-noc-uae'),
    ],
    extra: [
      block('comparison', { ...COMPARISON, tone: 'mist' }),
      block('steps', { heading: 'How company formation works', text: '', anchor: 'process', tone: 'white', items: FORMATION_STEPS, ctaLabel: '', ctaHref: '' }),
    ],
    seoTitle: 'Business Setup Services in Dubai | Company Formation UAE',
  }),
  categoryPage({
    slug: 'pro-services-dubai',
    title: 'PRO services',
    heading: 'PRO services in Dubai',
    intro: 'Visas, labour and immigration work, licence renewals and notarisation handled by people who deal with the authorities every day.',
    cardsHeading: 'PRO services we provide',
    cards: [
      fromService('Briefcase', 'corporate-pro-services-dubai'),
      fromService('UserCheck', 'employment-visa-services-dubai'),
      fromService('Award', 'golden-visa-services-dubai'),
      fromService('ScrollText', 'notarization-of-legal-documents-uae'),
    ],
    seoTitle: 'PRO Services in Dubai | Visas and Government Paperwork',
  }),
  categoryPage({
    slug: 'financial-services-dubai',
    title: 'Financial services',
    heading: 'Financial services in Dubai',
    intro: 'Accounting, audit, tax, payroll and banking support that keeps your company compliant and your numbers clear.',
    cardsHeading: 'Finance and tax services',
    cards: [
      fromService('ChartLine', 'business-valutation-dubai'),
      fromService('ClipboardCheck', 'auditing-services-dubai'),
      fromService('Calculator', 'outsourced-accounting-services-dubai'),
      fromService('Percent', 'taxation-services-dubai'),
      fromService('Layers', 'accounting-package-and-back-office-dubai'),
      fromService('HandCoins', 'accounts-receivable-management-dubai'),
      fromService('Wallet', 'payroll-services-dubai'),
      fromService('Receipt', 'vat-registration-dubai'),
      fromService('Landmark', 'bank-account-opening-dubai'),
    ],
    seoTitle: 'Financial Services in Dubai | Accounting, Audit and Tax',
  }),
  categoryPage({
    slug: 'corporate-consultancy-dubai',
    title: 'Corporate consultancy',
    heading: 'Corporate consultancy in Dubai',
    intro: 'Advice on property, projects, people, finance and investment for companies that are growing in the UAE.',
    cardsHeading: 'Consultancy services',
    cards: [
      fromService('House', 'real-estate-consultancy-dubai'),
      fromService('ClipboardList', 'project-management-consultancy-dubai'),
      fromService('Compass', 'business-advisory-services-dubai'),
      fromService('Users', 'human-resource-consultancy-dubai'),
      fromService('PiggyBank', 'finance-consultancy-dubai'),
      fromService('TrendingUp', 'investment-advisory-dubai'),
    ],
    seoTitle: 'Corporate Consultancy in Dubai | Centriz Corporate Services',
  }),
];

// ---------------------------------------------------------------------------
// The three company formation pages get fuller content
// ---------------------------------------------------------------------------
const mainland = page(
  'mainland-company-formation-dubai',
  'Mainland company formation',
  [
    block('pageHeader', {
      heading: 'Mainland company formation in Dubai',
      text: 'A mainland licence lets you trade anywhere in the UAE, open offices where your customers are and work with government entities.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '#enquire',
      secondaryLabel: 'See packages',
      secondaryHref: '#packages',
    }),
    block('split', {
      heading: 'Why set up on the mainland',
      body:
        '<p>Mainland companies are licensed by the Dubai Department of Economy and Tourism (DET, formerly DED). Unlike a free zone company, a mainland company is not limited to one zone: it can sell directly to customers across the UAE and abroad.</p>' +
        '<p>Most business activities can now be fully foreign-owned, and there is no minimum capital requirement for most licences. Where an activity still needs a local service agent or an external approval, we arrange it for you.</p>',
      bulletsTitle: 'What a mainland licence gives you',
      bullets: [
        'Freedom to trade anywhere in the UAE and internationally',
        '100% foreign ownership for most activities',
        'Eligibility for government contracts and tenders',
        'No limit on the business activities you can add',
        'Visa quota that grows with your office space',
        'Office premises anywhere in mainland Dubai',
      ].join('\n'),
      side: 'right',
      tone: 'white',
    }),
    block('cards', {
      heading: 'Types of mainland licence',
      text: 'Your licence type follows your business activity.',
      tone: 'mist',
      columns: '4',
      items: [
        { icon: 'Store', title: 'Commercial', text: 'Trading, import and export, retail and e-commerce.', href: '' },
        { icon: 'Briefcase', title: 'Professional', text: 'Consultancy, marketing, healthcare, education and other services.', href: '' },
        { icon: 'Factory', title: 'Industrial', text: 'Manufacturing and processing, which need a warehouse or industrial premises.', href: '' },
        { icon: 'Plane', title: 'Tourism', text: 'Travel agencies, tour operators and hospitality businesses.', href: '' },
      ],
    }),
    block('steps', {
      heading: 'How mainland setup works',
      text: '',
      anchor: 'process',
      tone: 'white',
      items: [
        { title: 'Decide your activity and legal structure', text: 'LLC, sole establishment, civil company or a branch of a foreign company.' },
        { title: 'Reserve the trade name and get initial approval', text: 'We register your name and obtain the first approval from DET.' },
        { title: 'Draft and notarise the company documents', text: 'The memorandum of association, and a local service agent agreement where one is needed.' },
        { title: 'Obtain any external approvals', text: 'Regulated activities need sign-off from the relevant ministry or authority.' },
        { title: 'Lease an office and register Ejari', text: 'A tenancy contract is required before the licence can be issued.' },
        { title: 'Collect your trade licence', text: 'We submit the final application, pay the fees and hand over your licence.' },
      ],
      ctaLabel: '',
      ctaHref: '',
    }),
    packagesBlock({ tone: 'mist' }),
    block('faq', {
      heading: 'Mainland setup questions',
      text: '',
      anchor: 'faq',
      tone: 'white',
      items: [
        { q: 'What does it cost to set up a mainland company in Dubai?', a: 'Our Dubai mainland package starts from AED 15,000. The final figure depends on your activity, the office you lease and the number of visas you need. We give you an itemised quote before you commit.' },
        { q: 'What legal structures are available?', a: 'The common ones are a limited liability company (LLC), a sole establishment, a civil company for professional partnerships and a branch of a foreign company.' },
        { q: 'Do I still need a local sponsor?', a: 'For most commercial and professional activities, no. Foreign investors can own 100% of the company. A few regulated activities still have ownership conditions or need a local service agent, and we check this for your activity.' },
        { q: 'What taxes apply to a mainland business?', a: 'Corporate tax is 0% on taxable profit up to AED 375,000 and 9% above that. VAT is 5% on most goods and services. There is no personal income tax.' },
        { q: 'What visas can owners and staff get?', a: 'Owners can apply for an investor or partner residence visa, and the company can sponsor employees. The number of visas is linked to the size of your office.' },
        { q: 'What do I have to do each year?', a: 'Renew the trade licence and tenancy contract, keep proper accounting records, file a corporate tax return and file VAT returns if you are registered. We can manage all of these for you.' },
      ],
    }),
    contactBlock({ heading: 'Ask about mainland setup', tone: 'mist' }),
  ],
  {
    title: 'Mainland Company Formation Dubai | Expert Business Setup Services',
    description: 'Set up a mainland company in Dubai with Centriz. 100% foreign ownership for most activities, trade anywhere in the UAE. Packages from AED 15,000.',
  }
);

const freezone = page(
  'uae-freezone-company-formation',
  'Free zone company formation',
  [
    block('pageHeader', {
      heading: 'Free zone company formation in Dubai, UAE',
      text: 'Full foreign ownership, flexible offices and a simple setup process in the free zone that suits your business.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '#enquire',
      secondaryLabel: 'WhatsApp us',
      secondaryHref: 'whatsapp:Hello Centriz, I would like to know more about free zone company formation.',
    }),
    block('split', {
      heading: 'Why choose a free zone',
      body:
        '<p>The UAE has more than 40 free zones, each with its own authority, permitted activities and pricing. Some are built around an industry such as media, technology, commodities or logistics; others accept a wide range of businesses.</p>' +
        '<p>Choosing the right zone matters more than choosing the cheapest one. We compare zones for your activity, visa needs and budget, then manage the application from trade name to licence.</p>',
      bulletsTitle: 'Benefits of a free zone company',
      bullets: [
        '100% foreign ownership',
        'Full repatriation of capital and profits',
        'Customs duty benefits inside the zone',
        '0% corporate tax on qualifying income for qualifying companies',
        'Flexi-desk, shared and private office options',
        'Straightforward hiring and visa processing',
      ].join('\n'),
      side: 'right',
      tone: 'white',
    }),
    block('cards', {
      heading: 'Company types in a free zone',
      text: '',
      tone: 'mist',
      columns: '3',
      items: [
        { icon: 'User', title: 'Free zone establishment (FZE)', text: 'A limited liability company with a single shareholder.', href: '' },
        { icon: 'Users', title: 'Free zone company (FZCO / FZ-LLC)', text: 'A limited liability company with two or more shareholders.', href: '' },
        { icon: 'Building', title: 'Branch', text: 'A branch of an existing foreign or UAE company, operating under the parent company name.', href: '' },
      ],
    }),
    block('steps', {
      heading: 'How free zone setup works',
      text: 'A well-prepared application typically takes between one and four weeks.',
      anchor: 'process',
      tone: 'white',
      items: [
        { title: 'Choose your business activity and licence', text: 'The activity decides which licence you need and which zones can issue it.' },
        { title: 'Select the free zone', text: 'We compare cost, location, visa quota and office options.' },
        { title: 'Choose the company structure and trade name', text: 'FZE, FZCO or branch, with a name that meets the naming rules.' },
        { title: 'Get initial approval', text: 'The free zone authority reviews the shareholders and the activity.' },
        { title: 'Sign the legal documents', text: 'In person, or through a notarised power of attorney if you are abroad.' },
        { title: 'Arrange your desk or office', text: 'A lease agreement with the zone completes the file.' },
        { title: 'Collect the licence and company documents', text: 'You are then ready to apply for visas and open a bank account.' },
      ],
      ctaLabel: '',
      ctaHref: '',
    }),
    block('split', {
      heading: 'Documents you will need',
      body: '<p>Requirements differ slightly between zones, but most ask for the documents listed here. We check your file before it is submitted so that it is accepted first time.</p>',
      bulletsTitle: 'Typical checklist',
      bullets: ['Passport copy of each shareholder', 'Emirates ID and a no-objection letter if you are a UAE resident', 'Proof of residential address', 'Preferred trade names', 'A short description of the business activity'].join('\n'),
      side: 'left',
      tone: 'mist',
    }),
    block('faq', {
      heading: 'Free zone setup questions',
      text: '',
      anchor: 'faq',
      tone: 'white',
      items: [
        { q: 'Can I own 100% of a free zone company?', a: 'Yes. Free zone companies can be fully owned by foreign shareholders, with no local partner.' },
        { q: 'What does a free zone company cost?', a: 'It depends on the zone, the activity, the number of visas and the office type. Our free zone packages start from AED 6,875. Tell us what you need and we will send a quote.' },
        { q: 'Do I need to live in the UAE to own one?', a: 'No. You can own a free zone company as a non-resident, and many zones allow the company to be formed remotely.' },
        { q: 'Can a free zone company trade on the mainland?', a: 'Generally a free zone company trades inside its zone and internationally. To sell on the mainland you would normally work through a distributor or open a mainland branch. We can advise on the option that fits.' },
        { q: 'How long is the licence valid?', a: 'Licences are normally issued for one year and are renewed annually.' },
        { q: 'Is customs duty payable?', a: 'Goods imported into a free zone and re-exported are generally free of customs duty. Duty applies when goods enter the UAE mainland.' },
      ],
    }),
    contactBlock({ heading: 'Ask about free zone setup', tone: 'mist' }),
  ],
  {
    title: 'Free Zone Company Formation UAE | Expert Freezone Business Setup – Centriz',
    description: 'Form a free zone company in Dubai or the wider UAE with 100% ownership. Centriz compares zones and manages the whole setup. Packages from AED 6,875.',
  }
);

const offshore = page(
  'uae-offshore-company-formation',
  'Offshore company formation',
  [
    block('pageHeader', {
      heading: 'Offshore company formation in Dubai, UAE',
      text: 'A UAE offshore company for holding assets, owning shares and running international trade, without needing an office.',
      primaryLabel: 'Get a free consultation',
      primaryHref: '#enquire',
      secondaryLabel: 'WhatsApp us',
      secondaryHref: 'whatsapp:Hello Centriz, I would like to know more about offshore company formation.',
    }),
    block('split', {
      heading: 'What an offshore company is for',
      body:
        '<p>An offshore company is registered in the UAE but does its business outside it. It cannot trade in the local market or sponsor residence visas, which keeps it simple to run.</p>' +
        '<p>Investors use offshore companies to hold property, shares and other assets, to invoice international clients and to structure a group. It must be registered through an approved registered agent, and Centriz handles that process.</p>',
      bulletsTitle: 'Benefits',
      bullets: [
        '100% foreign ownership',
        'Full repatriation of capital and profits',
        'No office space required',
        'Shareholder details are not published on a public register',
        'Can hold property, shares, cash and other assets',
        'Multi-currency corporate bank accounts',
        'Incorporation usually takes a few working days',
      ].join('\n'),
      side: 'right',
      tone: 'white',
    }),
    block('cards', {
      heading: 'Offshore jurisdictions in the UAE',
      text: 'We help you choose the registry that fits your purpose.',
      tone: 'mist',
      columns: '3',
      items: [
        { icon: 'Ship', title: 'JAFZA Offshore', text: 'Jebel Ali Free Zone in Dubai. Often chosen for holding Dubai property.', href: '' },
        { icon: 'Landmark', title: 'RAK ICC', text: 'Ras Al Khaimah International Corporate Centre. A flexible and widely used registry.', href: '' },
        { icon: 'Building2', title: 'Ajman Offshore', text: 'A cost-effective option with a quick incorporation process.', href: '' },
      ],
    }),
    block('steps', {
      heading: 'How offshore setup works',
      text: '',
      anchor: 'process',
      tone: 'white',
      items: [
        { title: 'Choose the jurisdiction and structure', text: 'We advise on the registry, shareholders and directors.' },
        { title: 'Submit your documents', text: 'Passport copies, proof of address and shareholder information.' },
        { title: 'Pay the incorporation fees', text: 'You receive an itemised quote before anything is submitted.' },
        { title: 'Receive the company documents', text: 'We act as your registered agent and can help open the bank account.' },
      ],
      ctaLabel: '',
      ctaHref: '',
    }),
    block('faq', {
      heading: 'Offshore setup questions',
      text: '',
      anchor: 'faq',
      tone: 'white',
      items: [
        { q: 'How much does an offshore company cost?', a: 'Offshore incorporation starts from AED 12,000, depending on the jurisdiction and structure.' },
        { q: 'What is a UAE offshore company?', a: 'It is a company registered with a UAE offshore registry that carries out its business outside the UAE. It is used mainly for holding assets and international trade.' },
        { q: 'What do I need to set one up?', a: 'Passport copies, proof of address and details of each shareholder and director. The company must be registered through an approved registered agent.' },
        { q: 'Can an offshore company do business inside the UAE?', a: 'No. It cannot trade in the local market or rent commercial premises, though it can hold a UAE bank account and, in some jurisdictions, own approved UAE property.' },
        { q: 'Can I open a bank account for an offshore company?', a: 'Yes. Offshore companies can open corporate accounts in the UAE and abroad, subject to the bank\'s compliance checks. We help prepare the application.' },
        { q: 'How is an offshore company taxed?', a: 'It depends on where the company is managed and where its income comes from. Speak to our tax team about how UAE corporate tax applies to your structure.' },
      ],
    }),
    contactBlock({ heading: 'Ask about offshore setup', tone: 'mist' }),
  ],
  {
    title: 'Offshore Company Formation UAE | Business Setup in Offshore Dubai',
    description: 'Register a UAE offshore company with JAFZA Offshore, RAK ICC or Ajman Offshore. 100% foreign ownership, no office needed. From AED 12,000.',
  }
);

export const SERVICE_PAGES = [...CATEGORY_PAGES, mainland, freezone, offshore, ...SERVICES.map(servicePage)];
