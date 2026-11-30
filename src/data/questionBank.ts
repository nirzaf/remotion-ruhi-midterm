import type { ChapterId } from './configSchema';

export type QuestionType = 'multiple-choice' | 'open-answer';

export interface QuestionOption {
  label: string;
  text: string;
}

export type VisualPreset =
  | 'garden_overview'
  | 'q1_sheep_chair_car'
  | 'q2_robot_vs_animal'
  | 'q3_candle_sheep_plant'
  | 'q4_bean_seed_sprout'
  | 'q5_bee_sunflower_pairs'
  | 'plant_growth_timelapse'
  | 'q6_seed_needs'
  | 'q7_roots_down'
  | 'q8_dry_to_moist_soil'
  | 'q9_sunny_window'
  | 'q10_sunlight_food'
  | 'animal_farm_garden'
  | 'q11_ducklings_to_duck'
  | 'q12_butterfly_lifecycle'
  | 'q13_kitten_chick_grow'
  | 'q14_honeybee_flying'
  | 'alive_dead_nonliving'
  | 'q15_robot_no_breath'
  | 'q16_gentle_fly_dead'
  | 'q17_pinwheel_blow'
  | 'q18_girl_living_actions'
  | 'q19_nonliving_objects'
  | 'q20_living_examples'
  | 'plants_need_vs_do'
  | 'q21_plant_grow'
  | 'q22_plant_make_food'
  | 'q23_plant_actions_extra'
  | 'q24_plant_breathe'
  | 'bean_jar_overview'
  | 'q25_bean_splitting'
  | 'q26_brown_soil'
  | 'q27_cotton_wool_closeup'
  | 'q28_root_part_of_plant'
  | 'q29_glass_jar_labelled'
  | 'living_things_change'
  | 'q30_plant_changes_grow'
  | 'q31_plant_becomes_bigger'
  | 'q32_three_living_groups'
  | 'q33_rabbit_vs_fire_sun'
  | 'flowers_and_parts'
  | 'q34_flower_bud_bloom'
  | 'q35_stem_up_root_down';

export interface ChapterInfo {
  id: Exclude<ChapterId, 'all' | 'revision' | 'memory-map'>;
  number: number;
  compositionId: string;
  title: string;
  subtitle: string;
  priority?: boolean;
  accentColor: string;
  surfaceTint: string;
  teachingVisual: VisualPreset;
  keyPoints: string[];
  teachingNarration: string;
  closingDiagram?: 'bean-jar-labelled';
  closingNarration?: string;
}

export interface QuestionItem {
  id: number;
  chapterId: Exclude<ChapterId, 'all' | 'revision' | 'memory-map'>;
  type: QuestionType;
  question: string;
  options?: QuestionOption[];
  correctAnswerLabel: string;
  correctAnswerDisplay: string;
  acceptedAnswers: string[];
  extraExamples?: string[];
  questionNarration: string;
  revealNarration: string;
  explanationText: string;
  visualPreset: VisualPreset;
  extraReinforcement?: boolean;
  openAnswerHint?: string;
}

export interface SpecialRevisionItem {
  id: string;
  number: number;
  title: string;
  leftTitle: string;
  rightTitle: string;
  summary: string;
  narration: string;
  visualKey:
    | 'rev_robot_not_alive'
    | 'rev_living_vs_nonliving'
    | 'rev_needs_vs_actions'
    | 'rev_cotton_soil_root'
    | 'rev_plants_change_grow';
}

export interface MemoryMapBranch {
  id: string;
  index: number;
  label: string;
  shortDetail: string;
  color: string;
  angleDeg: number;
  narration: string;
}

