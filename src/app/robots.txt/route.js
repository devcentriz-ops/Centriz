import { getSettings } from '@/lib/content';
import { defaultRobotsTxt } from '@/lib/seo-shared';
import { absoluteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// robots.txt, editable in Admin → SEO → Technical SEO.
export async function GET() {
  let rules = defaultRobotsTxt();
  try {
    const { seo } = await getSettings();
    if (seo.noindexSite) rules = 'User-agent: *\nDisallow: /';
    else if (seo.robotsTxt) rules = seo.robotsTxt;
  } catch {
    /* database unreachable: serve the default rules */
  }
  if (!/^sitemap:/im.test(rules)) rules += `\n\nSitemap: ${absoluteUrl('/sitemap.xml')}`;

  return new Response(`${rules}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}