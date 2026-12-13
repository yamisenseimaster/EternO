import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Each light drifts around a flower. A few stay near the central bloom.
const vertex = `
attribute vec3 rhythm;
uniform float time;
uniform float pixels;
uniform float pixelRatio;
varying float glow;
void main() {
  float phase = rhythm.x;
  float t = time * rhythm.y;
  vec3 p = position + vec3(
    .46*sin(t+phase)+.12*sin(t*2.1),
    .22*sin(t*1.39+phase)+.085*cos(t*2.3+phase),
    .39*cos(t*.87+phase));
  float pulse = .5+.5*sin(t*2.7+phase+sin(t*.83));
  glow = .19+.81*pow(pulse,2.4);
  vec4 eye = modelViewMatrix * vec4(p,1.);
  gl_Position = projectionMatrix * eye;
  gl_PointSize = clamp(pixels*rhythm.z*(.8+.2*glow)/max(.2,-eye.z),11.*pixelRatio,48.*pixelRatio);
}`
const fragment = `
varying float glow;
void main() {
  float r = length(gl_PointCoord-.5)*2.;
  float halo = exp(-5.*r*r)*(1.-smoothstep(.68,1.,r));
  float core = exp(-33.*r*r);
  vec3 color = vec3(1.,.56,.12)*halo*.55 + vec3(1.95,1.65,.72)*core;
  gl_FragColor = vec4(color*glow,1.);
}`

export default function Fireflies({planting}) {
  const material = useRef()
  const swarm = useMemo(()=>{
    const origins=[], rhythms=[]
    for(let i=0;i<130;i++){
      const angle=i*2.399963
      const site=(i*79)%planting.count
      const near=i<12
      const outside=i>=70
      const radius=outside ? 1.05+.68*(.5+.5*Math.sin(i*4.17)) : 1
      const anchor=outside ? (i*29)%108 : site
      origins.push(near?1.8*Math.cos(angle):planting.getX(anchor)*radius,
        1.1+(outside?2.8:1.25)*(.5+.5*Math.sin(i*1.71)),
        near?1.55*Math.sin(angle):planting.getZ(anchor)*radius)
      rhythms.push(angle,.5+.33*(.5+.5*Math.cos(i*3.1)),.12+.065*(.5+.5*Math.sin(angle)))
    }
    return {positions:new Float32Array(origins),rhythms:new Float32Array(rhythms)}
  },[planting])
  const uniforms=useMemo(()=>({time:{value:0},pixels:{value:600},pixelRatio:{value:1}}),[])
  useFrame(({clock,gl,size})=>{
    uniforms.pixelRatio.value=gl.getPixelRatio()
    uniforms.time.value=clock.elapsedTime
    uniforms.pixels.value=size.height*gl.getPixelRatio()
  })
  return <points frustumCulled={false} renderOrder={4}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[swarm.positions,3]}/>
      <bufferAttribute attach="attributes-rhythm" args={[swarm.rhythms,3]}/>
    </bufferGeometry>
    <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}
      transparent blending={THREE.AdditiveBlending} depthWrite={false}/>
  </points>
}
