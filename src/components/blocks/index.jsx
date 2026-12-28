import { BLOCKS } from '@/blocks/registry';
import { resolveHref, whatsappHref } from '@/lib/utils';
import { Hero } from './Hero';
import { PageHeader } from './PageHeader';
import { Packages } from './Packages';
import { ServiceIndex } from './ServiceIndex';
import { Cards } from './Cards';
import { Steps } from './Steps';
import { Stats } from './Stats';
import { Split } from './Split';
import { Comparison } from './Comparison';
import { Faq } from './Faq';
import { Contact } from './Contact';
import { Calculator } from './Calculator';
import { Priorities } from './Priorities';
import { BlogList } from './BlogList';
import { RichText, Testimonials, Team, Logos, Cta, Html } from './Simple';

// type → component. Add new section types here (and in src/blocks/registry.js).
const COMPONENTS = {
  hero: Hero,
  pageHeader: PageHeader,
  packages: Packages,
  serviceIndex: ServiceIndex,
  cards: Cards,
  steps: Steps,
  stats: Stats,
  split: Split,
  richText: RichText,
  comparison: Comparison,
  faq: Faq,
  testimonials: Testimonials,
  team: Team,
  logos: Logos,
  cta: Cta,
  contact: Contact,
  calculator: Calculator,
  priorities: Priorities,
  blogList: BlogList,
  html: Html,
};

// Interactive (client) sections only receive what they need, not the whole settings object.
const CLIENT = new Set(['hero', 'steps', 'stats', 'comparison', 'faq', 'calculator', 'priorities']);

/** Renders a page's sections in order, skipping hidden ones. */
export function BlockRenderer({ blocks = [], settings, page, pageNumber = 1 }) {
  return blocks
    .filter((block) => block && !block.hidden && COMPONENTS[block.type])
    .map((block) => {
      const Component = COMPONENTS[block.type];
      const data = { ...BLOCKS[block.type].defaults, ...(block.data || {}) };
      const links = {
        primary: resolveHref(data.primaryHref, settings),
        secondary: resolveHref(data.secondaryHref, settings),
        preview: resolveHref(data.previewHref, settings),
        cta: resolveHref(data.ctaHref, settings),
      };
      const props = { data, links, blockId: block.id };
      if (block.type === 'hero') props.brand = settings.general.siteName;
      if (block.type === 'calculator') props.whatsapp = whatsappHref(settings.contact.whatsapp, settings.widgets.whatsappMessage);
      if (!CLIENT.has(block.type)) Object.assign(props, { settings, page, pageNumber });
      return <Component key={block.id} {...props} />;
    });
}
