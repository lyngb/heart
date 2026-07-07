import type { Message, WeeklyMusic } from '../types'
import { getWeeklyMusic } from '../api/supabase'

export class ShareCard {
  private element: HTMLDivElement | null = null
  private isOpen = false

  async open(msg: Message) {
    if (this.isOpen) return
    this.isOpen = true

    const overlay = document.createElement('div')
    overlay.className = 'share-card'

    const weekMusic: WeeklyMusic | null = await getWeeklyMusic(msg.week_number).catch(() => null)

    overlay.innerHTML = `
      <div class="share-card-inner">
        <button class="close-btn" id="share-close">✕</button>
        <h3>✦ 心的形状</h3>
        <p>第 ${msg.week_number} 周 · 一颗星星</p>
        <div class="quote">"${this.escapeHtml(msg.content)}"${msg.author ? `<br><span style="font-size:12px;color:rgba(255,255,255,0.3);">— ${this.escapeHtml(msg.author)}</span>` : ''}</div>
        ${weekMusic?.audio_url ? `<audio controls src="${weekMusic.audio_url}" style="width:100%;margin-bottom:16px;"></audio>` : '<p style="color:rgba(255,255,255,0.3);font-size:13px;">本周的星座音乐正在合成中...</p>'}
        <div class="actions">
          <button id="share-copy">复制链接</button>
          <button class="primary" id="share-screenshot">分享图片</button>
        </div>
      </div>
    `

    document.body.appendChild(overlay)

    overlay.querySelector('#share-close')?.addEventListener('click', () => this.close())
    overlay.addEventListener('click', (e) => { if (e.target === overlay) this.close() })

    overlay.querySelector('#share-copy')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href)
        const btn = overlay.querySelector('#share-copy') as HTMLElement
        btn.textContent = '已复制 ✓'
        setTimeout(() => { btn.textContent = '复制链接' }, 2000)
      } catch {}
    })

    overlay.querySelector('#share-screenshot')?.addEventListener('click', async () => {
      try {
        const canvas = await html2canvas(overlay.querySelector('.share-card-inner') as HTMLElement)
        const link = document.createElement('a')
        link.download = `heart-constellation-week${msg.week_number}.png`
        link.href = canvas.toDataURL()
        link.click()
      } catch {
        // html2canvas not available yet - fallback
        const btn = overlay.querySelector('#share-screenshot') as HTMLElement
        btn.textContent = '截图功能即将上线'
        setTimeout(() => { btn.textContent = '分享图片' }, 2000)
      }
    })

    this.element = overlay
  }

  close() {
    this.element?.remove()
    this.element = null
    this.isOpen = false
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}
