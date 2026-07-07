import { detectEmotion, EMOTION_COLORS } from '../types'

interface MessageFormProps {
  onSubmit: (content: string, author: string | null, color: string, posX: number, posY: number) => void
  disabled?: boolean
}

export class MessageForm {
  private element: HTMLDivElement
  private form: HTMLFormElement
  private input: HTMLInputElement
  private authorInput: HTMLInputElement
  private submitBtn: HTMLButtonElement
  private colorPreview: HTMLSpanElement

  constructor(private props: MessageFormProps) {
    this.element = document.createElement('div')
    this.element.className = 'overlay form-container'

    this.form = document.createElement('form')

    this.authorInput = document.createElement('input')
    this.authorInput.type = 'text'
    this.authorInput.name = 'author'
    this.authorInput.placeholder = '匿名'
    this.authorInput.maxLength = 20

    this.input = document.createElement('input')
    this.input.type = 'text'
    this.input.name = 'content'
    this.input.placeholder = '写下此刻的心声 ✦'
    this.input.maxLength = 200
    this.input.required = true

    this.colorPreview = document.createElement('span')
    this.colorPreview.style.cssText = 'display:inline-block;width:16px;height:16px;border-radius:50%;border:1px solid rgba(255,255,255,0.1);flex-shrink:0;'

    this.submitBtn = document.createElement('button')
    this.submitBtn.type = 'submit'
    this.submitBtn.textContent = '发射 ✦'

    this.form.append(this.authorInput, this.input, this.colorPreview, this.submitBtn)
    this.element.appendChild(this.form)

    // 实时情绪预览
    this.input.addEventListener('input', () => {
      const emotion = detectEmotion(this.input.value)
      this.colorPreview.style.backgroundColor = EMOTION_COLORS[emotion]
    })

    this.form.addEventListener('submit', (e) => {
      e.preventDefault()
      if (this.props.disabled || !this.input.value.trim()) return

      const content = this.input.value.trim()
      const author = this.authorInput.value.trim() || null
      const emotion = detectEmotion(content)
      const color = EMOTION_COLORS[emotion]
      const posX = Math.random() * 0.8 + 0.1
      const posY = Math.random() * 0.8 + 0.1

      this.props.onSubmit(content, author, color, posX, posY)

      this.input.value = ''
      this.colorPreview.style.backgroundColor = 'transparent'
    })
  }

  setDisabled(disabled: boolean) {
    this.submitBtn.disabled = disabled
  }

  mount(parent: HTMLElement) {
    parent.appendChild(this.element)
  }
}
