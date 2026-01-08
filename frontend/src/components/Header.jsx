import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { apiPost } from '../lib/api'
import { useSession } from '../lib/sessionContext'

function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'
  const isDashboard = location.pathname === '/dashboard'
  const { session, clearSession } = useSession()

  const onLogout = async () => {
    try {
      await apiPost('/auth/logout')
    } catch {
      // ignore
    } finally {
      clearSession()
      navigate('/')
    }
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="YouTube Comment Moderator AI">
          <span className="brand-mark" aria-hidden="true" />
          <span>YouTube Comment Moderator AI</span>
        </Link>

        <nav className="nav" aria-label="Primary">
          <NavLink to="/">Home</NavLink>
          {isHome ? (
            <>
              <a href="#features" onClick={(e) => (e.preventDefault(), scrollToId('features'))}>
                Features
              </a>
              <a href="#how" onClick={(e) => (e.preventDefault(), scrollToId('how'))}>
                How It Works
              </a>
            </>
          ) : null}
          <NavLink to="/connect">Login / Connect YouTube</NavLink>
        </nav>

        <div className="header-actions">
          {isDashboard ? (
            <>
              <span className="badge" title={session?.channelId || ''}>
                {session?.channelName || 'Connected Channel'}
              </span>
              <button className="btn btn-ghost" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link className="btn btn-primary" to="/connect">
              Connect YouTube Channel
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
