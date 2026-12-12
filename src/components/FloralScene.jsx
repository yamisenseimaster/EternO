import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import { generateFlower, randomSource } from '../math/flowerGenerators'
import { floralMaterial } from '../shaders/floralShaders'
import MoonSky from './MoonSky'

function fieldLayout() {
  const rand = randomSource(913)
  const positions = [], variations = []
  for(let row=0;row<18;row++) {
    const z = 4.6-row*.72-.028*row*row
    const width = Math.max(3.4,(6.5-z)*.83)
    const count = 10+row
    for(let j=0;j<count;j++) {
      const x = width*((j+.12+.76*rand())/count*2-1)
      const depth = z+.61*(rand()-.5)
      if(Math.hypot(x,depth)<1.12 || (depth>0 && Math.abs(x)<.42 && depth<3.7)) continue
      const scale = .53+.27*rand()
      positions.push(x,-.16+.17*rand(),depth,scale)
      variations.push(rand()*6.28,(rand()-.5)*.44,rand()*6.28,
        (.52+rand()**2*1.9)*Math.exp(Math.min(0,depth+3)*.13))
    }
  }
  return {
    placement:new THREE.InstancedBufferAttribute(new Float32Array(positions),4),
    variation:new THREE.InstancedBufferAttribute(new Float32Array(variations),4)
  }
}

function buildLayers(type,field,detail,seed) {
  const layers = generateFlower(type,{field,detail,seed})
  const instances = field && fieldLayout()
  return Object.entries(layers).map(([name,data])=>{
    const geometry = field ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry()
    for(const [key,array,size] of [
      ['position',data.positions,3],['pigment',data.colors,3],
      ['uv',data.uvs,2],['growthOrder',data.growthOrder,1]
    ]) geometry.setAttribute(key,new THREE.BufferAttribute(array,size))
    if(field) {
      geometry.instanceCount=instances.placement.count
      for(const [key,attribute] of Object.entries(instances)) geometry.setAttribute(key,attribute)
    }
    const Obj = name==='PTS' ? THREE.Points : THREE.LineSegments
    const object = new Obj(geometry,floralMaterial(name,field))
    object.frustumCulled=false
    object.renderOrder=(name==='PTS'?0:2)+(field?0:1)
    return object
  })
}

function Flower({type,field=false,detail=1,seed=42,progress,...props}) {
  const layers = useMemo(()=>buildLayers(type,field,detail,seed),[type,field,detail,seed])
  useEffect(()=>()=>layers.forEach(obj=>{
    obj.geometry.dispose()
    obj.material.dispose()
  }),[layers])
  useFrame(({clock,gl,size})=>{
    for(const {material} of layers) {
      const uniforms = material.uniforms
      uniforms.uTime.value=clock.elapsedTime
      uniforms.uProgress.value=field?1:progress.current
      uniforms.uPixelRatio.value=gl.getPixelRatio()
      uniforms.uHeight.value=size.height
    }
  })
  return <group {...props}>{layers.map(obj=><primitive key={obj.uuid} object={obj}/>)}</group>
}

const bouquet = [
  ['sunflower',-.46,1.14,-.23],['gerbera',.55,1.04,-.16],
  ['lily',-.17,.84,.36],['tulip',.29,.96,.29]
]
const focus = [0,1.2,0]
const orbitTarget = new THREE.Vector3(...focus)
const initialDirection = new THREE.Vector3(0,1,6.5).normalize()
const overviewDirection = new THREE.Vector3(0,.8,1).normalize()

// Radius about the orbit target, including the petals of the outermost plant.
const fieldInstances = fieldLayout().placement
const plantingBounds = new THREE.Box3()
let fieldRadius = 0
for (let i=0; i<fieldInstances.count; i++) {
  const root = new THREE.Vector3().fromBufferAttribute(fieldInstances,i)
  const margin = fieldInstances.getW(i)
  plantingBounds.expandByPoint(root.clone().add(new THREE.Vector3(-margin,0,-margin)))
  plantingBounds.expandByPoint(root.clone().add(new THREE.Vector3(margin,2*margin,margin)))
  fieldRadius = Math.max(fieldRadius,root.distanceTo(orbitTarget)+2*fieldInstances.getW(i))
}
const plantingCenter = plantingBounds.getCenter(new THREE.Vector3())
const screenUp = new THREE.Vector3().crossVectors(overviewDirection,new THREE.Vector3(1,0,0))

