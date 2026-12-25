import { SiteHeader } from '@/components/SiteHeader'; import { SiteFooter } from '@/components/SiteFooter'; import QrPoster from '@/components/QrPoster';
export const metadata={title:'Printable QR poster | Jaffna Cooler City'};
export default function QrPage(){return <><SiteHeader/><main className="container py-8"><a href="/" className="text-sm font-bold text-ocean">← Back to home</a><p className="mx-auto mb-5 mt-6 max-w-3xl text-sm text-slate-600">Print a counter poster with quick links for customers.</p><QrPoster/></main><SiteFooter/></>;}
