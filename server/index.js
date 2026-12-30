import 'dotenv/config'
import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import { MongoClient, ObjectId } from 'mongodb'
import { scoreAnswers } from '../shared/scoring.js'
import { questions as questionBank } from '../shared/questions.js'

const {
  MONGODB_URI,
  MONGODB_DB = 'prepwise',
  JWT_SECRET,
  PORT = '3001',
  NODE_ENV,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  FRONTEND_URL,
} = process.env
if (!MONGODB_URI) throw new Error('MONGODB_URI is required to start the API.')
if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.')

const mongoClient = new MongoClient(MONGODB_URI)
await mongoClient.connect()

const database = mongoClient.db(MONGODB_DB)
const users = database.collection('users')
const progress = database.collection('progress')
const payments = database.collection('payments')
const schoolCodes = new Set(['UNILAG', 'UI', 'OAU', 'UNN', 'UNIBEN', 'FUTA'])

await Promise.all([
  users.createIndex({ emailKey: 1 }, { unique: true }),
  users.createIndex({ usernameKey: 1 }, { unique: true }),
  progress.createIndex({ userId: 1, completedAt: 1 }),
  progress.createIndex({ completedAt: 1 }),
  progress.createIndex({ userId: 1, attemptId: 1 }, { unique: true }),
  payments.createIndex({ userId: 1, createdAt: -1 }),
  payments.createIndex({ status: 1, createdAt: -1 }),
])

const app = express()
const sessionCookieName = 'prepwise_session'
const adminCookieName = 'ameyconcept_admin'
const allowedFrontendUrl = (FRONTEND_URL || 'https://ameyconcept.vercel.app').replace(/\/$/, '')
const cookieOptions = {
  httpOnly: true,
  sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
  secure: NODE_ENV === 'production',
  path: '/',
}

app.use((request, response, next) => {
  const origin = request.headers.origin
  if (allowedFrontendUrl && origin === allowedFrontendUrl) {
    response.header('Access-Control-Allow-Origin', allowedFrontendUrl)
    response.header('Vary', 'Origin')
    response.header('Access-Control-Allow-Credentials', 'true')
    response.header('Access-Control-Allow-Headers', 'Content-Type')
    response.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  }
  if (request.method === 'OPTIONS') return response.sendStatus(204)
  return next()
})

app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_request, response) => response.json({ ok: true }))

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function getSessionToken(request) {
  const cookies = request.headers.cookie?.split(';') ?? []
  const sessionCookie = cookies.map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(`${sessionCookieName}=`))
  return sessionCookie ? decodeURIComponent(sessionCookie.slice(sessionCookieName.length + 1)) : null
}

function setSessionCookie(response, userId) {
  const token = jwt.sign({ sub: userId.toString() }, JWT_SECRET, { expiresIn: '7d' })
  response.cookie(sessionCookieName, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 })
}

function serializeUser(user) {
  return { id: user._id.toString(), username: user.username, email: user.email }
}

function serializeAccess(user) {
  const now = Date.now()
  const paidUntil = user.paidUntil ? new Date(user.paidUntil) : null
  return {
    trialAvailable: !user.trialUsedAt,
    trialUsedAt: user.trialUsedAt ?? null,
    paidUntil,
    access: !user.trialUsedAt || (paidUntil && paidUntil.getTime() > now),
  }
}

function getAdminToken(request) {
  const cookies = request.headers.cookie?.split(';') ?? []
  const cookie = cookies.map((entry) => entry.trim()).find((entry) => entry.startsWith(`${adminCookieName}=`))
  return cookie ? decodeURIComponent(cookie.slice(adminCookieName.length + 1)) : null
}

function requireAdmin(request, response, next) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return response.status(503).json({ error: 'The admin account is not configured.' })
  const token = getAdminToken(request)
  if (!token) return response.status(401).json({ error: 'Admin sign-in is required.' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    if (payload.role !== 'admin') throw new Error('Invalid role')
    request.admin = { email: payload.email }
    return next()
  } catch {
    return response.status(401).json({ error: 'Your admin session has expired.' })
  }
}

