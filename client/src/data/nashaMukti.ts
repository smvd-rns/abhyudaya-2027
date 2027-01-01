export interface NashaMuktiSectionData {
  slug: string;
  eyebrow: string;
  headline: string;
  supportingHeadline: string;
  descriptionParagraphs: string[];
  transformationStatement: string;
  supportingStatement: string;
  exploreCta: string;
  joinCta: string;
  reality: {
    heading: string;
    intro: string;
    impacts: Array<{
      area: string;
      detail: string;
    }>;
  };
  realisation: {
    heading: string;
    paragraphs: string[];
    compassionNote: string;
  };
  wisdom: {
    primaryVerse: {
      reference: string;
      sanskritText: string;
      transliteration: string;
      translation: string;
      verseExplanation: string;
      connectionToMission: string;
    };
    supportingVerses: Array<{
      reference: string;
      summary: string;
      vedabaseUrl: string;
    }>;
  };
  sankalp: {
    heading: string;
    pledgeText: string;
    practicalSteps: string[];
    supportNote: string;
  };
}

export const NASHA_MUKTI_DATA: NashaMuktiSectionData = {
  slug: 'nasha-mukti',
  eyebrow: 'A MOVEMENT BY ABHYUDAYA 2027',
  headline: 'YOU WERE MADE FOR MORE.',
  supportingHeadline: "Don't let a habit decide your future.",
  descriptionParagraphs: [
    'The pressure. The cravings. The endless scrolling. The need to escape. What starts as a choice can slowly become something that controls your life.',
    "But your story doesn't have to end there.",
  ],
  transformationStatement: 'Break Free. Reclaim Your Mind. Rediscover Your Purpose.',
  supportingStatement:
    'Choose a life of clarity, self-control and purpose. Become part of a generation choosing freedom over addiction.',
  exploreCta: 'Explore the Nasha Mukti Sankalp',
  joinCta: 'Join the Nasha Mukti Movement',
  reality: {
    heading: 'The Reality: How Dependencies Quietly Reshape Life',
    intro:
      'Addiction does not only show up in extreme headlines. For many students and young professionals, dependency starts subtly—a way to numb stress, fit into a peer group, or escape loneliness—until it begins deciding how time, energy, and trust are spent.',
    impacts: [
      {
        area: 'Attention & Clarity',
        detail:
          'Compulsive cycles fragment focus, shrink patience for deep study or work, and keep the mind restless even during rest.',
      },
      {
        area: 'Relationships & Trust',
        detail:
          'Secrecy, mood swings, and irritability create quiet distance from family, friends, and people who genuinely care.',
      },
      {
        area: 'Health & Energy',
        detail:
          'Intoxicants, late-night screen binges, and irregular sleep drain physical vitality, emotional resilience, and steady mood.',
      },
      {
        area: 'Aspirations & Self-Respect',
        detail:
          'Promises made to oneself get broken repeatedly, slowly convincing young people that they cannot trust their own word.',
      },
    ],
  },
  realisation: {
    heading: 'The Realisation: Freedom Starts With Honest Awareness',
    paragraphs: [
      'Real change rarely begins with guilt or fear. It begins the moment you pause, see a habit honestly for what it is taking from you, and decide that your future matters more than a temporary escape.',
      'Struggling with a dependency does not mean you are weak or broken. Habits alter brain reward pathways and thrive in isolation—replacing them requires honest self-awareness, supportive community, a higher source of joy, and practical steps.',
    ],
    compassionNote:
      'Compassionate support matters: Not every dependency can be overcome through solitary willpower alone. If an addiction feels overwhelming or physically unsafe to stop, seeking medical advice, counselling, or professional de-addiction support is an act of courage and wisdom.',
  },
  wisdom: {
    primaryVerse: {
      reference: 'Bhagavad-gita As It Is 2.59',
      sanskritText:
        'विषया विनिवर्तन्ते निराहारस्य देहिनः ।\nरसवर्जं रसोऽप्यस्य परं दृष्ट्वा निवर्तते ॥ ५९ ॥',
      transliteration:
        'viṣayā vinivartante nirāhārasya dehinaḥ\nrasa-varjaṁ raso ’py asya paraṁ dṛṣṭvā nivartate',
      translation:
        'The embodied soul may be restricted from sense enjoyment, though the taste for sense objects remains. But, ceasing such engagements by experiencing a higher taste, he is fixed in consciousness.',
      verseExplanation:
        'Lord Krishna offers a profoundly realistic insight into human psychology: forcing yourself to quit through dry restriction alone still leaves the inner craving alive. Lasting freedom arrives when we experience a "higher taste"—deeper peace, genuine joy, and purposeful connection.',
      connectionToMission:
        'Nasha Mukti at Abhyudaya is not about living a dull, joyless life of "don’ts." Through uplifting association, kirtan, regulated habits, and Bhagavad-gita clarity, you discover a genuine inner satisfaction that makes artificial escapes lose their hold.',
    },
    supportingVerses: [
      {
        reference: 'Bhagavad-gita As It Is 6.5',
        summary:
          'We elevate ourselves by training the mind as a friend rather than letting unchecked impulses become our enemy.',
        vedabaseUrl: 'https://vedabase.io/en/library/bg/6/5/',
      },
      {
        reference: 'Bhagavad-gita As It Is 6.35',
        summary:
          'Even when curbing a restless mind feels as difficult as stopping the wind, Krishna affirms it becomes possible through steady daily practice (abhyasa) and detachment (vairagya).',
        vedabaseUrl: 'https://vedabase.io/en/library/bg/6/35/',
      },
      {
        reference: 'Bhagavad-gita As It Is 2.62–63',
        summary:
          'Constantly dwelling on unhealthy triggers builds attachment and clouds intelligence—showing why changing your environment and daily inputs protects clarity.',
        vedabaseUrl: 'https://vedabase.io/en/library/bg/2/62/',
      },
    ],
  },
  sankalp: {
    heading: 'The Nasha Mukti Sankalp',
    pledgeText:
      'I choose clarity, dignity, and conscious living—committing to stay free from intoxicants and work honestly toward breaking harmful dependencies with the support of positive community and spiritual wisdom.',
    practicalSteps: [
      'Stay completely free from alcohol, tobacco, vapes, and intoxicating substances—even under peer pressure.',
      'Spot your daily escape triggers (late-night stress, loneliness, boredom) and replace them with one healthy anchor.',
      'Protect your sleep, morning routine, and focus hours by setting clean boundaries around compulsive screen use.',
      'Walk with uplifting friends, mentors, and—whenever needed—seek qualified counselling or medical support without shame.',
    ],
    supportNote:
      'Important: This spiritual pledge complements—and never replaces—qualified medical care or mental-health support when dealing with substance dependence or severe behavioral addiction.',
  },
};
