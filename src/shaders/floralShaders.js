import { ShaderMaterial, AdditiveBlending, NormalBlending } from 'three'

export const floralVertex = /* glsl */ `
uniform float uTime, uProgress, uWindStrength, uPixelRatio, uHeight;
attribute vec3 pigment;
attribute float growthOrder;
#ifdef FIELD
  attribute vec4 placement; // xyz and scale
  attribute vec4 variation; // yaw, lean, phase and brightness
#endif
varying vec3 vLight;
varying float vAlpha;
varying vec2 vUv;

float hash(vec3 p) {
  p = fract(p * vec3(.1031,.11369,.13787));
  p += dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}
mat2 rotate2(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main() {
  vec3 p = position;
  float phase = 0.;
  float strength = 1.;
  float scale = 1.;
  #ifdef FIELD
    phase = variation.z;
    strength = variation.w;
    scale = placement.w;
    p.xz = rotate2(variation.x)*p.xz;
    p.xy = rotate2(variation.y)*p.xy;
  #endif
  float age = uProgress-growthOrder;
  float visible = smoothstep(-.055,.015,age)*smoothstep(0.,.04,uProgress);
  float dust = 1.-smoothstep(-.04,.085,age);
  vec3 seed = vec3(hash(position),hash(position.yzx+11.),hash(position.zxy+23.));
  float wave = uTime*2.7 + seed.x*6.283185;
  p += dust*(seed-.5)*vec3(.61,.38,.49);
  p.xz += dust*.115*vec2(sin(wave+position.y*8.),cos(wave*1.3));
  float sway = sin(.83*uTime+phase)+.32*sin(1.43*uTime+phase*2.+position.y);
  p.xz += uWindStrength*position.y*position.y*vec2(sway,.42*cos(.64*uTime+phase));
  #ifdef FIELD
    p = p*scale+placement.xyz;
  #endif
  vec4 view = modelViewMatrix*vec4(p,1.);
  gl_Position = projectionMatrix*view;
  if(visible<.001) gl_Position = vec4(2.,2.,2.,1.);
  float distanceToEye = max(.01,-view.z);
  // Keep distant rows hazy while allowing the entire garden to stay
  // legible when the camera pulls back beyond the planting.
  float orbitDistance = distance(cameraPosition,vec3(0.,1.2,0.));
  float fogDepth = max(0.,distanceToEye-max(0.,orbitDistance-6.58));
  float fog = exp(-.035*.035*fogDepth*fogDepth);
  vLight = pigment*strength*fog*(1.+dust*1.6);
  #ifdef FIELD
    // The two seeded angles give each tulip an independent period and offset.
    float period = mix(92.,138.,variation.x/6.28);
    float pulseTime = mod(uTime + period*variation.z/6.28, period);
    float envelope = smoothstep(0.,2.4,pulseTime)*(1.-smoothstep(2.4,5.6,pulseTime));
    float petals = smoothstep(.005,.04,pigment.r-pigment.g);
    vLight += vec3(2.0,.34,.43)*envelope*petals*fog;
  #endif
  vAlpha = visible;
  vUv = uv;
  #ifdef POINTS_LAYER
    float pixels = uHeight*uPixelRatio*projectionMatrix[1][1]*.5/distanceToEye;
    #ifdef FIELD
      float diameter = .047*scale;
    #else
      float diameter = .013;
    #endif
    gl_PointSize = clamp(pixels*diameter*(.82+.39*seed.y),1.,18.*uPixelRatio);
  #endif
}
`

const output = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`
export const pointsFragment = /* glsl */ `
varying vec3 vLight;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord*2.-1.);
  if(d>.91) discard;
  float coverage = 1.-smoothstep(.79,1.,d);
  gl_FragColor = vec4(vLight,coverage*vAlpha);
  ${output}
}
`
export const hairFragment = /* glsl */ `
varying vec3 vLight;
varying float vAlpha;
varying vec2 vUv;
void main() {
  float opacity = mix(.128,.014,vUv.y);
  gl_FragColor = vec4(vLight,opacity*vAlpha);
  ${output}
}
`
export const streaksFragment = /* glsl */ `
varying vec3 vLight;
varying float vAlpha;
varying vec2 vUv;
void main() {
  float opacity = .05+.07*(1.-abs(2.*vUv.x-1.));
  gl_FragColor = vec4(vLight,opacity*vAlpha);
  ${output}
}
`
const fragments = { PTS:pointsFragment, HAIR:hairFragment, STREAKS:streaksFragment }
export function floralMaterial(layer,field=false) {
  const points = layer==='PTS'
  return new ShaderMaterial({
    defines:{ ...(points && {POINTS_LAYER:1}), ...(field && {FIELD:1}) },
    uniforms:{
      uTime:{value:0},uProgress:{value:0},uWindStrength:{value:.013},
      uPixelRatio:{value:1},uHeight:{value:800}
    },
    vertexShader:floralVertex,fragmentShader:fragments[layer],
    transparent:true,depthWrite:points,depthTest:true,
    blending:points ? NormalBlending : AdditiveBlending,
    toneMapped:false
  })
}
