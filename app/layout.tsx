import type { Metadata } from 'next';
import './globals.css';
import { shop } from '@/config/shop';

export const metadata: Metadata = {
  title: `${shop.name} | Cooling & Home Appliances in Jaffna`,
  description: `${shop.name} in Jaffna, Sri Lanka. Explore cooling appliances, current offers, shop directions and customer photo frames.`,
  openGraph: { title: shop.name, description: shop.tagline, locale: 'en_LK', type: 'website' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const businessData = { '@context': 'https://schema.org', '@type': 'HomeGoodsStore', name: shop.name, telephone: shop.phone, address: { '@type': 'PostalAddress', streetAddress: shop.address, addressLocality: 'Jaffna', addressCountry: 'LK' } };
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData) }} />{children}</body></html>;
}