async function requireUser(request, response, next) {
  const token = getSessionToken(request)
  if (!token) return response.status(401).json({ error: 'Please sign in to continue.' })

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    if (typeof payload === 'string' || typeof payload.sub !== 'string' || !ObjectId.isValid(payload.sub)) {
      return response.status(401).json({ error: 'Your session is invalid. Please sign in again.' })
    }
    request.userId = new ObjectId(payload.sub)
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return response.status(401).json({ error: 'Your session has expired. Please sign in again.' })
    }
    return next(error)
  }

  return next()
}

function validateSignup(body) {
  const username = typeof body.username === 'string' ? body.username.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
    throw createHttpError(400, 'Username must be 3–30 characters and use letters, numbers, or underscores.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw createHttpError(400, 'Enter a valid email address.')
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw createHttpError(400, 'Password must be at least 8 characters and no more than 72 bytes.')
  }

  return { username, usernameKey: username.toLowerCase(), email, emailKey: email, password }
}

app.post('/api/auth/signup', async (request, response) => {
  const { username, usernameKey, email, emailKey, password } = validateSignup(request.body ?? {})
  const passwordHash = await bcrypt.hash(password, 12)
  const user = { username, usernameKey, email, emailKey, passwordHash, createdAt: new Date() }
  const { insertedId } = await users.insertOne(user)
  user._id = insertedId
  setSessionCookie(response, insertedId)
  return response.status(201).json({ user: serializeUser(user) })
})

app.post('/api/auth/login', async (request, response) => {
  const identifier = typeof request.body?.identifier === 'string' ? request.body.identifier.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (!identifier || !password) throw createHttpError(400, 'Enter your email or username and password.')

  const user = await users.findOne({ $or: [{ emailKey: identifier }, { usernameKey: identifier }] })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw createHttpError(401, 'Those sign-in details do not match an account.')
  }

  setSessionCookie(response, user._id)
  return response.json({ user: serializeUser(user) })
})

app.post('/api/auth/logout', (_request, response) => {
  response.clearCookie(sessionCookieName, cookieOptions)
  return response.json({ success: true })
})

app.get('/api/auth/me', requireUser, async (request, response) => {
  const user = await users.findOne({ _id: request.userId }, { projection: { username: 1, email: 1 } })
  if (!user) throw createHttpError(401, 'Your account could not be found. Please sign in again.')
  return response.json({ user: serializeUser(user) })
})

app.get('/api/access/status', requireUser, async (request, response) => {
  const user = await users.findOne({ _id: request.userId })
  if (!user) throw createHttpError(401, 'Your account could not be found.')
  const latestPayment = await payments.find({ userId: request.userId }).sort({ createdAt: -1 }).limit(1).next()
  return response.json({ access: serializeAccess(user), payment: latestPayment ? {
    id: latestPayment._id.toString(),
    plan: latestPayment.plan,
    amount: latestPayment.amount,
    status: latestPayment.status,
  } : null })
})

app.post('/api/access/trial', requireUser, async (request, response) => {
  const now = new Date()
  const result = await users.findOneAndUpdate(
    { _id: request.userId, trialUsedAt: { $exists: false } },
    { $set: { trialUsedAt: now } },
    { returnDocument: 'after' },
  )
  if (!result) {
    const user = await users.findOne({ _id: request.userId })
    return response.json({ access: serializeAccess(user), alreadyUsed: true })
  }
  return response.json({ access: serializeAccess(result), alreadyUsed: false })
})

app.post('/api/payments', requireUser, async (request, response) => {
  const plan = request.body?.plan
  if (!['daily', 'monthly'].includes(plan)) throw createHttpError(400, 'Choose a daily or monthly plan.')
  const user = await users.findOne({ _id: request.userId })
  if (!user) throw createHttpError(401, 'Your account could not be found.')
  const pending = await payments.findOne({ userId: request.userId, status: 'pending' })
  if (pending) throw createHttpError(409, 'You already have a payment waiting for confirmation.')
  const amount = plan === 'monthly' ? 5000 : 1000
  const payment = {
    userId: request.userId,
    email: user.email,
    plan,
    amount,
    accountNumber: '707071985',
    accountName: 'Amem',
    bank: 'Opay',
    status: 'pending',
    createdAt: new Date(),
  }
  const { insertedId } = await payments.insertOne(payment)
  return response.status(201).json({ payment: { id: insertedId.toString(), ...payment, userId: undefined, createdAt: payment.createdAt } })
})

