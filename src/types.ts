export interface Message {
  id: string
  content: string
  author: string | null
  color: string
  position_x: number
  position_y: number
  week_number: number
  created_at: string
}

export interface WeeklyMusic {
  id: string
  week_number: number
  status: 'collecting' | 'composing' | 'published'
  audio_url: string | null
  created_at: string
}

export type Emotion = 'joy' | 'calm' | 'sadness'

export const EMOTION_COLORS: Record<Emotion, string> = {
  joy: '#FFD700',
  calm: '#87CEEB',
  sadness: '#C8A2C8',
}

export const EMOTION_KEYWORDS: Record<Emotion, string[]> = {
  joy: ['开心', '快乐', '幸福', '美好', '感动', '温暖', '爱', '喜欢', '感谢', 'amazing', 'happy', 'love', 'beautiful', 'wonderful', 'grateful', 'blessed'],
  calm: ['安静', '平静', '宁静', '舒服', '放松', '安逸', '悠然', 'calm', 'peace', 'quiet', 'gentle', 'serene', 'tranquil'],
  sadness: ['难过', '悲伤', '孤独', '思念', '失落', '忧伤', '遗憾', 'sad', 'miss', 'lonely', 'melancholy', 'nostalgia'],
}

export function detectEmotion(text: string): Emotion {
  const lower = text.toLowerCase()
  const scores: Record<Emotion, number> = { joy: 0, calm: 0, sadness: 0 }
  
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[emotion as Emotion]++
    }
  }
  
  if (scores.joy > scores.calm && scores.joy > scores.sadness) return 'joy'
  if (scores.sadness > scores.joy && scores.sadness > scores.calm) return 'sadness'
  return 'calm'
}
