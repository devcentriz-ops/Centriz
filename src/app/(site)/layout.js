import Script from 'next/script';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { WhatsAppButton, CallbackCard } from '@/components/site/Widgets';
import { getSettings } from '@/lib/content';
import { getSession } from '@/lib/auth';
import { themeCss } from '@/lib/theme';
import { organisationSchema, websiteSchema } from '@/lib/seo-shared';
import { absoluteUrl, resolveHref, siteUrl, telHref, whatsappHref } from '@/lib/utils';

// Public pages are rendered on request so edits made in the admin show up immediately.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const settings = await getSettings();
  const { seo, general } = settings;
  const verification = {};
  if (seo.googleVerification) verification.google = seo.googleVerification;
  if (seo.bingVerification) verification.other = { 'msvalidate.01': seo.bingVerification };

  return {
    metadataBase: new URL(siteUrl()),
    title: { default: seo.defaultTitle || general.legalName, template: `%s` },
    description: seo.description,
    applicationName: general.siteName,
    icons: general.favicon ? { icon: general.favicon } : undefined,
    verification,
    // Admin → SEO → Global settings can ask search engines to stay away from the whole site.
    robots: seo.noindexSite ? { index: false, follow: false } : undefined,
    openGraph: {
      siteName: general.legalName || general.siteName,
      type: 'website',
      locale: 'en_AE',
      images: seo.ogImage ? [absoluteUrl(seo.ogImage)] : undefined,
    },
    twitter: { card: 'summary_large_image', site: seo.twitterHandle ? `@${seo.twitterHandle}` : undefined },
  };
}

function resolveNav(items, settings) {
  return (items || []).map((item) => ({
    label: item.label,
    href: resolveHref(item.href, settings),
    children: resolveNav(item.children, settings),
  }));
}

const jsonLd = (data) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

export default async function SiteLayout({ children }) {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const { general, contact, header, seo, widgets } = settings;
  const wa = whatsappHref(contact.whatsapp, widgets.whatsappMessage);

  return (
    <div className="cz-site">
      <style dangerouslySetInnerHTML={{ __html: themeCss(settings.theme) }} />
      {/* Structured data: managed in Admin → SEO → Schema manager */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organisationSchema(settings, siteUrl()))} />
      {seo.schemaWebsite && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(websiteSchema(settings, siteUrl()))} />}

      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-ctl focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-ink focus:shadow-float">
        Skip to content
      </a>

      {session && (
        <div className="bg-accent px-4 py-1.5 text-center text-sm font-medium text-white">
          You are signed in, so unpublished drafts are visible to you.{' '}
          <a href="/admin" className="underline underline-offset-2">Open the dashboard</a>
        </div>
      )}

      <Header
        general={general}
        nav={resolveNav(header.nav, settings)}
        cta={{ label: header.ctaLabel, href: resolveHref(header.ctaHref, settings) }}
        topbar={{ show: header.showTopbar, linkLabel: header.topbarLinkLabel, linkHref: resolveHref(header.topbarLinkHref, settings) }}
        contact={{ email: contact.email, phone: contact.phone, phoneHref: telHref(contact.phone), whatsappHref: wa }}
      />

      <main id="main">{children}</main>

      <Footer settings={settings} />

      {widgets.whatsappButton && <WhatsAppButton href={wa} />}
      {widgets.callbackCard && <CallbackCard delay={widgets.callbackDelay} heading={widgets.callbackHeading} text={widgets.callbackText} />}

      {seo.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${seo.gtmId}');`}
        </Script>
      )}
      {seo.gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${seo.gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${seo.gaId}');`}
          </Script>
        </>
      )}
    </div>
  );
}
