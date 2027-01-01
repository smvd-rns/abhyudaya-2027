export type SankalpIconKey =
  | 'droplets'
  | 'trees'
  | 'helping'
  | 'local'
  | 'india'
  | 'healthy'
  | 'yoga'
  | 'farming'
  | 'clean';

export interface SankalpData {
  id: string;
  slug: string;
  number: string;
  englishTitle: string;
  hindiTitle: string;
  shortDescription: string;
  commitment: string;
  heroMessage: string;
  icon: SankalpIconKey;
  accentFrom: string;
  accentTo: string;
  pillBg: string;
  pillText: string;
  understand: {
    meaning: string;
    problem: string;
    youthRole: string;
    impact: string;
  };
  whyItMatters: {
    beforeScenario: string;
    afterScenario: string;
    everydayExamples: string[];
  };
  practicalSteps: string[];
  gitaVerse: {
    reference: string;
    sanskritText: string;
    transliteration: string;
    translation: string;
    verseExplanation: string;
    connectionToSankalp: string;
  };
  relatedIds: string[];
}

export const HOME_GITA_WISDOM = {
  reference: 'Bhagavad-gita As It Is 6.5',
  sanskritText:
    'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥',
  transliteration:
    'uddhared ātmanātmānaṁ nātmānam avasādayet\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ',
  translation:
    'One must deliver himself with the help of his mind, and not degrade himself. The mind is the friend of the conditioned soul, and his enemy as well.',
  verseExplanation:
    'Krishna speaks to Arjuna at a moment of deep inner pressure. Real change never begins by waiting for life around us to get easier—it starts when we understand how our mind works and train it to choose clarity over impulse.',
  connectionToSankalp:
    'Every habit—and every act of Nasha Mukti—begins in the mind. When disciplined through supportive community and Gita wisdom, your mind stops sabotaging your future and becomes your greatest ally.',
};

