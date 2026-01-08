import express from 'express'
import { google } from 'googleapis'
import { requireYouTubeAuth } from '../middleware/requireAuth.js'
import { analyzeComment } from '../services/aiClient.js'

const router = express.Router()

function buildAuthorizedClient(tokens) {
  const oauth2Client = new google.auth.OAuth2()
  oauth2Client.setCredentials(tokens)
  return oauth2Client
}

function pushActivity(req, text) {
  req.session.activity = req.session.activity || []
  req.session.activity.unshift({ text, at: new Date().toISOString() })
}

function pushRecentComment(req, row) {
  req.session.recentComments = req.session.recentComments || []
  req.session.recentComments.unshift(row)
  req.session.recentComments = req.session.recentComments.slice(0, 30)
}

router.get('/moderate', requireYouTubeAuth, async (req, res) => {
  const videoId = req.query.videoId
  if (!videoId) {
    return res.status(400).json({ error: 'Missing videoId' })
  }

  const oauth2Client = buildAuthorizedClient(req.session.tokens)
  const youtube = google.youtube({ version: 'v3', auth: oauth2Client })

  const settings = req.session.settings || { autoModeration: true, aiMode: true, keywords: [] }

  const response = await youtube.commentThreads.list({
    part: ['snippet'],
    videoId,
    maxResults: 20
  })

  const items = response?.data?.items || []
  const results = []

  req.session.scannedToday = (req.session.scannedToday || 0) + items.length
  req.session.lastScan = new Date().toISOString()

  for (const item of items) {
    const comment = item?.snippet?.topLevelComment
    const commentId = comment?.id
    const text = comment?.snippet?.textDisplay || ''
    const publishedAt = comment?.snippet?.publishedAt || new Date().toISOString()

    let decision = { illegal: false, reason: 'skipped' }

    if (settings.aiMode) {
      decision = await analyzeComment(text)
    }

    const isIllegal = Boolean(decision?.illegal)
    const shouldDelete = settings.autoModeration && isIllegal

    if (shouldDelete && commentId) {
      await youtube.comments.setModerationStatus({
        id: commentId,
        moderationStatus: 'rejected'
      })

      req.session.deletedToday = (req.session.deletedToday || 0) + 1
      pushActivity(req, 'Comment deleted on video ' + videoId)
    }

    const row = {
      id: commentId || Math.random().toString(16).slice(2),
      text,
      status: shouldDelete ? 'Deleted' : 'Allowed',
      action: shouldDelete ? 'Auto' : '',
      createdAt: publishedAt
    }

    pushRecentComment(req, row)

    results.push({
      text,
      decision,
      action: shouldDelete ? 'deleted' : 'allowed'
    })
  }

  res.json({
    videoId,
    scanned: items.length,
    results
  })
})

export default router
