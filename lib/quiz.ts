// Quiz questions, shared by the quiz page and /api/quiz. Eligibility questions come first.
export type QuizQuestion = { id: string; question: string; type: 'single' | 'multi'; options: string[] }

export const NONE_OF_THESE = 'None of these'

export const QUESTIONS: QuizQuestion[] = [
  { id: 'age', question: 'What is your age?', type: 'single', options: ['Under 18', '18–30', '31–45', '46–60', 'Over 60'] },
  { id: 'pregnancy', question: 'Are you pregnant or planning a pregnancy?', type: 'single', options: ['Yes', 'No', 'Not applicable'] },
  { id: 'diagnosis', question: 'What were you diagnosed with?', type: 'single', options: ['Type 2 diabetes', 'Prediabetes', 'Type 1 diabetes', 'Not sure'] },
  { id: 'hba1c', question: 'What is your most recent HbA1c reading?', type: 'single', options: ['5.7–6.4%', '6.5–7.5%', '7.6–9.0%', 'Above 9%', "I don't know"] },
  {
    id: 'medication',
    question: 'Which diabetes medicines do you take?',
    type: 'single',
    options: ['None', 'Metformin', 'Other diabetes tablets', 'More than one diabetes medicine', 'Insulin', 'Supplements only'],
  },
  {
    id: 'symptoms',
    question: 'Do you have any of these warning symptoms?',
    type: 'multi',
    options: [
      'Chest pain',
      'Fainting or confusion',
      'Breathlessness',
      'Vomiting with high blood sugar',
      'Blurred vision',
      'Slow-healing wounds or foot sores',
      'Tingling or numbness in hands or feet',
      'Unexplained weight loss',
      NONE_OF_THESE,
    ],
  },
  { id: 'diet', question: 'How would you describe your current diet?', type: 'single', options: ['Mostly home-cooked Indian meals', 'Mix of home & restaurant food', 'Frequently eat outside/processed', 'Vegetarian', 'Vegan'] },
  {
    id: 'exercise',
    question: 'How active are you?',
    type: 'single',
    options: ['Sedentary (desk job, minimal movement)', 'Light (1–2 walks/week)', 'Moderate (3–4 workouts/week)', 'Active (daily exercise)', 'Very active (intense daily training)'],
  },
]

export type QuizAnswers = Record<string, string | string[]>
