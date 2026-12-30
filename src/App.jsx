import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AuthPage from './AuthPage.jsx'
import AdminPanel from './AdminPanel.jsx'
import { apiRequest } from './api.js'
import ProgressDashboard from './ProgressDashboard.jsx'
import { makeExamQuestions } from '../shared/questions.js'
import './App.css'

const schools = [
  { name: 'University of Lagos', short: 'UNILAG', location: 'Akoka, Lagos', questions: '1,240', tone: 'blue', mark: 'U' },
  { name: 'University of Ibadan', short: 'UI', location: 'Ibadan, Oyo', questions: '980', tone: 'orange', mark: 'UI' },
  { name: 'Obafemi Awolowo University', short: 'OAU', location: 'Ile-Ife, Osun', questions: '1,105', tone: 'green', mark: 'OAU' },
  { name: 'University of Nigeria, Nsukka', short: 'UNN', location: 'Nsukka, Enugu', questions: '860', tone: 'purple', mark: 'UNN' },
  { name: 'University of Benin', short: 'UNIBEN', location: 'Benin City, Edo', questions: '925', tone: 'red', mark: 'U' },
  { name: 'Federal University of Technology, Akure', short: 'FUTA', location: 'Akure, Ondo', questions: '740', tone: 'teal', mark: 'F' },
]

const targetCourseGroups = [
  { label: 'College of Natural & Applied Sciences', options: ['B.Sc. Mathematics', 'B.Sc. Physics', 'B.Sc. Chemistry', 'B.Sc. Biology', 'B.Sc. Biochemistry', 'B.Sc. Microbiology', 'B.Sc. Computer Science', 'B.Sc. Statistics'] },
  { label: 'College of Engineering', options: ['B.Eng. Civil Engineering', 'B.Eng. Electrical/Electronic Engineering', 'B.Eng. Mechanical Engineering', 'B.Eng. Chemical Engineering', 'B.Eng. Petroleum Engineering'] },
  { label: 'College of Health Sciences', options: ['MBBS Medicine & Surgery', 'B.Sc. Nursing Science', 'B.Sc. Pharmacy', 'B.Sc. Medical Laboratory Science', 'B.Sc. Physiotherapy'] },
  { label: 'Arts / Humanities', options: ['B.Sc Broadcasting', 'B.Sc Film and Multimedia Studies', 'B.Sc Journalism and Media Studies B.Sc English Studies', 'B.Sc Fine Art and Design', 'B.Sc Foreign Languages and Literature', 'B.Sc History and Diplomatic Studies', 'B.Sc Linguistics and Communication Studies', 'B.Sc Music', 'B.Sc Religious and Cultural Studies', 'B.Sc Theater and Film Studies', 'B.Sc Civil Law'] },
  { label: 'Social Sciences', options: ['B.Sc Social Science', 'B.Sc Economics', 'B.Sc Community Service and Social Work', 'B.Sc Geography and Environmental Management', 'B.Sc Political Science and Administrative Studies', 'B.Sc Public Administration', 'B.Sc Physiology'] },
  { label: 'Management science', options: ['B.Sc Accounting', 'B.Sc Marketing', 'B.Sc Hospitality Management and Tourism', 'B.Sc Banking and Finance Management'] },
  { label: 'Other', options: ['Other Course'] },
]

const practiceSubjects = [
  { name: 'Mathematics', icon: '📐' },
  { name: 'Chemistry', icon: '🔬' },
  { name: 'Physics', icon: '⚡' },
  { name: 'Biology', icon: '🌿' },
  { name: 'English', icon: '📖' },
  { name: 'Economics', icon: '💰' },
  { name: 'CRS', icon: '✝️' },
  { name: 'Government', icon: '🏛️' },
  { name: 'Literature', icon: '📚' },
  { name: 'Commerce', icon: '🛒' },
]

const mockLeaders = [
  { name: 'Tomiwa A.', score: 94, tests: 4 },
  { name: 'Aisha M.', score: 91, tests: 7 },
  { name: 'Daniel O.', score: 89, tests: 3 },
  { name: 'Chinelo E.', score: 88, tests: 5 },
  { name: 'Emeka N.', score: 87, tests: 6 },
  { name: 'Fatima B.', score: 86, tests: 4 },
  { name: 'Tunde A.', score: 85, tests: 5 },
  { name: 'Mariam S.', score: 84, tests: 3 },
  { name: 'Kelechi U.', score: 83, tests: 6 },
  { name: 'Zainab O.', score: 82, tests: 5 },
  { name: 'David I.', score: 81, tests: 4 },
  { name: 'Adaeze C.', score: 80, tests: 7 },
  { name: 'Samuel K.', score: 79, tests: 3 },
  { name: 'Bolanle F.', score: 78, tests: 6 },
  { name: 'Ibrahim M.', score: 77, tests: 5 },
  { name: 'Ngozi P.', score: 76, tests: 4 },
  { name: 'Chidi O.', score: 75, tests: 3 },
  { name: 'Esther D.', score: 74, tests: 6 },
  { name: 'Yusuf A.', score: 73, tests: 5 },
  { name: 'Grace T.', score: 72, tests: 4 },
  { name: 'Peter J.', score: 71, tests: 3 },
  { name: 'Ruth W.', score: 70, tests: 5 },
  { name: 'Nneka O.', score: 68, tests: 2 },
]