function fieldFramingDistance(vertical,horizontal) {
  let distance = 0
  for (let i=0; i<fieldInstances.count; i++) {
    const offset = new THREE.Vector3().fromBufferAttribute(fieldInstances,i).sub(plantingCenter)
    const margin = fieldInstances.getW(i)*2
    const verticalFit = (Math.abs(offset.dot(screenUp))+margin)/Math.tan(vertical)
    const horizontalFit = (Math.abs(offset.x)+margin)/Math.tan(horizontal)
    distance = Math.max(distance,offset.dot(overviewDirection)+Math.max(verticalFit,horizontalFit))
  }
  return distance*1.12
}

function CameraNavigation({studio,overview,aspect}) {
  const controls = useRef()
  const camera = useThree(state=>state.camera)
  const vertical = THREE.MathUtils.degToRad(camera.fov*.5)
  const horizontal = Math.atan(Math.tan(vertical)*aspect)
  const fitDistance = (studio ? 1.9 : fieldRadius)*1.06/Math.sin(Math.min(vertical,horizontal))
  const overviewDistance = useMemo(()=>studio ? fitDistance : fieldFramingDistance(vertical,horizontal),
    [studio,fitDistance,vertical,horizontal])
  const presetDistance = overview ? overviewDistance : studio ? 4.65 : 6.58

  useLayoutEffect(()=>{
    const orbit = controls.current
    orbit.enableDamping = false
    orbit.update()
    orbit.enableDamping = true
    orbit.target.copy(overview && !studio ? plantingCenter : orbitTarget)
    camera.position.copy(overview ? overviewDirection : initialDirection)
      .multiplyScalar(presetDistance).add(orbit.target)
    orbit.update()
  },[camera,studio,overview,presetDistance])

  return <OrbitControls ref={controls} target={focus} enablePan={false} enableZoom
    minDistance={1.4} maxDistance={Math.max(9,fitDistance*1.12)}
    minPolarAngle={.07} maxPolarAngle={1.55}
    enableDamping dampingFactor={.09} rotateSpeed={.65} zoomSpeed={1.15}/>
}

function Composition({type,studio,replay,overview}) {
  const hero = useRef()
  const depthOfField = useRef()
  const progress = useRef(0)
  const aspect = useThree(s=>s.size.width/s.size.height)
  useEffect(()=>{progress.current=0},[type,replay])
  useFrame(({camera},dt)=>{
    progress.current=Math.min(1,progress.current+dt/1.8)
    if(studio) hero.current.rotation.y+=dt*.24
    else hero.current.rotation.y=0
    if(depthOfField.current) {
      const distance = camera.position.distanceTo(orbitTarget)
      const wideView = THREE.MathUtils.smoothstep(distance,8,22)
      depthOfField.current.bokehScale = (studio ? .4 : 5.5)*(1-wideView)
    }
  },-2)
  // Leave room for the outermost petals throughout a full turn.
  const scale = type==='bouquet'
    ? Math.min(.86,aspect*(studio ? .98 : 1.4))
    : Math.min(1,aspect*(studio ? 1.55 : 2.1))
  return <>
    <color attach="background" args={['#000000']}/>
    <fogExp2 attach="fog" args={['#000000',.035]}/>
    <CameraNavigation studio={studio} overview={overview} aspect={aspect}/>
    {!studio && <Flower type="tulip" field/>}
    <group ref={hero} scale={scale} position={[0,1.2*(1-scale),0]}>
      {type==='bouquet' ? bouquet.map(([kind,angle,size,z],i)=>
        <Flower key={kind} type={kind} detail={.55} seed={100+i} progress={progress}
          rotation={[z*.72,0,angle]} scale={size}/>)
        : <Flower type={type} progress={progress}/>}
    </group>
    <EffectComposer multisampling={0}>
      <DepthOfField ref={depthOfField} target={focus} focalLength={2.5/1200} bokehScale={studio?.4:5.5} height={480}/>
      {!studio && <MoonSky/>}
      <Bloom intensity={1.4} luminanceThreshold={.65} mipmapBlur/>
    </EffectComposer>
  </>
}
export default function FloralScene(props) {
  return <Canvas dpr={[1,1.6]} gl={{antialias:false,alpha:false,toneMapping:THREE.NoToneMapping}}
    camera={{position:[0,2.2,6.5],fov:42,near:.15,far:1200}}>
    <Composition {...props}/>
  </Canvas>
}
