import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function LandingScene() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0b100e, 0.045)

    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.set(0, 0.4, 7)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setClearColor(0x0b100e, 1)
    mount.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0xc9a227, 0.35)
    const key = new THREE.PointLight(0xe6d08a, 18, 30)
    key.position.set(2, 3, 4)
    scene.add(ambient, key)

    const starShape = new THREE.Shape()
    const spikes = 8
    for (let i = 0; i < spikes * 2; i += 1) {
      const radius = i % 2 === 0 ? 1.7 : 0.72
      const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (i === 0) starShape.moveTo(x, y)
      else starShape.lineTo(x, y)
    }
    starShape.closePath()

    const star = new THREE.Mesh(
      new THREE.ExtrudeGeometry(starShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }),
      new THREE.MeshStandardMaterial({
        color: 0xc9a227,
        metalness: 0.55,
        roughness: 0.28,
        emissive: 0x3a2d0a,
      }),
    )
    star.position.set(0, -1.35, -0.1)
    star.scale.setScalar(0.92)
    scene.add(star)

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.025, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x7d9a84, metalness: 0.4, roughness: 0.4 }),
    )
    ring.position.y = -1.35
    scene.add(ring)

    const particles = new THREE.BufferGeometry()
    const count = 700
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i += 1) {
      positions[i] = (Math.random() - 0.5) * 18
    }
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const points = new THREE.Points(
      particles,
      new THREE.PointsMaterial({ color: 0xe6d08a, size: 0.025, transparent: true, opacity: 0.7 }),
    )
    scene.add(points)

    let frame = 0
    let raf = 0
    const animate = () => {
      frame += 0.008
      star.rotation.z = frame * 0.35
      star.rotation.y = Math.sin(frame) * 0.25
      ring.rotation.x = frame * 0.4
      ring.rotation.y = frame * 0.2
      points.rotation.y = frame * 0.05
      camera.position.x = Math.sin(frame * 0.4) * 0.25
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    const onResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      mount.removeChild(renderer.domElement)
      renderer.dispose()
      star.geometry.dispose()
      ring.geometry.dispose()
      particles.dispose()
    }
  }, [])

  return <div ref={mountRef} className="absolute inset-0" />
}
