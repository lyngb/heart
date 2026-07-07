import { StarField } from './components/StarField'
import { ConstellationLines } from './components/ConstellationLines'
import { MessageForm } from './components/MessageForm'
import { MessageWall } from './components/MessageWall'
import { ShareCard } from './components/ShareCard'
import { WeeklyInfo } from './components/WeeklyInfo'
import { submitMessage, getAllMessages, getWeekMessages, getWeekNumber } from './api/supabase'
import './style.css'

async function init() {
  const app = document.getElementById('app')!
  app.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:rgba(255,255,255,0.3);font-size:14px;">✦ 正在点亮星空...</div>'

  // 1. Three.js 画布
  const starField = new StarField(app)
  const scene = starField.getScene()
  const constellation = new ConstellationLines(scene)

  // 2. 顶部信息
  const header = document.createElement('div')
  header.className = 'overlay header'
  header.innerHTML = `<h1>✦ 心的<span>形状</span></h1><div class="stats"><div>第 <strong id="week-num">-</strong> 周</div><div><strong id="star-count">-</strong> 颗星星</div></div>`
  app.appendChild(header)

  const weekNumEl = header.querySelector('#week-num')!
  const starCountEl = header.querySelector('#star-count')!

  // 3. 周信息标签
  const weeklyInfo = new WeeklyInfo()
  weeklyInfo.mount(app)

  // 4. 留言墙
  const shareCard = new ShareCard()
  const messageWall = new MessageWall((msg) => shareCard.open(msg))
  messageWall.mount(app)

  // 5. 留言表单
  const messageForm = new MessageForm({
    onSubmit: async (content, author, color, posX, posY) => {
      messageForm.setDisabled(true)
      const toast = showToast('✦ 星星正在升起...')
      try {
        const msg = await submitMessage(content, author, color, posX, posY)
        starField.addStar(msg)
        messageWall.addMessage(msg)
        // 注册新星到星座
        const mesh = starField.getStarMesh(msg.id)
        if (mesh) constellation.registerStar(msg.id, mesh, msg)
        constellation.build()
        updateStats()
        toast.textContent = '✦ 你的星星已点亮！'
      } catch (err) {
        console.error('Submit failed:', err)
        toast.textContent = '✧ 发送失败，请稍后再试'
      }
      messageForm.setDisabled(false)
      setTimeout(() => toast.remove(), 2000)
    },
  })
  messageForm.mount(app)

  // 6. 加载已有数据
  try {
    const allMsgs = await getAllMessages()
    messageWall.dispatchMessages(allMsgs)
    starField.dispatchStars(allMsgs)

    // 本周消息画星座连线
    const week = getWeekNumber()
    const weekMsgs = await getWeekMessages(week)
    for (const msg of weekMsgs) {
      const mesh = starField.getStarMesh(msg.id)
      if (mesh) constellation.registerStar(msg.id, mesh, msg)
    }
    constellation.build()

    updateStats()
  } catch (err) {
    console.warn('Load failed (supabase not configured yet):', err)
    // supabase 未配置时可以离线使用
  }

  function updateStats() {
    const week = getWeekNumber()
    weekNumEl.textContent = String(week)
    starCountEl.textContent = String(messageWall['chips'].size || 0)
  }
}

function showToast(text: string): HTMLElement {
  const el = document.createElement('div')
  el.className = 'toast show'
  el.textContent = text
  document.body.appendChild(el)
  return el
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
