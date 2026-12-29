import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function canvasTexture(draw: (ctx: CanvasRenderingContext2D, size: number) => void, repeat = 1) {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.Texture()
  draw(ctx, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeat, repeat)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, points = 8) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.42
    const angle = (Math.PI / points) * i - Math.PI / 2
    const px = x + Math.cos(angle) * radius
    const py = y + Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

export function MosqueScene({ dim = false }: { dim?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0a1610, 0.028)
    scene.background = new THREE.Color(0x08140f)

    const camera = new THREE.PerspectiveCamera(56, mount.clientWidth / Math.max(mount.clientHeight, 1), 0.1, 90)
    camera.position.set(0, 1.48, 6.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setClearColor(0x08140f, 1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const wallTex = canvasTexture((ctx, size) => {
      ctx.fillStyle = '#163526'
      ctx.fillRect(0, 0, size, size)
      ctx.strokeStyle = 'rgba(212,175,55,0.28)'
      ctx.lineWidth = 2
      for (let y = 0; y < size; y += 64) {
        for (let x = 0; x < size; x += 64) {
          star(ctx, x + 32, y + 32, 18)
          ctx.stroke()
        }
      }
    }, 4)

    const carpetTex = canvasTexture((ctx, size) => {
      ctx.fillStyle = '#1a4a32'
      ctx.fillRect(0, 0, size, size)
      ctx.strokeStyle = 'rgba(212,175,55,0.35)'
      ctx.lineWidth = 3
      for (let y = 0; y < size; y += 96) {
        for (let x = 0; x < size; x += 96) {
          ctx.strokeRect(x + 10, y + 10, 76, 76)
          star(ctx, x + 48, y + 48, 22)
          ctx.stroke()
        }
      }
    }, 8)

    const aisleTex = canvasTexture((ctx, size) => {
      ctx.fillStyle = '#7a1c1c'
      ctx.fillRect(0, 0, size, size)
      ctx.fillStyle = '#d4af37'
      for (let y = 16; y < size; y += 48) {
        star(ctx, size / 2, y, 10)
        ctx.fill()
      }
    }, 1)

    scene.add(new THREE.AmbientLight(0xf3e0b0, 0.34))
    const lamp = new THREE.PointLight(0xffe2a1, 32, 28)
    lamp.position.set(0, 4.4, 1.2)
    scene.add(lamp)
    const mihrabLight = new THREE.PointLight(0xffd27a, 22, 18)
    mihrabLight.position.set(0, 2.4, -6.4)
    scene.add(mihrabLight)
    scene.add(new THREE.HemisphereLight(0xf0d78c, 0x102018, 0.35))

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.62, roughness: 0.28 })
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a341c, roughness: 0.68 })
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbb98a, roughness: 0.55 })
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82 })

    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 24),
      new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.94 }),
    )
    carpet.rotation.x = -Math.PI / 2
    scene.add(carpet)

    const aisle = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 18),
      new THREE.MeshStandardMaterial({ map: aisleTex, roughness: 0.86 }),
    )
    aisle.rotation.x = -Math.PI / 2
    aisle.position.y = 0.015
    scene.add(aisle)

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.4, 8.2, 0.4), wallMat)
    backWall.position.set(0, 4.1, -8.1)
    scene.add(backWall)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8.2, 18), wallMat)
    leftWall.position.set(-8.1, 4.1, 0)
    scene.add(leftWall)
    const rightWall = leftWall.clone()
    rightWall.position.x = 8.1
    scene.add(rightWall)

    const mihrabFrame = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 14, 48, Math.PI), goldMat)
    mihrabFrame.position.set(0, 2.15, -7.82)
    scene.add(mihrabFrame)
    const mihrabInner = new THREE.Mesh(
      new THREE.CircleGeometry(1.42, 36, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x0a1812, roughness: 0.55, emissive: 0x3a2a08, emissiveIntensity: 0.25 }),
    )
    mihrabInner.position.set(0, 2.15, -7.78)
    scene.add(mihrabInner)
    const mihrabBase = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.7, 0.35), stoneMat)
    mihrabBase.position.set(0, 0.35, -7.8)
    scene.add(mihrabBase)

    const minbar = new THREE.Group()
    for (let i = 0; i < 5; i += 1) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.42), woodMat)
      step.position.set(2.3, 0.16 + i * 0.18, -6.5 + i * 0.28)
      minbar.add(step)
    }
    scene.add(minbar)

    const columnXs = [-6.2, -3.5, 3.5, 6.2]
    for (const z of [-1.2, -4.4]) {
      for (const x of columnXs) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 5.1, 18), stoneMat)
        shaft.position.set(x, 2.55, z)
        scene.add(shaft)
        const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.22, 16), goldMat)
        capital.position.set(x, 5.15, z)
        scene.add(capital)
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.18, 16), goldMat)
        base.position.set(x, 0.1, z)
        scene.add(base)
      }
      for (let i = 0; i < columnXs.length - 1; i += 1) {
        const left = columnXs[i]
        const right = columnXs[i + 1]
        if (left < 0 && right > 0) continue
        const mid = (left + right) / 2
        const radius = (right - left) / 2
        const arch = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 10, 28, Math.PI), goldMat)
        arch.position.set(mid, 5.15, z)
        scene.add(arch)
      }
    }

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(3.6, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x1c4332, roughness: 0.48, metalness: 0.18 }),
    )
    dome.position.set(0, 5.7, -2.4)
    scene.add(dome)
    const domeRing = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.08, 10, 40), goldMat)
    domeRing.rotation.x = Math.PI / 2
    domeRing.position.set(0, 5.72, -2.4)
    scene.add(domeRing)
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 20, Math.PI * 1.35), goldMat)
    crescent.position.set(0, 9.15, -2.4)
    crescent.rotation.z = 0.6
    scene.add(crescent)

    for (const x of [-2.2, 0, 2.2]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 8), goldMat)
      cord.position.set(x, 5.3, 0.4)
      scene.add(cord)
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe2a1, emissive: 0xffc56a, emissiveIntensity: 1.4, roughness: 0.3 }),
      )
      lantern.position.set(x, 4.5, 0.4)
      scene.add(lantern)
      const glow = new THREE.PointLight(0xffd089, 8, 7)
      glow.position.set(x, 4.45, 0.4)
      scene.add(glow)
    }

    for (const x of [-7.85, 7.85]) {
      for (const z of [-5.2, -2.4, 0.4]) {
        const windowFrame = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 20, Math.PI), goldMat)
        windowFrame.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
        windowFrame.position.set(x, 3.3, z)
        scene.add(windowFrame)
        const pane = new THREE.Mesh(
          new THREE.CircleGeometry(0.5, 20, 0, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xf0d78c, emissive: 0xc9a227, emissiveIntensity: 0.55 }),
        )
        pane.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
        pane.position.set(x + (x < 0 ? 0.04 : -0.04), 3.3, z)
        scene.add(pane)
      }
    }

    function addShelf(x: number, quran: boolean) {
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.5, 0.12), woodMat)
      back.position.set(x, 1.85, -1.55)
      scene.add(back)
      for (let row = 0; row < 3; row += 1) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.62), woodMat)
        plank.position.set(x, 0.55 + row * 1.12, -1.25)
        scene.add(plank)
        for (let i = 0; i < 10; i += 1) {
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.82 + (i % 3) * 0.04, 0.4),
            new THREE.MeshStandardMaterial({
              color: quran ? (i % 2 === 0 ? 0x1f6b45 : 0x164830) : i % 2 === 0 ? 0x7a1f1f : 0x5a1d1d,
              roughness: 0.52,
            }),
          )
          book.position.set(x - 1.15 + i * 0.25, 1.02 + row * 1.12, -1.25)
          scene.add(book)
        }
      }
    }
    addShelf(-5.7, true)
    addShelf(5.7, false)

    let frame = 0
    let raf = 0
    const animate = () => {
      frame += 0.0035
      camera.position.x = Math.sin(frame) * 0.12
      camera.position.y = 1.48 + Math.sin(frame * 0.7) * 0.03
      camera.lookAt(0, 1.85, -4.2)
      lamp.intensity = 30 + Math.sin(frame * 3) * 1.6
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    const onResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / Math.max(mount.clientHeight, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          for (const material of materials) {
            const mapped = material as THREE.MeshStandardMaterial
            mapped.map?.dispose()
            material.dispose()
          }
        }
      })
      mount.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none absolute inset-0 ${dim ? 'opacity-40' : 'opacity-100'}`}
    />
  )
}