export const INTRO_CONTENT = {
  title: 'Science Explorer',
  subtitle: 'The Wonderful World of Living Things',
  gradeLabel: 'Grade 1 Science · Unit 1 Revision',
  narration:
    'Hello, young Science Explorer! Welcome to The Wonderful World of Living Things. Meet Sara and her friendly helper, Pip the Robot. Together, we will learn about plants, animals, and living things, and practice thirty-five fun science questions. Remember, you can pause this video anytime if you need a little extra thinking time. Let us begin!',
};

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'ch1',
    number: 1,
    compositionId: 'Chapter1-LivingAndNonLiving',
    title: 'Living and Non-living Things',
    subtitle: 'Discovering what makes something alive in the garden',
    accentColor: '#059669',
    surfaceTint: '#ECFDF5',
    teachingVisual: 'garden_overview',
    keyPoints: [
      'Living things grow, breathe, need food and water, and have young.',
      'Non-living things do not grow, breathe, or need food.',
      'Some non-living things move only when pushed or powered.',
    ],
    teachingNarration:
      'Chapter One: Living and Non-living Things. Look around Sara’s sunny garden! Living things like plants, animals, and people can grow, breathe, need food and water, and make new young ones as a group. Non-living things like chairs, rocks, and toys do not do these life processes. Even if a toy car rolls when pushed, it is still not alive. Let us try five questions!',
  },
  {
    id: 'ch2',
    number: 2,
    compositionId: 'Chapter2-HowPlantsGrow',
    title: 'How Plants Grow',
    subtitle: 'Following a bean seed from underground roots to sunny leaves',
    accentColor: '#16A34A',
    surfaceTint: '#F0FDF4',
    teachingVisual: 'plant_growth_timelapse',
    keyPoints: [
      'A bean seed grows roots down into the soil.',
      'A shoot grows upward to become a stem and green leaves.',
      'Seeds need air, water, and warmth; green plants need light to make food.',
    ],
    teachingNarration:
      'Chapter Two: How Plants Grow. Watch what happens when a healthy bean seed gets water, air, and warmth. Underground, tiny roots grow down into the soil to drink water. Above the ground, a little shoot grows up into a sturdy stem with green leaves that catch sunlight. Now let us practice!',
  },
  {
    id: 'ch3',
    number: 3,
    compositionId: 'Chapter3-AnimalsGrowAndChange',
    title: 'Animals Grow and Change',
    subtitle: 'Watching baby animals grow up on the farm and in the butterfly garden',
    accentColor: '#D97706',
    surfaceTint: '#FFFBEB',
    teachingVisual: 'animal_farm_garden',
    keyPoints: [
      'Baby animals grow and develop into adult animals.',
      'Some babies look like their parents, like ducklings and kittens.',
      'A butterfly changes through four stages: egg, caterpillar, chrysalis, and butterfly.',
    ],
    teachingNarration:
      'Chapter Three: Animals Grow and Change. Welcome to the farm and butterfly garden! All baby animals grow and change into adults. Ducklings grow into ducks, kittens grow into cats, and a tiny caterpillar changes inside a chrysalis into a beautiful butterfly. Ready for the questions?',
  },
  {
    id: 'ch4',
    number: 4,
    compositionId: 'Chapter4-RobotsAliveDeadNonLiving',
    title: 'Robots, Alive, Dead and Non-living Things',
    subtitle: 'Comparing things that are alive, once alive, and never alive',
    accentColor: '#0284C7',
    surfaceTint: '#F0F9FF',
    teachingVisual: 'alive_dead_nonliving',
    keyPoints: [
      'Alive means living right now.',
      'Dead means it was once alive, but is no longer alive.',
      'Non-living means an object that was never a living organism.',
    ],
    teachingNarration:
      'Chapter Four: Robots, Alive, Dead, and Non-living Things. Let us learn three important science words. Alive means something is living right now, like a green leaf or a girl. Dead means something was once alive, like a fallen dry leaf, and has stopped all life processes. Non-living means an object like Pip the Robot or a book that was never alive. Let us practice!',
  },
  {
    id: 'ch5',
    number: 5,
    compositionId: 'Chapter5-WhatLivingPlantsCanDo',
    title: 'What Living Plants Can Do',
    subtitle: 'Separating what plants NEED from what living plants CAN DO',
    priority: true,
    accentColor: '#047857',
    surfaceTint: '#ECFDF5',
    teachingVisual: 'plants_need_vs_do',
    keyPoints: [
      'Plants NEED water, air, light, and suitable warmth.',
      'Living plants CAN grow, breathe, make their own food, reproduce, and bend toward light.',
      'Remember: water and sunlight are needs, not actions!',
    ],
    teachingNarration:
      'Chapter Five: What Living Plants Can Do. This is a super important chapter! Let us look at two separate sides. On the left are things plants NEED: water, air, sunlight, and suitable warmth. On the right are actions living plants CAN DO: they grow, breathe, make their own food using light, reproduce, and slowly move their stems toward the sun. Let us test this carefully!',
  },
  {
    id: 'ch6',
    number: 6,
    compositionId: 'Chapter6-BeanGrowingExperiment',
    title: 'The Bean Growing Experiment',
    subtitle: 'Exploring cotton wool, soil, roots, and glass jars in the mini lab',
    priority: true,
    accentColor: '#0D9488',
    surfaceTint: '#F0FDFA',
    teachingVisual: 'bean_jar_overview',
    keyPoints: [
      'A bean seed can sprout in damp white cotton wool inside a clear glass jar.',
      'Cotton wool holds water gently, while brown soil surrounds roots in a pot.',
      'The root is part of the growing bean plant itself.',
    ],
    teachingNarration:
      'Chapter Six: The Bean Growing Experiment. Step into Sara’s miniature science lab! Here is a clear glass jar filled with soft white cotton wool and water. A bean seed can sprout right inside damp cotton wool so we can see its roots! Beside it is another bean growing in brown soil. Look closely at each part before our questions!',
    closingDiagram: 'bean-jar-labelled',
    closingNarration:
      'Let us review every label on our bean experiment together! Glass jar. Soft white cotton wool. Bean seed. Growing root going down. Growing shoot and stem going up. And green leaves catching the light. Amazing job!',
  },
  {
    id: 'ch7',
    number: 7,
    compositionId: 'Chapter7-HowLivingThingsChange',
    title: 'How Living Things Change',
    subtitle: 'Seeing how plants, animals, and humans grow bigger over time',
    accentColor: '#7C3AED',
    surfaceTint: '#F5F3FF',
    teachingVisual: 'living_things_change',
    keyPoints: [
      'Plants change as they grow from tiny seeds into bigger mature plants.',
      'The three groups of living things are plants, animals, and humans.',
      'Fire and the Sun make heat and light, but they are not living things.',
    ],
    teachingNarration:
      'Chapter Seven: How Living Things Change. Living things do not stay the same size forever. Plants change as they grow bigger and taller. Together, plants, animals, and humans make up the living things we study in our garden. Let us try four questions!',
  },
  {
    id: 'ch8',
    number: 8,
    compositionId: 'Chapter8-FlowersAndPlantParts',
    title: 'Flowers and Plant Parts',
    subtitle: 'Watching a closed flower bud open and spotting roots and stems',
    accentColor: '#E11D48',
    surfaceTint: '#FFF1F2',
    teachingVisual: 'flowers_and_parts',
    keyPoints: [
      'A closed flower bud comes before a fully open flower.',
      'Roots grow downward into the soil.',
      'The stem grows upward above the soil to hold leaves and flowers.',
    ],
    teachingNarration:
      'Chapter Eight: Flowers and Plant Parts. Here are two special revision questions to make your plant knowledge even stronger! Watch closely as flowers open and bean seedlings grow both downward and upward. Ready?',
  },
];

