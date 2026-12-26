/** Edit this file to update the shop details shown throughout the site. */
export const shop = {
  name: 'Jaffna Cooler City',
  logo: '/images/logo-placeholder.svg',
  phone: '+94 21 222 2222',
  phoneLink: '+94212222222',
  whatsapp: '94772222222',
  address: 'No. 123, Hospital Road, Jaffna, Sri Lanka',
  hours: [
    { days: 'Monday – Saturday', time: '9:00 AM – 8:00 PM' },
    { days: 'Sunday', time: '10:00 AM – 6:00 PM' },
  ],
  mapsLink: 'https://share.google/6iS3hTxa5vqG8C7Gr',
  reviewLink: 'https://g.page/r/REPLACE_WITH_YOUR_GOOGLE_REVIEW_LINK/review',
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
