// ---------------------------------------------------------------------------
// Block registry
//
// Every section a page can contain is described here once. The admin page
// builder reads `fields` to draw the editing form, and the public site maps
// `type` to a React component in src/components/blocks/index.js.
//
// To add a new section type:
//   1. add an entry below,
//   2. create its component in src/components/blocks/,
//   3. register that component in src/components/blocks/index.js.
//
// Field types: text | textarea | richtext | number | toggle | select | icon | image | list
// ---------------------------------------------------------------------------

const button = (prefix, label) => [
  { name: `${prefix}Label`, label: `${label} text`, type: 'text', width: 'half' },
  {
    name: `${prefix}Href`,
    label: `${label} link`,
    type: 'text',
    width: 'half',
    placeholder: '/contact',
    hint: 'A page path (/contact), a section (#cost-calculator), a full URL, or "whatsapp:Your message".',
  },
];

const heading = [
  { name: 'heading', label: 'Heading', type: 'text' },
  { name: 'text', label: 'Intro text', type: 'textarea' },
];

const anchor = {
  name: 'anchor',
  label: 'Section ID (optional)',
  type: 'text',
  placeholder: 'packages',
  hint: 'Lets buttons and menu links jump here with #packages.',
  width: 'half',
};

const tone = {
  name: 'tone',
  label: 'Background',
  type: 'select',
  width: 'half',
  options: [
    { value: 'white', label: 'White' },
    { value: 'mist', label: 'Light tint' },
    { value: 'dark', label: 'Brand dark' },
  ],
};