app.post('/api/admin/login', async (request, response) => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw createHttpError(503, 'The admin account is not configured.')
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (email !== ADMIN_EMAIL.toLowerCase() || password !== ADMIN_PASSWORD) throw createHttpError(401, 'Incorrect admin sign-in details.')
  const token = jwt.sign({ role: 'admin', email }, JWT_SECRET, { expiresIn: '8h' })
  response.cookie(adminCookieName, token, { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 })
  return response.json({ success: true })
})

app.post('/api/admin/logout', (_request, response) => {
  response.clearCookie(adminCookieName, cookieOptions)
  return response.json({ success: true })
})

app.get('/api/admin/me', requireAdmin, (request, response) => response.json({ admin: request.admin }))

app.get('/api/admin/payments', requireAdmin, async (_request, response) => {
  const [allUsers, trialUsers, paidUsers, pendingPayments, allPayments] = await Promise.all([
    users.countDocuments(),
    users.countDocuments({ trialUsedAt: { $exists: true } }),
    users.countDocuments({ paidUntil: { $gt: new Date() } }),
    payments.countDocuments({ status: 'pending' }),
    payments.find().sort({ createdAt: -1 }).toArray(),
  ])
  return response.json({
    stats: { totalUsers: allUsers, trialUsers, paidUsers, pending: pendingPayments },
    payments: allPayments.map((payment) => ({
      id: payment._id.toString(),
      email: payment.email,
      plan: payment.plan,
      amount: payment.amount,
      status: payment.status,
      createdAt: payment.createdAt,
      confirmedAt: payment.confirmedAt,
      declinedAt: payment.declinedAt,
      expiresAt: payment.expiresAt,
    })),
  })
})

app.get('/api/admin/users', requireAdmin, async (_request, response) => {
  const allUsers = await users.find().sort({ createdAt: -1 }).toArray()
  return response.json({
    users: allUsers.map((user) => ({
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
      trialUsedAt: user.trialUsedAt ?? null,
      paidUntil: user.paidUntil ?? null,
    })),
  })
})

app.delete('/api/admin/users/:id', requireAdmin, async (request, response) => {
  if (!ObjectId.isValid(request.params.id)) throw createHttpError(400, 'Invalid user ID.')
  const userId = new ObjectId(request.params.id)
  const user = await users.findOne({ _id: userId })
  if (!user) throw createHttpError(404, 'This user could not be found.')
  await Promise.all([
    progress.deleteMany({ userId }),
    payments.deleteMany({ userId }),
    users.deleteOne({ _id: userId }),
  ])
  return response.json({ success: true })
})

app.post('/api/admin/payments/:id/confirm', requireAdmin, async (request, response) => {
  const payment = await payments.findOne({ _id: new ObjectId(request.params.id), status: 'pending' })
  if (!payment) throw createHttpError(404, 'This pending payment could not be found.')
  const paidUntil = new Date()
  paidUntil.setDate(paidUntil.getDate() + (payment.plan === 'monthly' ? 30 : 1))
  await payments.updateOne({ _id: payment._id }, { $set: { status: 'confirmed', confirmedAt: new Date(), expiresAt: paidUntil } })
  await users.updateOne({ _id: payment.userId }, { $set: { paidUntil } })
  return response.json({ success: true, expiresAt: paidUntil })
})

app.post('/api/admin/payments/:id/decline', requireAdmin, async (request, response) => {
  const result = await payments.updateOne(
    { _id: new ObjectId(request.params.id), status: 'pending' },
    { $set: { status: 'declined', declinedAt: new Date() } },
  )
  if (!result.matchedCount) throw createHttpError(404, 'This pending payment could not be found.')
  return response.json({ success: true })
})

app.delete('/api/admin/declined', requireAdmin, async (_request, response) => {
  const declined = await payments.find({ status: 'declined' }).project({ userId: 1 }).toArray()
  const userIds = [...new Set(declined.map((payment) => payment.userId.toString()))].map((id) => new ObjectId(id))
  const result = await payments.deleteMany({ status: 'declined' })
  if (userIds.length) {
    const removableUserIds = await users.find({
      _id: { $in: userIds },
      $or: [{ paidUntil: { $exists: false } }, { paidUntil: { $lte: new Date() } }],
    }).project({ _id: 1 }).toArray()
    const removableIds = removableUserIds.map((user) => user._id)
    await progress.deleteMany({ userId: { $in: removableIds } })
    await users.deleteMany({
      _id: { $in: removableIds },
    })
  }
  return response.json({ deletedPayments: result.deletedCount })
})

