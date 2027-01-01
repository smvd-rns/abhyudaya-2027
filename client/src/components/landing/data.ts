export const EVENT_DATE = '2027-02-06T15:00:00+05:30';

export const sankalps = [
  { n: '01', en: 'Every Drop Counts', hi: 'हर बूंद अनमोल है', line: 'Fix one leaking tap. Refuse one plastic bottle.', c: '#f6a81c' },
  { n: '02', en: 'Grow More Trees', hi: 'हरियाली से खुशहाली', line: 'Plant one sapling. Keep it alive for 100 days.', c: '#f28a1d' },
  { n: '03', en: 'Be a Helping Hand', hi: 'सहयोग का हाथ बढ़ाएँ', line: 'Give one hour a week to someone who needs it.', c: '#ea6a20' },
  { n: '04', en: 'Vocal for Local', hi: 'वोकल फॉर लोकल', line: 'Buy your next gift from a local maker.', c: '#e24b2c' },
  { n: '05', en: 'Explore India', hi: 'भारत घूमें, भारत जानें', line: 'See one heritage site in your own state this year.', c: '#c93a3f' },
  { n: '06', en: 'Healthy Living', hi: 'स्वस्थ जीवन', line: 'Sleep before 11. One more home-cooked meal.', c: '#a9342a' },
  { n: '07', en: 'Yoga & Sports', hi: 'योग-खेल से संतुलन', line: '20 minutes of movement. Every single day.', c: '#4a49a6' },
  { n: '08', en: 'Natural Farming', hi: 'प्राकृतिक खेती', line: 'Grow one thing you eat, even in a matki pot.', c: '#8a2a22' },
  { n: '09', en: 'Clean Homes & Communities', hi: 'स्वच्छ घर, सुंदर परिसर', line: 'Adopt one corner of your street.', c: '#d9821a' },
];

export type Guest = {
  slug: string;
  honorific: string;
  name: string;
  short: string;
  bio?: string;
  img?: { src: string; w: number; h: number; credit?: string };
};

export const guests: Guest[] = [
  { slug: 'gaurang-prabhu', honorific: 'HG', name: 'Gaurang Prabhu', short: 'GAURANG', img: { src: '/speakers/gaurang-prabhu.webp', w: 1863, h: 2200 }, bio: 'IIT Bombay graduate turned ISKCON monk. A Governing Body Commission member and Director of Govardhan Ecovillage near Mumbai, he speaks on purpose, habits and community.' },
  { slug: 'bhakti-padma-saurabh-pracharak-swami', honorific: 'HH', name: 'Bhakti Padma Saurabh Pracharak Swami Maharaja', short: 'BHAKTI PADMA', img: { src: '/speakers/bhakti-padma-saurabh-pracharak-swami.webp', w: 2200, h: 1854 }, bio: 'An ISKCON sannyasi and travelling preacher. He has served as President of ISKCON Mira Road in Mumbai and of ISKCON Vapi, guiding temple communities and teaching across the region.' },
  { slug: 'guru-prasad-swami', honorific: 'HH', name: 'Guru Prasad Swami Maharaj', short: 'GURU PRASAD', img: { src: '/speakers/guru-prasad-swami.webp', w: 2200, h: 2134 }, bio: "A senior ISKCON sannyasi and initiating guru. He has served on ISKCON's Governing Body Commission for decades, was its Chair for 2024-25, and oversees several zones across India." },
  { slug: 'radhanath-swami', honorific: 'HH', name: 'Radhanath Swami Maharaj', short: 'RADHANATH', img: { src: '/speakers/radhanath-swami.webp', w: 2200, h: 2105 }, bio: "American-born ISKCON monk and author, a Governing Body Commission member since 1996. He has guided the Chowpatty temple, Govardhan Ecovillage and the Mumbai children's meal programme." },
  { slug: 'lokanath-swami', honorific: 'HH', name: 'Lokanath Swami Maharaj', short: 'LOKANATH', img: { src: '/speakers/lokanath-swami.webp', w: 2084, h: 2200 }, bio: 'Born in Aravade, Maharashtra, in 1949, he joined ISKCON in 1972 as a disciple of Srila Prabhupada and took sannyasa in 1975. Best known for leading Padayatra across India.' },
  { slug: 'gaur-gopal-prabhu', honorific: 'HG', name: 'Gaur Gopal Prabhu', short: 'GAUR GOPAL', img: { src: '/speakers/gaur-gopal-das.webp', w: 2200, h: 2077 }, bio: "Former electrical engineer who became a monk in 1996, a disciple of Radhanath Swami. Life coach and author of Life's Amazing Secrets and The Way of the Monk, speaking at colleges and companies." },
  { slug: 'amogh-lila-prabhu', honorific: 'HG', name: 'Amogh Lila Prabhu', short: 'AMOGH LILA', img: { src: '/speakers/amogh-lila-prabhu.webp', w: 2200, h: 2155 }, bio: 'A Computer Science engineer from Delhi College of Engineering who took up monastic life in 2010. A popular ISKCON speaker, known for blending humour with practical insight, including at Josh Talks.' },
  { slug: 'sundar-gopal-prabhu', honorific: 'HG', name: 'Sundar Gopal Prabhu', short: 'SUNDAR GOPAL', img: { src: '/speakers/sundar-gopal-prabhu.webp', w: 2164, h: 2200 }, bio: 'IIT Delhi M.Tech gold medalist who joined the ISKCON brahmachari ashram in 2007. Director of the ISKCON Youth Forum in Delhi and nearby cities, he leads youth festivals such as Udgaar.' },
];

export const sponsors: { name: string; tier: string; logo?: string }[] = [
  { name: 'Paisalo', tier: 'Sponsor', logo: '/sponsors/paisalo.webp' },
  { name: 'PFC', tier: 'Sponsor', logo: '/sponsors/pfc.webp' },
  { name: 'Sudhir', tier: 'Sponsor', logo: '/sponsors/sudhir.webp' },
  { name: 'Innovatiview', tier: 'Sponsor', logo: '/sponsors/innovatiview.webp' },
  { name: 'Get It Rent', tier: 'Sponsor', logo: '/sponsors/get-it-rent.webp' },
  { name: 'IndianOil', tier: 'Sponsor', logo: '/sponsors/indianoil.webp' },
  { name: 'Oil India', tier: 'Sponsor', logo: '/sponsors/oil-india.webp' },
  { name: 'GAIL', tier: 'Sponsor', logo: '/sponsors/gail.webp' },
  { name: 'NHPC', tier: 'Sponsor', logo: '/sponsors/nhpc.webp' },
  { name: 'ONGC', tier: 'Sponsor', logo: '/sponsors/ongc.webp' },
];

export const events = [
  { title: 'Largest ever bhajan jamming', tag: 'Music', img: '/events/01-bhajan.webp' },
  { title: 'Stunning dramas', tag: 'Culture', img: '/events/02-drama.webp' },
  { title: 'Electrifying kirtans', tag: 'Music', img: '/events/03-kirtan.webp' },
  { title: 'GWR attempt', tag: 'Record', note: 'Guinness World Record', img: '/events/04-gwr.webp' },
  { title: 'Hear from eminent leaders', tag: 'Talks', img: '/events/05-leaders.webp' },
  { title: 'Interaction with senior ISKCON leaders', tag: 'Meet', img: '/events/06-iskcon.webp' },
  { title: 'Dinner', tag: 'Prasadam', img: '/events/07-dinner.webp' },
  { title: 'Gift for all participants', tag: 'Gift', img: '/events/08-gift.webp' },
];
