import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {randomSource} from '../math/flowerGenerators'

function sampleButterfly(){
  const rand=randomSource(142)
  const wing=[], body=[]
  const curve=new THREE.Shape()
  curve.moveTo(0,0)
  curve.bezierCurveTo(.07,.14,.27,.27,.36,.26)
  curve.bezierCurveTo(.37,.16,.27,.045,.18,-.004)
  curve.bezierCurveTo(.28,-.06,.20,-.17,.115,-.15)
  curve.quadraticCurveTo(.035,-.12,0,0)
  const rim=curve.getSpacedPoints(320)
  for(let i=0;i<rim.length;i++){
    const tip=rim[i]
    wing.push(tip.x,tip.y,.035*Math.sin(tip.x*8))
    // A sparse membrane between curved radial veins.
    for(let j=0;j<2;j++){
      const r=Math.sqrt(rand())
      wing.push(r*tip.x,r*tip.y,.035*Math.sin(r*tip.x*8)+.009*r*(1-r))
    }
    if(i%26===13){
      for(let j=0;j<54;j++){
        const r=j/54
        wing.push(r*tip.x,r*tip.y+.019*Math.sin(Math.PI*r),.035*Math.sin(r*tip.x*8))
      }
    }
  }
  for(let i=0;i<440;i++){
    const h=rand()*2-1, angle=rand()*Math.PI*2, radius=.017*Math.sqrt(1-h*h)
    body.push(radius*Math.cos(angle),h*.104,radius*Math.sin(angle))
  }
  for(const side of [-1,1])for(let i=0;i<50;i++){
    const t=i/49
    body.push(side*(.005+.064*t*t),.09+.085*t,.015*t)
  }
  return {wing:new Float32Array(wing),body:new Float32Array(body)}
}

function PearlPoints({positions,size,color}){
  return <points>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry>
    <pointsMaterial color={color} size={size} transparent opacity={.84} depthWrite/>
  </points>
}

const whiteButterfly={phase:0,speed:.66,size:.94,color:'#ffffff'}

function flightPath(t,b,out){
  const a=t*b.speed+b.phase
  return out.set(1.35*Math.sin(a)+.26*Math.sin(2.4*a),
    1.67+.34*Math.cos(1.6*a)+.10*Math.sin(3.5*a),
    .73*Math.cos(a)+.17*Math.sin(2.3*a))
}

const trailVertex = `
attribute float softness,age,diameter;
uniform float pixels;
varying float mist,fade;
void main(){
  vec4 eye=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(diameter*pixels/max(.15,-eye.z),1.,100.);
  mist=softness;
  fade=pow(1.-age,1.4)*smoothstep(0.,.06,age);
}`
const trailFragment = `
uniform vec3 tint;
varying float mist,fade;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float radius=dot(p,p);
  if(radius>=1.) discard;
  float profile=exp(-4.*radius)*(1.-smoothstep(.65,1.,radius));
  gl_FragColor=vec4(tint*mix(2.,1.,mist),profile*fade*mix(.96,.11,mist));
}`

function FlightTrail({butterfly}){
  const positionAttr=useRef(), ageAttr=useRef()
  const data=useMemo(()=>{
    const count=250, rand=randomSource(41+Math.floor(butterfly.phase*80))
    const offsets=[], softness=[],diameter=[],seeds=[]
    for(let i=0;i<count;i++){
      const mist=i<50
      softness.push(Number(mist))
      diameter.push(mist?.17+.18*rand():.009+.024*rand())
      offsets.push((rand()-.5)*2,(rand()-.5)*2,(rand()-.5)*2)
      seeds.push(rand())
    }
    return {count,offsets,seeds,softness:new Float32Array(softness),diameter:new Float32Array(diameter),
      positions:new Float32Array(count*3),ages:new Float32Array(count)}
  },[butterfly])
  const uniforms=useMemo(()=>({pixels:{value:640},tint:{value:new THREE.Color(butterfly.color)}}),[butterfly])
  const point=useMemo(()=>new THREE.Vector3(),[])
  useFrame(({clock,size,gl,camera})=>{
    const t=clock.elapsedTime
    uniforms.pixels.value=size.height*gl.getPixelRatio()*camera.projectionMatrix.elements[5]*.5
    for(let i=0;i<data.count;i++){
      const life=data.softness[i]?1.36:1.95
      const age=(t/life+data.seeds[i])%1
      const emitted=t-age*life
      flightPath(emitted,butterfly,point)
      const spread=(data.softness[i]?.045:.22)*(.22+age)
      const curl=emitted*8+butterfly.phase
      point.x+=spread*data.offsets[3*i]
      point.y+=spread*data.offsets[3*i+1]+age*(.09*Math.sin(curl)-.10)
      point.z+=spread*data.offsets[3*i+2]+age*.11*Math.cos(curl)
      point.toArray(data.positions,3*i)
      data.ages[i]=age
    }
    positionAttr.current.needsUpdate=true
    ageAttr.current.needsUpdate=true
  })
  return <points frustumCulled={false} renderOrder={5}>
    <bufferGeometry>
      <bufferAttribute ref={positionAttr} attach="attributes-position" args={[data.positions,3]}/>
      <bufferAttribute ref={ageAttr} attach="attributes-age" args={[data.ages,1]}/>
      <bufferAttribute attach="attributes-softness" args={[data.softness,1]}/>
      <bufferAttribute attach="attributes-diameter" args={[data.diameter,1]}/>
    </bufferGeometry>
    <shaderMaterial uniforms={uniforms} vertexShader={trailVertex} fragmentShader={trailFragment}
      transparent depthWrite={false} blending={THREE.AdditiveBlending}/>
  </points>
}

function Butterfly({butterfly,shape}){
  const flight=useRef(),left=useRef(),right=useRef()
  const tangent=useMemo(()=>new THREE.Vector3(),[])
  useFrame(({clock})=>{
    const t=clock.elapsedTime
    flightPath(t,butterfly,flight.current.position)
    flightPath(t+.025,butterfly,tangent).sub(flight.current.position).normalize()
    flight.current.rotation.set(-.28+.4*tangent.z,.38*Math.sin(t*butterfly.speed+butterfly.phase),-.94*tangent.x)
    const flap=.16+.98*(.5+.5*Math.sin(t*(8+butterfly.speed*3)+butterfly.phase+.48*Math.sin(t*1.8)))
    left.current.rotation.y=flap
    right.current.rotation.y=-flap
  })
  return <>
    <FlightTrail butterfly={butterfly}/>
    <group ref={flight} scale={butterfly.size}>
      <PearlPoints positions={shape.body} size={.006} color={butterfly.color}/>
      {[-1,1].map(side=><group key={side} ref={side<0?left:right} scale={[side,1,1]}>
        <PearlPoints positions={shape.wing} size={.0055} color={butterfly.color}/>
      </group>)}
    </group>
  </>
}

export default function PearlButterfly(){
  const shape=useMemo(sampleButterfly,[])
  return <Butterfly shape={shape} butterfly={whiteButterfly}/>
}