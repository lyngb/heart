import * as THREE from 'three'
import type { Message } from '../types'

export class StarField {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private stars: Map<string, THREE.Mesh> = new Map()
  private bgStars: THREE.Points
  private animationId: number = 0

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000)
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(this.renderer.domElement)

    this.camera.position.z = 30

    // 背景星空
    const bgGeometry = new THREE.BufferGeometry()
    const bgCount = 800
    const positions = new Float32Array(bgCount * 3)
    const sizes = new Float32Array(bgCount)
    for (let i = 0; i < bgCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 200
      positions[i * 3 + 1] = (Math.random() - 0.5) * 200
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100 - 20
      sizes[i] = Math.random() * 2 + 0.5
    }
    bgGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    bgGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

    const bgMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.3,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    })
    this.bgStars = new THREE.Points(bgGeometry, bgMaterial)
    this.scene.add(this.bgStars)

    // Resize
    window.addEventListener('resize', this.handleResize)
    this.animate()
  }

  private handleResize = () => {
    const container = this.renderer.domElement.parentElement!
    this.camera.aspect = container.clientWidth / container.clientHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(container.clientWidth, container.clientHeight)
  }

  addStar(message: Message) {
    const color = new THREE.Color(message.color)
    const geometry = new THREE.SphereGeometry(0.6, 16, 16)
    const material = new THREE.MeshBasicMaterial({ color })
    const star = new THREE.Mesh(geometry, material)
    star.position.set(
      (message.position_x - 0.5) * 50,
      (message.position_y - 0.5) * 30,
      Math.random() * 10 - 5
    )
    this.scene.add(star)
    this.stars.set(message.id, star)
  }

  getScene(): THREE.Scene {
    return this.scene
  }

  getStarMesh(id: string): THREE.Mesh | undefined {
    return this.stars.get(id)
  }

  dispatchStars(messages: Message[]) {
    for (const msg of messages) {
      this.addStar(msg)
    }
  }

  private animate = () => {
    this.animationId = requestAnimationFrame(this.animate)

    // 背景星星缓慢旋转
    this.bgStars.rotation.y += 0.0003
    this.bgStars.rotation.x += 0.0001

    // 用户星星微微脉动
    this.stars.forEach(star => {
      const scale = 1 + Math.sin(Date.now() * 0.002 + star.position.x) * 0.1
      star.scale.set(scale, scale, scale)
    })

    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this.animationId)
    window.removeEventListener('resize', this.handleResize)
    this.renderer.domElement.remove()
    this.renderer.dispose()
  }
}
