import axios from 'axios'

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:9000'

export async function analyzeComment(text) {
  const res = await axios.post(`${AI_SERVICE_URL}/moderate`, { text })
  return res.data
}
