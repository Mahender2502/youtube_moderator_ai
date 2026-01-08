import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startOAuth } from '../lib/api'
import { useSession } from '../lib/sessionContext'

function Spinner() {
  return (
    <div
      aria-label="Loading"
      style={{
        width: 18,
        height: 18,
        borderRadius: 999,
        border: '2px solid rgba(17, 24, 39, 0.18)',
        borderTopColor: 'rgba(255, 0, 0, 0.95)',
        animation: 'spin 0.8s linear infinite'
      }}
    />
  )
}

export default function Connect() {
  const navigate = useNavigate()
  const { session } = useSession()
  const existing = useMemo(() => session, [session])
  const [loading, setLoading] = useState(false)

  const onSignIn = async () => {
    setLoading(true)
    startOAuth()
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="card">
          <div className="card-body" style={{ padding: 22 }}>
            <div className="kicker">Secure sign-in</div>
            <div className="h2">Connect Your YouTube Channel</div>
            <p className="muted" style={{ marginTop: 10, lineHeight: 1.7 }}>
              Sign in with Google to allow this application to monitor and moderate comments on your YouTube channel.
              We never access your password.
            </p>

            <div style={{ marginTop: 18, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={onSignIn} disabled={loading}>
                {loading ? (
                  <>
                    <Spinner /> Connecting to YouTube…
                  </>
                ) : (
                  'Sign in with Google'
                )}
              </button>
              {existing ? (
                <button className="btn" onClick={() => navigate('/dashboard')} disabled={loading}>
                  Go to Dashboard
                </button>
              ) : null}
            </div>

            <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
              <div className="card" style={{ boxShadow: 'none' }}>
                <div className="card-body" style={{ padding: 14 }}>
                  <div style={{ fontWeight: 900 }}>Permissions</div>
                  <div className="muted" style={{ marginTop: 6, lineHeight: 1.7, fontSize: 14 }}>
                    Scope: <span style={{ fontWeight: 800 }}>youtube.force-ssl</span>
                  </div>
                </div>
              </div>

              <div className="card" style={{ boxShadow: 'none' }}>
                <div className="card-body" style={{ padding: 14 }}>
                  <div className="muted" style={{ lineHeight: 1.7, fontSize: 14 }}>
                    We only access comments you authorize. You can revoke access anytime from your Google Account.
                  </div>
                </div>
              </div>
            </div>

            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </div>
    </section>
  )
}
