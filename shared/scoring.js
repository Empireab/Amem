import { questions } from './questions.js'

export function scoreAnswers(answers, examQuestions = questions) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    throw new RangeError('Practice answers are required.')
  }

  const subjectScores = new Map()
  let score = 0
  for (const [index, question] of examQuestions.entries()) {
    const answer = answers[index]
    if (answer !== undefined && (!Number.isInteger(answer) || answer < 0 || answer >= question.options.length)) {
      throw new RangeError('One or more answers are invalid.')
    }
    const subject = subjectScores.get(question.subject) ?? { subject: question.subject, correct: 0, total: 0 }
    subject.total += 1
    if (answer === question.answer) {
      score += 1
      subject.correct += 1
    }
    subjectScores.set(question.subject, subject)
  }

  return {
    score,
    total: examQuestions.length,
    percentage: examQuestions.length ? Math.round((score / examQuestions.length) * 100) : 0,
    subjects: [...subjectScores.values()].map((subject) => ({
      ...subject,
      percentage: Math.round((subject.correct / subject.total) * 100),
    })),
  }
}
