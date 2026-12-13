import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const wingVertex = `
varying vec2 local;
void main(){
  local=position.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const wingFragment = `
uniform vec3 silk;
varying vec2 local;
void main(){
  vec2 p=local/vec2(.15,.1);
  float fan=atan(p.y,p.x);
  float band=.5+.5*cos(12.*length(p*vec2(1.,.7))-2.*fan);
  vec3 color=mix(silk*.42,silk*1.28,band);
  float spots=0.;
  for(int i=0;i<5;i++){
    float n=float(i);
    vec2 spot=vec2(.91-.052*n,.85-.158*n);
    spots=max(spots,1.-smoothstep(.022,.056,length((p-spot)*vec2(1.,.83))));
  }
  float eye=length((p-vec2(.46,-.39))*vec2(1.,.87));
  color=mix(color,vec3(.22,.08,.17),1.-smoothstep(.07,.12,eye));
  spots=max(spots,exp(-65.*abs(eye-.12)));
  gl_FragColor=vec4(mix(color,vec3(1.45,1.1,.72),spots),.89);
}`

function wingShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0,0)
  shape.bezierCurveTo(.043,.076,.12,.11,.151,.103)
  shape.bezierCurveTo(.16,.055,.12,.014,.082,-.004)
  shape.bezierCurveTo(.112,-.048,.075,-.089,.049,-.066)
  shape.quadraticCurveTo(.019,-.055,0,0)
  return shape
}

function path(t, index, position) {
  const phase = t*(index ? -.66 : .78)+index*2.9
  return position.set(
    (1.02+.23*Math.sin(t*.9+index))*Math.cos(phase),
    1.56+.22*Math.sin(phase*1.9+index)+index*.19,
    .54*Math.sin(phase)+.08*Math.cos(t*1.2+index)
  )
}

function Butterfly({index}) {
  const body = useRef(), left = useRef(), right = useRef(), trail = useRef()
  const wingUniforms=useMemo(()=>({silk:{value:new THREE.Color(index?"#d691eb":"#ffab70")}}),[index])
  const surface = useMemo(wingShape,[])
  const edges = useMemo(()=>{
    const vertices=[]
    const line=(a,b)=>vertices.push(a.x,a.y,.001,b.x,b.y,.001)
    const outline=surface.getPoints(16)
    outline.slice(1).forEach((p,i)=>line(outline[i],p))
    for(const i of [8,18,24,37,43]) line(new THREE.Vector2(),outline[i])
    return new Float32Array(vertices)
  },[surface])
  const count=52
  const positions=useMemo(()=>new Float32Array(count*3),[])
  const colors=useMemo(()=>{
    const values=[]
    const gold=new THREE.Color('#ffdca1'), pink=new THREE.Color('#db84d2')
    for(let i=0;i<count;i++){
      const age=i/(count-1)
      gold.clone().lerp(pink,age).multiplyScalar((1-age)**1.5*1.6).toArray(values,i*3)
    }
    return new Float32Array(values)
  },[])
  const position=useMemo(()=>new THREE.Vector3(),[])
  useFrame(({clock})=>{
    const t=clock.elapsedTime
    path(t,index,body.current.position)
    path(t+.02,index,position).sub(body.current.position)
    body.current.rotation.set(.14,.48*Math.sin(t*.78+index),.18*Math.sin(t+index))
    const beat=.13+.91*(1+Math.sin(t*(index?8:9.2)+index+.24*Math.sin(t*2)))*.5
    left.current.rotation.y=beat
    right.current.rotation.y=-beat
    for(let i=0;i<count;i++){
      const age=i/(count-1)
      path(t-age*.94,index,position)
      position.y+=age*(.022*Math.sin(i*2.4+t)-.065)
      position.z+=age*.022*Math.cos(i*4.1+t)
      position.toArray(positions,i*3)
    }
    trail.current.needsUpdate=true
  })
  return <>
    <group ref={body} scale={1.65}>
      {[-1,1].map(side=><group key={side} ref={side<0?left:right} scale={[side,1,1]}>
        <mesh><shapeGeometry args={[surface]}/>
          <shaderMaterial uniforms={wingUniforms} transparent depthWrite={false} side={THREE.DoubleSide}
            vertexShader={wingVertex} fragmentShader={wingFragment}/></mesh>
        <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[edges,3]}/></bufferGeometry>
          <lineBasicMaterial color={index?"#e9c5ef":"#ffdf9a"} toneMapped={false}/></lineSegments>
      </group>)}
      <mesh scale={[.009,.047,.009]}><sphereGeometry args={[1,10,8]}/>
        <meshBasicMaterial color={[2.3,1.6,.85]}/></mesh>
    </group>
    <points frustumCulled={false}><bufferGeometry>
      <bufferAttribute ref={trail} attach="attributes-position" args={[positions,3]}/>
      <bufferAttribute attach="attributes-color" args={[colors,3]}/>
    </bufferGeometry><pointsMaterial vertexColors size={.018} transparent depthWrite={false}
      blending={THREE.AdditiveBlending}/></points>
  </>
}

export default function Butterflies(){
  return <><Butterfly index={0}/><Butterfly index={1}/></>
}
