import express from 'express'
import session from 'express-session'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from './routes/auth.js'
import commentRoutes from './routes/comments.js'
import apiRoutes from './routes/api.js'

dotenv.config()

const app = express()
app.use(express.json())

const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

app.use(
  cors({
    origin: frontendOrigin,
    credentials: true
  })
)

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'SUPER_SECRET',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax'
    }
  })
)

app.get('/health', (req, res) => {
  res.json({ ok: true })
})

app.use('/auth', authRoutes)
app.use('/comments', commentRoutes)
app.use('/api', apiRoutes)

const port = process.env.PORT ? Number(process.env.PORT) : 8000
app.listen(port, () => {
  console.log(`Node backend running on http://localhost:${port}`)
})
