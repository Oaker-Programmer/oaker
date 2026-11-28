import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { mulberry32 } from './textures'

const cloudSeaVertex = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const cloudSeaFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uLight;
  uniform vec3 uShadow;
  uniform vec3 uHighlight;
  uniform vec3 uSky;
  varying vec3 vWorldPosition;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.56;
    mat2 rotation = mat2(0.82, 0.57, -0.57, 0.82);
    #ifdef LOW_QUALITY
    const int OCTAVES = 2;
    #else
    const int OCTAVES = 3;
    #endif
    for (int index = 0; index < OCTAVES; index++) {
      value += amplitude * noise(p);
      p = rotation * p * 2.07 + 11.7;
      amplitude *= 0.49;
    }
    return value;
  }

  float cloudHeight(vec2 p) {
    float drift = uTime * 0.0045;
    float warp = fbm(p * 0.48 + vec2(drift, -drift * 0.35));
    float body = fbm(p * 0.9 + vec2(drift * 0.75, drift * 0.22) + warp * vec2(1.2, 0.6));
    float detail = fbm(p * 2.3 + warp * 0.8 - vec2(drift * 0.4, drift * 0.2));
    return body * 0.69 + warp * 0.2 + detail * 0.11;
  }

  void main() {
    vec2 p = vWorldPosition.xz * 0.07;
    float rawHeight = cloudHeight(p);
    float height = clamp((rawHeight - 0.5) * 1.9 + 0.5, 0.0, 1.0);

    // Derivatives give each billow a readable light and shadow side
    // without sampling the height field three times.
    float slopeX = dFdx(height);
    float slopeZ = dFdy(height);
    vec3 normal = normalize(vec3(-slopeX * 92.0, 1.0, -slopeZ * 92.0));
    vec3 lightDirection = normalize(vec3(-0.55, 0.62, -0.42));
    float diffuse = clamp(dot(normal, lightDirection), 0.0, 1.0);
    float bodyLight = 0.24 + diffuse * 0.8;

    vec3 color = mix(uShadow, uLight, bodyLight);
    color = mix(color, uHighlight, smoothstep(0.55, 0.92, height) * 0.7);
    color += uHighlight * 0.09 * pow(smoothstep(0.4, 0.94, height), 2.0);

    // Distance haze lets the cloud sea dissolve into the horizon.
    float distanceToCentre = length(vWorldPosition.xz - vec2(0.0, -16.0));
    float horizonFade = smoothstep(72.0, 155.0, distanceToCentre);
    color = mix(color, uSky, horizonFade);

    gl_FragColor = vec4(color, 1.0);
  }
`

const puffVertex = /* glsl */ `
  uniform float uTime;
  uniform float uViewportHeight;
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOpacity;
  varying float vDepth;
  varying float vAlpha;

  void main() {
    vec3 transformed = position;
    transformed.x = mod(transformed.x + uTime * aSpeed + 52.0, 104.0) - 52.0;
    vec4 viewPosition = modelViewMatrix * vec4(transformed, 1.0);
    gl_PointSize = aSize * uViewportHeight / max(1.2, -viewPosition.z) * 0.4;
    gl_Position = projectionMatrix * viewPosition;
    vDepth = -viewPosition.z;
    vAlpha = aOpacity;
  }
`

const puffFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  varying float vDepth;
  varying float vAlpha;

  void main() {
    vec4 textureColor = texture2D(uMap, gl_PointCoord);
    float alpha = textureColor.a * vAlpha;
    float fog = 1.0 - smoothstep(58.0, 118.0, vDepth);
    alpha *= fog;
    if (alpha < 0.008) discard;
    float vertical = smoothstep(0.02, 0.92, gl_PointCoord.y);
    float lightFalloff = mix(1.12, 0.78, vertical);
    vec3 color = uColor * (textureColor.rgb * 1.35 + 0.1) * lightFalloff;
    gl_FragColor = vec4(color, alpha);
  }
`

function createCloudSeaMaterial(mobile) {
  return new THREE.ShaderMaterial({
    vertexShader: cloudSeaVertex,
    fragmentShader: cloudSeaFragment,
    defines: mobile ? { LOW_QUALITY: '' } : {},
    uniforms: {
      uTime: { value: 0 },
      uLight: { value: new THREE.Color('#d9d2c5') },
      uShadow: { value: new THREE.Color('#303947') },
      uHighlight: { value: new THREE.Color('#fff4dd') },
      uSky: { value: new THREE.Color('#c8d8e1') },
    },
  })
}

