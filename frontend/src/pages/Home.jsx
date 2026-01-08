import { Link } from 'react-router-dom'

function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function Feature({ title, desc }) {
  return (
    <div className="card">
      <div className="card-body">
        <div style={{ fontWeight: 800 }}>{title}</div>
        <div className="muted" style={{ marginTop: 8, lineHeight: 1.6, fontSize: 14 }}>
          {desc}
        </div>
      </div>
    </div>
  )
}

function Step({ n, title, desc }) {
  return (
    <div className="card">
      <div className="card-body">
        <div className="kicker">Step {n}</div>
        <div style={{ fontWeight: 900, marginTop: 10 }}>{title}</div>
        <div className="muted" style={{ marginTop: 8, lineHeight: 1.6, fontSize: 14 }}>
          {desc}
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="kicker">Automated protection for your community</div>
            <h1>Automate YouTube Comment Moderation with AI</h1>
            <p>
              Protect your channel from spam, hate, and harmful comments — automatically.
              Get transparency and control with a clean dashboard.
            </p>
            <div className="hero-cta">
              <Link className="btn btn-primary" to="/connect">
                Connect YouTube Channel
              </Link>
              <a
                className="btn"
                href="#features"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId('features')
                }}
              >
                Learn More
              </a>
            </div>
          </div>
          <div className="hero-card">
            <div style={{ fontWeight: 900 }}>Real-time moderation</div>
            <div className="muted" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
              New comments are scanned continuously. Harmful content can be removed automatically
              and every action is logged.
            </div>
            <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
              <div className="row">
                <span className="muted">Connection</span>
                <span className="badge badge-success">OAuth</span>
              </div>
              <div className="row">
                <span className="muted">Monitoring</span>
                <span className="badge badge-success">Active</span>
              </div>
              <div className="row">
                <span className="muted">Actions logged</span>
                <span className="badge">Always</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="kicker">Features</div>
          <div className="h2">Everything you need for safe comments</div>
          <div className="muted" style={{ marginTop: 10, maxWidth: 760, lineHeight: 1.7 }}>
            A clean, minimal experience designed for trust. No passwords, no API keys from users.
          </div>

          <div className="grid-3" style={{ marginTop: 18 }}>
            <Feature title="AI-powered comment detection" desc="Detect spam, hate, and harmful content with AI-assisted rules." />
            <Feature title="Automatic comment removal" desc="Delete harmful comments automatically (with full logging)." />
            <Feature title="Shorts + videos" desc="Works across YouTube Shorts and standard video comments." />
            <Feature title="Secure OAuth-based access" desc="Google OAuth only. We never see or store your password." />
            <Feature title="Real-time monitoring" desc="Continuously monitors new comments and updates your dashboard." />
            <Feature title="Alerts & transparency" desc="See what was removed and why. Review recent activity anytime." />
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="container">
          <div className="kicker">How it works</div>
          <div className="h2">Moderation in 3 steps</div>

          <div className="grid-3" style={{ marginTop: 18 }}>
            <Step
              n={1}
              title="Connect your YouTube channel"
              desc="Sign in securely via Google OAuth and grant comment moderation permissions."
            />
            <Step
              n={2}
              title="We monitor new comments"
              desc="Our system continuously scans new comments and evaluates them against rules." />
            <Step
              n={3}
              title="Harmful comments are removed"
              desc="Illegal or harmful comments can be deleted automatically — with complete logs." />
          </div>
        </div>
      </section>

      <section className="section" id="trust">
        <div className="container">
          <div className="kicker">Trust & security</div>
          <div className="h2">Built to be safe and transparent</div>

          <div className="grid-2" style={{ marginTop: 18 }}>
            <div className="card">
              <div className="card-body">
                <div style={{ fontWeight: 900 }}>OAuth-based access</div>
                <div className="muted" style={{ marginTop: 8, lineHeight: 1.7, fontSize: 14 }}>
                  No passwords stored. Access is scoped to YouTube moderation and can be revoked anytime.
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-body">
                <div style={{ fontWeight: 900 }}>No API keys required</div>
                <div className="muted" style={{ marginTop: 8, lineHeight: 1.7, fontSize: 14 }}>
                  Users never upload credentials. All moderation actions are logged for accountability.
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <Link className="btn btn-primary" to="/connect">
              Connect YouTube Channel
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
