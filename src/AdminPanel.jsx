import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from './api.js'

function formatDate(value) {
  return value ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—'
}

function AdminPanel() {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [admin, setAdmin] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [dataLoading, setDataLoading] = useState(true)
  const [data, setData] = useState({ stats: { totalUsers: 0, trialUsers: 0, paidUsers: 0, pending: 0 }, payments: [] })
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async (showLoading = false) => {
    if (showLoading) setDataLoading(true)
    try {
      const [paymentResult, userResult] = await Promise.all([
        apiRequest('/admin/payments'),
        apiRequest('/admin/users'),
      ])
      setData(paymentResult)
      setUsers(userResult.users)
    } finally {
      setDataLoading(false)
    }
  }, [])

  useEffect(() => {
    apiRequest('/admin/me')
      .then(({ admin: signedInAdmin }) => setAdmin(signedInAdmin))
      .catch(() => setAdmin(null))
      .finally(() => setAuthLoading(false))
  }, [])

  useEffect(() => {
    if (!admin) return undefined
    const initialTimer = window.setTimeout(() => load(true).catch((requestError) => setError(requestError.message)), 0)
    const timer = window.setInterval(() => load().catch((requestError) => setError(requestError.message)), 5000)
    return () => {
      window.clearTimeout(initialTimer)
      window.clearInterval(timer)
    }
  }, [admin, load])

  const login = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await apiRequest('/admin/login', { method: 'POST', body: JSON.stringify(credentials) })
      const result = await apiRequest('/admin/me')
      setAdmin(result.admin)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const updatePayment = async (id, action) => {
    setBusyId(id)
    setError('')
    try {
      await apiRequest(`/admin/payments/${id}/${action}`, { method: 'POST' })
      await load()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const clearDeclined = async () => {
    setBusyId('clear')
    setError('')
    try {
      await apiRequest('/admin/declined', { method: 'DELETE' })
      await load()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their payments and progress?')) return
    setBusyId(id)
    setError('')
    try {
      await apiRequest(`/admin/users/${id}`, { method: 'DELETE' })
      await load()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const logout = async () => {
    await apiRequest('/admin/logout', { method: 'POST' })
    setAdmin(null)
  }

  if (authLoading) return <main className="admin-shell admin-loading"><div className="admin-loader"><span /><strong>Loading admin panel...</strong></div></main>
  if (!admin) return (
    <main className="admin-shell">
      <section className="admin-login-card">
        <span className="admin-brand">AMEYCONCEPT</span>
        <h1>CBT Admin Panel</h1>
        <p>Sign in to manage payments and access.</p>
        <form onSubmit={login}>
          <label>Admin email<input type="email" required value={credentials.email} onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} /></label>
          <label>Password<input type="password" required value={credentials.password} onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} /></label>
          {error && <p className="admin-error">{error}</p>}
          <button type="submit" className="admin-primary">Sign in</button>
        </form>
      </section>
    </main>
  )

  const pending = data.payments.filter((payment) => payment.status === 'pending')
  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-title"><span className="admin-brand">AMEYCONCEPT</span><h1>CBT Admin Panel</h1><p>Payment and access management</p></div>
        <div className="admin-header-actions">
          <button className="admin-clear-top" disabled={busyId === 'clear'} onClick={clearDeclined}>{busyId === 'clear' ? 'Clearing...' : 'Clear declined users'}</button>
          <button className="admin-logout" onClick={logout}>Logout</button>
        </div>
      </header>
      {error && <p className="admin-error admin-banner">{error}</p>}
      <section className="admin-stats">
        {[['Total Users', data.stats.totalUsers], ['Trial Users', data.stats.trialUsers], ['Paid Users', data.stats.paidUsers], ['Pending', data.stats.pending]].map(([label, value]) => (
          <article key={label}><span>{label}</span><strong>{dataLoading ? 'Loading...' : value}</strong></article>
        ))}
      </section>
      <section className="admin-section">
        <div className="admin-section-heading"><h2>Pending Payments</h2><span>{pending.length}</span></div>
        {dataLoading ? <p className="admin-empty">Loading payments...</p> : pending.length === 0 ? <p className="admin-empty">No pending payments</p> : <div className="admin-payment-list">{pending.map((payment) => (
          <article className="admin-payment" key={payment.id}>
            <div><strong>{payment.email}</strong><span>{payment.plan === 'monthly' ? 'Monthly · ₦5,000' : 'Daily · ₦1,000'} · {formatDate(payment.createdAt)}</span></div>
            <div className="admin-actions"><button disabled={busyId === payment.id} onClick={() => updatePayment(payment.id, 'confirm')} className="admin-confirm">Confirm</button><button disabled={busyId === payment.id} onClick={() => updatePayment(payment.id, 'decline')} className="admin-decline">Decline</button></div>
          </article>
        ))}</div>}
      </section>
      <section className="admin-section">
        <div className="admin-section-heading"><h2>All Payments</h2><span>{dataLoading ? 'Loading...' : `${data.payments.length} records`}</span></div>
        {dataLoading ? <p className="admin-empty">Loading payments...</p> : data.payments.length === 0 ? <p className="admin-empty">No payments yet</p> : <div className="admin-table-wrap admin-payments-mobile"><table><thead><tr><th>Email</th><th>Plan</th><th>Amount</th><th>Status</th><th>Submitted</th><th>Expires</th></tr></thead><tbody>{data.payments.map((payment) => (
          <tr key={payment.id}><td data-label="Email">{payment.email}</td><td data-label="Plan">{payment.plan}</td><td data-label="Amount">₦{payment.amount.toLocaleString()}</td><td data-label="Status"><span className={`payment-status status-${payment.status}`}>{payment.status}</span></td><td data-label="Submitted">{formatDate(payment.createdAt)}</td><td data-label="Expires">{formatDate(payment.expiresAt)}</td></tr>
        ))}</tbody></table></div>}
      </section>
      <section className="admin-section">
        <div className="admin-section-heading"><h2>All Users</h2><span>{dataLoading ? 'Loading...' : `${users.length} users`}</span></div>
        {dataLoading ? <p className="admin-empty">Loading users...</p> : users.length === 0 ? <p className="admin-empty">No users yet</p> : <div className="admin-users-mobile"><table><thead><tr><th>Username</th><th>Email</th><th>Trial</th><th>Paid until</th><th>Action</th></tr></thead><tbody>{users.map((user) => (
          <tr key={user.id}><td data-label="Username">{user.username}</td><td data-label="Email">{user.email}</td><td data-label="Trial">{user.trialUsedAt ? 'Used' : 'Available'}</td><td data-label="Paid until">{formatDate(user.paidUntil)}</td><td data-label="Action"><button className="admin-delete-user" disabled={busyId === user.id} onClick={() => deleteUser(user.id)}>{busyId === user.id ? 'Deleting...' : 'Delete'}</button></td></tr>
        ))}</tbody></table></div>}
      </section>
    </main>
  )
}

export default AdminPanel
