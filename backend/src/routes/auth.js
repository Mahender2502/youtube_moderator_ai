import express from 'express'
import { google } from 'googleapis'
import { SCOPES } from '../config/oauth.js'

const router = express.Router()

function buildOAuthClient() {
  const redirectUri = process.env.OAUTH_REDIRECT_URI || 'http://localhost:8000/auth/youtube/callback'
  return new google.auth.OAuth2(process.env.CLIENT_ID, process.env.CLIENT_SECRET, redirectUri)
}

async function loadChannelInfo(oauth2Client) {
  const youtube = google.youtube({ version: 'v3', auth: oauth2Client })
  const resp = await youtube.channels.list({ part: ['snippet'], mine: true, maxResults: 1 })
  const ch = resp?.data?.items?.[0]
  return {
    channelId: ch?.id || null,
    channelName: ch?.snippet?.title || null
  }
}

router.get(['/youtube', '/google'], (req, res) => {
  const oauth2Client = buildOAuthClient()

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent'
  })

  res.redirect(url)
})

router.get('/youtube/callback', async (req, res) => {
  try {
    const oauth2Client = buildOAuthClient()
    const code = req.query.code

    if (!code) {
      return res.status(400).send('Missing code')
    }

    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    req.session.tokens = tokens

    const channel = await loadChannelInfo(oauth2Client)
    req.session.channel = channel

    req.session.activity = req.session.activity || []
    req.session.activity.unshift({ text: 'User connected YouTube channel', at: new Date().toISOString() })

    const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
    res.redirect(`${frontendOrigin}/dashboard`)
  } catch (e) {
    res.status(500).send(e?.message || 'OAuth callback failed')
  }
})

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true })
  })
})

export default router
