import express from 'express'
import { requireYouTubeAuth } from '../middleware/requireAuth.js'

const router = express.Router()

router.get('/dashboard', requireYouTubeAuth, (req, res) => {
  const settings = req.session.settings || {
    autoModeration: true,
    aiMode: true,
    keywords: ['kill', 'hate', 'terror', 'bomb', 'drugs', 'scam']
  }

  const recentComments = req.session.recentComments || []
  const activity = req.session.activity || []

  const scannedToday = req.session.scannedToday || 0
  const deleted = req.session.deletedToday || 0
  const allowed = Math.max(0, scannedToday - deleted)
  const lastScan = req.session.lastScan || new Date().toISOString()

  res.json({
    channel: req.session.channel || null,
    settings,
    stats: { scannedToday, deleted, allowed, lastScan },
    recentComments,
    activity
  })
})

router.post('/settings', requireYouTubeAuth, (req, res) => {
  const { autoModeration, aiMode, keywords } = req.body || {}

  req.session.settings = {
    autoModeration: Boolean(autoModeration),
    aiMode: Boolean(aiMode),
    keywords: Array.isArray(keywords) ? keywords : []
  }

  req.session.activity = req.session.activity || []
  req.session.activity.unshift({ text: 'Moderation settings updated', at: new Date().toISOString() })

  res.json({ ok: true })
})

export default router
