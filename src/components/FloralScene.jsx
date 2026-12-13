import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import { generateFlower, randomSource } from '../math/flowerGenerators'
import { floralMaterial } from '../shaders/floralShaders'
import MoonSky from './MoonSky'
import PearlButterfly from './PearlButterfly'


import Fireflies from './Fireflies'

function fieldLayout() {
  const rand = randomSource(913)
  const positions = [], variations = []
  // Sample the classic heart by arc length so its cleft and point stay crisp.
  const outline = new THREE.CurvePath()
  const point = t => new THREE.Vector2(
    8 * Math.sin(t)**3,
    -.5 * (13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))
  )
  let previous = point(0)
  for (let i=1; i<=360; i++) {
    const next = point(i*Math.PI/180)
    outline.add(new THREE.LineCurve(previous,next))
    previous = next
  }
  const sites = Array.from({length:108}, (_,i)=>outline.getPoint(i/108))
  const border = sites.slice()
  while (sites.length < 920) {
    let best, bestSpacing = -1
    for (let trial=0; trial<28; trial++) {
      const p = new THREE.Vector2(rand()*16-8,rand()*15-6.3)
      if (Math.hypot(p.x*2.28,p.y*1.5)<1.25 || !inside(p)) continue
      let spacing=Infinity
      for(const site of sites){
        const dx=(site.x-p.x)*2.28, dz=(site.y-p.y)*1.5
        spacing=Math.min(spacing,dx*dx+dz*dz)
        if(spacing<=bestSpacing) break
      }
      if (spacing>bestSpacing) { best=p; bestSpacing=spacing }
    }
    if (best) sites.push(best)
  }
  function inside(p) {
    let result=false
    for (let i=0,j=border.length-1; i<border.length; j=i++) {
      const a=border[i], b=border[j]
      if ((a.y>p.y)!==(b.y>p.y) && p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x) result=!result
    }
    return result
  }
  for (const {x,y:z} of sites) {
    positions.push(x*2.28,-.12+.1*rand(),z*1.5,.78+.20*rand())
    variations.push(rand()*6.28,(rand()-.5)*.44,rand()*6.28,.78+rand()**2*1.2)
  }
  return {
    placement:new THREE.InstancedBufferAttribute(new Float32Array(positions),4),
    variation:new THREE.InstancedBufferAttribute(new Float32Array(variations),4)
  }
}

function buildLayers(type,field,detail,seed) {
  const layers = generateFlower(type,{field,detail,seed})
  const instances = field && planting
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
const fieldDirection = new THREE.Vector3(0,.58,1).normalize()
const portraitDirection = new THREE.Vector3(0,.16,1).normalize()
const overviewDirection = new THREE.Vector3(0,1.65,1).normalize()

// Radius about the orbit target, including the petals of the outermost plant.
const planting = fieldLayout()
const fieldInstances = planting.placement
const plantingBounds = new THREE.Box3()

for (let i=0; i<fieldInstances.count; i++) {
  const root = new THREE.Vector3().fromBufferAttribute(fieldInstances,i)
  const margin = fieldInstances.getW(i)
  plantingBounds.expandByPoint(root.clone().add(new THREE.Vector3(-margin,0,-margin)))
  plantingBounds.expandByPoint(root.clone().add(new THREE.Vector3(margin,2*margin,margin)))

}
const plantingCenter = plantingBounds.getCenter(new THREE.Vector3())
const screenUp = new THREE.Vector3().crossVectors(overviewDirection,new THREE.Vector3(1,0,0))

function fieldFraming(vertical,horizontal) {
  // Allow space for the bottom controls and balance the projected petals in perspective.
  const top = .94*Math.tan(vertical), bottom = .82*Math.tan(vertical)
  const side = .94*Math.tan(horizontal)
  let upper=-Infinity, lower=-Infinity, width=0
  for(let i=0;i<fieldInstances.count;i++){
    const p=new THREE.Vector3().fromBufferAttribute(fieldInstances,i).sub(plantingCenter)
    const radius=fieldInstances.getW(i)
    p.y+=radius
    const depth=p.dot(overviewDirection)+radius
    const height=p.dot(screenUp)
    upper=Math.max(upper,depth+(height+radius)/top)
    lower=Math.max(lower,depth+(-height+radius)/bottom)
    width=Math.max(width,depth+(Math.abs(p.x)+radius)/side)
  }
  const shift=(upper-lower)/(1/top+1/bottom)
  return {distance:Math.max(width,upper-shift/top),target:plantingCenter.clone().addScaledVector(screenUp,shift)}
}

function CameraNavigation({studio,overview,aspect}) {
  const controls = useRef()
  const gardenDirection = aspect < 1 ? portraitDirection : fieldDirection
  const camera = useThree(state=>state.camera)
  const vertical = THREE.MathUtils.degToRad(camera.fov*.5)
  const horizontal = Math.atan(Math.tan(vertical)*aspect)
  const fitDistance = 1.9*1.06/Math.sin(Math.min(vertical,horizontal))
  const framing = useMemo(()=>fieldFraming(vertical,horizontal),[vertical,horizontal])
  const overviewDistance = studio ? fitDistance : framing.distance
  const presetDistance = overview ? overviewDistance : studio ? 4.65 : 6.58

  const lastDistance = useRef(presetDistance)
  const offset = useMemo(()=>new THREE.Vector3(),[])
  const spherical = useMemo(()=>new THREE.Spherical(),[])
  useFrame(()=>{
    if (studio || !controls.current) return
    const target = controls.current.target
    offset.copy(camera.position).sub(target)
    const distance = offset.length()
    const lift = d=>THREE.MathUtils.smoothstep(d,6.58,Math.max(10,overviewDistance))*(Math.asin(overviewDirection.y)-Math.asin(gardenDirection.y))
    const delta = lift(distance)-lift(lastDistance.current)
    lastDistance.current = distance
    if (Math.abs(delta)<0.000001) return
    spherical.setFromVector3(offset)
    spherical.phi = THREE.MathUtils.clamp(spherical.phi-delta,.07,1.55)
    target.lerpVectors(orbitTarget,framing.target,THREE.MathUtils.smoothstep(distance,6.58,overviewDistance))
    camera.position.copy(offset.setFromSpherical(spherical)).add(target)
    camera.lookAt(target)
  })
  useLayoutEffect(()=>{
    lastDistance.current = presetDistance
    const orbit = controls.current
    orbit.enableDamping = false
    orbit.update()
    orbit.enableDamping = true
    orbit.target.copy(overview && !studio ? framing.target : orbitTarget)
    camera.position.copy(overview ? overviewDirection : studio ? initialDirection : gardenDirection)
      .multiplyScalar(presetDistance).add(orbit.target)
    orbit.update()
  },[camera,studio,overview,presetDistance,framing,gardenDirection])

  return <OrbitControls ref={controls} target={focus} enablePan={false} enableZoom
    minDistance={1.4} maxDistance={studio ? Math.max(9,fitDistance*1.12) : overviewDistance}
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
    {!studio && <><Flower type="tulip" field/><Fireflies planting={fieldInstances}/></>}
    <group ref={hero} scale={scale} position={[0,1.2*(1-scale),0]}>
      {!studio && <PearlButterfly/>}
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

