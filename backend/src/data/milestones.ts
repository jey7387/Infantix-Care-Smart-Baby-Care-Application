// Comprehensive milestone data based on CDC/WHO developmental standards
// Ages: 0-12 months (monthly), 1-5 years (3-month intervals)

export interface Milestone {
  id: string;
  title: string;
  description: string;
  category: 'Motor' | 'Cognitive' | 'Social' | 'Communication' | 'Health';
}

export interface AgeGroup {
  ageGroup: string;
  displayName: string;
  milestones: Milestone[];
}

export const milestoneData: AgeGroup[] = [
  // 0-1 Month
  {
    ageGroup: '0-1-month',
    displayName: '0-1 Month',
    milestones: [
      {
        id: '0-1-motor-1',
        title: 'Lifts head briefly when on tummy',
        description: 'Baby can raise head for 1-2 seconds when placed on stomach.',
        category: 'Motor',
      },
      {
        id: '0-1-motor-2',
        title: 'Moves arms and legs',
        description: 'Shows symmetrical arm and leg movements.',
        category: 'Motor',
      },
      {
        id: '0-1-cognitive-1',
        title: 'Responds to sound',
        description: 'Turns head or reacts when hearing noises.',
        category: 'Cognitive',
      },
      {
        id: '0-1-social-1',
        title: 'Makes eye contact',
        description: 'Briefly looks at faces, especially parents.',
        category: 'Social',
      },
      {
        id: '0-1-communication-1',
        title: 'Cries to express needs',
        description: 'Uses different cries for hunger, discomfort, or tiredness.',
        category: 'Communication',
      },
    ],
  },
  // 1 Month
  {
    ageGroup: '1-month',
    displayName: '1 Month',
    milestones: [
      {
        id: '1m-motor-1',
        title: 'Lifts head 45 degrees',
        description: 'Can hold head up at 45-degree angle during tummy time.',
        category: 'Motor',
      },
      {
        id: '1m-motor-2',
        title: 'Opens and closes hands',
        description: 'Shows intentional hand movements.',
        category: 'Motor',
      },
      {
        id: '1m-cognitive-1',
        title: 'Follows objects with eyes',
        description: 'Tracks moving objects horizontally.',
        category: 'Cognitive',
      },
      {
        id: '1m-social-1',
        title: 'Recognizes parent\'s voice',
        description: 'Calms or turns toward familiar voices.',
        category: 'Social',
      },
      {
        id: '1m-communication-1',
        title: 'Makes cooing sounds',
        description: 'Produces vowel-like sounds (ah, oh).',
        category: 'Communication',
      },
    ],
  },
  // 2 Months
  {
    ageGroup: '2-month',
    displayName: '2 Months',
    milestones: [
      {
        id: '2m-motor-1',
        title: 'Holds head steady',
        description: 'Can hold head up without support when held upright.',
        category: 'Motor',
      },
      {
        id: '2m-motor-2',
        title: 'Pushes up on arms during tummy time',
        description: 'Lifts chest off ground using arms.',
        category: 'Motor',
      },
      {
        id: '2m-cognitive-1',
        title: 'Follows objects 180 degrees',
        description: 'Tracks objects moving in full circle.',
        category: 'Cognitive',
      },
      {
        id: '2m-social-1',
        title: 'Social smile',
        description: 'Smiles in response to faces and voices.',
        category: 'Social',
      },
      {
        id: '2m-communication-1',
        title: 'Vocalizes with different sounds',
        description: 'Makes varied cooing and gurgling sounds.',
        category: 'Communication',
      },
    ],
  },
  // 3 Months
  {
    ageGroup: '3-month',
    displayName: '3 Months',
    milestones: [
      {
        id: '3m-motor-1',
        title: 'Rolls from tummy to back',
        description: 'Can roll over from stomach to back.',
        category: 'Motor',
      },
      {
        id: '3m-motor-2',
        title: 'Brings hands to mouth',
        description: 'Reaches hands toward face and mouth.',
        category: 'Motor',
      },
      {
        id: '3m-motor-3',
        title: 'Grasps and shakes toys',
        description: 'Holds and shakes small objects.',
        category: 'Motor',
      },
      {
        id: '3m-cognitive-1',
        title: 'Recognizes familiar people',
        description: 'Shows recognition of parents and caregivers.',
        category: 'Cognitive',
      },
      {
        id: '3m-social-1',
        title: 'Laughs and squeals',
        description: 'Expresses joy with laughter.',
        category: 'Social',
      },
      {
        id: '3m-communication-1',
        title: 'Turns toward sounds',
        description: 'Locates source of sounds by turning head.',
        category: 'Communication',
      },
    ],
  },
  // 4 Months
  {
    ageGroup: '4-month',
    displayName: '4 Months',
    milestones: [
      {
        id: '4m-motor-1',
        title: 'Rolls from back to tummy',
        description: 'Can roll over in both directions.',
        category: 'Motor',
      },
      {
        id: '4m-motor-2',
        title: 'Sits with support',
        description: 'Can sit upright with minimal support.',
        category: 'Motor',
      },
      {
        id: '4m-motor-3',
        title: 'Reaches for objects',
        description: 'Actively reaches and grabs for toys.',
        category: 'Motor',
      },
      {
        id: '4m-cognitive-1',
        title: 'Shows curiosity',
        description: 'Explores objects by looking and touching.',
        category: 'Cognitive',
      },
      {
        id: '4m-social-1',
        title: 'Enjoys social play',
        description: 'Engages in peek-a-boo and interactive games.',
        category: 'Social',
      },
      {
        id: '4m-communication-1',
        title: 'Babbles consonants',
        description: 'Makes sounds like "ba", "ma", "da".',
        category: 'Communication',
      },
    ],
  },
  // 5 Months
  {
    ageGroup: '5-month',
    displayName: '5 Months',
    milestones: [
      {
        id: '5m-motor-1',
        title: 'Sits without support',
        description: 'Can sit independently for short periods.',
        category: 'Motor',
      },
      {
        id: '5m-motor-2',
        title: 'Transfers objects between hands',
        description: 'Moves toys from one hand to the other.',
        category: 'Motor',
      },
      {
        id: '5m-cognitive-1',
        title: 'Object permanence begins',
        description: 'Looks for hidden objects.',
        category: 'Cognitive',
      },
      {
        id: '5m-social-1',
        title: 'Stranger awareness',
        description: 'May show preference for familiar people.',
        category: 'Social',
      },
      {
        id: '5m-communication-1',
        title: 'Responds to name',
        description: 'Turns when name is called.',
        category: 'Communication',
      },
    ],
  },
  // 6 Months
  {
    ageGroup: '6-month',
    displayName: '6 Months',
    milestones: [
      {
        id: '6m-motor-1',
        title: 'Sits without support',
        description: 'Sits independently for longer periods.',
        category: 'Motor',
      },
      {
        id: '6m-motor-2',
        title: 'Rolls both ways',
        description: 'Rolls from back to tummy and tummy to back.',
        category: 'Motor',
      },
      {
        id: '6m-motor-3',
        title: 'Supports weight on legs',
        description: 'Bears weight when held in standing position.',
        category: 'Motor',
      },
      {
        id: '6m-cognitive-1',
        title: 'Passes objects between hands',
        description: 'Transfers toys smoothly between hands.',
        category: 'Cognitive',
      },
      {
        id: '6m-social-1',
        title: 'Shows emotions',
        description: 'Expresses happiness, sadness, and frustration.',
        category: 'Social',
      },
      {
        id: '6m-communication-1',
        title: 'Babbles with inflection',
        description: 'Makes sounds that mimic speech patterns.',
        category: 'Communication',
      },
    ],
  },
  // 7 Months
  {
    ageGroup: '7-month',
    displayName: '7 Months',
    milestones: [
      {
        id: '7m-motor-1',
        title: 'Gets into sitting position',
        description: 'Moves from lying to sitting independently.',
        category: 'Motor',
      },
      {
        id: '7m-motor-2',
        title: 'Crawls or scoots',
        description: 'Moves forward using crawling or scooting motion.',
        category: 'Motor',
      },
      {
        id: '7m-cognitive-1',
        title: 'Finds hidden objects',
        description: 'Looks for toys hidden under blankets.',
        category: 'Cognitive',
      },
      {
        id: '7m-social-1',
        title: 'Plays peek-a-boo',
        description: 'Engages in interactive games.',
        category: 'Social',
      },
      {
        id: '7m-communication-1',
        title: 'Uses gestures',
        description: 'Points or reaches to communicate wants.',
        category: 'Communication',
      },
    ],
  },
  // 8 Months
  {
    ageGroup: '8-month',
    displayName: '8 Months',
    milestones: [
      {
        id: '8m-motor-1',
        title: 'Crawls on hands and knees',
        description: 'Crawls using coordinated hand and knee movement.',
        category: 'Motor',
      },
      {
        id: '8m-motor-2',
        title: 'Pulls to stand',
        description: 'Uses furniture to pull into standing position.',
        category: 'Motor',
      },
      {
        id: '8m-motor-3',
        title: 'Pincer grasp begins',
        description: 'Picks up small objects with thumb and finger.',
        category: 'Motor',
      },
      {
        id: '8m-cognitive-1',
        title: 'Object permanence',
        description: 'Understands objects exist even when hidden.',
        category: 'Cognitive',
      },
      {
        id: '8m-social-1',
        title: 'Separation anxiety begins',
        description: 'Shows distress when parent leaves.',
        category: 'Social',
      },
      {
        id: '8m-communication-1',
        title: 'Says "mama" or "dada"',
        description: 'Uses words to refer to parents.',
        category: 'Communication',
      },
    ],
  },
  // 9 Months
  {
    ageGroup: '9-month',
    displayName: '9 Months',
    milestones: [
      {
        id: '9m-motor-1',
        title: 'Stands holding on',
        description: 'Stands while holding furniture for support.',
        category: 'Motor',
      },
      {
        id: '9m-motor-2',
        title: 'Cruises along furniture',
        description: 'Walks sideways while holding furniture.',
        category: 'Motor',
      },
      {
        id: '9m-cognitive-1',
        title: 'Looks for hidden objects',
        description: 'Searches for toys in multiple locations.',
        category: 'Cognitive',
      },
      {
        id: '9m-social-1',
        title: 'Plays interactive games',
        description: 'Engages in pat-a-cake and similar games.',
        category: 'Social',
      },
      {
        id: '9m-communication-1',
        title: 'Understands "no"',
        description: 'Responds to simple commands and "no".',
        category: 'Communication',
      },
    ],
  },
  // 10 Months
  {
    ageGroup: '10-month',
    displayName: '10 Months',
    milestones: [
      {
        id: '10m-motor-1',
        title: 'Stands alone briefly',
        description: 'Can stand without support for a few seconds.',
        category: 'Motor',
      },
      {
        id: '10m-motor-2',
        title: 'Claps hands',
        description: 'Claps hands together in imitation or play.',
        category: 'Motor',
      },
      {
        id: '10m-cognitive-1',
        title: 'Imitates actions',
        description: 'Copies simple actions like waving.',
        category: 'Cognitive',
      },
      {
        id: '10m-social-1',
        title: 'Shows preferences',
        description: 'Expresses likes and dislikes clearly.',
        category: 'Social',
      },
      {
        id: '10m-communication-1',
        title: 'Uses gestures to communicate',
        description: 'Points, waves, and uses hand signals.',
        category: 'Communication',
      },
    ],
  },
  // 11 Months
  {
    ageGroup: '11-month',
    displayName: '11 Months',
    milestones: [
      {
        id: '11m-motor-1',
        title: 'Takes first steps',
        description: 'May take 1-2 steps independently.',
        category: 'Motor',
      },
      {
        id: '11m-motor-2',
        title: 'Stacks blocks',
        description: 'Can stack 2-3 blocks.',
        category: 'Motor',
      },
      {
        id: '11m-cognitive-1',
        title: 'Follows simple directions',
        description: 'Understands and follows one-step commands.',
        category: 'Cognitive',
      },
      {
        id: '11m-social-1',
        title: 'Shows empathy',
        description: 'May comfort others who are upset.',
        category: 'Social',
      },
      {
        id: '11m-communication-1',
        title: 'Says first words',
        description: 'Uses 1-2 words meaningfully.',
        category: 'Communication',
      },
    ],
  },
  // 12 Months
  {
    ageGroup: '12-month',
    displayName: '12 Months',
    milestones: [
      {
        id: '12m-motor-1',
        title: 'Walks independently',
        description: 'Takes several steps without support.',
        category: 'Motor',
      },
      {
        id: '12m-motor-2',
        title: 'Drinks from cup',
        description: 'Uses sippy cup or regular cup with help.',
        category: 'Motor',
      },
      {
        id: '12m-cognitive-1',
        title: 'Points to body parts',
        description: 'Identifies nose, eyes, mouth when asked.',
        category: 'Cognitive',
      },
      {
        id: '12m-social-1',
        title: 'Plays alongside others',
        description: 'Engages in parallel play.',
        category: 'Social',
      },
      {
        id: '12m-communication-1',
        title: 'Says 2-3 words',
        description: 'Uses words like "mama", "dada", "more".',
        category: 'Communication',
      },
    ],
  },
  // 12-15 Months
  {
    ageGroup: '12-15-months',
    displayName: '12-15 Months',
    milestones: [
      {
        id: '12-15m-motor-1',
        title: 'Walks well',
        description: 'Walks confidently without falling.',
        category: 'Motor',
      },
      {
        id: '12-15m-motor-2',
        title: 'Climbs stairs',
        description: 'Climbs stairs with assistance.',
        category: 'Motor',
      },
      {
        id: '12-15m-motor-3',
        title: 'Throws ball',
        description: 'Throws ball forward with intention.',
        category: 'Motor',
      },
      {
        id: '12-15m-cognitive-1',
        title: 'Follows two-step directions',
        description: 'Understands commands like "get the ball and bring it here".',
        category: 'Cognitive',
      },
      {
        id: '12-15m-social-1',
        title: 'Shows independence',
        description: 'Wants to do things independently.',
        category: 'Social',
      },
      {
        id: '12-15m-communication-1',
        title: 'Says 5-10 words',
        description: 'Vocabulary expands to include common objects.',
        category: 'Communication',
      },
    ],
  },
  // 15-18 Months
  {
    ageGroup: '15-18-months',
    displayName: '15-18 Months',
    milestones: [
      {
        id: '15-18m-motor-1',
        title: 'Runs',
        description: 'Runs with improved coordination.',
        category: 'Motor',
      },
      {
        id: '15-18m-motor-2',
        title: 'Kicks ball',
        description: 'Kicks ball forward while standing.',
        category: 'Motor',
      },
      {
        id: '15-18m-motor-3',
        title: 'Stacks 3-4 blocks',
        description: 'Builds simple towers with blocks.',
        category: 'Motor',
      },
      {
        id: '15-18m-cognitive-1',
        title: 'Imitates adult activities',
        description: 'Pretends to cook, clean, or use phone.',
        category: 'Cognitive',
      },
      {
        id: '15-18m-social-1',
        title: 'Shows affection',
        description: 'Hugs, kisses, and shows love to family.',
        category: 'Social',
      },
      {
        id: '15-18m-communication-1',
        title: 'Says 10-20 words',
        description: 'Vocabulary continues to grow.',
        category: 'Communication',
      },
    ],
  },
  // 18-21 Months
  {
    ageGroup: '18-21-months',
    displayName: '18-21 Months',
    milestones: [
      {
        id: '18-21m-motor-1',
        title: 'Walks up stairs',
        description: 'Walks up stairs holding hand or rail.',
        category: 'Motor',
      },
      {
        id: '18-21m-motor-2',
        title: 'Scribbles with crayon',
        description: 'Makes marks on paper intentionally.',
        category: 'Motor',
      },
      {
        id: '18-21m-cognitive-1',
        title: 'Sorts shapes and colors',
        description: 'Groups objects by color or shape.',
        category: 'Cognitive',
      },
      {
        id: '18-21m-social-1',
        title: 'Plays pretend',
        description: 'Engages in imaginative play.',
        category: 'Social',
      },
      {
        id: '18-21m-communication-1',
        title: 'Combines two words',
        description: 'Says phrases like "more milk" or "daddy go".',
        category: 'Communication',
      },
    ],
  },
  // 21-24 Months
  {
    ageGroup: '21-24-months',
    displayName: '21-24 Months',
    milestones: [
      {
        id: '21-24m-motor-1',
        title: 'Jumps in place',
        description: 'Jumps with both feet leaving ground.',
        category: 'Motor',
      },
      {
        id: '21-24m-motor-2',
        title: 'Kicks ball forward',
        description: 'Kicks ball with improved aim.',
        category: 'Motor',
      },
      {
        id: '21-24m-cognitive-1',
        title: 'Follows simple stories',
        description: 'Understands and enjoys simple picture books.',
        category: 'Cognitive',
      },
      {
        id: '21-24m-social-1',
        title: 'Shows empathy',
        description: 'Comforts others when they are sad.',
        category: 'Social',
      },
      {
        id: '21-24m-communication-1',
        title: 'Says 50+ words',
        description: 'Vocabulary expands rapidly.',
        category: 'Communication',
      },
    ],
  },
  // 2 Years
  {
    ageGroup: '2-years',
    displayName: '2 Years',
    milestones: [
      {
        id: '2y-motor-1',
        title: 'Runs and jumps',
        description: 'Runs smoothly and jumps with both feet.',
        category: 'Motor',
      },
      {
        id: '2y-motor-2',
        title: 'Climbs playground equipment',
        description: 'Climbs ladders and slides safely.',
        category: 'Motor',
      },
      {
        id: '2y-motor-3',
        title: 'Uses utensils',
        description: 'Uses spoon and fork with some skill.',
        category: 'Motor',
      },
      {
        id: '2y-cognitive-1',
        title: 'Names familiar objects',
        description: 'Identifies common items by name.',
        category: 'Cognitive',
      },
      {
        id: '2y-social-1',
        title: 'Plays with others',
        description: 'Engages in interactive play with peers.',
        category: 'Social',
      },
      {
        id: '2y-communication-1',
        title: 'Speaks in 2-3 word sentences',
        description: 'Combines words to form simple sentences.',
        category: 'Communication',
      },
    ],
  },
  // 2.5 Years
  {
    ageGroup: '2.5-years',
    displayName: '2.5 Years',
    milestones: [
      {
        id: '2.5y-motor-1',
        title: 'Pedals tricycle',
        description: 'Rides tricycle using pedals.',
        category: 'Motor',
      },
      {
        id: '2.5y-motor-2',
        title: 'Draws circles and lines',
        description: 'Makes recognizable shapes with crayons.',
        category: 'Motor',
      },
      {
        id: '2.5y-cognitive-1',
        title: 'Counts to 3',
        description: 'Recites numbers 1, 2, 3.',
        category: 'Cognitive',
      },
      {
        id: '2.5y-social-1',
        title: 'Takes turns',
        description: 'Understands turn-taking in games.',
        category: 'Social',
      },
      {
        id: '2.5y-communication-1',
        title: 'Uses pronouns',
        description: 'Uses "I", "me", "you" correctly.',
        category: 'Communication',
      },
    ],
  },
  // 3 Years
  {
    ageGroup: '3-years',
    displayName: '3 Years',
    milestones: [
      {
        id: '3y-motor-1',
        title: 'Balances on one foot',
        description: 'Stands on one foot for a few seconds.',
        category: 'Motor',
      },
      {
        id: '3y-motor-2',
        title: 'Throws ball overhand',
        description: 'Throws ball with improved coordination.',
        category: 'Motor',
      },
      {
        id: '3y-cognitive-1',
        title: 'Names colors',
        description: 'Identifies basic colors correctly.',
        category: 'Cognitive',
      },
      {
        id: '3y-social-1',
        title: 'Plays cooperatively',
        description: 'Engages in group play and shares toys.',
        category: 'Social',
      },
      {
        id: '3y-communication-1',
        title: 'Speaks clearly',
        description: 'Most speech is understandable to strangers.',
        category: 'Communication',
      },
    ],
  },
  // 3.5 Years
  {
    ageGroup: '3.5-years',
    displayName: '3.5 Years',
    milestones: [
      {
        id: '3.5y-motor-1',
        title: 'Hops on one foot',
        description: 'Hops forward on one foot.',
        category: 'Motor',
      },
      {
        id: '3.5y-motor-2',
        title: 'Uses scissors',
        description: 'Cuts paper with child-safe scissors.',
        category: 'Motor',
      },
      {
        id: '3.5y-cognitive-1',
        title: 'Counts to 10',
        description: 'Recites numbers 1-10.',
        category: 'Cognitive',
      },
      {
        id: '3.5y-social-1',
        title: 'Shows concern for others',
        description: 'Expresses empathy and helps others.',
        category: 'Social',
      },
      {
        id: '3.5y-communication-1',
        title: 'Tells stories',
        description: 'Recounts events and tells simple stories.',
        category: 'Communication',
      },
    ],
  },
  // 4 Years
  {
    ageGroup: '4-years',
    displayName: '4 Years',
    milestones: [
      {
        id: '4y-motor-1',
        title: 'Hops and skips',
        description: 'Hops on one foot and skips.',
        category: 'Motor',
      },
      {
        id: '4y-motor-2',
        title: 'Draws person with 2-4 body parts',
        description: 'Creates recognizable human figures.',
        category: 'Motor',
      },
      {
        id: '4y-cognitive-1',
        title: 'Understands time concepts',
        description: 'Knows morning, afternoon, night.',
        category: 'Cognitive',
      },
      {
        id: '4y-social-1',
        title: 'Plays with rules',
        description: 'Follows rules in games and activities.',
        category: 'Social',
      },
      {
        id: '4y-communication-1',
        title: 'Speaks in complete sentences',
        description: 'Uses 4-5 word sentences regularly.',
        category: 'Communication',
      },
    ],
  },
  // 4.5 Years
  {
    ageGroup: '4.5-years',
    displayName: '4.5 Years',
    milestones: [
      {
        id: '4.5y-motor-1',
        title: 'Catches ball',
        description: 'Catches large ball with both hands.',
        category: 'Motor',
      },
      {
        id: '4.5y-motor-2',
        title: 'Writes some letters',
        description: 'Writes recognizable letters, especially name.',
        category: 'Motor',
      },
      {
        id: '4.5y-cognitive-1',
        title: 'Counts to 20',
        description: 'Recites numbers 1-20.',
        category: 'Cognitive',
      },
      {
        id: '4.5y-social-1',
        title: 'Shows leadership',
        description: 'Takes initiative in group activities.',
        category: 'Social',
      },
      {
        id: '4.5y-communication-1',
        title: 'Asks complex questions',
        description: 'Asks "why" and "how" questions.',
        category: 'Communication',
      },
    ],
  },
  // 5 Years
  {
    ageGroup: '5-years',
    displayName: '5 Years',
    milestones: [
      {
        id: '5y-motor-1',
        title: 'Skips and gallops',
        description: 'Performs complex movement patterns.',
        category: 'Motor',
      },
      {
        id: '5y-motor-2',
        title: 'Uses fork and knife',
        description: 'Uses utensils independently and correctly.',
        category: 'Motor',
      },
      {
        id: '5y-cognitive-1',
        title: 'Counts to 50+',
        description: 'Recites numbers beyond 20.',
        category: 'Cognitive',
      },
      {
        id: '5y-social-1',
        title: 'Plays organized games',
        description: 'Participates in games with rules.',
        category: 'Social',
      },
      {
        id: '5y-communication-1',
        title: 'Tells detailed stories',
        description: 'Recounts events with beginning, middle, end.',
        category: 'Communication',
      },
    ],
  },
];



