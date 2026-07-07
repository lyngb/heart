import { getWeekNumber, getWeekMessages } from '../api/supabase'
import type { WeeklyMusic } from '../types'

export class WeeklyInfo {
  private badge: HTMLDivElement
  private statsEl: HTMLElement

  constructor() {
    this.badge = document.createElement('div')
    this.badge.className = 'week-badge'

    this.statsEl = document.createElement('div')
    // populated by refresh
  }

  async refresh() {
    const week = getWeekNumber()
    const msgs = await getWeekMessages(week).catch(() => [])
    this.badge.textContent = `✦ 第 ${week} 周 · ${msgs.length} 颗星星`
  }

  mount(parent: HTMLElement) {
    parent.appendChild(this.badge)
    this.refresh()
    // 每分钟刷新
    setInterval(() => this.refresh(), 60000)
  }
}