app.get('/api/progress', requireUser, async (request, response) => {
  const results = await progress.find({ userId: request.userId }).sort({ completedAt: 1, _id: 1 }).toArray()
  return response.json({
    results: results.map(({ _id, attemptId, school, score, total, percentage, subjects, completedAt }) => ({
      id: _id.toString(),
      attemptId,
      school,
      score,
      total,
      percentage,
      subjects,
      completedAt,
    })),
  })
})

app.post('/api/progress', requireUser, async (request, response) => {
  const { attemptId, school, answers, questionIds, questionSubjects, answerKeys, optionCounts } = request.body ?? {}
  if (typeof attemptId !== 'string' || !/^[0-9a-f-]{36}$/i.test(attemptId)) {
    throw createHttpError(400, 'A valid practice attempt ID is required.')
  }
  if (typeof school !== 'string' || !/^[A-Z0-9]{2,10}$/.test(school)) {
    throw createHttpError(400, 'A valid school abbreviation is required.')
  }
  if (!schoolCodes.has(school)) throw createHttpError(400, 'Choose one of the available practice schools.')
  if (!Array.isArray(questionIds) || questionIds.length !== 100 || new Set(questionIds).size !== 100) {
    throw createHttpError(400, 'A 100-question exam is required.')
  }
  const hasQuestionMetadata = Array.isArray(questionSubjects)
    && questionSubjects.length === questionIds.length
    && Array.isArray(answerKeys)
    && answerKeys.length === questionIds.length
    && Array.isArray(optionCounts)
    && optionCounts.length === questionIds.length
  const examQuestions = questionIds.map((id, index) => {
    const bankQuestion = questionBank.find((question) => question.id === id)
    if (bankQuestion) return bankQuestion
    if (!hasQuestionMetadata) return null
    const subject = questionSubjects[index]
    const answer = answerKeys[index]
    const optionCount = optionCounts[index]
    if (typeof subject !== 'string' || !subject || !Number.isInteger(answer) || answer < 0 || answer >= optionCount || !Number.isInteger(optionCount)) return null
    return { id, subject, answer, options: Array(optionCount) }
  })
  if (examQuestions.some((question) => !question)) throw createHttpError(400, 'One or more exam questions are invalid.')
  let calculatedScore
  try {
    calculatedScore = scoreAnswers(answers, examQuestions)
  } catch (error) {
    if (error instanceof RangeError) throw createHttpError(400, error.message)
    throw error
  }
  const record = {
    userId: request.userId,
    attemptId,
    school,
    ...calculatedScore,
    completedAt: new Date(),
  }
  const filter = { userId: request.userId, attemptId }
  await progress.updateOne(filter, { $setOnInsert: record }, { upsert: true })
  const savedRecord = await progress.findOne(filter)
  return response.status(201).json({
    result: {
      id: savedRecord._id.toString(),
      attemptId: savedRecord.attemptId,
      school: savedRecord.school,
      score: savedRecord.score,
      total: savedRecord.total,
      percentage: savedRecord.percentage,
      subjects: savedRecord.subjects,
      completedAt: savedRecord.completedAt,
    },
  })
})

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error)
  if (error.code === 11000) {
    if (error.keyPattern?.emailKey) return response.status(409).json({ error: 'That email is already registered.' })
    if (error.keyPattern?.usernameKey) return response.status(409).json({ error: 'That username is already in use.' })
    if (error.keyPattern?.attemptId) return response.status(409).json({ error: 'This practice attempt has already been saved.' })
  }
  if (error.status) return response.status(error.status).json({ error: error.message })
  if (error instanceof SyntaxError && 'body' in error) return response.status(400).json({ error: 'The request body must be valid JSON.' })
  console.error(error)
  return response.status(500).json({ error: 'The server could not complete the request.' })
})

const server = app.listen(Number(PORT), () => {
  console.log(`Prepwise API listening on port ${PORT}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(() => {
      mongoClient.close().finally(() => process.exit(0))
    })
  })
}