function Icon({ name, size = 20, className = '' }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M9 21v-7h6v7" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /><path d="M8 7h8M8 11h7" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /><path d="M15 9h4v4" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    play: <><path d="m8 5 12 7-12 7z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14z" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    cap: <><path d="m2 10 10-5 10 5-10 5z" /><path d="M6 12v5c4 3 8 3 12 0v-5" /><path d="M22 10v6" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  }

  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function getInitials(name) {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

function calculateExpression(expression) {
  const tokens = expression.match(/(?:\d+(?:\.\d*)?)|[+\-*/]/g)
  if (!tokens || tokens.join('') !== expression.replace(/\s/g, '')) return 'Error'
  const values = [Number(tokens[0])]
  const operators = []
  for (let index = 1; index < tokens.length; index += 2) {
    const operator = tokens[index]
    const value = Number(tokens[index + 1])
    if (operator === '*' || operator === '/') {
      const previous = values.pop()
      values.push(operator === '*' ? previous * value : previous / value)
    } else {
      operators.push(operator)
      values.push(value)
    }
  }
  let result = values[0]
  operators.forEach((operator, index) => {
    result = operator === '+' ? result + values[index + 1] : result - values[index + 1]
  })
  return Number.isFinite(result) ? String(Number(result.toFixed(8))) : 'Error'
}

function App() {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All schools')
  const [showAllSchools, setShowAllSchools] = useState(false)
  const [showAllLeaders, setShowAllLeaders] = useState(false)
  const [selectedSubjects, setSelectedSubjects] = useState(['Use of English'])
  const [registrationSubjects, setRegistrationSubjects] = useState([])
  const [targetCourse, setTargetCourse] = useState('B.Eng. Civil Engineering')
  const [practiceView, setPracticeView] = useState(null)
  const [examQuestions, setExamQuestions] = useState([])
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const [calculatorValue, setCalculatorValue] = useState('0')
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false)
  const [pathname, setPathname] = useState(window.location.pathname)
  const [selectedSchool, setSelectedSchool] = useState(null)
  const [examStarted, setExamStarted] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [secondsLeft, setSecondsLeft] = useState(90 * 60)
  const [showResults, setShowResults] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [progressResults, setProgressResults] = useState([])
  const [progressLoadedFor, setProgressLoadedFor] = useState(null)
  const [progressError, setProgressError] = useState('')
  const [today, setToday] = useState(() => new Date())
  const [pendingPractice, setPendingPractice] = useState(null)
  const sidebarRef = useRef(null)
  const mobileMenuButtonRef = useRef(null)
  const [attemptId, setAttemptId] = useState('')
  const [savedResult, setSavedResult] = useState(null)
  const [scoreSaveError, setScoreSaveError] = useState('')
  const [isSavingScore, setIsSavingScore] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [paymentPlan, setPaymentPlan] = useState('monthly')
  const [paymentState, setPaymentState] = useState(null)
  const [paymentError, setPaymentError] = useState('')
  const [paymentSubmitting, setPaymentSubmitting] = useState(false)
  const [accessStatus, setAccessStatus] = useState(null)

  const navigate = useCallback((path) => {
    window.history.pushState({}, '', path)
    setPathname(window.location.pathname)
    if (path.includes('#')) {
      const targetId = path.slice(path.indexOf('#') + 1)
      window.setTimeout(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' }), 0)
    } else {
      window.scrollTo(0, 0)
    }
  }, [])

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnOutsideClick = (event) => {
      if (!sidebarRef.current?.contains(event.target) && !mobileMenuButtonRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [menuOpen])

  useEffect(() => {
    let isActive = true
    apiRequest('/auth/me')
      .then(({ user }) => {
        if (isActive) setCurrentUser(user)
      })
      .catch((error) => {
        if (isActive && error.status !== 401) setSessionError(error.message)
      })
      .finally(() => {
        if (isActive) setAuthLoading(false)
      })
    return () => { isActive = false }
  }, [])

  useEffect(() => {
    if (!currentUser) return undefined
    let isActive = true
    apiRequest('/access/status')
      .then((result) => {
        if (isActive) setAccessStatus(result)
      })
      .catch((error) => {
        if (isActive) setSessionError(error.message)
      })
    apiRequest('/progress')
      .then(({ results }) => {
        if (isActive) {
          setProgressResults(results)
          setProgressError('')
          setProgressLoadedFor(currentUser.id)
        }
      })
      .catch((error) => {
        if (isActive) {
          setProgressError(error.message)
          setProgressLoadedFor(currentUser.id)
        }
      })
    return () => { isActive = false }
  }, [currentUser])

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const filteredSchools = schools.filter((school) => {
    const matchesQuery = `${school.name} ${school.short} ${school.location}`.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = activeFilter === 'All schools' || (activeFilter === 'Popular' && ['UNILAG', 'UI', 'OAU'].includes(school.short)) || (activeFilter === 'Universities' && true)
    return matchesQuery && matchesFilter
  })

  const beginPractice = (school, examSubjectNames = selectedSubjects) => {
    setSelectedSchool(school)
    setExamStarted(false)
    setQuestionIndex(0)
    setAnswers({})
    setSecondsLeft(30 * 60)
    setExamQuestions(makeExamQuestions(examSubjectNames))
    setShowResults(false)
    setAttemptId(window.crypto.randomUUID())
    setSavedResult(null)
    setScoreSaveError('')
    setIsSavingScore(false)
  }

  const beginTrialExam = async () => {
    if (examQuestions.length !== 100 || !examQuestions[0]) {
      setSessionError('Please choose your subjects before beginning the exam.')
      return
    }
    try {
      const result = await apiRequest('/access/status')
      if (result.access.trialAvailable) {
        await apiRequest('/access/trial', { method: 'POST' })
      } else if (!result.access.access) {
        setPracticeView(null)
        setPaymentState(result.payment)
        setPaymentModalOpen(true)
        return
      }
      setExamStarted(true)
      setSecondsLeft(30 * 60)
      setPracticeView('exam')
    } catch (error) {
      setSessionError(error instanceof Error ? error.message : 'We could not start the exam.')
    }
  }

  const openSchoolPicker = () => {
    startPractice(schools[0])
  }

  const startPractice = (school = schools[0]) => {
    if (authLoading) return
    if (!currentUser) {
      setPendingPractice(school)
      navigate('/signup')
      return
    }
    setSelectedSubjects(['Use of English'])
    void (async () => {
      try {
        const result = await apiRequest('/access/status')
        if (result.access.trialAvailable) {
          setSelectedSchool(school)
          setSelectedSubjects([])
          setRegistrationSubjects([])
          setTargetCourse('B.Eng. Civil Engineering')
          setPracticeView('setup')
          return
        }
        if (result.access.access) {
          setSelectedSchool(school)
          setSelectedSubjects([])
          setRegistrationSubjects([])
          setTargetCourse('B.Eng. Civil Engineering')
          setPracticeView('setup')
          return
        }
        setPendingPractice(school)
        setPaymentState(result.payment)
        setPaymentError(result.payment?.status === 'declined' ? 'Your previous payment was declined. Please make a new payment.' : '')
        setPaymentModalOpen(true)
      } catch (error) {
        setSessionError(error instanceof Error ? error.message : 'We could not verify access.')
      }
    })()
  }

  const closePractice = () => {
    setSelectedSchool(null)
    setExamStarted(false)
    setShowResults(false)
    setSavedResult(null)
    setPracticeView(null)
  }

  const retakePractice = async () => {
    try {
      const result = await apiRequest('/access/status')
      if (result.access.access) {
        beginPractice(selectedSchool, selectedSubjects)
        setExamStarted(true)
        setSecondsLeft(30 * 60)
        setPracticeView('exam')
        return
      }
      setPendingPractice(selectedSchool)
      setPaymentState(result.payment)
      setPaymentError('')
      setPracticeView(null)
      setPaymentModalOpen(true)
    } catch (error) {
      setSessionError(error instanceof Error ? error.message : 'We could not verify your access.')
    }
  }

  const toggleRegistrationSubject = (subject) => {
    setRegistrationSubjects((current) => {
      if (current.includes(subject)) return current.filter((entry) => entry !== subject)
      if (current.length >= 5) return current
      return [...current, subject]
    })
  }

  const proceedToInstructions = () => {
    if (!targetCourse || registrationSubjects.length < 2 || registrationSubjects.length > 5) return
    const examSubjects = registrationSubjects.map((subject) => subject === 'English' ? 'Use of English' : subject)
    setSelectedSubjects(examSubjects)
    beginPractice(selectedSchool, examSubjects)
    setPracticeView('instructions')
  }

  const requestSubmit = () => setSubmitConfirmOpen(true)

  const confirmSubmit = () => {
    setSubmitConfirmOpen(false)
    void completePractice()
  }

  const calculatorPress = (key) => {
    if (key === 'C') setCalculatorValue('0')
    else if (key === '=') setCalculatorValue((value) => calculateExpression(value))
    else setCalculatorValue((value) => (value === '0' || value === 'Error' ? key : `${value}${key}`))
  }

  const handleAuthenticated = (user) => {
    setCurrentUser(user)
    setSessionError('')
    setProgressResults([])
    setProgressLoadedFor(null)
    navigate('/')
    if (pendingPractice) {
      startPractice(pendingPractice)
      setPendingPractice(null)
    }
  }

  const openPaymentSetup = () => {
    if (!currentUser) {
      navigate('/signup')
      return
    }
    setPaymentError('')
    setPaymentState(accessStatus?.payment ?? null)
    setPaymentModalOpen(true)
  }

  const submitPayment = async () => {
    setPaymentSubmitting(true)
    setPaymentError('')
    try {
      const result = await apiRequest('/payments', { method: 'POST', body: JSON.stringify({ plan: paymentPlan }) })
      setPaymentState(result.payment)
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'We could not submit your payment.')
    } finally {
      setPaymentSubmitting(false)
    }
  }

  useEffect(() => {
    if (!paymentModalOpen || paymentState?.status !== 'pending') return undefined
    const timer = window.setInterval(() => {
      apiRequest('/access/status')
        .then((result) => {
          setPaymentState(result.payment)
          if (result.payment?.status === 'declined') setPaymentError('Your payment was declined. Please make a new payment.')
          if (result.access.access) {
            setPaymentModalOpen(false)
            if (pendingPractice) {
              setSelectedSchool(pendingPractice)
              setSelectedSubjects([])
              setRegistrationSubjects([])
              setPracticeView('setup')
              setPendingPractice(null)
            }
          }
        })
        .catch(() => {})
    }, 3000)
    return () => window.clearInterval(timer)
  }, [paymentModalOpen, paymentState?.status, pendingPractice])

  const completePractice = useCallback(async () => {
    if (!currentUser || !selectedSchool || !attemptId || !examQuestions.length || isSavingScore || savedResult) return
    setIsSavingScore(true)
    setScoreSaveError('')
    try {
      const { result } = await apiRequest('/progress', {
        method: 'POST',
        body: JSON.stringify({
          attemptId,
          school: selectedSchool.short,
          answers,
          questionIds: examQuestions.map((question) => question.id),
          questionSubjects: examQuestions.map((question) => question.subject),
          answerKeys: examQuestions.map((question) => question.answer),
          optionCounts: examQuestions.map((question) => question.options.length),
        }),
      })
      setSavedResult(result)
      setProgressResults((previous) => {
        if (previous.some((entry) => entry.attemptId === result.attemptId)) return previous
        return [...previous, result].sort((left, right) => new Date(left.completedAt) - new Date(right.completedAt))
      })
      setProgressLoadedFor(currentUser.id)
      setShowResults(true)
    } catch (error) {
      setScoreSaveError(error instanceof Error ? error.message : 'We could not save this result. Please try again.')
    } finally {
      setIsSavingScore(false)
    }
  }, [answers, attemptId, currentUser, examQuestions, isSavingScore, savedResult, selectedSchool])

  useEffect(() => {
    if (!examStarted || showResults || isSavingScore || secondsLeft <= 0) return undefined
    const timer = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0)
        void completePractice()
        return
      }
      setSecondsLeft((previous) => previous - 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [completePractice, examStarted, isSavingScore, secondsLeft, showResults])

  const handleSignOut = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      setCurrentUser(null)
      setProgressResults([])
      setProgressLoadedFor(null)
      setProfileMenuOpen(false)
      closePractice()
      navigate('/')
    } catch (error) {
      setSessionError(error instanceof Error ? error.message : 'We could not sign you out.')
    }
  }

  const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  const score = savedResult?.score ?? examQuestions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0)
  const todayLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(today)
  const visibleSchools = showAllSchools ? filteredSchools : filteredSchools.slice(0, 3)
  const visibleLeaders = mockLeaders.slice(0, showAllLeaders ? 23 : 3)
  const isProgressLoading = Boolean(currentUser && progressLoadedFor !== currentUser.id)
  const progressStats = useMemo(() => {
    const totalQuestions = progressResults.reduce((total, result) => total + result.total, 0)
    const totalCorrect = progressResults.reduce((total, result) => total + result.score, 0)
    const latest = progressResults.at(-1)
    const previous = progressResults.at(-2)
    return {
      tests: progressResults.length,
      percentage: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
      trend: latest && previous ? latest.percentage - previous.percentage : null,
    }
  }, [progressResults])

  if (new URLSearchParams(window.location.search).get('admin') === 'true') return <AdminPanel />
  if (authLoading) return <main className="auth-loading">Loading your AmeyConcept account…</main>
  if ((pathname === '/login' || pathname === '/signup') && !currentUser) {
    return <AuthPage mode={pathname.slice(1)} onNavigate={navigate} onAuthenticated={handleAuthenticated} />
  }
  if (!currentUser && pathname === '/progress') {
    return <AuthPage mode="login" onNavigate={navigate} onAuthenticated={handleAuthenticated} />
  }

  if (practiceView === 'setup' && selectedSchool) {
    return (
      <main className="practice-page">
        <section className="practice-page-card practice-registration">
          <button className="practice-back" onClick={closePractice}>← Back to Home</button>
          <div className="practice-page-heading">
            <span className="section-overline">UNIport POST-UTME PRACTICE</span>
            <h1>Set up your practice test</h1>
            <p>Choose your university, target course, and 2–5 subjects.</p>
          </div>
          <div className="practice-form-field">
            <label htmlFor="practice-registration-university">University *</label>
            <select id="practice-registration-university" value={selectedSchool.short} onChange={(event) => setSelectedSchool(school => schools.find((entry) => entry.short === event.target.value) ?? school)}>
              {schools.map((school) => <option key={school.short} value={school.short}>{school.name} ({school.short})</option>)}
            </select>
          </div>
          <div className="practice-form-field">
            <label htmlFor="practice-target-course">Target Course *</label>
            <select id="practice-target-course" value={targetCourse} onChange={(event) => setTargetCourse(event.target.value)}>
              {targetCourseGroups.map((group) => <optgroup key={group.label} label={group.label}>{group.options.map((course) => <option key={course} value={course}>{course}</option>)}</optgroup>)}
            </select>
          </div>
          <div className="practice-form-field">
            <div className="practice-field-title"><span>Subjects *</span><small>(choose 2–5)</small></div>
            <div className="practice-subject-grid">
              {practiceSubjects.map((subject) => (
                <button key={subject.name} className={registrationSubjects.includes(subject.name) ? 'selected' : ''} onClick={() => toggleRegistrationSubject(subject.name)}>
                  <span>{subject.icon}</span>{subject.name}
                </button>
              ))}
            </div>
            <p className="practice-selection-count">{registrationSubjects.length} of 5 subjects selected</p>
          </div>
          <button className="primary-button practice-primary" disabled={!targetCourse || registrationSubjects.length < 2} onClick={proceedToInstructions}>Proceed to Instructions →</button>
        </section>
      </main>
    )
  }

  if (practiceView === 'instructions' && selectedSchool) {
    return (
      <main className="practice-page">
        <section className="practice-page-card instructions-page">
          <div className="practice-page-heading">
            <span className="section-overline">POST-UTME CBT SIMULATOR</span>
            <h1>Exam Instructions</h1>
            <p>Read these rules before starting your UniPort Post UTME practice test.</p>
          </div>
          <div className="instructions-summary">
            <p><strong>Student:</strong> {currentUser.username}</p>
            <p><strong>Course:</strong> {targetCourse}</p>
            <p><strong>Subjects:</strong> {registrationSubjects.join(', ')}</p>
          </div>
          <div className="instructions-list">
            {[
              ['Timed exam', 'Complete the practice test in 30 minutes with real Post UTME-style questions.'],
              ['Question format', 'Answer every question carefully. Mark only one option for each item.'],
              ['Stay focused', 'Use a quiet space and keep your phone away while practicing.'],
              ['Review answers', 'After finishing, review your score and subject breakdown to improve.'],
            ].map(([title, copy], index) => (
              <div className="instruction-item" key={title}><span>{index + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></div>
            ))}
          </div>
          <div className="practice-page-actions">
            <p className="practice-trial-note">You get one free trial exam. After using it, payment is required to continue.</p>
            <button className="primary-button" onClick={beginTrialExam}>Start Exam</button>
            <button className="practice-secondary" onClick={closePractice}>← Back to Home</button>
          </div>
        </section>
      </main>
    )
  }

  if (practiceView === 'exam' && selectedSchool) {
    return (
      <main className="practice-exam-page">
        <section className={`exam-modal practice-exam-card ${examStarted ? 'exam-modal-live' : ''}`}>
          {showResults ? <div className="results-screen review-results-screen">
            <div className="results-check"><Icon name="check" size={28} /></div><span className="section-overline">PRACTICE COMPLETE</span>
            <h2>Nice work, {currentUser.username}!</h2><p>Every question is a step closer to your goal.</p>
            <div className="results-score"><strong>{Math.round((score / examQuestions.length) * 100)}<small>%</small></strong><span>{score} of {examQuestions.length} answers correct</span></div>
            <div className="results-review-list">
              {examQuestions.map((question, index) => {
                const answeredCorrectly = answers[index] === question.answer
                const wasSkipped = answers[index] === undefined
                return (
                  <article className={`result-review-item ${answeredCorrectly ? 'review-correct' : 'review-wrong'}`} key={question.id}>
                    <div className="result-review-heading">
                      <strong>Question {index + 1}</strong>
                      <span>{answeredCorrectly ? 'Correct' : wasSkipped ? 'Skipped' : 'Wrong'}</span>
                    </div>
                    <p className="result-question-text">{question.text}</p>
                    <p><strong>Your answer:</strong> {wasSkipped ? 'Not answered' : `${String.fromCharCode(65 + answers[index])}. ${question.options[answers[index]]}`}</p>
                    <p><strong>Correct answer:</strong> {`${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`}</p>
                    <p className="result-explanation"><strong>Explanation:</strong> {question.explanation}</p>
                  </article>
                )
              })}
            </div>
            <div className="results-actions"><button className="primary-button" onClick={retakePractice}>Retake Exam</button><button className="practice-secondary" onClick={closePractice}>Back to Dashboard</button></div>
          </div> :                     <div className="question-screen reference-question-screen">
            <button className="calculator-toggle" onClick={() => setCalculatorOpen((open) => !open)} aria-label="Toggle calculator">Calculator</button>
            {calculatorOpen && <div className="calculator-panel" aria-label="Calculator">
              <div className="calculator-display">{calculatorValue}</div>
              <div className="calculator-grid">{['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'].map((key) => <button key={key} onClick={() => calculatorPress(key)}>{key}</button>)}</div>
            </div>}
            <div className="reference-exam-top">
              <div className={`reference-status ${answers[questionIndex] !== undefined ? 'answered' : 'unanswered'}`}>{answers[questionIndex] !== undefined ? 'Answered' : 'Not answered'}</div>
              <span>Answered {Object.keys(answers).length}/{examQuestions.length}</span>
              <span>Q {questionIndex + 1}/{examQuestions.length}</span>
              <strong className={secondsLeft < 60 ? 'timer-warning' : ''}>{formatTime(secondsLeft)}</strong>
            </div>
            <div className="reference-exam-layout">
              <aside className="reference-exam-sidebar">
                <div className="reference-timer-panel"><strong>{formatTime(secondsLeft)}</strong><span>Time remaining</span></div>
                <div className="reference-progress-panel">
                  <strong>Question {questionIndex + 1}</strong><span>of {examQuestions.length}</span>
                  <div><i style={{ width: `${((questionIndex + 1) / examQuestions.length) * 100}%` }} /></div>
                  <small>{Object.keys(answers).length} answered</small>
                </div>
              </aside>
              <div className="reference-question-content">
                <div className="reference-question-heading"><h2>{examQuestions[questionIndex].text}</h2></div>
                <div className="reference-options">{examQuestions[questionIndex].options.map((option, index) => (
                  <label key={option} className={`reference-option ${answers[questionIndex] === index ? 'selected' : ''}`}>
                    <input type="radio" name={`answer-${questionIndex}`} checked={answers[questionIndex] === index} onChange={() => setAnswers({ ...answers, [questionIndex]: index })} />
                    <span>{String.fromCharCode(65 + index)}.</span><span>{option}</span>
                  </label>
                ))}</div>
                <div className="reference-question-actions">
                  <button className="previous-button" disabled={questionIndex === 0} onClick={() => setQuestionIndex(questionIndex - 1)}>← Previous</button>
                  <button className="next-button" disabled={questionIndex === examQuestions.length - 1} onClick={() => setQuestionIndex(questionIndex + 1)}>Next →</button>
                </div>
              </div>
            </div>
            <div className="reference-exam-bottom">
              <div><strong>{Object.keys(answers).length}/{examQuestions.length} answered</strong><span>Ready to submit when complete</span></div>
              <button className="submit-button" disabled={isSavingScore} onClick={requestSubmit}>{isSavingScore ? 'Saving…' : 'Submit Exam'} <Icon name="check" size={15} /></button>
            </div>
            {scoreSaveError && <p className="score-save-error" role="alert">{scoreSaveError} Your answers are still here; retry to save this result.</p>}
          </div>}
        </section>
        {submitConfirmOpen && <div className="modal-backdrop practice-submit-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSubmitConfirmOpen(false) }}>
          <section className="exam-modal submit-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="practice-submit-confirm-title">
            <div className="submit-confirm-content">
              <span className="section-overline">SUBMIT PRACTICE TEST</span>
              <h2 id="practice-submit-confirm-title">{Object.keys(answers).length}/{examQuestions.length} answered</h2>
              <p>You can submit at any time. Unanswered questions will be marked incorrect.</p>
              <div className="submit-confirm-actions"><button onClick={() => setSubmitConfirmOpen(false)}>Continue answering</button><button className="primary-button" onClick={confirmSubmit}>Submit now</button></div>
            </div>
          </section>
        </div>}
      </main>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="AmeyConcept home">
          <span className="brand-mark"><Icon name="cap" size={21} /></span>
          <span>AmeyConcept<span className="brand-dot">.</span></span>
        </a>
        <label className="global-search">
          <Icon name="search" size={18} />
          <input aria-label="Search schools and subjects" placeholder="Search schools, subjects..." value={query} onChange={(event) => setQuery(event.target.value)} />
          <kbd>⌘ K</kbd>
        </label>
        <div className="top-actions">
          {currentUser ? <div className="profile-menu">
            <button className="profile-button" aria-expanded={profileMenuOpen} aria-haspopup="menu" onClick={() => setProfileMenuOpen(!profileMenuOpen)}><span className="profile-avatar">{currentUser.username.slice(0, 2).toUpperCase()}</span><span className="profile-name">{currentUser.username}</span><span className="profile-caret">⌄</span></button>
            {profileMenuOpen && <div className="profile-dropdown" role="menu"><button role="menuitem" onClick={() => { setProfileMenuOpen(false); navigate('/#progress') }}>My progress</button><button role="menuitem" onClick={handleSignOut}>Sign out</button></div>}
          </div> : <div className="auth-actions"><button className="sign-in-button" onClick={() => navigate('/login')}>Sign in</button><button className="sign-up-button" onClick={() => navigate('/signup')}>Sign up</button></div>}
          <button ref={mobileMenuButtonRef} className="mobile-menu icon-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="main-sidebar" onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
        </div>
      </header>

      <aside id="main-sidebar" ref={sidebarRef} className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="nav-caption">MENU</div>
        <nav className="side-nav" aria-label="Main navigation" onClick={() => setMenuOpen(false)}>
          <a className="nav-item" href="#top"><Icon name="home" /><span>Overview</span></a>
          <a className="nav-item active" href="#practice"><Icon name="book" /><span>CBT practice</span><span className="nav-badge">4</span></a>
          <a className="nav-item" href={currentUser ? '#progress' : '/login'} onClick={(event) => { if (!currentUser) { event.preventDefault(); navigate('/login') } }}><Icon name="chart" /><span>My progress</span></a>
          <a className="nav-item" href="#study-group"><Icon name="users" /><span>Study groups</span></a>
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-tip">
          <div className="tip-icon"><Icon name="spark" size={19} /></div>
          <strong>Keep your streak alive!</strong>
          <p>You're one practice session away from a 5-day streak.</p>
          <a href="#practice" onClick={() => setMenuOpen(false)}>Practice now <Icon name="arrow" size={15} /></a>
          <div className="streak-dots" aria-label="Four out of five days complete">
            {[true, true, true, true, false].map((complete, index) => <span className={complete ? 'complete' : ''} key={index}>{complete ? <Icon name="check" size={12} /> : index + 1}</span>)}
          </div>
        </div>
        <div className="sidebar-bottom"><span className="online-dot" /> All systems operational</div>
      </aside>

      <main id="top" className="main-content">
        <div className="welcome-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR EXAM JOURNEY</div>
            <h1>{currentUser ? `Hello, ${currentUser.username}` : 'Your next big result starts here'} <span className="wave">✦</span></h1>
            <p className="welcome-subtitle">Ready to get one step closer to your dream school?</p>
          </div>
          <div className="date-chip"><Icon name="clock" size={16} /> {todayLabel}</div>
        </div>
        {sessionError && <p className="session-error" role="alert">{sessionError}</p>}

        <section className="hero-banner">
          <div className="hero-copy">
            <div className="hero-label"><span className="hero-label-dot" /> POST-UTME 2026</div>
            <h2>Your next chapter<br />starts with practice.</h2>
            <p>Real past questions. Timed CBT simulations. The confidence to walk into any exam hall ready.</p>
            <button className="primary-button" onClick={openSchoolPicker}><Icon name="play" size={16} /> Start a practice test <Icon name="arrow" size={16} /></button>
            <div className="hero-meta"><span><Icon name="check" size={14} /> {currentUser ? 'Results saved to your account' : 'Sign in to start a test'}</span><span><Icon name="clock" size={14} /> 15-min quick test</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-book"><div className="book-page"><span /><span /><span /><span /></div><div className="book-spine" /></div>
            <div className="art-pencil" />
            <div className="floating-score"><span className="score-star">✦</span><div><strong>92%</strong><small>Practice score</small></div><span className="score-trend">↗</span></div>
            <div className="floating-check"><Icon name="check" size={17} /></div>
            <div className="art-sparkle sparkle-a">✦</div><div className="art-sparkle sparkle-b">✧</div>
          </div>
          <div className="hero-decoration" />
        </section>

        {currentUser && <section className="access-payment-card" aria-label="AmeyConcept access plans">
          <div>
            <span className="section-overline">AMEYCONCEPT ACCESS</span>
            <h2>{accessStatus?.access?.access ? 'Choose your access plan' : 'Keep preparing without interruption'}</h2>
            <p>{accessStatus?.access?.trialAvailable ? 'Your one-time trial is available. Start practising now, or submit a payment plan for uninterrupted access.' : 'Select daily or monthly access and submit your payment for confirmation.'}</p>
          </div>
          <div className="access-plan-summary">
            <button className={paymentPlan === 'daily' ? 'selected' : ''} onClick={() => setPaymentPlan('daily')}><strong>Daily</strong><span>₦1,000</span><small>24 hours</small></button>
            <button className={paymentPlan === 'monthly' ? 'selected' : ''} onClick={() => setPaymentPlan('monthly')}><strong>Monthly</strong><span>₦5,000</span><small>30 days</small></button>
          </div>
          <button className="primary-button access-payment-button" onClick={openPaymentSetup}>View payment setup <Icon name="arrow" size={16} /></button>
        </section>}

        <section className="stats-grid" aria-label="Your practice statistics">
          <article className="stat-card"><div className="stat-icon stat-purple"><Icon name="book" size={19} /></div><div className="stat-text"><span>Tests completed</span><strong>{isProgressLoading ? '…' : progressStats.tests} <small>tests</small></strong><em className="stat-neutral">{progressStats.tests ? 'Saved to your account' : 'Start with your first test'}</em></div><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></article>
          <article className="stat-card"><div className="stat-icon stat-green"><Icon name="chart" size={19} /></div><div className="stat-text"><span>Overall score</span><strong>{isProgressLoading ? '…' : progressStats.percentage}<small>%</small></strong><em className="stat-neutral">Across all completed tests</em></div><div className="stat-ring"><span>{progressStats.tests ? `${progressStats.percentage}%` : '—'}</span></div></article>
          <article className="stat-card"><div className="stat-icon stat-orange"><Icon name="chart" size={19} /></div><div className="stat-text"><span>Score trend</span><strong>{progressStats.trend === null ? '—' : `${progressStats.trend > 0 ? '+' : ''}${progressStats.trend}`} <small>{progressStats.trend === null ? '' : 'pts'}</small></strong><em className={progressStats.trend >= 0 && progressStats.trend !== null ? 'stat-positive' : 'stat-neutral'}>{progressStats.trend === null ? 'Complete two tests to compare' : progressStats.trend > 0 ? 'Improving since last test' : progressStats.trend < 0 ? 'Below your previous score' : 'Same as your last score'}</em></div><div className="stat-sparkline"><svg viewBox="0 0 70 32" aria-hidden="true"><path d="M2 26 13 18 23 22 34 10 45 15 55 5 68 9" /></svg></div></article>
        </section>

        <div className="content-grid">
          <section className="practice-section" id="practice">
            <div className="section-heading">
              <div><div className="section-overline">FIND YOUR EXAM</div><h2>Practice by university</h2><p>Get familiar with the questions that matter.</p></div>
              <a className="text-link" href="#practice">Browse all <Icon name="arrow" size={16} /></a>
            </div>
            <div className="filter-row">
              {['All schools', 'Popular', 'Universities'].map((filter) => <button key={filter} className={`filter-pill ${activeFilter === filter ? 'selected' : ''}`} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
              <span className="results-count">{filteredSchools.length} schools</span>
            </div>
            <div className="school-grid">
              {visibleSchools.map((school) => (
                <article className="school-card" key={school.short}>
                  <div className={`school-mark mark-${school.tone}`}>{school.mark}</div>
                  <div className="school-card-main"><div className="school-card-top"><span className="school-tag">{school.short}</span><button className="card-more" aria-label={`More about ${school.name}`}>···</button></div><h3>{school.name}</h3><p>{school.location}</p><div className="school-card-footer"><span><Icon name="book" size={14} /> {school.questions} questions</span><button aria-label={`Start ${school.short} practice`} onClick={() => startPractice(school)}><Icon name="arrow" size={17} /></button></div></div>
                </article>
              ))}
              {filteredSchools.length === 0 && <div className="empty-state"><Icon name="search" size={22} /><strong>No schools found</strong><span>Try another school name or abbreviation.</span></div>}
            </div>
            {filteredSchools.length > 3 && <div className="all-schools-link"><button onClick={() => setShowAllSchools(!showAllSchools)}>{showAllSchools ? 'Show fewer universities' : 'Show all universities'} <Icon name="arrow" size={15} /></button></div>}
          </section>

          <aside className="right-column">
            <section className="panel leaderboard-panel">
              <div className="panel-heading"><div><span className="panel-icon"><Icon name="chart" size={17} /></span><h2>Top performers</h2></div><span className="leaderboard-period">Sample data</span></div>
              <p className="panel-description">Example scores · not real users</p>
              <div className="leader-list">{visibleLeaders.map((leader, index) => {
                const tones = ['avatar-blue', 'avatar-gold', 'avatar-pink']
                return <div className="leader-row" key={leader.name}><span className={`leader-rank rank-${index + 1}`}>{String(index + 1).padStart(2, '0')}</span><span className={`leader-avatar ${tones[index % tones.length]}`}>{getInitials(leader.name)}</span><div className="leader-info"><strong>{leader.name}</strong><span>{leader.tests} practice {leader.tests === 1 ? 'test' : 'tests'}</span></div><strong className="leader-score">{leader.score}%</strong></div>
              })}</div>
              <button className="leaderboard-link" onClick={() => setShowAllLeaders(!showAllLeaders)}>{showAllLeaders ? 'Show top 3' : 'View 20 more learners'} <Icon name="arrow" size={15} /></button>
            </section>
            <section className="panel focus-panel">
              <div className="focus-top"><div><span className="section-overline">YOUR NEXT STEP</span><h2>Today's focus</h2></div><span className="focus-flower">✳</span></div>
              <div className="focus-subject"><span className="subject-icon">∑</span><div><strong>Mathematics</strong><span>Quadratic equations</span></div><span className="subject-time">20 min</span></div>
              <div className="focus-progress"><span /></div><div className="focus-progress-label"><span>Weekly study goal</span><strong>4 / 5 hours</strong></div>
              <button className="focus-button" onClick={() => startPractice(schools[0])}>Continue learning <Icon name="arrow" size={15} /></button>
            </section>
            <section className="quote-card" id="study-group"><div className="quote-mark">“</div><p>Small progress each day adds up to big results.</p><span>Keep showing up. You’ve got this.</span><div className="quote-decoration">✳</div></section>
          </aside>
        </div>
        {currentUser && <ProgressDashboard results={progressResults} isLoading={isProgressLoading} error={progressError} />}
        <footer className="page-footer"><span>Made for your next big thing <span className="footer-heart">♥</span></span><span>AmeyConcept CBT <i /> Built for Nigerian students</span></footer>
      </main>

      {paymentModalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaymentModalOpen(false) }}>
        <section className="exam-modal payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title">
          <button className="modal-close" aria-label="Close payment" onClick={() => setPaymentModalOpen(false)}><Icon name="close" size={20} /></button>
          <div className="payment-content">
            <span className="section-overline">AMEYCONCEPT ACCESS</span>
            <h2 id="payment-title">Continue with AmeyConcept</h2>
            <p>Your trial is complete. Choose an access plan and pay to the account below.</p>
            <div className="payment-plans">
              <button className={paymentPlan === 'daily' ? 'selected' : ''} onClick={() => setPaymentPlan('daily')}><strong>Daily</strong><span>₦1,000</span><small>24-hour access</small></button>
              <button className={paymentPlan === 'monthly' ? 'selected' : ''} onClick={() => setPaymentPlan('monthly')}><strong>Monthly</strong><span>₦5,000</span><small>30-day access</small></button>
            </div>
            <div className="payment-account"><span>Bank</span><strong>Opay</strong><span>Account number</span><strong>707071985</strong><span>Account name</span><strong>Amem</strong></div>
            <div className="payment-target"><span>Payment email</span><strong>{currentUser.email}</strong></div>
            {paymentState?.status === 'pending' ? <div className="payment-pending" role="status"><strong>Payment submitted</strong><span>Waiting for admin confirmation. This page updates automatically.</span></div> : <button className="primary-button payment-submit" disabled={paymentSubmitting} onClick={submitPayment}>{paymentSubmitting ? 'Submitting…' : paymentState?.status === 'declined' ? 'Make payment again' : 'I have made the payment'} <Icon name="arrow" size={16} /></button>}
            {paymentError && <p className="payment-error" role="alert">{paymentError}</p>}
          </div>
        </section>
      </div>}
      {submitConfirmOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSubmitConfirmOpen(false) }}>
        <section className="exam-modal submit-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="submit-confirm-title">
          <div className="submit-confirm-content">
            <span className="section-overline">SUBMIT PRACTICE TEST</span>
            <h2 id="submit-confirm-title">{Object.keys(answers).length}/{examQuestions.length} answered</h2>
            <p>You can submit at any time. Unanswered questions will be marked incorrect.</p>
            <div className="submit-confirm-actions"><button onClick={() => setSubmitConfirmOpen(false)}>Continue answering</button><button className="primary-button" onClick={confirmSubmit}>Submit now</button></div>
          </div>
        </section>
      </div>}
      {selectedSchool && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closePractice() }}>
        <section className={`exam-modal ${examStarted ? 'exam-modal-live' : ''}`} role="dialog" aria-modal="true" aria-labelledby="exam-title">
          <button className="modal-close" aria-label="Close practice" onClick={closePractice}><Icon name="close" size={20} /></button>
          {!examStarted ? <div className="exam-intro">
            <div className={`exam-school-mark mark-${selectedSchool.tone}`}>{selectedSchool.mark}</div>
            <span className="section-overline">POST-UTME CBT SIMULATOR</span>
            <h2 id="exam-title">{selectedSchool.short} practice test</h2>
            <p className="exam-school-name">{selectedSchool.name}</p>
            <p className="exam-intro-copy">A quick, realistic practice session to help you feel exam-ready. Your score is saved to your account.</p>
            <div className="exam-facts"><span><Icon name="book" size={17} /><strong>100</strong> questions</span><span><Icon name="clock" size={17} /><strong>90</strong> minutes</span><span><Icon name="spark" size={17} />{selectedSubjects.join(', ')}</span></div>
            <button className="primary-button modal-start" onClick={beginTrialExam}>Begin practice <Icon name="arrow" size={16} /></button>
            <span className="exam-note">You can review your answers before submitting.</span>
          </div> : showResults ? <div className="results-screen">
            <div className="results-check"><Icon name="check" size={28} /></div><span className="section-overline">PRACTICE COMPLETE</span>
            <h2 id="exam-title">Nice work, {currentUser.username}!</h2><p>Every question is a step closer to your goal.</p>
            <div className="results-score"><strong>{Math.round((score / examQuestions.length) * 100)}<small>%</small></strong><span>{score} of {examQuestions.length} answers correct</span></div>
            <div className="results-breakdown">{examQuestions.map((question, index) => <div key={question.id}><span>Q{index + 1} · {question.subject}</span><span className={answers[index] === question.answer ? 'answer-correct' : 'answer-wrong'}>{answers[index] === question.answer ? 'Correct' : answers[index] === undefined ? 'Skipped' : 'Review'}</span></div>)}</div>
            <button className="primary-button modal-start" onClick={closePractice}>Back to dashboard <Icon name="arrow" size={16} /></button>
          </div> : <div className="question-screen">
            <button className="calculator-toggle" onClick={() => setCalculatorOpen((open) => !open)} aria-label="Toggle calculator">Calculator</button>
            {calculatorOpen && <div className="calculator-panel" aria-label="Calculator">
              <div className="calculator-display">{calculatorValue}</div>
              <div className="calculator-grid">{['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'].map((key) => <button key={key} onClick={() => calculatorPress(key)}>{key}</button>)}</div>
            </div>}
            <div className="exam-topline"><div className="exam-live-label"><span /> {selectedSchool.short} · PRACTICE</div><div className={`exam-timer ${secondsLeft < 60 ? 'timer-warning' : ''}`}><Icon name="clock" size={16} /> {formatTime(secondsLeft)}</div></div>
            <div className="exam-progress-line"><span style={{ width: `${((questionIndex + 1) / examQuestions.length) * 100}%` }} /></div>
            <div className="question-meta"><span>QUESTION {String(questionIndex + 1).padStart(2, '0')} <i>/ {String(examQuestions.length).padStart(2, '0')}</i></span><span className="question-subject">{examQuestions[questionIndex].subject}</span></div>
            <h2 id="exam-title" className="question-title">{examQuestions[questionIndex].text}</h2>
            <div className="answer-list">{examQuestions[questionIndex].options.map((option, index) => <button key={option} className={`answer-option ${answers[questionIndex] === index ? 'answer-selected' : ''}`} onClick={() => setAnswers({ ...answers, [questionIndex]: index })}><span className="option-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>{answers[questionIndex] === index && <span className="option-check"><Icon name="check" size={14} /></span>}</button>)}</div>
            <div className="question-nav"><button className="previous-button" disabled={questionIndex === 0} onClick={() => setQuestionIndex(questionIndex - 1)}>← Previous</button><div className="question-dots">{examQuestions.map((_, index) => <button key={index} aria-label={`Go to question ${index + 1}`} className={`${questionIndex === index ? 'current' : ''} ${answers[index] !== undefined ? 'answered' : ''}`} onClick={() => setQuestionIndex(index)}>{index + 1}</button>)}</div>{scoreSaveError ? <button className="submit-button" disabled={isSavingScore} onClick={requestSubmit}>{isSavingScore ? 'Saving…' : 'Retry saving'}</button> : questionIndex < examQuestions.length - 1 ? <><button className="next-button" onClick={() => setQuestionIndex(questionIndex + 1)}>Next question <Icon name="arrow" size={15} /></button><button className="submit-button" disabled={isSavingScore} onClick={requestSubmit}>Submit <Icon name="check" size={15} /></button></> : <button className="submit-button" disabled={isSavingScore} onClick={requestSubmit}>{isSavingScore ? 'Saving…' : 'Submit test'} <Icon name={isSavingScore ? 'clock' : 'check'} size={15} /></button>}</div>
            {scoreSaveError && <p className="score-save-error" role="alert">{scoreSaveError} Your answers are still here; retry to save this result.</p>}
            <div className="exam-footnote"><span><i className="legend-answered" /> Answered</span><span><i /> Not answered</span><span>{Object.keys(answers).length} of {examQuestions.length} answered</span></div>
          </div>}
        </section>
      </div>}
    </div>
  )
}

export default App
