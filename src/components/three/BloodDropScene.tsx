import { Float, OrbitControls, Sparkles } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function BloodDropMesh() {
  const groupRef = useRef<THREE.Group>(null)
  const coreLightRef = useRef<THREE.PointLight>(null)

  const dropGeometry = useMemo(() => {
    // Sculpted teardrop profile: rounded base, tapered point at the top.
    const profile: Array<[number, number]> = [
      [0.0, -1.28],
      [0.22, -1.26],
      [0.45, -1.17],
      [0.65, -1.02],
      [0.8, -0.8],
      [0.89, -0.52],
      [0.92, -0.2],
      [0.9, 0.12],
      [0.83, 0.44],
      [0.71, 0.74],
      [0.55, 1.02],
      [0.37, 1.28],
      [0.19, 1.5],
      [0.0, 1.66],
    ]
    const points = profile.map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(points, 64)
  }, [])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.28
      // Subtle heartbeat-like scale pulse
      const pulse = 1 + Math.sin(t * 2.4) * 0.022
      groupRef.current.scale.set(pulse, pulse, pulse)
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 2.2 + Math.sin(t * 2.4) * 0.6
    }
  })

  return (
    <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.55}>
      <group ref={groupRef}>
        <mesh geometry={dropGeometry} castShadow>
          <meshPhysicalMaterial
            color="#d90429"
            emissive="#6a040f"
            emissiveIntensity={0.55}
            roughness={0.14}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.08}
            ior={1.45}
            reflectivity={0.9}
          />
        </mesh>
        <pointLight
          ref={coreLightRef}
          position={[0, -0.2, 0.4]}
          color="#fb7185"
          intensity={2.4}
          distance={5}
        />
      </group>
    </Float>
  )
}

function ConnectionNetwork() {
  const networkRef = useRef<THREE.Group>(null)

  const { nodePositions, linePositions } = useMemo(() => {
    const count = 18
    const nodes: THREE.Vector3[] = []
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 2.05 + (i % 3) * 0.18
      nodes.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.85,
          r * Math.sin(phi) * Math.sin(theta),
        ),
      )
    }

    const segments: number[] = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 2.25) {
          segments.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z,
          )
        }
      }
    }

    return {
      nodePositions: nodes,
      linePositions: new Float32Array(segments),
    }
  }, [])

  useFrame((state) => {
    if (!networkRef.current) return
    const t = state.clock.getElapsedTime()
    networkRef.current.rotation.y = -t * 0.12
    networkRef.current.rotation.z = Math.sin(t * 0.25) * 0.08
  })

  return (
    <group ref={networkRef}>
      {nodePositions.map((pos, idx) => (
        <mesh key={idx} position={[pos.x, pos.y, pos.z]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshBasicMaterial color={idx % 3 === 0 ? '#fb7185' : '#fda4af'} />
        </mesh>
      ))}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#e11d48" transparent opacity={0.28} />
      </lineSegments>
    </group>
  )
}

function CameraRig() {
  useFrame((state) => {
    const targetX = state.pointer.x * 0.45
    const targetY = state.pointer.y * 0.3
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetX,
      0.04,
    )
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetY,
      0.04,
    )
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

export default function BloodDropScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-4, -3, -3]} intensity={1.1} color="#e11d48" />
      <spotLight
        position={[0, 5, 2]}
        angle={0.45}
        penumbra={1}
        intensity={1.5}
        color="#ffe4e6"
      />

      <BloodDropMesh />
      <ConnectionNetwork />
      <Sparkles
        count={48}
        scale={5.2}
        size={2}
        speed={0.35}
        opacity={0.55}
        color="#fb7185"
      />

      <CameraRig />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.55}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
      />
    </Canvas>
  )
}
