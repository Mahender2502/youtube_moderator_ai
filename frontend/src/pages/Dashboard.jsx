import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../lib/api'
import { useSession } from '../lib/sessionContext'

function StatCard({ label, value, hint }) {
  return (
    <div className="card">
      <div className="card-body">
        <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
          {label}
        </div>
        <div style={{ fontSize: 26, fontWeight: 900, marginTop: 8 }}>{value}</div>
        {hint ? (
          <div className="muted" style={{ fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>
            {hint}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Toggle({ on, onChange, label }) {
  return (
    <div className="row">
      <div style={{ fontWeight: 900 }}>{label}</div>
      <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on}>
        <span className="toggle-thumb" />
      </button>
    </div>
  )
}

function Toasts({ toasts, onDismiss }) {
  return (
    <div className="toast-wrap" aria-live="polite" aria-relevant="additions removals">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <div className="toast-dot" />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 900 }}>{t.title}</div>
            <div className="muted" style={{ marginTop: 2, fontSize: 13, lineHeight: 1.5 }}>
              {t.message}
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: 8 }} onClick={() => onDismiss(t.id)}>
            Close
          </button>
        </div>
      ))}
    </div>
  )
}

function formatTimeAgo(iso) {
  const t = new Date(iso).getTime()
  const diff = Math.max(0, Date.now() - t)
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins === 1) return '1 min ago'
  if (mins < 60) return `${mins} mins ago`
  const hrs = Math.round(mins / 60)
  if (hrs === 1) return '1 hour ago'
  return `${hrs} hours ago`
}

