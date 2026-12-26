'use client';
import { useState } from 'react';
import Link from 'next/link';
import { shop } from '@/config/shop';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

const words = {
  en: { visit: 'A little scoop of', brand: 'happiness.', lead: 'Jaffna’s happy place for ice cream, tea and cool moments with your favourite people.', menu: 'Something for every craving', gallery: 'Step inside Cooler City', visitUs: 'Come say hello', directions: 'Get directions', hours: 'Opening hours', review: 'Review us on Google', follow: 'Follow on Instagram', photo: 'Make a photo frame' },
  ta: { visit: 'மகிழ்ச்சியின்', brand: 'ஒரு சிறிய ஸ்கூப்.', lead: 'ஐஸ்கிரீம், தேநீர் மற்றும் இனிய தருணங்களுக்கான யாழ்ப்பாணத்தின் மகிழ்ச்சியான இடம்.', menu: 'ஒவ்வொரு விருப்பத்திற்கும் ஒன்று', gallery: 'கூலர் சிட்டிக்குள் வாருங்கள்', visitUs: 'எங்களைச் சந்தியுங்கள்', directions: 'வழியைப் பெறுங்கள்', hours: 'திறந்திருக்கும் நேரம்', review: 'Google-இல் மதிப்பிடுங்கள்', follow: 'Instagram-இல் பின்தொடருங்கள்', photo: 'புகைப்பட ஃப்ரேம் உருவாக்குங்கள்' }
};

const gallery = [
  { src: '/images/shop-front.png', alt: 'Cooler City ice cream and tea shopfront', label: 'Your happy place' },
  { src: '/images/shop-interior.png', alt: 'Bright blue and pink Cooler City shop interior', label: 'Made for cool moments' },
  { src: '/images/cooler-city-mascot.jpg', alt: 'Cooler City mascot beside the shop sign', label: 'Meet the Cooler City crew' },
];

