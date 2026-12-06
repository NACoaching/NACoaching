import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTracker from "@/components/PageTracker";
import CookieBanner from "@/components/CookieBanner";
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/next"
import "./globals.css";
import "katex/dist/katex.min.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { supabase } from '@/lib/supabaseClient';
import { SITE_URL, DEFAULT_OG_IMAGE, formatTitle, formatDescription } from '@/lib/seo';

const siteUrl = `${SITE_URL}/`;

export async function generateMetadata() {
  const { data } = await supabase.from('site_content').select('*');
  const content = {};
  if (data) {
    data.forEach(item => { content[item.key] = item.value });
  }

  const defaultTitle = formatTitle(
    content.site_title || "NA Coaching | Coach Sportif Master EOPS — Force & Running",
    { appendBrand: false }
  );
  const defaultDescription = formatDescription(
    content.site_description,
    "Coach sportif diplômé Master EOPS : musculation, running et réathlétisation. Programmes sur-mesure, 12 outils scientifiques gratuits et articles du Labo."
  );

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: "%s"
    },
    description: defaultDescription,
    openGraph: {
      title: defaultTitle,
      description: defaultDescription,
      url: siteUrl,
      siteName: 'NA Coaching',
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: defaultTitle,
        },
      ],
      locale: 'fr_FR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description: defaultDescription,
      images: [DEFAULT_OG_IMAGE],
    },
    authors: [{ name: 'Nolwen Albanesi — NA Coaching', url: `${SITE_URL}/coach/` }],
    publisher: 'NA Coaching',
  };
}

export default async function RootLayout({ children }) {
  const { data } = await supabase.from('site_content').select('value').eq('key', 'logo_url').single();
  const initialLogoUrl = data?.value || '/logo.png';

  const logoUrl = initialLogoUrl.startsWith('http') ? initialLogoUrl : `${SITE_URL}${initialLogoUrl}`;

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "NA Coaching",
    "url": siteUrl,
    "logo": logoUrl,
    "email": "contact.nacoaching@gmail.com",
    "sameAs": [
      "https://www.instagram.com/na_coaching_/",
      "https://www.youtube.com/@nacoaching"
    ],
    "description": "Expertise en musculation, running et réathlétisation par un coach Master EOPS."
  };

  return (
    <html lang="fr">
      <head>
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Context" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-50 font-sans text-zinc-900 selection:bg-orange-500 selection:text-white`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <PageTracker />
        <Navbar initialLogoUrl={initialLogoUrl} />
        <main className="pt-16 min-h-screen">
          {children}
        </main>
        <Footer initialLogoUrl={initialLogoUrl} />
        <CookieBanner />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
