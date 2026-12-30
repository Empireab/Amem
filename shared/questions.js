export const subjectGroups = {
  science: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Agriculture'],
  art: ['Use of English', 'Mathematics', 'Literature', 'Government', 'CRS', 'History'],
  'social science': ['Use of English', 'Mathematics', 'Government', 'Economics', 'Commerce', 'Geography'],
}

const subjectFacts = {
  'Use of English': [
    ['Choose the correctly punctuated sentence.', ['He went home.', 'He, went home.', 'He went, home.', 'He went home'], 0],
  ],
  Mathematics: [
    ['What is 25% of 240?', ['40', '50', '60', '80'], 2],
  ],
  Biology: [
    ['Which gas do green plants absorb during photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 2],
  ],
  Chemistry: [
    ['What is the chemical symbol for potassium?', ['P', 'Po', 'Pt', 'K'], 3],
  ],
  Physics: [
    ['A cyclist travels 150 metres in 10 seconds. What is the average speed?', ['10 m/s', '15 m/s', '20 m/s', '25 m/s'], 1],
  ],
  Agriculture: [
    ['Which practice helps to prevent soil erosion?', ['Clear felling', 'Contour ploughing', 'Overgrazing', 'Bush burning'], 1],
  ],
  Government: [
    ['Which system allows citizens to choose their leaders through elections?', ['Monarchy', 'Democracy', 'Oligarchy', 'Dictatorship'], 1],
  ],
  Literature: [
    ['Who is the author of Things Fall Apart?', ['Wole Soyinka', 'Chinua Achebe', 'Ben Okri', 'Cyprian Ekwensi'], 1],
  ],
  Economics: [
    ['What is the basic economic problem?', ['Inflation', 'Scarcity', 'Deflation', 'Unemployment'], 1],
  ],
  Commerce: [
    ['What is trade between different countries called?', ['Retail trade', 'Wholesale trade', 'International trade', 'Barter trade'], 2],
  ],
  CRS: [
    ['Which city was the birthplace of Jesus according to Christian teaching?', ['Jerusalem', 'Bethlehem', 'Nazareth', 'Rome'], 1],
  ],
  History: [
    ['Who is known as the father of modern Nigeria nationalism?', ['Nnamdi Azikiwe', 'Obafemi Awolowo', 'Ahmadu Bello', 'Anthony Enahoro'], 0],
  ],
  Geography: [
    ['Which instrument is used to measure atmospheric pressure?', ['Thermometer', 'Barometer', 'Anemometer', 'Hygrometer'], 1],
  ],
}

const generatedTemplates = {
  'Use of English': (index) => ({
    text: `English practice ${index + 1}: Choose the sentence with the correct agreement.`,
    options: [`The students ${index % 2 ? 'has' : 'have'} submitted their work.`, 'The students has submitted their work.', 'The student have submitted their work.', 'The students is submitted their work.'],
    answer: 0,
  }),
  Mathematics: (index) => {
    const a = index + 2
    const b = index + 7
    const correct = a + b
    return { text: `Mathematics practice ${index + 1}: What is ${a} + ${b}?`, options: [String(correct - 2), String(correct), String(correct + 2), String(correct + 4)], answer: 1 }
  },
  Biology: (index) => ({
    text: `Biology practice ${index + 1}: Which organelle is responsible for ${index % 2 ? 'protein synthesis' : 'cellular respiration'}?`,
    options: index % 2 ? ['Ribosome', 'Vacuole', 'Chloroplast', 'Cell wall'] : ['Mitochondrion', 'Nucleus', 'Ribosome', 'Vacuole'],
    answer: 0,
  }),
  Chemistry: (index) => ({
    text: `Chemistry practice ${index + 1}: What is the pH of a neutral solution at room temperature?`,
    options: ['0', '7', '14', '21'],
    answer: 1,
  }),
  Physics: (index) => ({
    text: `Physics practice ${index + 1}: Which quantity is measured in metres per second?`,
    options: ['Force', 'Speed', 'Mass', 'Current'],
    answer: 1,
  }),
  Agriculture: (index) => ({
    text: `Agriculture practice ${index + 1}: Which tool is commonly used for digging?`,
    options: ['Hoe', 'Ruler', 'Hammer', 'Scissors'],
    answer: 0,
  }),
  Government: (index) => ({
    text: `Government practice ${index + 1}: Which branch of government interprets laws?`,
    options: ['Executive', 'Legislative', 'Judiciary', 'Civil service'],
    answer: 2,
  }),
  Literature: (index) => ({
    text: `Literature practice ${index + 1}: A comparison using “like” or “as” is called what?`,
    options: ['Metaphor', 'Simile', 'Alliteration', 'Irony'],
    answer: 1,
  }),
  Economics: (index) => ({
    text: `Economics practice ${index + 1}: Goods whose demand rises as income rises are called what?`,
    options: ['Inferior goods', 'Normal goods', 'Public goods', 'Free goods'],
    answer: 1,
  }),
  Commerce: (index) => ({
    text: `Commerce practice ${index + 1}: Which document confirms goods have been received?`,
    options: ['Invoice', 'Receipt', 'Cheque', 'Catalogue'],
    answer: 1,
  }),
  CRS: (index) => ({
    text: `Christian Religious Studies practice ${index + 1}: Which book is the first book of the Bible?`,
    options: ['Exodus', 'Genesis', 'Matthew', 'Revelation'],
    answer: 1,
  }),
  History: (index) => ({
    text: `History practice ${index + 1}: Which European nation colonized Nigeria?`,
    options: ['France', 'Britain', 'Portugal', 'Germany'],
    answer: 1,
  }),
  Geography: (index) => ({
    text: `Geography practice ${index + 1}: Which line divides the Earth into northern and southern hemispheres?`,
    options: ['Prime Meridian', 'Equator', 'International Date Line', 'Tropic of Cancer'],
    answer: 1,
  }),
}

const allSubjects = [...new Set(Object.values(subjectGroups).flat())]
export const questions = allSubjects
  .flatMap((subject) => {
    const base = subjectFacts[subject][0]
    const generated = Array.from({ length: 100 }, (_, index) => {
      const template = generatedTemplates[subject](index)
      return { id: `${subject}-${index + 1}`, subject, ...template }
    })
    generated[0] = { id: `${subject}-1`, subject, text: base[0], options: base[1], answer: base[2] }
    return generated
  })

function explainQuestion(question) {
  const correctAnswer = question.options[question.answer]
  const correctLetter = String.fromCharCode(65 + question.answer)
  const explanations = {
    'Use of English': `${correctLetter} is correct because “${correctAnswer}” uses the correct grammar and agreement for the sentence. The other choices do not follow standard English structure.`,
    Mathematics: `${correctLetter} is correct because applying the calculation required by the question gives ${correctAnswer}. The other options do not satisfy the stated operation.`,
    Biology: `${correctLetter} is correct because ${correctAnswer} is the biological structure or process that performs the role described. The other options perform different functions.`,
    Chemistry: `${correctLetter} is correct because ${correctAnswer} is the chemical fact or principle that directly answers the question. The other choices are not supported by the chemical rule tested.`,
    Physics: `${correctLetter} is correct because ${correctAnswer} follows the physical relationship or unit described in the question. The other choices describe different quantities or units.`,
    Government: `${correctLetter} is correct because ${correctAnswer} matches the government principle or institution described. The other choices do not perform the role stated.`,
    Literature: `${correctLetter} is correct because ${correctAnswer} is the literary term or author associated with the feature described. The other choices refer to different literary concepts.`,
    Economics: `${correctLetter} is correct because ${correctAnswer} follows the economic principle tested. The other options describe different economic relationships.`,
    Commerce: `${correctLetter} is correct because ${correctAnswer} is the commercial document or concept that matches the situation described. The other choices serve different purposes.`,
    CRS: `${correctLetter} is correct because ${correctAnswer} is the Christian Religious Studies fact referenced by the question. The other choices do not identify the fact stated.`,
  }
  return explanations[question.subject] ?? `${correctLetter} is correct because ${correctAnswer} matches the concept tested in this ${question.subject} question.`
}

export function makeExamQuestions(subjectNames) {
  const uniqueSubjects = [...new Set(subjectNames)]
  if (uniqueSubjects.length < 2 || uniqueSubjects.length > 5) {
    throw new RangeError('Choose at least 2 and at most 5 subjects.')
  }
  const counts = Array(uniqueSubjects.length).fill(Math.floor(100 / uniqueSubjects.length))
  for (let index = 0; index < 100 % uniqueSubjects.length; index += 1) counts[index] += 1
  const selected = []
  const usedIds = new Set()
  uniqueSubjects.forEach((subject, subjectIndex) => {
    const pool = questions.filter((question) => question.subject === subject)
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    const slice = shuffled.slice(0, counts[subjectIndex])
    slice.forEach((question) => {
      if (usedIds.has(question.id)) throw new RangeError('Questions must not repeat.')
      usedIds.add(question.id)
      selected.push({ ...question, explanation: explainQuestion(question) })
    })
  })
  return selected.sort(() => Math.random() - 0.5)
}