export default function Home() {
  const [lang, setLang] = useState<'en'|'ta'>('en');
  const t = words[lang];
  return <><SiteHeader/><main>
    <section className="container hero-section grid items-center gap-8 py-8 sm:py-12 md:grid-cols-[.9fr_1.1fr] md:gap-12 md:py-16">
      <div className="order-2 md:order-1">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-ice px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-ocean">✦ Ice cream · Tea · Good times</div>
        <h1 className="max-w-xl text-4xl font-black leading-[1.04] tracking-tight text-deep sm:text-6xl">{t.visit}<span className="mt-1 block text-ocean">{t.brand}</span></h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-slate-600 sm:mt-5 sm:text-lg">{t.lead}</p>
        <a href={shop.reviewLink} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-deep" aria-label={`Google rating ${shop.rating}`}><span aria-hidden="true">⭐</span>{shop.rating} on Google</a>
        <div className="mt-6 flex w-fit gap-1 rounded-2xl border border-sky-100 bg-white p-1.5 shadow-sm" aria-label="Choose language">
          <button onClick={()=>setLang('en')} aria-pressed={lang==='en'} className={`min-h-11 rounded-xl px-4 text-sm font-bold ${lang==='en'?'bg-deep text-white':'text-slate-600'}`}>English</button>
          <button onClick={()=>setLang('ta')} aria-pressed={lang==='ta'} className={`min-h-11 rounded-xl px-4 text-sm font-bold ${lang==='ta'?'bg-deep text-white':'text-slate-600'}`}>தமிழ்</button>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={shop.mapsLink} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-ocean px-6 font-extrabold text-white shadow-soft">Find our shop <span className="ml-2">↗</span></a>
          <a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full border border-sky-200 bg-white px-6 font-extrabold text-deep">Message us</a>
        </div>
      </div>
      <div className="hero-image order-1 md:order-2">
        <img src="/images/shop-front.png" alt="Cooler City ice cream and tea shopfront in Jaffna" className="h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute bottom-3 left-3 rounded-2xl bg-white/95 px-4 py-3 shadow-soft sm:bottom-5 sm:left-5 sm:px-5"><span className="block text-[10px] font-bold uppercase tracking-widest text-ocean sm:text-xs">Find us in</span><strong className="text-sm text-deep sm:text-lg">Jaffna, Sri Lanka</strong></div>
        <span className="absolute right-3 top-3 grid h-12 w-12 place-items-center rounded-full bg-white text-2xl shadow-soft sm:right-5 sm:top-5 sm:h-14 sm:w-14">🍦</span>
      </div>
    </section>

    <section className="container grid gap-3 sm:grid-cols-3" aria-label="Quick links">
      <a href={shop.reviewLink} target="_blank" rel="noreferrer" className="quick-link bg-deep">⭐ <span>{t.review}</span></a>
      <a href={shop.instagram} target="_blank" rel="noreferrer" className="quick-link bg-gradient-to-br from-fuchsia-600 to-orange-400">◎ <span>{t.follow}</span></a>
      <Link href="/camera" className="quick-link bg-ocean">📸 <span>{t.photo}</span></Link>
    </section>

    <section className="container py-12 sm:py-16"><p className="section-kicker">A little something for everyone</p><h2 className="section-title">{t.menu}</h2>
      <div className="grid gap-4 sm:grid-cols-3">{shop.products.map(p=><article key={p.name} className="menu-card"><div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-ice text-3xl">{p.emoji}</div><h3 className="text-xl font-extrabold text-deep">{p.name}</h3><p className="mt-2 leading-6 text-slate-600">{p.detail}</p></article>)}</div>
    </section>

    <section className="bg-ice/70 py-12 sm:py-14"><div className="container"><p className="section-kicker">A little extra</p><h2 className="section-title mb-6">{lang==='en'?'Sweet little offers':'சிறப்பு சலுகைகள்'}</h2><div className="grid gap-4 sm:grid-cols-2">{shop.offers.map(o=><article key={o.title} className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm sm:p-7"><span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-black tracking-wider text-ocean">{o.tag}</span><h3 className="mt-4 text-xl font-extrabold text-deep sm:text-2xl">{o.title}</h3><p className="mt-2 text-slate-600">{o.detail}</p><span className="absolute -right-2 -top-5 text-8xl opacity-10">🍦</span></article>)}</div></div></section>

    <section className="container py-12 sm:py-16"><p className="section-kicker">A place for good times</p><h2 className="section-title mb-6">{t.gallery}</h2><div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">{gallery.map((item,i)=><figure key={item.src} className={`gallery-card ${i===0?'sm:col-span-2 md:col-span-1':''}`}><img src={item.src} alt={item.alt} loading="lazy"/><figcaption>{item.label}</figcaption></figure>)}</div></section>

    <section className="container pb-8 sm:pb-10"><div className="grid gap-6 rounded-[1.5rem] bg-deep p-5 text-white sm:rounded-[2rem] sm:p-8 md:grid-cols-2 md:p-10"><div><p className="section-kicker text-sky-200">{t.visitUs}</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Drop by the shop</h2><p className="mt-4 leading-7 text-sky-100">{shop.address}</p><div className="mt-5 flex flex-wrap gap-3"><a href={`tel:${shop.phoneLink}`} className="touch-button bg-white text-deep">☎ Call</a><a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noreferrer" className="touch-button bg-[#25D366] text-white">WhatsApp</a><a href={shop.mapsLink} target="_blank" rel="noreferrer" className="touch-button border border-white/40 text-white">{t.directions} ↗</a></div></div><div className="rounded-3xl bg-white/10 p-5 sm:p-6"><h3 className="text-xl font-extrabold">{t.hours}</h3>{shop.hours.map(h=><div key={h.days} className="mt-4 flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-white/15 pb-3 text-sm"><span>{h.days}</span><strong>{h.time}</strong></div>)}<a className="mt-5 inline-block min-h-11 py-2 font-bold text-sky-200 underline" href={shop.mapsLink} target="_blank" rel="noreferrer">Open Google Maps →</a></div></div></section>
  </main><SiteFooter/></>;
}
