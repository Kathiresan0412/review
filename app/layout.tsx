import type { Metadata } from 'next';
import './globals.css';
import { shop } from '@/config/shop';

export const metadata: Metadata = {
  title: `${shop.name} | Ice Cream & Tea in Jaffna`,
  description: `${shop.name} in Jaffna, Sri Lanka. Visit for ice cream, tea, cool drinks and happy moments.`,
  openGraph: { title: shop.name, description: shop.tagline, locale: 'en_LK', type: 'website' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const businessData = { '@context': 'https://schema.org', '@type': 'IceCreamShop', name: shop.name, telephone: shop.phone, address: { '@type': 'PostalAddress', streetAddress: shop.address, addressLocality: 'Jaffna', addressCountry: 'LK' } };
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData) }} />{children}</body></html>;
}
