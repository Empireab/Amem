import assert from 'node:assert/strict'
import test from 'node:test'
import { scoreAnswers } from '../shared/scoring.js'
import { questions } from '../shared/questions.js'

test('scores every question and groups correct answers by subject', () => {
  const selectedQuestions = [
    ...questions.filter((question) => question.subject === 'Use of English').slice(0, 2),
    ...questions.filter((question) => question.subject === 'Mathematics').slice(0, 2),
    ...questions.filter((question) => question.subject === 'Biology').slice(0, 2),
    ...questions.filter((question) => question.subject === 'Chemistry').slice(0, 2),
  ]
  const answers = Object.fromEntries(selectedQuestions.map((question, index) => [index, question.answer]))
  const result = scoreAnswers(answers, selectedQuestions)

  assert.equal(result.score, 8)
  assert.equal(result.total, 8)
  assert.equal(result.percentage, 100)
  assert.deepEqual(result.subjects.find((subject) => subject.subject === 'Use of English'), {
    subject: 'Use of English',
    correct: 2,
    total: 2,
    percentage: 100,
  })
})

test('counts unanswered questions as incorrect', () => {
  const selectedQuestions = questions.filter((question) => question.subject === 'Use of English').slice(0, 2)
  const result = scoreAnswers({ 0: selectedQuestions[0].answer }, selectedQuestions)

  assert.equal(result.score, 1)
  assert.equal(result.percentage, 50)
  assert.equal(result.subjects[0].correct, 1)
})

test('rejects answer indexes outside the available options', () => {
  assert.throws(() => scoreAnswers({ 0: 4 }, questions.slice(0, 8)), {
    name: 'RangeError',
    message: 'One or more answers are invalid.',
  })
})
