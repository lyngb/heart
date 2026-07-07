import type { Message } from '../types'

export class MessageWall {
  private element: HTMLDivElement
  private chips: Map<string, HTMLElement> = new Map()
  private onChipClick?: (msg: Message) => void

  constructor(onChipClick?: (msg: Message) => void) {
    this.onChipClick = onChipClick
    this.element = document.createElement('div')
    this.element.className = 'message-wall'
  }

  addMessage(msg: Message) {
    const chip = document.createElement('div')
    chip.className = 'message-chip'
    chip.innerHTML = `
      <div class="author">${msg.author || '匿名'}</div>
      <div><span class="dot" style="background:${msg.color}"></span><span class="text">${this.escapeHtml(msg.content)}</span></div>
    `
    chip.addEventListener('click', () => this.onChipClick?.(msg))
    this.element.appendChild(chip)
    this.chips.set(msg.id, chip)

    // 自动滚动到最左
    this.element.scrollLeft = 0
  }

  dispatchMessages(messages: Message[]) {
    this.element.innerHTML = ''
    this.chips.clear()
    for (const msg of messages) {
      this.addMessage(msg)
    }
  }

  mount(parent: HTMLElement) {
    parent.appendChild(this.element)
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}
