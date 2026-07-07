import * as THREE from 'three'
import type { Message } from '../types'

interface StarNode {
  id: string
  mesh: THREE.Mesh
  position: THREE.Vector3
  message: Message
}

interface ConstellationEdge {
  from: string
  to: string
  line: THREE.Line
  color: THREE.Color
  pulsePhase: number
}

export class ConstellationLines {
  private scene: THREE.Scene
  private nodes: Map<string, StarNode> = new Map()
  private edges: ConstellationEdge[] = []
  private lineMaterial: THREE.LineBasicMaterial
  private maxConnections = 3
  private connectionDistance = 25

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.lineMaterial = new THREE.LineBasicMaterial({
      transparent: true,
      opacity: 0.3,
    })
  }

  registerStar(id: string, mesh: THREE.Mesh, message: Message) {
    this.nodes.set(id, {
      id,
      mesh,
      position: mesh.position.clone(),
      message,
    })
  }

  build() {
    // 清除旧连线
    this.clearLines()

    // 需要 ≥ 2 颗星才能连线
    if (this.nodes.size < 2) return

    const nodeList = Array.from(this.nodes.values())

    // 1. 按空间距离构建邻近图 (MST-like)
    const connected = new Set<string>()
    const edges: { from: StarNode; to: StarNode; distance: number; score: number }[] = []

    for (let i = 0; i < nodeList.length; i++) {
      const neighbors: { node: StarNode; distance: number; score: number }[] = []

      for (let j = 0; j < nodeList.length; j++) {
        if (i === j) continue
        const dist = nodeList[i].position.distanceTo(nodeList[j].position)
        if (dist > this.connectionDistance) continue

        // 相似度得分: 距离越近 + 同情绪加分
        let score = 1 - (dist / this.connectionDistance)
        if (nodeList[i].message.color === nodeList[j].message.color) {
          score += 0.3 // 同情绪加分
        }
        neighbors.push({ node: nodeList[j], distance: dist, score })
      }

      // 取得分最高的 N 个
      neighbors.sort((a, b) => b.score - a.score)
      for (const n of neighbors.slice(0, this.maxConnections)) {
        const key = [nodeList[i].id, n.node.id].sort().join('|')
        if (!connected.has(key)) {
          connected.add(key)
          edges.push({
            from: nodeList[i],
            to: n.node,
            distance: n.distance,
            score: n.score,
          })
        }
      }
    }

    // 2. 画线
    for (const edge of edges) {
      this.drawEdge(edge.from, edge.to, edge.score)
    }
  }

  private drawEdge(from: StarNode, to: StarNode, score: number) {
    const points = [
      from.position.clone(),
      to.position.clone(),
    ]
    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    const color = new THREE.Color(from.message.color).lerp(
      new THREE.Color(to.message.color),
      0.5
    )

    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.15 + score * 0.25, // 得分越高越亮
    })
    const line = new THREE.Line(geometry, material)
    this.scene.add(line)

    this.edges.push({
      from: from.id,
      to: to.id,
      line,
      color,
      pulsePhase: Math.random() * Math.PI * 2,
    })
  }

  animate(time: number) {
    const slowTime = time * 0.001
    for (const edge of this.edges) {
      // 柔和脉冲
      const pulse = 0.5 + 0.5 * Math.sin(slowTime * 1.5 + edge.pulsePhase)
      ;(edge.line.material as THREE.LineBasicMaterial).opacity = (0.15 + 0.25) * pulse
    }
  }

  private clearLines() {
    for (const edge of this.edges) {
      this.scene.remove(edge.line)
      edge.line.geometry.dispose()
      ;(edge.line.material as THREE.LineBasicMaterial).dispose()
    }
    this.edges = []
  }

  dispose() {
    this.clearLines()
    this.nodes.clear()
  }
}