export const QUESTIONS: QuestionItem[] = [
  // ================= CHAPTER 1 =================
  {
    id: 1,
    chapterId: 'ch1',
    type: 'multiple-choice',
    question: 'Which of these is a living thing?',
    options: [
      { label: 'A', text: 'Chair' },
      { label: 'B', text: 'Sheep' },
      { label: 'C', text: 'Toy car' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Sheep',
    acceptedAnswers: ['B', 'Sheep'],
    questionNarration:
      'Question one. Which of these is a living thing? A, Chair. B, Sheep. C, Toy car. Pause the video if you need extra time.',
    revealNarration:
      'The correct answer is B, Sheep! A sheep is a living thing because it eats grass, breathes air, and grows bigger. A chair and a toy car cannot grow or breathe.',
    explanationText:
      'A sheep eats grass, breathes air, and grows. A chair and a toy car are non-living objects.',
    visualPreset: 'q1_sheep_chair_car',
  },
  {
    id: 2,
    chapterId: 'ch1',
    type: 'multiple-choice',
    question: 'Is a robot a living or non-living thing?',
    options: [
      { label: 'A', text: 'Living thing' },
      { label: 'B', text: 'Non-living thing' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Non-living thing',
    acceptedAnswers: ['B', 'Non-living thing'],
    questionNarration:
      'Question two. Is a robot a living or non-living thing? A, Living thing. B, Non-living thing.',
    revealNarration:
      'The correct answer is B, Non-living thing! Pip the Robot can walk using battery power, but moving alone does not mean something is alive. A robot does not breathe, eat, or grow like a living animal.',
    explanationText:
      'Robots move using batteries, not life processes. Movement alone does not make something alive!',
    visualPreset: 'q2_robot_vs_animal',
  },
  {
    id: 3,
    chapterId: 'ch1',
    type: 'multiple-choice',
    question: 'Which of these is not alive?',
    options: [
      { label: 'A', text: 'Candle' },
      { label: 'B', text: 'Sheep' },
      { label: 'C', text: 'Plant' },
    ],
    correctAnswerLabel: 'A',
    correctAnswerDisplay: 'A. Candle',
    acceptedAnswers: ['A', 'Candle'],
    questionNarration:
      'Question three. Which of these is not alive? A, Candle. B, Sheep. C, Plant.',
    revealNarration:
      'The correct answer is A, Candle! Even though a candle flame flickers and glows, a candle is made of wax and is not alive. Both the sheep and the growing plant are living things.',
    explanationText:
      'A burning candle flickers, but it is not alive. A sheep and a plant are both living things.',
    visualPreset: 'q3_candle_sheep_plant',
  },
  {
    id: 4,
    chapterId: 'ch1',
    type: 'multiple-choice',
    question: 'Is a healthy bean seed a living or non-living thing?',
    options: [
      { label: 'A', text: 'Living thing' },
      { label: 'B', text: 'Non-living thing' },
    ],
    correctAnswerLabel: 'A',
    correctAnswerDisplay: 'A. Living thing',
    acceptedAnswers: ['A', 'Living thing'],
    questionNarration:
      'Question four. Is a healthy bean seed a living or non-living thing? A, Living thing. B, Non-living thing.',
    revealNarration:
      'The correct answer is A, Living thing! A healthy bean seed has a tiny baby plant waiting inside. Given water, air, and warmth, it sprouts and grows into a bean plant!',
    explanationText:
      'A healthy bean seed is alive—under suitable conditions it sprouts roots and a green shoot.',
    visualPreset: 'q4_bean_seed_sprout',
  },
  {
    id: 5,
    chapterId: 'ch1',
    type: 'multiple-choice',
    question: 'Which pair contains two living things?',
    options: [
      { label: 'A', text: 'Bee and sunflower' },
      { label: 'B', text: 'Robot and sheep' },
      { label: 'C', text: 'Chair and rock' },
    ],
    correctAnswerLabel: 'A',
    correctAnswerDisplay: 'A. Bee and sunflower',
    acceptedAnswers: ['A', 'Bee and sunflower'],
    questionNarration:
      'Question five. Which pair contains two living things? A, Bee and sunflower. B, Robot and sheep. C, Chair and rock.',
    revealNarration:
      'The correct answer is A, Bee and sunflower! A bee is a living animal and a sunflower is a living plant. Both grow and live in the garden!',
    explanationText:
      'A honeybee (animal) and a sunflower (plant) are both living organisms.',
    visualPreset: 'q5_bee_sunflower_pairs',
  },

  // ================= CHAPTER 2 =================
  {
    id: 6,
    chapterId: 'ch2',
    type: 'open-answer',
    question: 'Sara plants a bean seed in soil. Name two things the seed needs to grow.',
    correctAnswerLabel: 'Answer',
    correctAnswerDisplay: 'Air and water',
    acceptedAnswers: ['Air', 'Water', 'Warmth (suitable temperature)'],
    openAnswerHint: 'Think of two important things a planted seed needs...',
    questionNarration:
      'Question six. Sara plants a bean seed in soil. Name two things the seed needs to grow. Take your time, or pause the video to say both answers aloud.',
    revealNarration:
      'A great answer is air and water! Seeds need air, water, and suitable warmth to sprout. Once green leaves appear, the growing plant also needs light to make its own food.',
    explanationText:
      'Seeds need air, water, and suitable warmth to germinate. Growing green plants also need light to make food.',
    visualPreset: 'q6_seed_needs',
  },
  {
    id: 7,
    chapterId: 'ch2',
    type: 'multiple-choice',
    question: 'Which part of a bean plant grows down into the soil?',
    options: [
      { label: 'A', text: 'Flower' },
      { label: 'B', text: 'Root' },
      { label: 'C', text: 'Leaf' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Root',
    acceptedAnswers: ['B', 'Root'],
    questionNarration:
      'Question seven. Which part of a bean plant grows down into the soil? A, Flower. B, Root. C, Leaf.',
    revealNarration:
      'The correct answer is B, Root! Watch the roots stretch down through the brown soil to hold the plant steady and absorb water.',
    explanationText:
      'Roots grow downward into the soil to anchor the plant and absorb water.',
    visualPreset: 'q7_roots_down',
  },
  {
    id: 8,
    chapterId: 'ch2',
    type: 'open-answer',
    question: "Sara's bean plant has very dry soil. What should she give the plant?",
    correctAnswerLabel: 'Answer',
    correctAnswerDisplay: 'Water',
    acceptedAnswers: ['Water'],
    openAnswerHint: 'What makes dry soil moist again?',
    questionNarration:
      'Question eight. Sara’s bean plant has very dry soil. What should she give the plant?',
    revealNarration:
      'The answer is water! Giving the plant water makes the dry soil moist so the roots can drink and keep the plant healthy.',
    explanationText:
      'Water moistens dry soil so the roots can absorb it and help the plant stay healthy.',
    visualPreset: 'q8_dry_to_moist_soil',
  },
  {
    id: 9,
    chapterId: 'ch2',
    type: 'multiple-choice',
    question: 'Where should Sara keep her plant so that it gets light to make food?',
    options: [
      { label: 'A', text: 'Inside a dark cupboard' },
      { label: 'B', text: 'Near a sunny window' },
      { label: 'C', text: 'Inside a closed box' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Near a sunny window',
    acceptedAnswers: ['B', 'Near a sunny window'],
    questionNarration:
      'Question nine. Where should Sara keep her plant so that it gets light to make food? A, Inside a dark cupboard. B, Near a sunny window. C, Inside a closed box.',
    revealNarration:
      'The correct answer is B, Near a sunny window! Sunlight shines through the window onto the green leaves so the plant can make food and stay strong.',
    explanationText:
      'A sunny window gives green leaves the light they need to make food.',
    visualPreset: 'q9_sunny_window',
  },
  {
    id: 10,
    chapterId: 'ch2',
    type: 'multiple-choice',
    question: 'Why do plants need sunlight?',
    options: [
      { label: 'A', text: 'To make their own food' },
      { label: 'B', text: 'To sing songs' },
      { label: 'C', text: 'To play games' },
    ],
    correctAnswerLabel: 'A',
    correctAnswerDisplay: 'A. To make their own food',
    acceptedAnswers: ['A', 'To make their own food'],
    questionNarration:
      'Question ten. Why do plants need sunlight? A, To make their own food. B, To sing songs. C, To play games.',
    revealNarration:
      'The correct answer is A, To make their own food! Sunlight reaches the green leaves, water travels up from the roots, and air enters the leaves. Together, the plant uses them to make its own food!',
    explanationText:
      'Green leaves use sunlight, water from the roots, and carbon dioxide from the air to make food.',
    visualPreset: 'q10_sunlight_food',
  },

  // ================= CHAPTER 3 =================
  {
    id: 11,
    chapterId: 'ch3',
    type: 'multiple-choice',
    question: 'What will baby ducklings grow into?',
    options: [
      { label: 'A', text: 'Cat' },
      { label: 'B', text: 'Fish' },
      { label: 'C', text: 'Duck' },
    ],
    correctAnswerLabel: 'C',
    correctAnswerDisplay: 'C. Duck',
    acceptedAnswers: ['C', 'Duck'],
    questionNarration:
      'Question eleven. What will baby ducklings grow into? A, Cat. B, Fish. C, Duck.',
    revealNarration:
      'The correct answer is C, Duck! Little yellow ducklings grow bigger, grow smooth feathers, and become adult ducks.',
    explanationText:
      'Baby ducklings grow bigger and develop feathers to become adult ducks.',
    visualPreset: 'q11_ducklings_to_duck',
  },
  {
    id: 12,
    chapterId: 'ch3',
    type: 'multiple-choice',
    question: 'Which young animal grows into a butterfly?',
    options: [
      { label: 'A', text: 'Tadpole' },
      { label: 'B', text: 'Caterpillar' },
      { label: 'C', text: 'Chick' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Caterpillar',
    acceptedAnswers: ['B', 'Caterpillar'],
    questionNarration:
      'Question twelve. Which young animal grows into a butterfly? A, Tadpole. B, Caterpillar. C, Chick.',
    revealNarration:
      'The correct answer is B, Caterpillar! Remember the full butterfly life cycle: it begins as an egg, hatches into a caterpillar, forms a chrysalis, and emerges as a butterfly!',
    explanationText:
      'Butterfly life cycle: Egg → Caterpillar → Chrysalis → Butterfly. The caterpillar develops into a butterfly.',
    visualPreset: 'q12_butterfly_lifecycle',
  },
  {
    id: 13,
    chapterId: 'ch3',
    type: 'multiple-choice',
    question: 'Animals change as they ________.',
    options: [
      { label: 'A', text: 'Sleep' },
      { label: 'B', text: 'Grow' },
      { label: 'C', text: 'Hide' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Grow',
    acceptedAnswers: ['B', 'Grow'],
    questionNarration:
      'Question thirteen. Animals change as they blank. A, Sleep. B, Grow. C, Hide.',
    revealNarration:
      'The correct answer is B, Grow! Animals change as they grow. A tiny kitten grows into a cat, and a fluffy chick grows into an adult chicken.',
    explanationText:
      'As animals grow, they become larger and develop into adults, like kittens into cats and chicks into chickens.',
    visualPreset: 'q13_kitten_chick_grow',
  },
  {
    id: 14,
    chapterId: 'ch3',
    type: 'multiple-choice',
    question: 'Which word best describes what a honeybee moving through the air is doing?',
    options: [
      { label: 'A', text: 'Sleeping' },
      { label: 'B', text: 'Flying' },
      { label: 'C', text: 'Growing' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Flying',
    acceptedAnswers: ['B', 'Flying'],
    questionNarration:
      'Question fourteen. Which word best describes what a honeybee moving through the air is doing? A, Sleeping. B, Flying. C, Growing.',
    revealNarration:
      'The correct answer is B, Flying! Watch the honeybee flap its wings and fly from flower to flower in the sunny garden.',
    explanationText:
      'Honeybees flap their wings to move through the air—that movement is called flying.',
    visualPreset: 'q14_honeybee_flying',
  },

  // ================= CHAPTER 4 =================
  {
    id: 15,
    chapterId: 'ch4',
    type: 'multiple-choice',
    question: 'Which of these things can a robot not do like a living animal?',
    options: [
      { label: 'A', text: 'Move its arms' },
      { label: 'B', text: 'Breathe' },
      { label: 'C', text: 'Make sounds' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Breathe',
    acceptedAnswers: ['B', 'Breathe'],
    questionNarration:
      'Question fifteen. Which of these things can a robot not do like a living animal? A, Move its arms. B, Breathe. C, Make sounds.',
    revealNarration:
      'The correct answer is B, Breathe! A robot can move its arms and make sounds using electricity, but it cannot breathe air like a living animal.',
    explanationText:
      'Robots can move and make sounds with batteries, but only living things breathe.',
    visualPreset: 'q15_robot_no_breath',
  },
  {
    id: 16,
    chapterId: 'ch4',
    type: 'multiple-choice',
    question:
      'A fly was once alive, but it has permanently stopped all its life processes. Which word describes it?',
    options: [
      { label: 'A', text: 'Asleep' },
      { label: 'B', text: 'Dead' },
      { label: 'C', text: 'Flying' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Dead',
    acceptedAnswers: ['B', 'Dead'],
    questionNarration:
      'Question sixteen. A fly was once alive, but it has permanently stopped all its life processes. Which word describes it? A, Asleep. B, Dead. C, Flying.',
    revealNarration:
      'The correct answer is B, Dead! When a living thing stops all its life processes forever and is no longer alive, scientists say it is dead.',
    explanationText:
      'Dead describes something that was once alive but has permanently stopped all life processes.',
    visualPreset: 'q16_gentle_fly_dead',
  },
  {
    id: 17,
    chapterId: 'ch4',
    type: 'open-answer',
    question: 'A girl blows air onto a lightweight toy. What can the toy do now?',
    correctAnswerLabel: 'Answer',
    correctAnswerDisplay: 'Move',
    acceptedAnswers: ['Move', 'Spin'],
    openAnswerHint: 'Watch what happens when air pushes a pinwheel...',
    questionNarration:
      'Question seventeen. A girl blows air onto a lightweight toy. What can the toy do now?',
    revealNarration:
      'The answer is move! The lightweight pinwheel spins and moves because the girl blows air onto it. Remember, being pushed by air does not make the toy alive!',
    explanationText:
      'The toy can move when blown on, but movement caused by a push does not make it alive.',
    visualPreset: 'q17_pinwheel_blow',
  },
  {
    id: 18,
    chapterId: 'ch4',
    type: 'open-answer',
    question: 'Name one thing the girl can do because she is a living thing.',
    correctAnswerLabel: 'Accepted Answers',
    correctAnswerDisplay: 'Eat, breathe, or grow',
    acceptedAnswers: ['Eat', 'Breathe', 'Grow'],
    openAnswerHint: 'Think of a life process a living person does...',
    questionNarration:
      'Question eighteen. Name one thing the girl can do because she is a living thing.',
    revealNarration:
      'Great job! Because Sara is a living thing, she can eat healthy food like an apple, breathe air, and grow taller every year!',
    explanationText:
      'Living humans can eat food, breathe air, grow, and move on their own.',
    visualPreset: 'q18_girl_living_actions',
  },
  {
    id: 19,
    chapterId: 'ch4',
    type: 'open-answer',
    question: 'Name two non-living things.',
    correctAnswerLabel: 'Example Answer',
    correctAnswerDisplay: 'Bag and book',
    acceptedAnswers: ['Bag and book', 'Chair, rock, pencil, toy, phone, doll'],
    extraExamples: ['Chair', 'Rock', 'Phone', 'Doll'],
    openAnswerHint: 'Say two everyday objects that are NOT alive...',
    questionNarration:
      'Question nineteen. Name two non-living things. Take plenty of time to think of two objects, or pause the video.',
    revealNarration:
      'Two great examples are a bag and a book! Other non-living things include a chair, a rock, a phone, and a doll. None of them can grow or breathe.',
    explanationText:
      'Bag and book are non-living objects—just like phones, dolls, chairs, and rocks.',
    visualPreset: 'q19_nonliving_objects',
  },
  {
    id: 20,
    chapterId: 'ch4',
    type: 'open-answer',
    question: 'Name two living things.',
    correctAnswerLabel: 'Example Answer',
    correctAnswerDisplay: 'Plant and butterfly',
    acceptedAnswers: ['Plant and butterfly', 'Sheep, bee, rabbit, sunflower, human'],
    extraExamples: ['Sheep', 'Honeybee', 'Rabbit', 'Tree'],
    openAnswerHint: 'Say two living organisms—plants, animals, or people...',
    questionNarration:
      'Question twenty. Name two living things. Think of two examples from plants, animals, or people.',
    revealNarration:
      'A wonderful answer is a plant and a butterfly! You could also say a sheep, a rabbit, a bee, or a person. Remember, living things are very different from non-living objects like phones and dolls.',
    explanationText:
      'Plants, butterflies, sheep, rabbits, and humans are alive—unlike non-living phones or dolls.',
    visualPreset: 'q20_living_examples',
  },

  // ================= CHAPTER 5 (PRIORITY) =================
  {
    id: 21,
    chapterId: 'ch5',
    type: 'open-answer',
    question: 'Name one thing a living plant can do.',
    correctAnswerLabel: 'Example Answer',
    correctAnswerDisplay: 'Grow',
    acceptedAnswers: ['Grow', 'Make its own food', 'Breathe / respire', 'Reproduce'],
    openAnswerHint: 'Think of an ACTION a living plant does (not what it needs)...',
    questionNarration:
      'Question twenty-one. Name one thing a living plant can do. Remember, think of an action the plant performs.',
    revealNarration:
      'A great answer is grow! Living plants grow taller stems, longer roots, and new green leaves.',
    explanationText:
      'Growing is a key action that living plants perform as they get bigger.',
    visualPreset: 'q21_plant_grow',
  },
  {
    id: 22,
    chapterId: 'ch5',
    type: 'open-answer',
    question: 'Name another thing a living plant can do besides growing.',
    correctAnswerLabel: 'Example Answer',
    correctAnswerDisplay: 'Make its own food',
    acceptedAnswers: ['Make its own food', 'Breathe / respire', 'Reproduce', 'Move parts toward light'],
    openAnswerHint: 'What special thing do green leaves do in the sunlight?',
    questionNarration:
      'Question twenty-two. Name another thing a living plant can do besides growing.',
    revealNarration:
      'A great answer is make its own food! Green plants use sunlight, water, and air to make their own food right inside their leaves.',
    explanationText:
      'Living green plants can make their own food using light, water, and air.',
    visualPreset: 'q22_plant_make_food',
  },
  {
    id: 23,
    chapterId: 'ch5',
    type: 'open-answer',
    question: 'Name one more thing a living plant can do besides growing and making food.',
    correctAnswerLabel: 'Accepted Answers',
    correctAnswerDisplay: 'Breathe (respire), reproduce, or move parts toward light',
    acceptedAnswers: [
      'Breathe or respire',
      'Reproduce',
      'Move parts or respond through growth',
    ],
    extraReinforcement: true,
    openAnswerHint: 'Careful! Sunlight and water are NEEDS. Name an ACTION a plant DOES...',
    questionNarration:
      'Question twenty-three. Let us think carefully on this one! Name one more thing a living plant can do besides growing and making food. Pause the video if you need more thinking time.',
    revealNarration:
      'Excellent thinking! Living plants can breathe or respire, reproduce to make new seeds, and slowly move their parts toward light! Remember: sunlight and water are things plants NEED, not actions that plants DO.',
    explanationText:
      'Actions plants DO: breathe (respire), reproduce, and bend toward light. Sunlight and water are NEEDS, not actions.',
    visualPreset: 'q23_plant_actions_extra',
  },
  {
    id: 24,
    chapterId: 'ch5',
    type: 'multiple-choice',
    question: 'Which of these is something a living plant can do?',
    options: [
      { label: 'A', text: 'Drive a car' },
      { label: 'B', text: 'Breathe' },
      { label: 'C', text: 'Sing a song' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Breathe',
    acceptedAnswers: ['B', 'Breathe'],
    questionNarration:
      'Question twenty-four. Which of these is something a living plant can do? A, Drive a car. B, Breathe. C, Sing a song.',
    revealNarration:
      'The correct answer is B, Breathe! Plants do not have lungs like animals, but their leaves gently take in and let out air all day and night to stay alive. Scientists call this respiration.',
    explanationText:
      'Plants respire (breathe) gently through tiny openings in their leaves—they do not need lungs.',
    visualPreset: 'q24_plant_breathe',
  },

  // ================= CHAPTER 6 (PRIORITY) =================
  {
    id: 25,
    chapterId: 'ch6',
    type: 'multiple-choice',
    question: 'When a bean splits open and a little sprout comes out, what is happening?',
    options: [
      { label: 'A', text: 'Rolling' },
      { label: 'B', text: 'Growing' },
      { label: 'C', text: 'Falling' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Growing',
    acceptedAnswers: ['B', 'Growing'],
    questionNarration:
      'Question twenty-five. When a bean splits open and a little sprout comes out, what is happening? A, Rolling. B, Growing. C, Falling.',
    revealNarration:
      'The correct answer is B, Growing! When a damp bean seed splits open and sends out a tiny sprout, the baby plant inside has started growing!',
    explanationText:
      'A bean splitting open to push out a tiny sprout shows the living seed is growing.',
    visualPreset: 'q25_bean_splitting',
  },
  {
    id: 26,
    chapterId: 'ch6',
    type: 'multiple-choice',
    question: 'What is the brown material surrounding the roots of a plant called?',
    options: [
      { label: 'A', text: 'Cotton wool' },
      { label: 'B', text: 'Soil' },
      { label: 'C', text: 'Bean' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Soil',
    acceptedAnswers: ['B', 'Soil'],
    questionNarration:
      'Question twenty-six. What is the brown material surrounding the roots of a plant called? A, Cotton wool. B, Soil. C, Bean.',
    revealNarration:
      'The correct answer is B, Soil! Brown soil holds the plant’s roots firmly and keeps water and nutrients around them.',
    explanationText:
      'Soil is the brown earthy material that surrounds and supports plant roots in the ground or a pot.',
    visualPreset: 'q26_brown_soil',
  },
  {
    id: 27,
    chapterId: 'ch6',
    type: 'multiple-choice',
    question: 'What is the soft white material holding the bean inside the jar called?',
    options: [
      { label: 'A', text: 'Soil' },
      { label: 'B', text: 'Cotton wool' },
      { label: 'C', text: 'Root' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Cotton wool',
    acceptedAnswers: ['B', 'Cotton wool'],
    extraReinforcement: true,
    questionNarration:
      'Question twenty-seven. Look closely at this special question! What is the soft white material holding the bean inside the jar called? A, Soil. B, Cotton wool. C, Root.',
    revealNarration:
      'The correct answer is B, Cotton wool! Look at the three things side by side: white, fluffy cotton wool holds water inside the jar; brown soil sits in the garden pot; and the root is the thin growing part of the bean plant!',
    explanationText:
      'White, fluffy cotton wool holds moisture in the jar. Brown soil is for pots, and roots belong to the plant.',
    visualPreset: 'q27_cotton_wool_closeup',
  },
  {
    id: 28,
    chapterId: 'ch6',
    type: 'multiple-choice',
    question: 'Which of these is part of a growing bean plant?',
    options: [
      { label: 'A', text: 'Cotton wool' },
      { label: 'B', text: 'Root' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Root',
    acceptedAnswers: ['B', 'Root'],
    questionNarration:
      'Question twenty-eight. Which of these is part of a growing bean plant? A, Cotton wool. B, Root.',
    revealNarration:
      'The correct answer is B, Root! The root grows right out of the living bean seed itself. Cotton wool is only a soft material we place in the jar to hold water.',
    explanationText:
      'The root grows directly from the bean seed and is part of the living plant, while cotton wool is non-living.',
    visualPreset: 'q28_root_part_of_plant',
  },
  {
    id: 29,
    chapterId: 'ch6',
    type: 'multiple-choice',
    question: 'What is the glass container used to grow the bean called?',
    options: [
      { label: 'A', text: 'Root' },
      { label: 'B', text: 'Jar' },
      { label: 'C', text: 'Soil' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Jar',
    acceptedAnswers: ['B', 'Jar'],
    questionNarration:
      'Question twenty-nine. What is the glass container used to grow the bean called? A, Root. B, Jar. C, Soil.',
    revealNarration:
      'The correct answer is B, Jar! We use a clear glass jar so we can watch the bean seed sprout through the glass.',
    explanationText:
      'A transparent glass jar holds the damp cotton wool and lets us observe the bean growing.',
    visualPreset: 'q29_glass_jar_labelled',
  },

  // ================= CHAPTER 7 =================
  {
    id: 30,
    chapterId: 'ch7',
    type: 'open-answer',
    question: 'How do plants change?',
    correctAnswerLabel: 'Answer',
    correctAnswerDisplay: 'Plants change as they grow.',
    acceptedAnswers: ['Plants change as they grow.'],
    openAnswerHint: 'Try saying the complete sentence aloud!',
    questionNarration:
      'Question thirty. How do plants change? Try saying the complete sentence aloud!',
    revealNarration:
      'Plants change as they grow! Say that full sentence with me: Plants change as they grow. Watch the tiny seed become a seedling and then a tall mature plant!',
    explanationText:
      'Say it together: "Plants change as they grow." A tiny seed becomes a seedling, then a mature plant.',
    visualPreset: 'q30_plant_changes_grow',
  },
  {
    id: 31,
    chapterId: 'ch7',
    type: 'multiple-choice',
    question: 'What happens to a little plant as it grows?',
    options: [
      { label: 'A', text: 'It becomes bigger' },
      { label: 'B', text: 'It becomes a chair' },
    ],
    correctAnswerLabel: 'A',
    correctAnswerDisplay: 'A. It becomes bigger',
    acceptedAnswers: ['A', 'It becomes bigger'],
    questionNarration:
      'Question thirty-one. What happens to a little plant as it grows? A, It becomes bigger. B, It becomes a chair.',
    revealNarration:
      'The correct answer is A, It becomes bigger! As a little plant grows, its stem gets taller, its roots spread wider, and more leaves appear.',
    explanationText:
      'A growing plant becomes bigger with a taller stem, deeper roots, and more leaves.',
    visualPreset: 'q31_plant_becomes_bigger',
  },
  {
    id: 32,
    chapterId: 'ch7',
    type: 'multiple-choice',
    question: 'Which group contains all three types of living things taught in this lesson?',
    options: [
      { label: 'A', text: 'Animals and humans only' },
      { label: 'B', text: 'Plants only' },
      { label: 'C', text: 'Plants, animals and humans' },
    ],
    correctAnswerLabel: 'C',
    correctAnswerDisplay: 'C. Plants, animals and humans',
    acceptedAnswers: ['C', 'Plants, animals and humans'],
    questionNarration:
      'Question thirty-two. Which group contains all three types of living things taught in this lesson? A, Animals and humans only. B, Plants only. C, Plants, animals and humans.',
    revealNarration:
      'The correct answer is C, Plants, animals, and humans! Look at our garden: blooming plants, friendly animals, and people like Sara are all living things!',
    explanationText:
      'All three groups—plants, animals, and humans—are living things.',
    visualPreset: 'q32_three_living_groups',
  },
  {
    id: 33,
    chapterId: 'ch7',
    type: 'multiple-choice',
    question: 'Which of these is a living thing?',
    options: [
      { label: 'A', text: 'Computer' },
      { label: 'B', text: 'Fire' },
      { label: 'C', text: 'Rabbit' },
      { label: 'D', text: 'Sun' },
    ],
    correctAnswerLabel: 'C',
    correctAnswerDisplay: 'C. Rabbit',
    acceptedAnswers: ['C', 'Rabbit'],
    questionNarration:
      'Question thirty-three. Which of these is a living thing? A, Computer. B, Fire. C, Rabbit. D, Sun.',
    revealNarration:
      'The correct answer is C, Rabbit! A rabbit eats, breathes, and grows. Fire and the Sun produce heat and light, and a computer uses electricity, but none of them are living organisms.',
    explanationText:
      'A rabbit is alive. Fire and the Sun make heat and light, but they are NOT living organisms.',
    visualPreset: 'q33_rabbit_vs_fire_sun',
  },

  // ================= CHAPTER 8 =================
  {
    id: 34,
    chapterId: 'ch8',
    type: 'multiple-choice',
    question: 'Which stage comes before an open flower?',
    options: [
      { label: 'A', text: 'Flower bud' },
      { label: 'B', text: 'Fully open flower' },
      { label: 'C', text: 'Dead flower' },
    ],
    correctAnswerLabel: 'A',
    correctAnswerDisplay: 'A. Flower bud',
    acceptedAnswers: ['A', 'Flower bud'],
    questionNarration:
      'Question thirty-four. Which stage comes before an open flower? A, Flower bud. B, Fully open flower. C, Dead flower.',
    revealNarration:
      'The correct answer is A, Flower bud! Watch this closed flower bud slowly unfold its petals to become a fully open flower!',
    explanationText:
      'A flower starts as a tightly closed flower bud before its petals open wide.',
    visualPreset: 'q34_flower_bud_bloom',
  },
  {
    id: 35,
    chapterId: 'ch8',
    type: 'multiple-choice',
    question: 'Which part of a bean plant grows upwards above the soil?',
    options: [
      { label: 'A', text: 'Root' },
      { label: 'B', text: 'Stem' },
      { label: 'C', text: 'Soil' },
    ],
    correctAnswerLabel: 'B',
    correctAnswerDisplay: 'B. Stem',
    acceptedAnswers: ['B', 'Stem'],
    questionNarration:
      'Question thirty-five. Which part of a bean plant grows upwards above the soil? A, Root. B, Stem. C, Soil.',
    revealNarration:
      'The correct answer is B, Stem! Look at the labels now: the roots grow downwards inside the soil, while the shoot and stem grow upwards above the soil toward the sky!',
    explanationText:
      'Roots grow downward into the soil, while the shoot and stem grow upward above the soil.',
    visualPreset: 'q35_stem_up_root_down',
  },
];

export const SPECIAL_REVISION_INTRO =
  'Super work finishing all thirty-five questions! Now let us do a quick five-part Memory Challenge to lock in the most important science ideas!';

export const SPECIAL_REVISION_ITEMS: SpecialRevisionItem[] = [
  {
    id: 'rev1',
    number: 1,
    title: 'Why a Moving Robot Is Not Alive',
    leftTitle: 'Robot (Non-living)',
    rightTitle: 'Sheep (Living)',
    summary: 'Robots move with batteries, but only living animals breathe, eat, and grow.',
    narration:
      'Memory Challenge One: Why a moving robot is not alive. Pip moves with batteries, while a sheep breathes, eats grass, and grows. Movement alone never means something is alive!',
    visualKey: 'rev_robot_not_alive',
  },
  {
    id: 'rev2',
    number: 2,
    title: 'Living vs Non-living Things',
    leftTitle: 'Living Things',
    rightTitle: 'Non-living Things',
    summary: 'Plants, animals, seeds, and humans are alive. Chairs, candles, phones, and rocks are not.',
    narration:
      'Memory Challenge Two: Living versus non-living things. Plants, animals, healthy seeds, and people are alive. Everyday objects like chairs, candles, phones, and dolls are non-living.',
    visualKey: 'rev_living_vs_nonliving',
  },
  {
    id: 'rev3',
    number: 3,
    title: 'What Plants NEED vs What Plants DO',
    leftTitle: 'Plants NEED',
    rightTitle: 'Living Plants CAN DO',
    summary: 'Needs: water, air, sunlight, warmth. Actions: grow, breathe, make food, reproduce.',
    narration:
      'Memory Challenge Three: What plants need versus what plants do. Water, air, and sunlight are things plants NEED. Growing, breathing, making food, and reproducing are actions living plants CAN DO!',
    visualKey: 'rev_needs_vs_actions',
  },
  {
    id: 'rev4',
    number: 4,
    title: 'Cotton Wool vs Soil vs Roots',
    leftTitle: 'Materials (Cotton Wool & Soil)',
    rightTitle: 'Plant Part (Root)',
    summary: 'White cotton wool holds water in a jar. Brown soil sits in a pot. The root is part of the plant!',
    narration:
      'Memory Challenge Four: Cotton wool, soil, and roots. Fluffy white cotton wool holds moisture in a glass jar. Brown soil surrounds roots in a pot. And the root itself is part of the growing bean plant!',
    visualKey: 'rev_cotton_soil_root',
  },
  {
    id: 'rev5',
    number: 5,
    title: 'How Plants Change as They Grow',
    leftTitle: 'Tiny Seed & Bud',
    rightTitle: 'Bigger Plant & Open Flower',
    summary: 'Plants change as they grow—becoming bigger from seed to seedling to flowering plant.',
    narration:
      'Memory Challenge Five: How plants change as they grow. From a tiny bean seed to a tall leafy plant, and from a closed bud to an open flower, plants become bigger as they grow!',
    visualKey: 'rev_plants_change_grow',
  },
];

export const MEMORY_MAP_INTRO =
  'Now let us build our Living Things Memory Map together! Watch every branch connect to Living Things at the center.';

export const MEMORY_MAP_BRANCHES: MemoryMapBranch[] = [
  {
    id: 'mb1',
    index: 1,
    label: 'Living & Non-living',
    shortDetail: 'Alive vs objects & robots',
    color: '#059669',
    angleDeg: -90,
    narration: 'One: Living and non-living things. Living things grow, breathe, need food, and reproduce.',
  },
  {
    id: 'mb2',
    index: 2,
    label: 'Plants & Their Needs',
    shortDetail: 'Air, water, warmth & light',
    color: '#0284C7',
    angleDeg: -50,
    narration: 'Two: Plants and their needs. Seeds need air, water, and warmth; green leaves need sunlight.',
  },
  {
    id: 'mb3',
    index: 3,
    label: 'Plant Growth',
    shortDetail: 'Seed → Seedling → Big plant',
    color: '#16A34A',
    angleDeg: -10,
    narration: 'Three: Plant growth. Plants change as they grow bigger from seeds to mature plants.',
  },
  {
    id: 'mb4',
    index: 4,
    label: 'Roots & Stems',
    shortDetail: 'Roots down · Stem up',
    color: '#CA8A04',
    angleDeg: 30,
    narration: 'Four: Roots and stems. Roots grow down into soil, and the stem grows upward into the light.',
  },
  {
    id: 'mb5',
    index: 5,
    label: 'Animal Growth',
    shortDetail: 'Duckling→Duck · Kitten→Cat',
    color: '#EA580C',
    angleDeg: 70,
    narration: 'Five: Animal growth. Baby animals grow and change into adult animals.',
  },
  {
    id: 'mb6',
    index: 6,
    label: 'Butterfly Life Cycle',
    shortDetail: 'Egg→Caterpillar→Chrysalis→Butterfly',
    color: '#D97706',
    angleDeg: 110,
    narration: 'Six: The butterfly life cycle goes from egg to caterpillar, to chrysalis, to butterfly.',
  },
  {
    id: 'mb7',
    index: 7,
    label: 'Alive & Dead',
    shortDetail: 'Living now vs once alive',
    color: '#7C3AED',
    angleDeg: 150,
    narration: 'Seven: Alive and dead. Alive means living now; dead means once alive, now stopped.',
  },
  {
    id: 'mb8',
    index: 8,
    label: 'Bean Jar Experiment',
    shortDetail: 'Glass jar + white cotton wool',
    color: '#0D9488',
    angleDeg: 190,
    narration: 'Eight: The bean growing experiment uses a clear glass jar and damp white cotton wool.',
  },
  {
    id: 'mb9',
    index: 9,
    label: 'What Plants Can Do',
    shortDetail: 'Grow, breathe, make food',
    color: '#E11D48',
    angleDeg: 230,
    narration: 'Nine: Living plants can grow, breathe, make their own food, reproduce, and bend toward light.',
  },
];

export const COMPLETION_NARRATION =
  'You have explored the wonderful world of living things. Keep observing, keep asking questions, and keep learning!';