export const SANKALPS: SankalpData[] = [
  {
    id: 'every-drop-counts',
    slug: 'every-drop-counts',
    number: '01',
    englishTitle: 'Every Drop Counts',
    hindiTitle: 'हर बूँद अनमोल है',
    shortDescription: 'Fix one leaking tap and refuse single-use plastic bottles.',
    commitment: 'Fix one leaking tap and refuse single-use plastic water bottles.',
    heroMessage:
      'Protecting every drop is a small action that reflects our deep reverence for nature and the Creator.',
    icon: 'droplets',
    accentFrom: '#F7A61C',
    accentTo: '#E07A12',
    pillBg: 'bg-amber-50 border-amber-200',
    pillText: 'text-amber-800',
    understand: {
      meaning:
        'Water is not an endless commodity we manufacture—it is a sacred gift sustaining every living being on Earth. Conserving water means treating every drop with mindfulness.',
      problem:
        'Across hostels, homes, and campuses, dripping taps silently waste bucketfuls daily while millions of single-use plastic water bottles pile up in landfills and drains.',
      youthRole:
        'You do not need to build a dam to make a difference. Carrying your own reusable bottle and repairing a single leaking tap in your home or hostel takes minutes—and stops waste immediately.',
      impact:
        'When thousands of youth across Navi Mumbai refuse disposable bottles and stop daily leaks, entire campuses shift toward mindful, sustainable living.',
    },
    whyItMatters: {
      beforeScenario:
        'A bathroom tap drips all night unnoticed; students buy disposable plastic bottles after every lecture and toss them in overflowing bins.',
      afterScenario:
        'The tap washer is replaced in ten minutes, your reusable steel bottle goes everywhere with you, and friends notice and follow suit.',
      everydayExamples: [
        'Closing the tap while brushing or soaping hands in college washrooms.',
        'Carrying a reusable bottle to lectures, gyms, and local train commutes.',
        'Reporting or fixing dripping taps in your apartment building or hostel.',
      ],
    },
    practicalSteps: [
      'Check every tap in your home, hostel, or workplace for slow leaks.',
      'Fix or replace the washer on at least one leaking tap this week.',
      'Carry your own reusable water bottle and refuse single-use plastic bottles.',
      'Encourage two friends or family members to adopt the same habit.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 7.8',
      sanskritText:
        'रसोऽहमप्सु कौन्तेय प्रभास्मि शशिसूर्ययोः ।\nप्रणवः सर्ववेदेषु शब्दः खे पौरुषं नृषु ॥ ८ ॥',
      transliteration:
        'raso ’ham apsu kaunteya prabhāsmi śaśi-sūryayoḥ\npraṇavaḥ sarva-vedeṣu śabdaḥ khe pauruṣaṁ nṛṣu',
      translation:
        'O son of Kuntī, I am the taste of water, the light of the sun and the moon, the syllable oṁ in the Vedic mantras; I am the sound in ether and ability in man.',
      verseExplanation:
        'Lord Krishna reveals that His presence is experienced directly through essential elements of nature—beginning with the refreshing taste of pure water.',
      connectionToSankalp:
        'When we recognize water as touched by the Divine, wasting or polluting it stops feeling casual. Saving every drop becomes an act of gratitude and spiritual awareness.',
    },
    relatedIds: ['grow-more-trees', 'clean-communities', 'natural-farming'],
  },
  {
    id: 'grow-more-trees',
    slug: 'grow-more-trees',
    number: '02',
    englishTitle: 'Grow More Trees',
    hindiTitle: 'हरियाली से खुशहाली',
    shortDescription: 'Plant one sapling and nurture it for 100 days.',
    commitment: 'Plant one sapling and nurture it until it thrives for 100 days.',
    heroMessage:
      'True care for the Earth is not just planting a sapling for a photo—it is nurturing life with patience.',
    icon: 'trees',
    accentFrom: '#F58220',
    accentTo: '#DC5318',
    pillBg: 'bg-orange-50 border-orange-200',
    pillText: 'text-orange-800',
    understand: {
      meaning:
        'Grow More Trees is a commitment to long-term stewardship—taking responsibility for one living sapling rather than leaving it unattended after a plantation drive.',
      problem:
        'Rapid urban concrete growth leaves cities hotter and greyer, while many saplings planted in one-day events dry up within weeks because nobody watches over them.',
      youthRole:
        'Pick one native sapling—in your housing society, college corner, or village—and commit to watering and guarding it for 100 days until its roots hold firm.',
      impact:
        'One cared-for tree grows for decades, offering shade, cooler streets, bird habitats, and clean air long after our college years.',
    },
    whyItMatters: {
      beforeScenario:
        'Dozens of saplings are planted during an awareness week, photographed once, and forgotten under the summer sun.',
      afterScenario:
        'One native sapling near your building gate gets watered three times a week, survives its first 100 days, and grows into steady shade.',
      everydayExamples: [
        'Planting a native sapling like neem, tulasi, or banyan in an approved spot.',
        'Setting a 100-day phone reminder to water and protect the young plant.',
        'Reusing leftover kitchen rinse water (without harsh soap) for balcony plants.',
      ],
    },
    practicalSteps: [
      'Choose a healthy native sapling suited to your soil and sunlight.',
      'Plant it safely in your society garden, campus, or home courtyard.',
      'Water it regularly and shield it from trampling.',
      'Track and nurture it consistently for 100 days.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 3.14',
      sanskritText:
        'अन्नाद्भवन्ति भूतानि पर्जन्यादन्नसम्भवः ।\nयज्ञाद्भवति पर्जन्यो यज्ञः कर्मसमुद्भवः ॥ १४ ॥',
      transliteration:
        'annād bhavanti bhūtāni parjanyād anna-sambhavaḥ\nyajñād bhavati parjanyo yajñaḥ karma-samudbhavaḥ',
      translation:
        'All living bodies subsist on food grains, which are produced from rains. Rains are produced by performance of yajña [sacrifice], and yajña is born of prescribed duties.',
      verseExplanation:
        'Krishna explains the sacred ecological cycle linking human duty, rainfall, vegetation, and nourishment—reminding us that humanity thrives only when we honour nature’s balance.',
      connectionToSankalp:
        'Planting and protecting trees participates in this cycle of yajña—giving back to the Earth instead of only taking from it.',
    },
    relatedIds: ['every-drop-counts', 'natural-farming', 'clean-communities'],
  },
  {
    id: 'be-a-helping-hand',
    slug: 'be-a-helping-hand',
    number: '03',
    englishTitle: 'Be a Helping Hand',
    hindiTitle: 'सहयोग का हाथ बढ़ाएँ',
    shortDescription: 'Dedicate one hour a week to help someone in need.',
    commitment: 'Dedicate one focused hour every week to genuinely assist someone.',
    heroMessage:
      'Greatness is not measured by how much we accumulate, but by how willingly we uplift someone around us.',
    icon: 'helping',
    accentFrom: '#F15A24',
    accentTo: '#C93822',
    pillBg: 'bg-red-50 border-red-200',
    pillText: 'text-red-800',
    understand: {
      meaning:
        'Be a Helping Hand turns empathy into weekly action—setting aside one concrete hour each week to serve someone who needs time, guidance, or support.',
      problem:
        'Modern student and corporate life easily pulls us into screens and self-absorption, leaving elders lonely, juniors struggling, and neighbours unnoticed.',
      youthRole:
        'You do not need wealth to serve. Teaching a child for an hour, assisting an elderly neighbour with groceries or tech, or volunteering at a community kitchen transforms both their week and your heart.',
      impact:
        'Consistent service melts ego, builds deep human connection, and turns isolated individuals into a caring community.',
    },
    whyItMatters: {
      beforeScenario:
        'Weekends disappear into endless scrolling; we feel stressed and disconnected while people nearby quietly struggle.',
      afterScenario:
        'One Sunday hour spent mentoring a school student or helping an elder leaves you grounded, joyful, and deeply fulfilled.',
      everydayExamples: [
        'Tutoring an underprivileged student or helping a junior prepare for exams.',
        'Helping an elderly neighbour navigate hospital apps, banking, or groceries.',
        'Volunteering an hour weekly in food distribution or temple seva.',
      ],
    },
    practicalSteps: [
      'Identify one person or local cause that genuinely needs support.',
      'Block one fixed hour on your weekly calendar—treat it as sacred.',
      'Offer practical, respectful help without expecting praise.',
      'Stay consistent week after week until service becomes second nature.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 5.25',
      sanskritText:
        'लभन्ते ब्रह्मनिर्वाणमृषयः क्षीणकल्मषाः ।\nछिन्नद्वैधा यतात्मानः सर्वभूतहिते रताः ॥ २५ ॥',
      transliteration:
        'labhante brahma-nirvāṇam ṛṣayaḥ kṣīṇa-kalmaṣāḥ\nchinna-dvaidhā yatātmānaḥ sarva-bhūta-hite ratāḥ',
      translation:
        'Those who are beyond the dualities that arise from doubts, whose minds are engaged within, who are always busy working for the welfare of all living beings and who are free from all sins achieve liberation in the Supreme.',
      verseExplanation:
        'Krishna describes truly evolved souls with the phrase sarva-bhūta-hite ratāḥ—those who actively delight in working for the welfare of all living beings.',
      connectionToSankalp:
        'Dedicating one hour weekly to serve others puts sarva-bhūta-hite ratāḥ into real practice—purifying the heart and experiencing genuine spiritual joy.',
    },
    relatedIds: ['vocal-for-local', 'clean-communities', 'healthy-living'],
  },
  {
    id: 'vocal-for-local',
    slug: 'vocal-for-local',
    number: '04',
    englishTitle: 'Vocal for Local',
    hindiTitle: 'लोकल को बढ़ावा',
    shortDescription: 'Choose local artisans and support neighbourhood makers.',
    commitment: 'Consciously choose local artisans, craftsmen, and neighbourhood businesses.',
    heroMessage:
      'Every purchase is a vote for the kind of community we want to sustain.',
    icon: 'local',
    accentFrom: '#E13C3C',
    accentTo: '#B82947',
    pillBg: 'bg-rose-50 border-rose-200',
    pillText: 'text-rose-800',
    understand: {
      meaning:
        'Vocal for Local means looking beyond convenience apps and mass-imported goods to support skilled artisans, farmers, and small honest businesses in our own neighbourhoods.',
      problem:
        'Traditional potters, weavers, tailors, and small craftspeople often struggle to survive when younger generations exclusively buy mass-produced factory alternatives.',
      youthRole:
        'Whenever you buy gifts, festive diyas, handmade crafts, snacks, or daily essentials, choose a local maker—and share their skill with your friends.',
      impact:
        'Direct support preserves centuries-old Indian craftsmanship, keeps dignity in honest work, and strengthens local family livelihoods.',
    },
    whyItMatters: {
      beforeScenario:
        'Festive gifts and daily items are ordered thoughtlessly from distant megacorporations while street artisans sit empty-handed.',
      afterScenario:
        'You buy earthen diyas, handloom gifts, or fresh produce directly from local families—supporting real people behind every item.',
      everydayExamples: [
        'Choosing clay diyas, khadi, or handmade crafts during festivals and college events.',
        'Buying seasonal fruits and groceries from local vendors instead of only fast apps.',
        'Appreciating and recommending skilled local tailors, cobblers, and artists.',
      ],
    },
    practicalSteps: [
      'Look around your locality for artisans, weavers, potters, and small makers.',
      'Choose local handmade products for your next birthday or festival gift.',
      'Pay fairly without harsh bargaining on small street artisans.',
      'Share their work or story on social media to help them reach others.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 3.21',
      sanskritText:
        'यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः ।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते ॥ २१ ॥',
      transliteration:
        'yad yad ācarati śreṣṭhas tat tad evetaro janaḥ\nsa yat pramāṇaṁ kurute lokas tad anuvartate',
      translation:
        'Whatever action is performed by a great man, common men follow in his footsteps. And whatever standards he sets by exemplary acts, all the world pursues.',
      verseExplanation:
        'Krishna reminds us that thoughtful individuals shape society’s culture through their everyday choices, not merely through speeches.',
      connectionToSankalp:
        'When educated youth consciously support local artisans and ethical livelihoods, they set a trend others proudly follow—reviving dignity across our communities.',
    },
    relatedIds: ['explore-india', 'be-a-helping-hand', 'natural-farming'],
  },
  {
    id: 'explore-india',
    slug: 'explore-india',
    number: '05',
    englishTitle: 'Explore India',
    hindiTitle: 'भारत घूमें, भारत जानें',
    shortDescription: 'Visit one timeless heritage or sacred site this year.',
    commitment: 'Visit at least one timeless heritage or sacred site this year with curiosity.',
    heroMessage:
      'To know where we are going as youth, we must discover the depth and wisdom of where we come from.',
    icon: 'india',
    accentFrom: '#C82E4D',
    accentTo: '#8D286B',
    pillBg: 'bg-fuchsia-50 border-fuchsia-200',
    pillText: 'text-fuchsia-900',
    understand: {
      meaning:
        'Explore India invites young people to step out as conscious seekers—not just tourists chasing selfies—by visiting India’s sacred temples, ancient architecture, and historic sites.',
      problem:
        'Many youth know global pop culture better than the living history, philosophy, art, and sacred traditions right in Maharashtra and across India.',
      youthRole:
        'Plan one meaningful trip this year—whether to a nearby ancient cave, fort, river ghat, or ISKCON heritage centre—and learn the story and wisdom behind it.',
      impact:
        'Experiencing India’s spiritual and cultural roots builds quiet confidence, gratitude, and pride in timeless values.',
    },
    whyItMatters: {
      beforeScenario:
        'Holidays mean only malls or cafés; ancient temples and forts nearby remain unexplored mysteries.',
      afterScenario:
        'A weekend heritage visit with friends opens your eyes to centuries of devotion, architecture, ecology, and courage.',
      everydayExamples: [
        'Exploring local heritage sites in Maharashtra—Elephanta, Raigad, Pandharpur, or Nashik.',
        'Reading the history and spiritual significance of a temple before visiting.',
        'Respecting heritage monuments by keeping them litter-free and serene.',
      ],
    },
    practicalSteps: [
      'Pick one sacred or historic site in your state or across India this year.',
      'Read its history and spiritual significance before your visit.',
      'Travel mindfully with friends or family—observe the art, wisdom, and peace.',
      'Share one thoughtful reflection from your journey with your circle.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 10.41',
      sanskritText:
        'यद्यद्विभूतिमत्सत्त्वं श्रीमदूर्जितमेव वा ।\nतत्तदेवावगच्छ त्वं मम तेजोऽंशसम्भवम् ॥ ४१ ॥',
      transliteration:
        'yad yad vibhūtimat sattvaṁ śrīmad ūrjitam eva vā\ntat tad evāvagaccha tvaṁ mama tejo ’ṁśa-sambhavam',
      translation:
        'Know that all opulent, beautiful and glorious creations spring from but a spark of My splendor.',
      verseExplanation:
        'Krishna teaches Arjuna how to see the world with spiritual vision: every genuinely inspiring, beautiful, and majestic creation reflects a spark of the Supreme.',
      connectionToSankalp:
        'Exploring India’s sacred rivers, hills, and timeless temples trains our eyes to appreciate beauty and wisdom as reflections of Krishna’s grace.',
    },
    relatedIds: ['vocal-for-local', 'yoga-and-sports', 'be-a-helping-hand'],
  },
  {
    id: 'healthy-living',
    slug: 'healthy-living',
    number: '06',
    englishTitle: 'Healthy Living',
    hindiTitle: 'स्वस्थ जीवन',
    shortDescription: 'Sleep before midnight and eat fresh, home-cooked meals.',
    commitment: 'Sleep before midnight and choose fresh, wholesome home-cooked food.',
    heroMessage:
      'A peaceful mind and strong spiritual life thrive inside a well-rested, nourished body.',
    icon: 'healthy',
    accentFrom: '#8B317A',
    accentTo: '#62328B',
    pillBg: 'bg-purple-50 border-purple-200',
    pillText: 'text-purple-900',
    understand: {
      meaning:
        'Healthy Living restores rhythm to youth life: going to bed at a reasonable hour and choosing fresh, simple, pure food over late-night ultra-processed snacks.',
      problem:
        'Late-night screen scrolling, irregular sleep at 2–3 AM, and heavy fast food leave young people exhausted, anxious, and unable to focus on studies or inner growth.',
      youthRole:
        'Begin simply: put your phone away 30 minutes before sleep, aim to sleep before midnight, and swap one junk meal a day for fresh, home-cooked food.',
      impact:
        'Within days, mornings feel clearer, mood stabilizes, energy rises, and meditation or study becomes naturally focused.',
    },
    whyItMatters: {
      beforeScenario:
        'Scrolling till 2 AM, ordering fried midnight snacks, waking up tired at 9 AM, and rushing through the day on caffeine.',
      afterScenario:
        'Sleeping by 11:30 PM, waking up refreshed, enjoying a wholesome meal, and carrying steady calm through lectures or work.',
      everydayExamples: [
        'Setting a "screens off" alarm at 11:00 PM on your phone.',
        'Replacing packaged sugary drinks with fresh water, buttermilk, or fruit.',
        'Offering gratitude before eating fresh, sattvic home-cooked food.',
      ],
    },
    practicalSteps: [
      'Set a consistent sleep goal—aim to be in bed before 11:30 PM.',
      'Keep your phone away from your pillow during the last 30 minutes at night.',
      'Choose fresh, home-cooked sattvic meals over ultra-processed junk food.',
      'Notice the difference in your morning clarity after just 14 days.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 6.17',
      sanskritText:
        'युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु ।\nयुक्तस्वप्नावबोधस्य योगो भवति दुःखहा ॥ १७ ॥',
      transliteration:
        'yuktāhāra-vihārasya yukta-ceṣṭasya karmasu\nyukta-svapnāvabodhasya yogo bhavati duḥkha-hā',
      translation:
        'He who is regulated in his habits of eating, sleeping, recreation and work can mitigate all material pains by practicing the yoga system.',
      verseExplanation:
        'Krishna gives a remarkably practical prescription for peace: balance (*yukta*) in eating (*āhāra*), recreation (*vihāra*), work (*ceṣṭa*), and sleep and wakefulness (*svapna-avabodha*).',
      connectionToSankalp:
        'Healthy Living directly applies Bhagavad Gita 6.17—regulating sleep and food so you gain freedom from sluggishness, stress, and unnecessary suffering.',
    },
    relatedIds: ['yoga-and-sports', 'natural-farming', 'every-drop-counts'],
  },
  {
    id: 'yoga-and-sports',
    slug: 'yoga-and-sports',
    number: '07',
    englishTitle: 'Yoga & Sports',
    hindiTitle: 'योग-खेल से संतुलन',
    shortDescription: 'Practise 20 minutes of movement or yoga every single day.',
    commitment: 'Practise at least 20 minutes of yoga, sport, or active movement daily.',
    heroMessage:
      'Discipline of the body builds steadiness of the mind—preparing you for life’s biggest challenges.',
    icon: 'yoga',
    accentFrom: '#5B3FD9',
    accentTo: '#3154D6',
    pillBg: 'bg-indigo-50 border-indigo-200',
    pillText: 'text-indigo-900',
    understand: {
      meaning:
        'Yoga & Sports is about daily physical vitality and mental equipoise—stepping away from desks and screens for 20 focused minutes of movement every day.',
      problem:
        'Long hours sitting in classrooms, offices, and commutes cause stiffness, restlessness, and burnout, while mental stress builds up without a healthy outlet.',
      youthRole:
        'Give yourself 20 honest minutes daily—Surya Namaskar, brisk walking, cycling, badminton, or team sports—and notice how quickly stress dissolves.',
      impact:
        'Daily movement builds resilience, teamwork, self-confidence, and the inner stillness needed for deeper reflection and spiritual practice.',
    },
    whyItMatters: {
      beforeScenario:
        'Sitting 10 hours a day at a laptop; feeling stiff, stressed, and easily irritated under exam or work pressure.',
      afterScenario:
        'Twenty minutes of morning yoga or evening outdoor play sharpens focus, lifts mood, and builds steady discipline.',
      everydayExamples: [
        'Starting the morning with 20 minutes of stretching, Surya Namaskar, and deep breathing.',
        'Joining friends for cricket, football, running, or badminton instead of staying indoors.',
        'Taking short walking breaks between long study or coding sessions.',
      ],
    },
    practicalSteps: [
      'Pick one activity you enjoy: yoga, running, cycling, or a sport.',
      'Fix a non-negotiable 20-minute daily window (morning or evening).',
      'Show up every day—even on busy days, do a lighter 10–20 minute session.',
      'Pair physical movement with 5 minutes of quiet breathing or mantra meditation.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 2.48',
      sanskritText:
        'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय ।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥ ४८ ॥',
      transliteration:
        'yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya\nsiddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate',
      translation:
        'Steadfast in yoga, O Arjuna, perform your duty equipoised, abandoning all attachment to success or failure. Such equanimity is called yoga.',
      verseExplanation:
        'Krishna defines true *yoga* as *samatvaṁ*—inner balance and steadiness through both victory and defeat, effort and outcome.',
      connectionToSankalp:
        'Whether on a sports field or yoga mat, daily practice trains you to give 100% effort with grace in victory and composure in defeat—living the spirit of *samatvaṁ yoga ucyate*.',
    },
    relatedIds: ['healthy-living', 'be-a-helping-hand', 'explore-india'],
  },
  {
    id: 'natural-farming',
    slug: 'natural-farming',
    number: '08',
    englishTitle: 'Natural Farming',
    hindiTitle: 'प्राकृतिक खेती',
    shortDescription: 'Grow something natural at home, even in a small pot.',
    commitment: 'Grow something pure and natural at home—even in a single balcony pot.',
    heroMessage:
      'When your own hands nurture a seed into food, you rediscover gratitude for the soil and every farmer.',
    icon: 'farming',
    accentFrom: '#2563EB',
    accentTo: '#1D6AE5',
    pillBg: 'bg-blue-50 border-blue-200',
    pillText: 'text-blue-900',
    understand: {
      meaning:
        'Natural Farming reconnects city youth with living soil and chemical-free food—starting small with herbs, tulasi, or vegetables grown naturally at home.',
      problem:
        'Modern urban life disconnects us completely from where food comes from, while heavy chemical pesticides degrade soil health and food purity.',
      youthRole:
        'You do not need acres of farmland. Plant methi, coriander, mint, tomato, or tulasi in a pot using natural compost—and respect the farmers who feed us.',
      impact:
        'Growing even one pot naturally teaches patience, reduces food waste through composting, and deepens appreciation for pure, sattvic nourishment.',
    },
    whyItMatters: {
      beforeScenario:
        'Food feels like something delivered in a plastic box; kitchen peels go straight to mixed garbage.',
      afterScenario:
        'A sunny corner on your window or balcony grows fresh herbs naturally, and you become mindful of pure food and farmers’ hard work.',
      everydayExamples: [
        'Growing methi, coriander, pudina, or curry leaves in a recycled pot.',
        'Using natural kitchen compost instead of chemical fertilizers.',
        'Avoiding food waste on your plate out of respect for the soil and farmer.',
      ],
    },
    practicalSteps: [
      'Take one pot or container with good drainage and natural soil.',
      'Sow easy seeds like methi, coriander, spinach, or plant tulasi.',
      'Nourish it using natural compost and regular watering—no harsh chemicals.',
      'Cook or offer what you grow with gratitude.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 17.8',
      sanskritText:
        'आयुःसत्त्वबलारोग्यसुखप्रीतिविवर्धनाः ।\nरस्याः स्निग्धाः स्थिरा हृद्या आहाराः सात्त्विकप्रियाः ॥ ८ ॥',
      transliteration:
        'āyuḥ-sattva-balārogya-sukha-prīti-vivardhanāḥ\nrasyāḥ snigdhāḥ sthirā hṛdyā āhārāḥ sāttvika-priyāḥ',
      translation:
        'Foods dear to those in the mode of goodness increase the duration of life, purify one’s existence and give strength, health, happiness and satisfaction. Such foods are juicy, fatty, wholesome, and pleasing to the heart.',
      verseExplanation:
        'Krishna explains that pure, fresh, natural food does more than fill the stomach—it purifies consciousness (*sattva*) and brings lasting health and satisfaction.',
      connectionToSankalp:
        'Growing food naturally—and valuing clean, chemical-free harvests—honours this ideal of pure nourishment that uplifts both body and mind.',
    },
    relatedIds: ['grow-more-trees', 'healthy-living', 'every-drop-counts'],
  },
  {
    id: 'clean-communities',
    slug: 'clean-communities',
    number: '09',
    englishTitle: 'Clean Communities',
    hindiTitle: 'स्वच्छ घर, सुंदर परिसर',
    shortDescription: 'Adopt and keep one corner of your street or campus clean.',
    commitment: 'Take personal responsibility to keep one corner of your campus or street clean.',
    heroMessage:
      'Outer cleanliness reflects inner clarity—spirituality begins with caring for the space we share.',
    icon: 'clean',
    accentFrom: '#1D6AE5',
    accentTo: '#0F766E',
    pillBg: 'bg-teal-50 border-teal-200',
    pillText: 'text-teal-900',
    understand: {
      meaning:
        'Clean Communities shifts our mindset from "someone else should clean this" to "this corner is my responsibility"—starting with our desk, hostel corridor, street, or campus.',
      problem:
        'Even educated youth often keep their own rooms spotless while tossing wrappers on streets, trains, and college grounds.',
      youthRole:
        'Never litter, carry your wrapper until you find a bin, segregate dry and wet waste at home, and team up with friends once a month to clean one neglected spot.',
      impact:
        'A clean environment inspires dignity, reduces disease, and visibly transforms neighbourhoods when youth lead without waiting for others.',
    },
    whyItMatters: {
      beforeScenario:
        'Wrappers and plastic cups pile up outside college gates while everyone walks past assuming someone else will pick them up.',
      afterScenario:
        'You hold onto your wrapper till a dustbin, keep shared spaces spotless, and lead a joyful 30-minute cleanup with friends.',
      everydayExamples: [
        'Keeping a small pocket or bag pouch for wrappers until you reach a dustbin.',
        'Separating dry recyclables and wet organic waste at home or in hostels.',
        'Leaving festival grounds, parks, and beaches cleaner than you found them.',
      ],
    },
    practicalSteps: [
      'Take a personal vow: zero littering anywhere—streets, trains, or campuses.',
      'Choose one shared spot—your society lane, park bench, or college corner.',
      'Clean or organize it with friends and encourage everyone to keep it tidy.',
      'Practise waste segregation at home every day.',
    ],
    gitaVerse: {
      reference: 'Bhagavad-gita As It Is 16.3',
      sanskritText:
        'तेजः क्षमा धृतिः शौचमद्रोहो नातिमानिता ।\nभवन्ति सम्पदं दैवीमभिजातस्य भारत ॥ ३ ॥',
      transliteration:
        'tejaḥ kṣamā dhṛtiḥ śaucam adroho nātimānitā\nbhavanti sampadaṁ daivīm abhijātasya bhārata',
      translation:
        'Vigor, forgiveness, fortitude, cleanliness, freedom from envy and the passion for honor—these transcendental qualities, O son of Bhārata, belong to godly men endowed with divine nature.',
      verseExplanation:
        'Among the divine qualities (*daivī sampat*) praised by Krishna, *śaucam*—cleanliness—stands alongside courage, forgiveness, and humility. In ISKCON’s teachings, cleanliness is both internal (pure thoughts and devotion) and external (clean body, home, and surroundings).',
      connectionToSankalp:
        'Keeping our homes, campuses, and communities spotless is a direct expression of *śaucam*—bringing divine clarity into everyday shared life.',
    },
    relatedIds: ['every-drop-counts', 'grow-more-trees', 'be-a-helping-hand'],
  },
];

export function getSankalpBySlug(slug: string): SankalpData | undefined {
  return SANKALPS.find((s) => s.slug === slug);
}
