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
  mapsLink: 'https://maps.google.com/?q=Jaffna+Sri+Lanka',
  reviewLink: 'https://g.page/r/REPLACE_WITH_YOUR_GOOGLE_REVIEW_LINK/review',
  instagram: 'https://www.instagram.com/coolercity_uoj/',
  facebook: 'https://www.facebook.com/',
  tagline: 'Beat the heat. Find your cool.',
  products: [
    { name: 'Air conditioners', detail: 'Cooling comfort for every room', emoji: '❄️' },
    { name: 'Refrigerators', detail: 'Freshness that lasts', emoji: '🧊' },
    { name: 'Fans & appliances', detail: 'Everyday essentials, all in one place', emoji: '🌀' },
  ],
  offers: [
    { title: 'Summer cool deals', detail: 'Ask in store about this week’s special prices.', tag: 'THIS WEEK' },
    { title: 'Cooler home, happier days', detail: 'Visit us to explore available appliance offers.', tag: 'IN STORE' },
  ],
};

export type Shop = typeof shop;
