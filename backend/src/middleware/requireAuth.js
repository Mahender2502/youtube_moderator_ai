export function requireYouTubeAuth(req, res, next) {
  if (!req.session?.tokens?.access_token) {
    return res.status(401).json({ error: 'Not connected to YouTube. Please connect first.' })
  }
  next()
}
