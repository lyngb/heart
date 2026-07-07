import type { WeeklyMusic } from '../types'

/**
 * Suno API 桥接 - 目前为占位框架
 * 
 * Phase 3 接入流程:
 * 1. 用户提供 Suno API key
 * 2. 收集本周所有留言文本
 * 3. 构造 prompt: "将以下留言的情感谱成一首歌: [messages]"
 * 4. 调用 Suno v3 API 生成
 * 5. 保存 audio_url 到 weekly_music 表
 */

const SUNO_API_BASE = 'https://api.suno.ai/v3'

let apiKey = ''

export function setApiKey(key: string) {
  apiKey = key
}

function getHeaders() {
  return {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  }
}

export async function composeMusic(messages: string[], weekNumber: number): Promise<{ taskId: string }> {
  if (!apiKey) {
    // Phase 2: 返回 mock
    return { taskId: 'mock-task' }
  }

  const prompt = `将以下情感元素谱成一首器乐: ${messages.join(' ')}`
  const res = await fetch(`${SUNO_API_BASE}/generations`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ prompt, style: 'ambient, cinematic', duration: 30 }),
  })
  if (!res.ok) throw new Error(`Suno API error: ${res.status}`)
  return res.json()
}

export async function checkMusicStatus(taskId: string): Promise<{ status: string; audioUrl?: string }> {
  if (taskId === 'mock-task') {
    return { status: 'completed', audioUrl: '/mock/music.mp3' }
  }

  const res = await fetch(`${SUNO_API_BASE}/generations/${taskId}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error(`Suno API error: ${res.status}`)
  return res.json()
}

export async function compositionTask(messages: string[], weekNumber: number): Promise<Partial<WeeklyMusic>> {
  const { taskId } = await composeMusic(messages, weekNumber)
  const result = await checkMusicStatus(taskId)
  return {
    week_number: weekNumber,
    status: result.status === 'completed' ? 'published' : 'composing',
    audio_url: result.audioUrl || null,
  }
}
