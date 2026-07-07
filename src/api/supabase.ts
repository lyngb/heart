import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function submitMessage(content: string, author: string | null, color: string, positionX: number, positionY: number) {
  const weekNumber = getWeekNumber()
  const { data, error } = await supabase
    .from('messages')
    .insert({ content, author, color, position_x: positionX, position_y: positionY, week_number: weekNumber })
    .select()
    .single()
  if (error) throw error
  return data as import('../types').Message
}

export async function getWeekMessages(weekNumber: number) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('week_number', weekNumber)
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []) as import('../types').Message[]
}

export async function getAllMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (data || []) as import('../types').Message[]
}

export async function updateWeeklyMusicWeek(weekNumber: number) {
  const { data, error } = await supabase
    .from('weekly_music')
    .upsert({ week_number: weekNumber, status: 'composing' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getWeeklyMusic(weekNumber: number) {
  const { data, error } = await supabase
    .from('weekly_music')
    .select('*')
    .eq('week_number', weekNumber)
    .single()
  if (error && error.code !== 'PGRST116') throw error
  return data ?? null
}

export async function initWeek() {
  const weekNumber = getWeekNumber()
  const { data, error } = await supabase
    .from('weekly_music')
    .upsert({ week_number: weekNumber, status: 'collecting' })
    .select()
    .single()
  if (error) throw error
  return data
}

export function getWeekNumber(): number {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 1)
  const diff = now.getTime() - start.getTime()
  const oneWeek = 604800000
  return Math.ceil((diff + start.getDay() * 86400000) / oneWeek)
}