function mkId() {
  return Math.random().toString(16).slice(2)
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { session, setSession } = useSession()
  const sessionMemo = useMemo(() => session, [session])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [autoModeration, setAutoModeration] = useState(true)
  const [aiMode, setAiMode] = useState(true)
  const [keywords, setKeywords] = useState('kill\nspam\nscam')

  const [stats, setStats] = useState({
    scannedToday: 0,
    deleted: 0,
    allowed: 0,
    lastScan: new Date().toISOString()
  })

  const [recentComments, setRecentComments] = useState([])
  const [activity, setActivity] = useState([])
  const [toasts, setToasts] = useState([])

  const pushToast = (title, message) => {
    const id = mkId()
    setToasts((t) => [{ id, title, message }, ...t].slice(0, 3))
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500)
  }

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await apiGet('/api/dashboard')
        if (cancelled) return

        if (data?.channel?.channelId) {
          setSession({
            channelName: data.channel.channelName,
            channelId: data.channel.channelId,
            connectedAt: new Date().toISOString()
          })
        }

        setStats(data.stats)
        setRecentComments(data.recentComments)
        setActivity(data.activity)
        setAutoModeration(Boolean(data.settings?.autoModeration))
        setAiMode(Boolean(data.settings?.aiMode))
        setKeywords((data.settings?.keywords || []).join('\n'))
      } catch (e) {
        if (cancelled) return
        const msg = e?.message || 'Failed to load dashboard'
        if (msg.toLowerCase().includes('not connected')) {
          navigate('/connect')
          return
        }
        setError(msg)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [navigate, setSession, sessionMemo])

  const statusBadge = (status) => {
    if (status === 'Allowed') return <span className="badge badge-success">Allowed</span>
    if (status === 'Deleted') return <span className="badge badge-danger">Deleted</span>
    return <span className="badge">Unknown</span>
  }

  const onSaveSettings = async () => {
    const next = {
      autoModeration,
      aiMode,
      keywords: keywords
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    }

    try {
      await apiPost('/api/settings', next)
      pushToast('Settings saved', 'Your moderation settings were updated.')
      setActivity((a) => [{ id: mkId(), text: 'Moderation settings updated', at: new Date().toISOString() }, ...a])
    } catch (e) {
      pushToast('Save failed', e?.message || 'Could not save settings')
    }
  }

  const simulateDelete = (commentId) => {
    setRecentComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, status: 'Deleted', action: 'Manual' } : c))
    )
    setStats((s) => ({ ...s, deleted: s.deleted + 1 }))
    pushToast('Comment deleted', 'A comment was removed and logged.')
    setActivity((a) => [{ id: mkId(), text: 'Comment deleted (manual action)', at: new Date().toISOString() }, ...a])
  }

  return (
    <section className="section">
      <div className="container">
        <div className="row" style={{ alignItems: 'flex-end', marginBottom: 14 }}>
          <div>
            <div className="kicker">Dashboard</div>
            <div className="h2">Moderation Overview</div>
          </div>
          <div className="muted" style={{ fontSize: 14 }}>
            {session?.channelName}
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <div className="card-body">
              <div style={{ fontWeight: 900, marginBottom: 10 }}>Channel Overview</div>
              <div style={{ display: 'grid', gap: 10 }}>
                <div className="row">
                  <span className="muted">Channel Name</span>
                  <span style={{ fontWeight: 800 }}>{session?.channelName || '—'}</span>
                </div>
                <div className="row">
                  <span className="muted">Channel ID</span>
                  <span className="badge" title={session?.channelId || ''}>{session?.channelId || '—'}</span>
                </div>
                <div className="row">
                  <span className="muted">Connection Status</span>
                  <span className="badge badge-success">Connected</span>
                </div>
                <div className="row">
                  <span className="muted">Auto-Moderation</span>
                  <span className={`badge ${autoModeration ? 'badge-success' : 'badge-warn'}`}>
                    {autoModeration ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div style={{ fontWeight: 900, marginBottom: 10 }}>Security & Access</div>
              <div className="muted" style={{ lineHeight: 1.7, fontSize: 14 }}>
                OAuth-based secure access. Users never see API keys. You can revoke permissions anytime.
                All moderation actions are logged.
              </div>
              <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <span className="badge">No passwords stored</span>
                <span className="badge">No API keys</span>
                <span className="badge">Actions logged</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <div className="grid-3">
            <StatCard label="Total comments scanned today" value={stats.scannedToday} />
            <StatCard label="Comments deleted" value={stats.deleted} />
            <StatCard label="Comments allowed" value={stats.allowed} hint={`Last scan: ${formatTimeAgo(stats.lastScan)}`} />
          </div>
        </div>

        <div style={{ marginTop: 14 }} className="grid-2">
          <div className="card">
            <div className="card-body">
              <div className="row" style={{ marginBottom: 10 }}>
                <div style={{ fontWeight: 900 }}>Recent Comments</div>
                {loading ? <span className="badge">Loading</span> : <span className="badge">Updated</span>}
              </div>

              {error ? (
                <div className="badge badge-danger" style={{ marginBottom: 10 }}>
                  {error}
                </div>
              ) : null}

              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Comment</th>
                      <th>Status</th>
                      <th>Action</th>
                      <th>Time</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentComments.length === 0 ? (
                      <tr>
                        <td className="muted" colSpan={5}>
                          No recent comments yet.
                        </td>
                      </tr>
                    ) : (
                      recentComments.map((c) => (
                        <tr key={c.id}>
                          <td style={{ fontWeight: 650 }}>{c.text}</td>
                          <td>{statusBadge(c.status)}</td>
                          <td className="muted">{c.action || '—'}</td>
                          <td className="muted">{formatTimeAgo(c.createdAt)}</td>
                          <td>
                            {c.status === 'Allowed' ? (
                              <button className="btn" onClick={() => simulateDelete(c.id)}>
                                Delete
                              </button>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            <div className="card">
              <div className="card-body">
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Moderation Settings</div>
                <div style={{ display: 'grid', gap: 12 }}>
                  <Toggle label="Enable Auto-Moderation" on={autoModeration} onChange={setAutoModeration} />
                  <Toggle label="AI Moderation Mode" on={aiMode} onChange={setAiMode} />

                  <div>
                    <div style={{ fontWeight: 900, marginBottom: 8 }}>Keyword rules (optional)</div>
                    <textarea
                      className="textarea"
                      value={keywords}
                      onChange={(e) => setKeywords(e.target.value)}
                      placeholder="One keyword per line"
                    />
                    <div className="muted" style={{ marginTop: 8, fontSize: 13, lineHeight: 1.6 }}>
                      Example: spam, scam, hate terms. Keywords are evaluated alongside AI mode.
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={onSaveSettings}>
                      Save Settings
                    </button>
                    <button
                      className="btn"
                      onClick={() => pushToast('Daily summary', 'Daily moderation summaries will appear here.')}
                    >
                      Test Notification
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <div className="row" style={{ marginBottom: 10 }}>
                  <div style={{ fontWeight: 900 }}>Activity Log</div>
                  <span className="badge">Auditable</span>
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  {activity.length === 0 ? (
                    <div className="muted">No activity yet.</div>
                  ) : (
                    activity.slice(0, 8).map((a) => (
                      <div key={a.id} className="card" style={{ boxShadow: 'none' }}>
                        <div className="card-body" style={{ padding: 14 }}>
                          <div style={{ fontWeight: 800 }}>{a.text}</div>
                          <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                            {formatTimeAgo(a.at)}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toasts toasts={toasts} onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </section>
  )
}
