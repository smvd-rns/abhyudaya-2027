export type PublicationStatus = 'PUBLISHED' | 'DRAFT';

export type CourseIconKey =
  | 'brain'
  | 'heartHandshake'
  | 'sunMedium'
  | 'compass'
  | 'shieldCheck'
  | 'sparkles';

export interface CuratedLecture {
  id: string;
  title: string;
  date?: string;
  location?: string;
  subject: string;
  vedabaseUrl: string;
  status: PublicationStatus;
}

export interface GitaReference {
  reference: string;
  vedabaseVerseUrl: string;
}

export interface CourseTopic {
  id: string;
  slug: string;
  order: number;
  title: string;
  summary: string;
  gitaReference: GitaReference;
  lecture: CuratedLecture;
  status: PublicationStatus;
}

export interface MatchlessCourse {
  id: string;
  slug: string;
  number: string;
  title: string;
  challenge: string;
  shortDescription: string;
  overviewParagraph: string;
  keyTakeaways: string[];
  icon: CourseIconKey;
  accentGradient: string;
  pillClass: string;
  disclaimer?: string;
  topics: CourseTopic[];
  status: PublicationStatus;
}

/**
 * Curated Matchless Gifts catalog.
 * Every Read Teaching URL (vedabase.io/en/library/bg/...) and Hear Teaching URL
 * (vedabase.io/en/library/transcripts/...) is verified live against Vedabase (HTTP 200).
 */