export const BLOCKS = {
  hero: {
    label: 'Home hero',
    description: 'Large opening section with the interactive licence preview.',
    icon: 'LayoutTemplate',
    fields: [
      { name: 'badge', label: 'Small label above the headline', type: 'text', hint: 'One short line, shown in a glass pill with a green dot. Leave empty to hide it.' },
      { name: 'heading', label: 'Headline', type: 'textarea', rows: 2, hint: 'Put *stars* around a word to highlight it in colour, for example: Set up your company in *Dubai*.' },
      { name: 'stageLabel', label: 'Changing lines: lead-in', type: 'text', width: 'half', hint: 'A few words shown above the changing lines.' },
      { name: 'stageLines', label: 'Changing lines (one per line)', type: 'textarea', rows: 6, hint: 'Three show at a time and swap in turn, each flipping in. Keep every line under about 22 letters. Fewer than two lines hides this part.' },
      { name: 'text', label: 'Supporting text', type: 'textarea' },
      { name: 'chips', label: 'Moving strip of services (one per line)', type: 'textarea', rows: 6, hint: 'Shown as two rows of labels that glide past. Needs at least four lines; leave empty to hide the strip.' },
      ...button('primary', 'Main button'),
      ...button('secondary', 'Second button'),
      {
        name: 'stats',
        label: 'Proof points (under the buttons)',
        type: 'list',
        itemLabel: 'label',
        addLabel: 'Add proof point',
        fields: [
          { name: 'value', label: 'Value', type: 'text', width: 'half', placeholder: '12+' },
          { name: 'label', label: 'Label', type: 'text', width: 'half', placeholder: 'years in business' },
        ],
      },
      { name: 'showPreview', label: 'Show the licence preview card', type: 'toggle' },
      { name: 'previewTitle', label: 'Preview card question', type: 'text' },
      {
        name: 'options',
        label: 'Licence preview options',
        type: 'list',
        itemLabel: 'name',
        addLabel: 'Add option',
        hint: 'Visitors switch between these. Three works best.',
        fields: [
          { name: 'name', label: 'Tab name', type: 'text', width: 'half' },
          { name: 'legalForm', label: 'Legal form', type: 'text', width: 'half' },
          { name: 'issuedBy', label: 'Issued by', type: 'text' },
          { name: 'scope', label: 'Where you can trade', type: 'text' },
          { name: 'ownership', label: 'Ownership', type: 'text' },
          { name: 'office', label: 'Office', type: 'text' },
          { name: 'visas', label: 'Residence visas', type: 'text' },
          { name: 'bestFor', label: 'Best for', type: 'text' },
        ],
      },
      ...button('preview', 'Preview card button'),
    ],
    defaults: {
      badge: 'First consultation is free',
      heading: 'Start your business in Dubai',
      stageLabel: 'One team for your',
      stageLines: 'Trade licence\nResidence visas\nBank account\nPRO paperwork\nVAT and corporate tax\nAccounting and audit',
      text: '',
      chips:
        'Mainland company formation\nFree zone company formation\nOffshore company formation\nTrade licence renewals\nCorporate PRO services\nEmployment visas\nGolden visa\nBank account opening\nVAT registration\nTaxation services\nOutsourced accounting\nPayroll services',
      primaryLabel: 'Get a free consultation',
      primaryHref: '/contact',
      secondaryLabel: '',
      secondaryHref: '',
      stats: [],
      showPreview: true,
      previewTitle: 'Where will you do business?',
      options: [],
      previewLabel: 'Get this setup costed',
      previewHref: '#cost-calculator',
    },
  },

  pageHeader: {
    label: 'Page header',
    description: 'Title band for inner pages, with breadcrumb and optional buttons.',
    icon: 'Type',
    fields: [
      { name: 'heading', label: 'Page title', type: 'text' },
      { name: 'text', label: 'Intro text', type: 'textarea' },
      ...button('primary', 'Main button'),
      ...button('secondary', 'Second button'),
      { name: 'image', label: 'Side image (optional)', type: 'image' },
    ],
    defaults: { heading: 'Page title', text: '', primaryLabel: '', primaryHref: '', secondaryLabel: '', secondaryHref: '', image: '' },
  },

  packages: {
    label: 'Packages / pricing',
    description: 'Priced packages side by side.',
    icon: 'Banknote',
    fields: [
      ...heading,
      anchor,
      tone,
      {
        name: 'items',
        label: 'Packages',
        type: 'list',
        itemLabel: 'name',
        addLabel: 'Add package',
        fields: [
          { name: 'name', label: 'Name', type: 'text' },
          { name: 'note', label: 'Short note', type: 'text', placeholder: 'Sharjah free zone' },
          { name: 'price', label: 'Price', type: 'text', width: 'half', placeholder: 'AED 6,875' },
          { name: 'priceNote', label: 'Price note', type: 'text', width: 'half', placeholder: 'starting from' },
          { name: 'features', label: 'What is included (one per line)', type: 'textarea', rows: 6 },
          ...button('cta', 'Button'),
          { name: 'featured', label: 'Highlight this package', type: 'toggle' },
        ],
      },
      { name: 'footnote', label: 'Footnote', type: 'text' },
    ],
    defaults: { heading: 'Business setup packages', text: '', anchor: 'packages', tone: 'white', items: [], footnote: '' },
  },

  serviceIndex: {
    label: 'Service directory',
    description: 'Service groups with their sub-services listed underneath.',
    icon: 'ListTree',
    fields: [
      ...heading,
      anchor,
      tone,
      {
        name: 'groups',
        label: 'Service groups',
        type: 'list',
        itemLabel: 'title',
        addLabel: 'Add group',
        fields: [
          { name: 'title', label: 'Group name', type: 'text', width: 'half' },
          { name: 'href', label: 'Group link', type: 'text', width: 'half' },
          { name: 'text', label: 'Description', type: 'textarea', rows: 2 },
          {
            name: 'links',
            label: 'Services in this group',
            type: 'list',
            itemLabel: 'label',
            addLabel: 'Add service',
            fields: [
              { name: 'label', label: 'Name', type: 'text', width: 'half' },
              { name: 'href', label: 'Link', type: 'text', width: 'half' },
            ],
          },
        ],
      },
    ],
    defaults: { heading: 'Our services', text: '', anchor: '', tone: 'white', groups: [] },
  },

  cards: {
    label: 'Feature cards',
    description: 'A grid of short points — benefits, values, licence types.',
    icon: 'SquareStack',
    fields: [
      ...heading,
      anchor,
      tone,
      {
        name: 'columns',
        label: 'Columns on desktop',
        type: 'select',
        width: 'half',
        options: [
          { value: '2', label: '2' },
          { value: '3', label: '3' },
          { value: '4', label: '4' },
        ],
      },
      {
        name: 'items',
        label: 'Cards',
        type: 'list',
        itemLabel: 'title',
        addLabel: 'Add card',
        fields: [
          { name: 'icon', label: 'Icon', type: 'icon', width: 'half' },
          { name: 'title', label: 'Title', type: 'text', width: 'half' },
          { name: 'text', label: 'Text', type: 'textarea', rows: 3 },
          { name: 'href', label: 'Link (optional)', type: 'text' },
        ],
      },
    ],
    defaults: { heading: '', text: '', anchor: '', tone: 'white', columns: '3', items: [] },
  },

  steps: {
    label: 'Process steps',
    description: 'A numbered timeline that fills in as the visitor scrolls.',
    icon: 'Rows3',
    fields: [
      ...heading,
      anchor,
      tone,
      {
        name: 'items',
        label: 'Steps',
        type: 'list',
        itemLabel: 'title',
        addLabel: 'Add step',
        fields: [
          { name: 'title', label: 'Step', type: 'text' },
          { name: 'text', label: 'Description', type: 'textarea', rows: 2 },
        ],
      },
      ...button('cta', 'Button under the heading'),
    ],
    defaults: { heading: 'How it works', text: '', anchor: '', tone: 'mist', items: [], ctaLabel: '', ctaHref: '' },
  },

  stats: {
    label: 'Numbers band',
    description: 'Key figures that count up when scrolled into view.',
    icon: 'Percent',
    fields: [
      ...heading,
      tone,
      {
        name: 'items',
        label: 'Figures',
        type: 'list',
        itemLabel: 'label',
        addLabel: 'Add figure',
        fields: [
          { name: 'value', label: 'Number', type: 'text', width: 'half', placeholder: '9' },
          { name: 'suffix', label: 'After the number', type: 'text', width: 'half', placeholder: 'K+' },
          { name: 'label', label: 'Label', type: 'text' },
        ],
      },
    ],
    defaults: { heading: '', text: '', tone: 'dark', items: [] },
  },

  split: {
    label: 'Text with image or checklist',
    description: 'Formatted text on one side, an image or a checklist on the other.',
    icon: 'Columns3',
    fields: [
      { name: 'heading', label: 'Heading', type: 'text' },
      { name: 'body', label: 'Text', type: 'richtext' },
      { name: 'bullets', label: 'Checklist (one per line, optional)', type: 'textarea', rows: 5 },
      { name: 'bulletsTitle', label: 'Checklist title', type: 'text' },
      { name: 'image', label: 'Image (shown instead of the checklist panel when set)', type: 'image' },
      {
        name: 'side',
        label: 'Image / checklist side',
        type: 'select',
        width: 'half',
        options: [
          { value: 'right', label: 'Right' },
          { value: 'left', label: 'Left' },
        ],
      },
      tone,
      anchor,
      ...button('cta', 'Button'),
    ],
    defaults: { heading: '', body: '', bullets: '', bulletsTitle: '', image: '', side: 'right', tone: 'white', anchor: '', ctaLabel: '', ctaHref: '' },
  },

  richText: {
    label: 'Text',
    description: 'A column of formatted text — policies, articles, long descriptions.',
    icon: 'FileText',
    fields: [
      { name: 'heading', label: 'Heading (optional)', type: 'text' },
      { name: 'body', label: 'Text', type: 'richtext' },
      tone,
    ],
    defaults: { heading: '', body: '', tone: 'white' },
  },

  comparison: {
    label: 'Comparison table',
    description: 'Compare up to three options row by row. Becomes tabs on phones.',
    icon: 'Table',
    fields: [
      ...heading,
      anchor,
      tone,
      { name: 'colA', label: 'Option 1', type: 'text', width: 'third' },
      { name: 'colB', label: 'Option 2', type: 'text', width: 'third' },
      { name: 'colC', label: 'Option 3', type: 'text', width: 'third' },
      {
        name: 'rows',
        label: 'Rows',
        type: 'list',
        itemLabel: 'label',
        addLabel: 'Add row',
        fields: [
          { name: 'label', label: 'What is compared', type: 'text' },
          { name: 'a', label: 'Option 1', type: 'textarea', rows: 2, width: 'third' },
          { name: 'b', label: 'Option 2', type: 'textarea', rows: 2, width: 'third' },
          { name: 'c', label: 'Option 3', type: 'textarea', rows: 2, width: 'third' },
        ],
      },
      { name: 'footnote', label: 'Footnote', type: 'text' },
    ],
    defaults: { heading: '', text: '', anchor: '', tone: 'white', colA: '', colB: '', colC: '', rows: [], footnote: '' },
  },

  faq: {
    label: 'FAQ',
    description: 'Questions that expand to show the answer.',
    icon: 'CircleHelp',
    fields: [
      ...heading,
      anchor,
      tone,
      {
        name: 'items',
        label: 'Questions',
        type: 'list',
        itemLabel: 'q',
        addLabel: 'Add question',
        fields: [
          { name: 'q', label: 'Question', type: 'text' },
          { name: 'a', label: 'Answer', type: 'textarea', rows: 4 },
        ],
      },
    ],
    defaults: { heading: 'Questions we hear most', text: '', anchor: 'faq', tone: 'white', items: [] },
  },

  testimonials: {
    label: 'Client reviews',
    description: 'Quotes from clients. Use real reviews only.',
    icon: 'Quote',
    fields: [
      ...heading,
      tone,
      {
        name: 'items',
        label: 'Reviews',
        type: 'list',
        itemLabel: 'name',
        addLabel: 'Add review',
        fields: [
          { name: 'quote', label: 'Review text', type: 'textarea', rows: 4 },
          { name: 'name', label: 'Client name', type: 'text', width: 'half' },
          { name: 'role', label: 'Company / source', type: 'text', width: 'half', placeholder: 'Google review' },
          { name: 'photo', label: 'Photo (optional)', type: 'image' },
        ],
      },
    ],
    defaults: { heading: 'What clients say', text: '', tone: 'mist', items: [] },
  },

  team: {
    label: 'Team',
    description: 'People with name, role and optional photo.',
    icon: 'Users',
    fields: [
      ...heading,
      tone,
      {
        name: 'items',
        label: 'People',
        type: 'list',
        itemLabel: 'name',
        addLabel: 'Add person',
        fields: [
          { name: 'name', label: 'Name', type: 'text', width: 'half' },
          { name: 'role', label: 'Role', type: 'text', width: 'half' },
          { name: 'photo', label: 'Photo (optional)', type: 'image' },
          { name: 'bio', label: 'Short bio (optional)', type: 'textarea', rows: 3 },
        ],
      },
    ],
    defaults: { heading: 'Leadership', text: '', tone: 'white', items: [] },
  },

  logos: {
    label: 'Logo strip',
    description: 'Partner or authority logos. Names show until a logo image is uploaded.',
    icon: 'Award',
    fields: [
      ...heading,
      tone,
      {
        name: 'items',
        label: 'Logos',
        type: 'list',
        itemLabel: 'name',
        addLabel: 'Add logo',
        fields: [
          { name: 'name', label: 'Name', type: 'text', width: 'half' },
          { name: 'href', label: 'Link (optional)', type: 'text', width: 'half' },
          { name: 'image', label: 'Logo image', type: 'image' },
        ],
      },
    ],
    defaults: { heading: '', text: '', tone: 'white', items: [] },
  },

  cta: {
    label: 'Call to action',
    description: 'A bold band with one message and one or two buttons.',
    icon: 'Megaphone',
    fields: [
      ...heading,
      ...button('primary', 'Main button'),
      ...button('secondary', 'Second button'),
    ],
    defaults: {
      heading: 'Ready to start?',
      text: '',
      primaryLabel: 'Get a free consultation',
      primaryHref: '/contact',
      secondaryLabel: '',
      secondaryHref: '',
    },
  },

  contact: {
    label: 'Contact form',
    description: 'Enquiry form beside your contact details, with an optional map.',
    icon: 'Mail',
    fields: [
      ...heading,
      anchor,
      tone,
      { name: 'formTitle', label: 'Form title', type: 'text' },
      { name: 'services', label: 'Service choices in the form (one per line, optional)', type: 'textarea', rows: 5 },
      { name: 'showMap', label: 'Show the map (set its address in Settings → Contact)', type: 'toggle' },
    ],
    defaults: { heading: 'Talk to a setup advisor', text: '', anchor: 'enquire', tone: 'white', formTitle: 'Send an enquiry', services: '', showMap: false },
  },

  priorities: {
    label: 'Priority sorter',
    description: 'Visitors drag their priorities into order and see which kind of company fits. Animated.',
    icon: 'Rows3',
    fields: [
      ...heading,
      anchor,
      {
        name: 'tone',
        label: 'Background',
        type: 'select',
        width: 'half',
        options: [
          { value: 'white', label: 'White' },
          { value: 'mist', label: 'Light tint' },
        ],
      },
      {
        name: 'items',
        label: 'Priorities (2 to 8)',
        type: 'list',
        itemLabel: 'label',
        addLabel: 'Add priority',
        fields: [
          { name: 'label', label: 'Priority', type: 'text', hint: 'Keep it short enough for two lines on a phone.' },
          {
            name: 'favours',
            label: 'Points to',
            type: 'select',
            width: 'half',
            options: [
              { value: 'mainland', label: 'Mainland' },
              { value: 'freezone', label: 'Free zone' },
              { value: 'offshore', label: 'Offshore' },
            ],
          },
        ],
      },
      { name: 'mainlandText', label: 'Shown when Mainland comes out on top', type: 'textarea', rows: 2 },
      { name: 'freezoneText', label: 'Shown when Free zone comes out on top', type: 'textarea', rows: 2 },
      { name: 'offshoreText', label: 'Shown when Offshore comes out on top', type: 'textarea', rows: 2 },
      ...button('cta', 'Button'),
      { name: 'footnote', label: 'Small print under the button', type: 'text' },
    ],
    defaults: {
      heading: 'What matters most to your business?',
      text: 'Put these in your own order and see which kind of company fits. It takes ten seconds and shows where to start.',
      anchor: 'priorities',
      tone: 'white',
      items: [
        { label: 'Selling directly to customers across the UAE', favours: 'mainland' },
        { label: 'Keeping the starting cost low', favours: 'freezone' },
        { label: 'Holding assets, shares or property', favours: 'offshore' },
        { label: 'Bidding for government contracts', favours: 'mainland' },
        { label: 'Selling online or to clients abroad', favours: 'freezone' },
        { label: 'Trading outside the UAE only, with no office', favours: 'offshore' },
      ],
      mainlandText: 'A mainland company can trade anywhere in the UAE and take on government work. It needs an office with a tenancy contract.',
      freezoneText: 'A free zone company keeps the starting cost down, with 100% foreign ownership and a flexi-desk in place of a full office.',
      offshoreText: 'An offshore company suits holding assets and international trade. It cannot trade inside the UAE or sponsor residence visas.',
      ctaLabel: 'Get this setup costed',
      ctaHref: '#cost-calculator',
      footnote: 'A starting point, not advice. An advisor confirms the right structure on your free consultation.',
    },
  },

  calculator: {
    label: 'Cost calculator',
    description: 'Three-step form that collects setup details and sends them as an enquiry.',
    icon: 'Calculator',
    fields: [
      ...heading,
      anchor,
      tone,
      { name: 'activities', label: 'Business activities (one per line)', type: 'textarea', rows: 8 },
      { name: 'services', label: 'Extra services offered in step 2 (one per line)', type: 'textarea', rows: 6 },
    ],
    defaults: { heading: 'Free cost calculation', text: '', anchor: 'cost-calculator', tone: 'mist', activities: '', services: '' },
  },

  blogList: {
    label: 'Latest articles',
    description: 'Automatically lists your newest published blog posts.',
    icon: 'Newspaper',
    fields: [
      ...heading,
      tone,
      { name: 'count', label: 'How many posts', type: 'number', width: 'half' },
      { name: 'paginate', label: 'Split into pages (for the main blog page)', type: 'toggle', hint: 'Shows that many posts per page, with numbered page links underneath.' },
      { name: 'showAll', label: 'Show a link to all articles', type: 'toggle' },
      { name: 'allHref', label: 'All-articles link', type: 'text', width: 'half' },
    ],
    defaults: { heading: 'Guides and updates', text: '', tone: 'white', count: 3, paginate: false, showAll: true, allHref: '/blogs' },
  },

  html: {
    label: 'Custom HTML',
    description: 'Paste an embed code (video, map, booking widget). For advanced use.',
    icon: 'Code',
    fields: [
      { name: 'heading', label: 'Heading (optional)', type: 'text' },
      { name: 'code', label: 'HTML', type: 'textarea', rows: 8, mono: true },
      tone,
    ],
    defaults: { heading: '', code: '', tone: 'white' },
  },
};

export const BLOCK_TYPES = Object.keys(BLOCKS);

let counter = 0;
export function newBlockId() {
  counter += 1;
  return `b_${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** A fresh block of the given type, filled with its defaults. */
export function createBlock(type, data = {}) {
  const def = BLOCKS[type];
  if (!def) throw new Error(`Unknown block type: ${type}`);
  return {
    id: newBlockId(),
    type,
    hidden: false,
    data: { ...structuredClone(def.defaults), ...data },
  };
}
