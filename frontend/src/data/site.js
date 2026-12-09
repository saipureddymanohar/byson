// Edit this file to rebrand the site. All values below are sample content.
export const SITE = {
  name: 'Byson',
  legalName: 'Byson Contractors',
  tagline: 'Civil, aluminum and furniture works from one workshop',
  phone: '+91 98765 43210',
  whatsapp: '919876543210', // country code + number, no + or spaces
  email: 'hello@byson.example',
  address: 'Plot 14, Industrial Estate, Visakhapatnam, Andhra Pradesh 530001',
  hours: 'Mon to Sat, 9:00 am to 6:30 pm',
  mapQuery: 'Visakhapatnam Industrial Estate',
};

export const CATEGORIES = [
  { key: 'industrial_civil', label: 'Industrial & Civil' },
  { key: 'aluminum_works', label: 'Aluminum Works' },
  { key: 'office_furniture', label: 'Office Furniture' },
  { key: 'home_furniture', label: 'Home Furniture' },
];

export const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]));

export const METRICS = [
  { value: 15, suffix: '+', label: 'Years in the trade' },
  { value: 420, suffix: '+', label: 'Projects handed over' },
  { value: 60, suffix: '', label: 'Fabricators and installers' },
  { value: 98, suffix: '%', label: 'Delivered on the agreed date' },
];

export const TESTIMONIALS = [
  {
    quote: 'They fabricated the shed in their workshop while our footings were being poured. The structure went up in five weeks and nothing needed re-work.',
    name: 'Ramesh K.',
    role: 'Plant Head, auto components manufacturer',
  },
  {
    quote: 'The glazing facade came out exactly as the 3D render showed. Their site team kept the highway-facing side clean and safe throughout.',
    name: 'Anitha S.',
    role: 'Director, automobile dealership',
  },
  {
    quote: 'Our kitchen and three wardrobes were installed in three weeks. The hardware feels solid and every shutter lines up.',
    name: 'Srinivas & Lakshmi',
    role: 'Homeowners, 3BHK apartment',
  },
];
