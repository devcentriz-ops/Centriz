// Fonts are bundled with the project (no requests to Google Fonts).
// Only the families chosen in Admin → Appearance are actually downloaded by browsers.
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/readex-pro';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/instrument-sans/standard.css';
import './globals.css';
import { siteUrl } from '@/lib/utils';

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'Centriz Corporate Services',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
    themeColor: '#0c1638',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
            <body className="min-h-dvh antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
