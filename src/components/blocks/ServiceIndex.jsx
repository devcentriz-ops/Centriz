import { Section, SectionHeading } from '@/components/site/primitives';
import { ServiceExplorer } from '@/components/blocks/ServiceExplorer';
import { resolveHref } from '@/lib/utils';

// Service directory: the heading, then an interactive explorer (see ServiceExplorer.jsx).
// Links are resolved here on the server so the browser only receives plain labels and addresses.
export function ServiceIndex({ data, settings, blockId }) {
  const groups = (data.groups || [])
    .filter((group) => group.title)
    .map((group) => ({
      title: group.title,
      text: group.text || '',
      href: resolveHref(group.href, settings),
      links: (group.links || [])
        .filter((link) => link.label)
        .map((link) => ({ label: link.label, href: resolveHref(link.href, settings) })),
    }));
  if (!groups.length) return null;

  return (
    <Section tone={data.tone} id={data.anchor}>
      <SectionHeading heading={data.heading} text={data.text} />
      <ServiceExplorer
        groups={groups}
        blockId={blockId}
        onDark={data.tone === 'dark'}
        help={{ label: settings.header.ctaLabel, href: resolveHref(settings.header.ctaHref, settings) }}
      />
    </Section>
  );
}