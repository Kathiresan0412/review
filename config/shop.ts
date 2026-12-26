/** Edit this file to update the shop details shown throughout the site. */
export const shop = {
  name: 'Jaffna Cooler City',
  logo: '/images/logo-placeholder.svg',
  phone: '074 114 9343',
  phoneLink: '+94741149343',
  whatsapp: '94741149343',
  address: 'No: 80/10, Pon Ramanathan Road, Thirunelveli, Jaffna',
  hours: [
    { days: 'Business hours', time: 'Open · Closes 10:00 PM' },
  ],
  rating: '4.9 · 34 reviews',
  mapsLink: 'https://maps.app.goo.gl/3QxAxED8fhQJg1bo6',
  reviewLink: 'https://g.page/r/CXjJB0zAxOq9EBM/review',
  instagram: 'https://www.instagram.com/coolercity_uoj/',
  facebook: 'https://www.facebook.com/',
  tagline: 'Beat the heat. Find your cool.',
  products: [
    { name: 'Ice cream', detail: 'A little scoop of something sweet and happy.', emoji: '🍦' },
    { name: 'Tea & cool drinks', detail: 'Refresh, relax and enjoy a little break.', emoji: '🧋' },
    { name: 'Good times together', detail: 'A cheerful spot to make memories in Jaffna.', emoji: '💙' },
  ],
  offers: [
    { title: 'Your next favourite flavour', detail: 'Drop in and discover something delicious at Cooler City.', tag: 'COME TRY' },
    { title: 'Make it a happy break', detail: 'Bring your favourite people and enjoy a cool treat together.', tag: 'IN STORE' },
  ],
};

export type Shop = typeof shop;