export function CloudSea({ palette, reducedMotion, mobile }) {
  const material = useMemo(() => createCloudSeaMaterial(mobile), [mobile])
  const targets = useRef({
    light: new THREE.Color(palette.cloudLight),
    shadow: new THREE.Color(palette.cloudShadow),
    highlight: new THREE.Color(palette.cloudHighlight),
    sky: new THREE.Color(palette.cloudSeaSky),
  })

  useEffect(() => {
    targets.current.light.set(palette.cloudLight)
    targets.current.shadow.set(palette.cloudShadow)
    targets.current.highlight.set(palette.cloudHighlight)
    targets.current.sky.set(palette.cloudSeaSky)
  }, [palette])

  useEffect(() => () => material.dispose(), [material])

  useFrame(({ clock }, delta) => {
    const timeScale = reducedMotion ? 0.06 : 1
    material.uniforms.uTime.value = clock.elapsedTime * timeScale
    const lerp = Math.min(1, delta * 1.8)
    material.uniforms.uLight.value.lerp(targets.current.light, lerp)
    material.uniforms.uShadow.value.lerp(targets.current.shadow, lerp)
    material.uniforms.uHighlight.value.lerp(targets.current.highlight, lerp)
    material.uniforms.uSky.value.lerp(targets.current.sky, lerp)
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.55, -24]} renderOrder={-2}>
      <planeGeometry args={[400, 400, 1, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

function CloudLayer({ layer, palette, reducedMotion, mobile }) {
  const texture = useLoader(THREE.TextureLoader, layer.sprite)
  const count = Math.round(layer.count * (mobile ? 0.36 : 1))

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    texture.needsUpdate = true
  }, [texture])

  const geometry = useMemo(() => {
    const random = mulberry32(layer.seed)
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const speeds = new Float32Array(count)
    const opacities = new Float32Array(count)
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (random() - 0.5) * 88
      positions[index * 3 + 1] = layer.minY + random() * (layer.maxY - layer.minY)
      positions[index * 3 + 2] = layer.minZ + random() * (layer.maxZ - layer.minZ)
      sizes[index] = layer.minSize + Math.pow(random(), 1.35) * (layer.maxSize - layer.minSize)
      speeds[index] = layer.speed * (0.55 + random() * 0.9)
      opacities[index] = layer.opacity * (0.65 + random() * 0.35)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geo.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1))
    return geo
  }, [count, layer])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: puffVertex,
        fragmentShader: puffFragment,
        uniforms: {
          uTime: { value: 0 },
          uViewportHeight: { value: 900 },
          uMap: { value: texture },
          uColor: { value: new THREE.Color(palette.cloudHighlight) },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
      }),
    // The uniform colours are animated below; only rebuild for a new map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [texture],
  )

  const colorTarget = useRef(new THREE.Color(palette.cloudHighlight))

  useEffect(() => {
    colorTarget.current.set(palette.cloudHighlight)
  }, [palette.cloudHighlight])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame(({ clock, gl }, delta) => {
    const timeScale = reducedMotion ? 0.03 : 1
    material.uniforms.uTime.value = clock.elapsedTime * timeScale
    material.uniforms.uViewportHeight.value = gl.domElement.height
    material.uniforms.uColor.value.lerp(colorTarget.current, Math.min(1, delta * 1.7))
  })

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={layer.renderOrder} />
}

const LAYERS = [
  {
    id: 'background',
    seed: 22,
    count: 24,
    minY: -0.4,
    maxY: 3.6,
    minZ: -38,
    maxZ: -15,
    minSize: 6,
    maxSize: 13,
    speed: 0.13,
    opacity: 0.44,
    renderOrder: 1,
    sprite: 'images/cloud-puff-1.webp',
  },
  {
    id: 'horizon',
    seed: 91,
    count: 16,
    minY: -2.1,
    maxY: 0.5,
    minZ: -18,
    maxZ: -8,
    minSize: 3.6,
    maxSize: 8,
    speed: -0.18,
    opacity: 0.42,
    renderOrder: 2,
    sprite: 'images/cloud-puff-2.webp',
  },
  {
    id: 'mid',
    seed: 41,
    count: 18,
    minY: -2.8,
    maxY: 0.7,
    minZ: -13,
    maxZ: -3,
    minSize: 2.8,
    maxSize: 7.4,
    speed: -0.28,
    opacity: 0.45,
    renderOrder: 3,
    sprite: 'images/cloud-puff-2.webp',
  },
  {
    id: 'foreground',
    seed: 63,
    count: 15,
    minY: -3.35,
    maxY: -0.8,
    minZ: 1.2,
    maxZ: 6,
    minSize: 2.2,
    maxSize: 5.4,
    speed: -0.55,
    opacity: 0.5,
    renderOrder: 4,
    sprite: 'images/cloud-puff-3.webp',
  },
]

export function MovingClouds({ palette, reducedMotion, mobile }) {
  return (
    <>
      {LAYERS.map((layer) => (
        <CloudLayer
          key={layer.id}
          layer={layer}
          palette={palette}
          reducedMotion={reducedMotion}
          mobile={mobile}
        />
      ))}
    </>
  )
}