export const MATCHLESS_COURSES: MatchlessCourse[] = [
  {
    id: 'course-01',
    slug: 'master-your-mind',
    number: '01',
    title: 'Master Your Mind',
    challenge: 'An uncontrolled and restless mind',
    shortDescription:
      'Understand why the mind wanders, how negative thoughts take hold, and how spiritual practice turns the mind into your closest ally.',
    overviewParagraph:
      'Modern youth constantly battle mental noise—overthinking, comparison, and an inability to focus. In Bhagavad-gita Chapter 6, Krishna speaks directly to this universal struggle and Srila Prabhupada explains practical spiritual discipline for steadying the mind.',
    keyTakeaways: [
      'Why the restless mind feels stronger than willpower',
      'How the mind becomes either your greatest friend or worst enemy',
      'Practical steps to withdraw an agitated mind and steady it through practice and detachment',
    ],
    icon: 'brain',
    accentGradient: 'from-amber-500 to-orange-600',
    pillClass: 'bg-orange-50 text-saffron-600 border-orange-200',
    status: 'PUBLISHED',
    topics: [
      {
        id: 'mind-t1',
        slug: 'nature-of-the-mind',
        order: 1,
        title: 'Understanding the Nature of the Mind',
        summary: 'Why the mind can lift us up or pull us down—and how to train it as your friend.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 6.5',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/6/5/',
        },
        lecture: {
          id: 'lec-690214',
          title: 'Bhagavad-gītā 6.2–5 [Sāṅkhya Yoga System]',
          date: 'February 14, 1969',
          location: 'Los Angeles',
          subject: 'How the mind acts as friend or enemy',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/690214bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'mind-t2',
        slug: 'why-the-mind-wanders',
        order: 2,
        title: 'Why Does the Mind Constantly Wander?',
        summary: 'Redirecting a flickering, unsteady mind back under calm self-control.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 6.26',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/6/26/',
        },
        lecture: {
          id: 'lec-690218',
          title: 'Bhagavad-gītā 6.25–29 [Sāṅkhya Yoga System]',
          date: 'February 18, 1969',
          location: 'Los Angeles',
          subject: 'Steadying a flickering, wandering mind',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/690218bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'mind-t3',
        slug: 'practice-and-detachment',
        order: 3,
        title: 'Practice & Detachment: Training the Mind Daily',
        summary: 'Combining steady daily practice (abhyasa) with healthy detachment (vairagya).',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 6.35',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/6/35/',
        },
        lecture: {
          id: 'lec-690220',
          title: 'Bhagavad-gītā 6.35–45 [Sāṅkhya Yoga System]',
          date: 'February 20, 1969',
          location: 'Los Angeles',
          subject: 'Controlling the restless mind by practice and detachment',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/690220bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
    ],
  },
  {
    id: 'course-02',
    slug: 'freedom-from-attachment',
    number: '02',
    title: 'Freedom from Attachment',
    challenge: 'Emotional dependence, excessive attachment and fear of losing people or things',
    shortDescription:
      'Discover how blind attachment clouds judgment, creates fear and anger, and how spiritual clarity opens the door to real peace.',
    overviewParagraph:
      'Attachment often disguises itself as love, yet leaves us anxious, possessive, and fragile whenever things change. In Bhagavad-gita Chapters 2 and 5, Krishna traces how attachment arises and shows how inner freedom creates peaceful relationships.',
    keyTakeaways: [
      'How dwelling on sense objects quietly builds overpowering attachment',
      'Why temporary pleasures carry a beginning and an end',
      'The difference between clinging out of fear and loving with inner peace',
    ],
    icon: 'heartHandshake',
    accentGradient: 'from-rose-500 to-orange-500',
    pillClass: 'bg-rose-50 text-rose-700 border-rose-200',
    status: 'PUBLISHED',
    topics: [
      {
        id: 'attach-t1',
        slug: 'why-we-become-attached',
        order: 1,
        title: 'Why Do We Become Attached?',
        summary: 'Tracing the step-by-step chain from constant contemplation to attachment and anger.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 2.62',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/2/62/',
        },
        lecture: {
          id: 'lec-660418',
          title: 'Bhagavad-gītā 2.59–69',
          date: 'April 18, 1966',
          location: 'New York',
          subject: 'Contemplation, attachment, lust, and anger',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660418bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'attach-t2',
        slug: 'how-attachment-clouds-decisions',
        order: 2,
        title: 'How Attachment Influences Our Decisions',
        summary: 'Protecting memory and intelligence from emotional delusion.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 2.63',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/2/63/',
        },
        lecture: {
          id: 'lec-681216',
          title: 'Bhagavad-gītā 2.62–72',
          date: 'December 16, 1968',
          location: 'Los Angeles',
          subject: 'From attachment and delusion to real peace (2.71)',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/681216bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'attach-t3',
        slug: 'temporary-pleasure-vs-lasting-peace',
        order: 3,
        title: 'Temporary Pleasures vs. Lasting Peace',
        summary: 'Understanding why wise seekers look beyond fleeting highs for inner freedom.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 5.22',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/5/22/',
        },
        lecture: {
          id: 'lec-660829',
          title: 'Bhagavad-gītā 5.14–22',
          date: 'August 29, 1966',
          location: 'New York',
          subject: 'Why temporary sense enjoyment brings misery',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660829bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
    ],
  },
  {
    id: 'course-03',
    slug: 'overcome-stress-and-anxiety',
    number: '03',
    title: 'Overcome Stress and Anxiety',
    challenge: 'Pressure, uncertainty, expectations and fear about the future',
    shortDescription:
      'Learn what is within your control, how to tolerate changing seasons of difficulty, and how to act sincerely without paralysing worry.',
    overviewParagraph:
      'Academic deadlines, career uncertainty, family expectations, and constant social comparison leave many young people overwhelmed. Bhagavad-gita teaches us to separate sincere effort from anxious obsession over results—cultivating inner steadiness even when life feels unpredictable.',
    disclaimer:
      'Note: Matchless Gifts shares spiritual education and Bhagavad-gita philosophy for personal reflection. It is not a replacement for professional mental-health care; please consult a qualified healthcare professional if you experience severe or persistent distress.',
    keyTakeaways: [
      'Why ups and downs arrive like winter and summer—and how tolerance builds resilience',
      'Focusing wholeheartedly on effort rather than worrying about results outside your control',
      'Finding deep inner shelter beyond anxious self-reliance',
    ],
    icon: 'sunMedium',
    accentGradient: 'from-blue-600 to-indigo-700',
    pillClass: 'bg-blue-50 text-royal-600 border-blue-200',
    status: 'PUBLISHED',
    topics: [
      {
        id: 'stress-t1',
        slug: 'steadiness-through-ups-and-downs',
        order: 1,
        title: 'Developing Steadiness in Changing Times',
        summary: 'Why distress and comfort come and go like winter and summer seasons.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 2.14',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/2/14/',
        },
        lecture: {
          id: 'lec-730820',
          title: 'Bhagavad-gītā 2.14',
          date: 'August 20, 1973',
          location: 'London',
          subject: 'Tolerating temporary happiness and distress',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/730820bglon/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'stress-t2',
        slug: 'managing-expectations',
        order: 2,
        title: 'Managing Expectations & What Is Within Your Control',
        summary: 'Acting with full integrity without letting outcome-obsession paralyse you.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 2.47',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/2/47/',
        },
        lecture: {
          id: 'lec-660328',
          title: 'Bhagavad-gītā 2.46–47',
          date: 'March 28, 1966',
          location: 'New York',
          subject: 'Performing prescribed duty without selfish anxiety',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660328bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'stress-t3',
        slug: 'spiritual-resilience',
        order: 3,
        title: 'Developing Spiritual Resilience (Mā Śucaḥ)',
        summary: 'Krishna’s final assurance in the Gita: “Do not fear.”',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 18.66',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/18/66/',
        },
        lecture: {
          id: 'lec-721210',
          title: 'Bhagavad-gītā 18.67 (Concluding Gita Series)',
          date: 'December 10, 1972',
          location: 'Ahmedabad',
          subject: 'Sharing the Gita’s message of surrender and fearlessness',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/721210bgahm/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
    ],
  },
  {
    id: 'course-04',
    slug: 'discover-your-purpose',
    number: '04',
    title: 'Discover Your Purpose',
    challenge: 'Confusion about identity, career, success and the meaning of life',
    shortDescription:
      'Move beyond temporary labels to discover who you really are, how to align your work with higher purpose, and what lasting success means.',
    overviewParagraph:
      'Many young adults achieve good grades or jobs only to quietly ask: "Is this all life is?" Bhagavad-gita begins with the foundational question of identity—showing that spiritual purpose does not require abandoning your work, but transforming the consciousness behind it.',
    keyTakeaways: [
      'Understanding your spiritual identity beyond changing bodily phases and titles',
      'Serving faithfully in your own nature rather than imitating someone else’s path',
      'Turning everyday work, study, or engineering into an offering of purpose',
    ],
    icon: 'compass',
    accentGradient: 'from-violet-600 to-indigo-700',
    pillClass: 'bg-purple-50 text-purple-700 border-purple-200',
    status: 'PUBLISHED',
    topics: [
      {
        id: 'purpose-t1',
        slug: 'who-am-i-beyond-bodily-labels',
        order: 1,
        title: 'Who Am I Beyond My Changing Body and Titles?',
        summary: 'Discovering the changeless observer within amidst boyhood, youth, and change.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 2.13',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/2/13/',
        },
        lecture: {
          id: 'lec-660311',
          title: 'Bhagavad-gītā 2.13',
          date: 'March 11, 1966',
          location: 'New York',
          subject: 'The soul vs. the changing physical body',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660311bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'purpose-t2',
        slug: 'your-path-vs-imitating-others',
        order: 2,
        title: 'Your Path vs. Imitating Others',
        summary: 'Why authentic growth comes from fulfilling your own responsibilities sincerely.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 3.35',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/3/35/',
        },
        lecture: {
          id: 'lec-690101-purpose',
          title: 'Bhagavad-gītā 3.31–43',
          date: 'January 1, 1969',
          location: 'Los Angeles',
          subject: 'Executing one’s own duty faithfully (Bg. 3.35)',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/690101bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'purpose-t3',
        slug: 'turning-work-into-higher-purpose',
        order: 3,
        title: 'Turning Everyday Work into Higher Purpose',
        summary: 'Attaining perfection through honest, dedicated work offered to Krishna.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 18.45',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/18/45/',
        },
        lecture: {
          id: 'lec-751011',
          title: 'Bhagavad-gītā 18.45',
          date: 'October 11, 1975',
          location: 'Durban',
          subject: 'Perfection in one’s natural work and occupation',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/751011bgdur/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
    ],
  },
  {
    id: 'course-05',
    slug: 'discipline-and-self-control',
    number: '05',
    title: 'Discipline and Self-Control',
    challenge: 'Procrastination, distractions, uncontrolled habits and lack of consistency',
    shortDescription:
      'Understand desire, sense regulation, and balanced daily habits so consistency replaces endless procrastination.',
    overviewParagraph:
      'Knowing what we should do is easy; doing it consistently when distractions beckon is hard. Bhagavad-gita offers grounded wisdom on regulating the senses, building balanced habits in sleep and food, and cultivating joyful self-mastery.',
    keyTakeaways: [
      'Withdrawing attention from distractions just as a tortoise withdraws its limbs',
      'Curbing destructive habits at their root before they control your schedule',
      'How balanced eating, sleeping, recreation, and work free you from burnout and guilt',
    ],
    icon: 'shieldCheck',
    accentGradient: 'from-emerald-600 to-teal-700',
    pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    status: 'PUBLISHED',
    topics: [
      {
        id: 'disc-t1',
        slug: 'controlling-the-senses',
        order: 1,
        title: 'Controlling Distractions & the Senses',
        summary: 'Learning when to engage your senses purposefully and when to withdraw them.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 2.58',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/2/58/',
        },
        lecture: {
          id: 'lec-660413',
          title: 'Bhagavad-gītā 2.55–58',
          date: 'April 13, 1966',
          location: 'New York',
          subject: 'Withdrawing the senses like a tortoise',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660413bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'disc-t2',
        slug: 'curbing-impulse-early',
        order: 2,
        title: 'Curbing Impulse at the Start',
        summary: 'Why regulating desires early preserves clarity and willpower.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 3.41',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/3/41/',
        },
        lecture: {
          id: 'lec-690101-disc',
          title: 'Bhagavad-gītā 3.31–43',
          date: 'January 1, 1969',
          location: 'Los Angeles',
          subject: 'Overcoming lust and impulse through sense regulation',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/690101bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'disc-t3',
        slug: 'balanced-daily-habits',
        order: 3,
        title: 'Balanced Habits: Eating, Sleeping & Work',
        summary: 'How regulated daily rhythm reduces distress and sustains consistency.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 6.17',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/6/17/',
        },
        lecture: {
          id: 'lec-690217',
          title: 'Bhagavad-gītā 6.16–24 [Sāṅkhya Yoga System]',
          date: 'February 17, 1969',
          location: 'Los Angeles',
          subject: 'Moderation in eating, sleeping, recreation, and work',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/690217bg-los-angeles/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
    ],
  },
  {
    id: 'course-06',
    slug: 'relationships-and-inner-happiness',
    number: '06',
    title: 'Relationships and Inner Happiness',
    challenge: 'Relationship conflicts, expectations, loneliness and the search for happiness',
    shortDescription:
      'Cultivate spiritual vision, humility, friendliness without envy, and inner joy that deepens every relationship.',
    overviewParagraph:
      'Loneliness and conflict often come from looking to flawed people to fulfil an infinite hunger inside us, or judging others superficially. Bhagavad-gita equips us with equal spiritual vision, non-envious compassion, and inner satisfaction so our relationships become calmer and kinder.',
    keyTakeaways: [
      'Seeing every person beyond outer status and superficial appearances',
      'Practising friendliness, forgiveness, and freedom from envy in everyday disagreements',
      'Discovering joyful inner completeness (prasannatma) beyond loneliness',
    ],
    icon: 'sparkles',
    accentGradient: 'from-amber-500 to-sky-600',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-200',
    status: 'PUBLISHED',
    topics: [
      {
        id: 'rel-t1',
        slug: 'equal-spiritual-vision',
        order: 1,
        title: 'True Respect & Equal Spiritual Vision',
        summary: 'Learning to value the soul within every living being beyond outer labels.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 5.18',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/5/18/',
        },
        lecture: {
          id: 'lec-660829-rel',
          title: 'Bhagavad-gītā 5.14–22',
          date: 'August 29, 1966',
          location: 'New York',
          subject: 'Equal spiritual vision beyond outer bodily distinctions',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660829bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'rel-t2',
        slug: 'non-envious-friendliness',
        order: 2,
        title: 'Non-Envious Friendliness & Managing Expectations',
        summary: 'Becoming a sincere well-wisher, forgiving in hardship, and free from false ego.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 12.13–14',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/12/13-14/',
        },
        lecture: {
          id: 'lec-740512',
          title: 'Bhagavad-gītā 12.13–14',
          date: 'May 12, 1974',
          location: 'Bombay',
          subject: 'Qualities of a kind, non-envious, tolerant devotee',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/740512bgbom/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
      {
        id: 'rel-t3',
        slug: 'finding-inner-joy',
        order: 3,
        title: 'Finding Inner Joy (Prasannātmā)',
        summary: 'Discovering an inner satisfaction that neither laments nor craves.',
        gitaReference: {
          reference: 'Bhagavad-gita As It Is 18.54',
          vedabaseVerseUrl: 'https://vedabase.io/en/library/bg/18/54/',
        },
        lecture: {
          id: 'lec-660831',
          title: 'Bhagavad-gītā 5.22–29',
          date: 'August 31, 1966',
          location: 'New York',
          subject: 'Finding inner happiness and peace beyond temporary desires',
          vedabaseUrl: 'https://vedabase.io/en/library/transcripts/660831bg-new-york/',
          status: 'PUBLISHED',
        },
        status: 'PUBLISHED',
      },
    ],
  },
];

export function getPublishedCourses(): MatchlessCourse[] {
  return MATCHLESS_COURSES.filter((c) => c.status === 'PUBLISHED').map((course) => ({
    ...course,
    topics: course.topics.filter(
      (t) => t.status === 'PUBLISHED' && t.lecture.status === 'PUBLISHED'
    ),
  }));
}

export function getCourseBySlug(slug: string): MatchlessCourse | undefined {
  return getPublishedCourses().find((c) => c.slug === slug);
}
