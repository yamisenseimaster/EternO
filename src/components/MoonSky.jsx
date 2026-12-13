import { useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { BlendFunction, Effect, EffectAttribute } from 'postprocessing'
import { SRGBColorSpace, TextureLoader, Uniform } from 'three'
import moonPhoto from '../assets/luna-4k.jpg'

// Map the photograph onto the night sky in angular coordinates. The sky has
// a fixed celestial direction, so an orbit can turn fully away from the moon.
const fragment = /* glsl */ `
uniform sampler2D skyPhoto;
uniform mat4 inverseProjection;
uniform mat4 cameraRotation;

float skyHash(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx)*vec3(.1031,.11369,.13787));
  p += dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}

// Each angular cell owns one star. Wrap the seed at the longitude seam.
vec3 starLayer(vec2 angles,float columns,float density,float seed) {
  vec2 grid = angles*(columns/6.2831853);
  vec2 cell = floor(grid);
  cell.x = mod(cell.x,columns);
  cell += seed;
  float rank = skyHash(cell);
  vec2 offset = .22+.56*vec2(skyHash(cell+3.7),skyHash(cell+9.2));
  float radius = length(fract(grid)-offset);
  float width = max(.018+.044*rank*rank, .52*length(fwidth(grid)));
  float core = exp(-radius*radius/(width*width));
  float halo = .095*exp(-radius*radius/(8.*width*width));
  float twinkle = .80+.20*sin(time*(.42+rank*.65)+rank*173.);
  vec3 tint = mix(vec3(.57,.66,1.),vec3(1.,.83,.66),skyHash(cell+5.));
  return tint*(core+halo)*twinkle*smoothstep(1.-density,1.-density+.04,rank);
}

void mainImage(const in vec4 inputColor, const in vec2 uv,
               const in float depth, out vec4 outputColor) {
  outputColor = inputColor;
  if (depth < 1.0) return;
  vec3 eyeRay = (inverseProjection * vec4(uv * 2.0 - 1.0, 1.0, 1.0)).xyz;
  vec3 ray = normalize(mat3(cameraRotation) * eyeRay);
  float longitude = atan(ray.x, -ray.z);
  float latitude = asin(clamp(ray.y, -1.0, 1.0));

  // Normalized texture coordinates keep the restored lunar disc at its
  // original angular diameter (about 0.060 radians) and elevation.
  const vec2 moonUV = vec2(668.0 / 1356.0, 1.0 - 566.5 / 1160.0);
  const vec2 uvPerRadian = vec2(1950.0 / 1356.0, 1950.0 / 1160.0);
  vec2 photoUV = moonUV + vec2(longitude, latitude - 0.136) * uvPerRadian;
  vec3 photo = texture2D(skyPhoto, clamp(photoUV, vec2(0.0, 0.13), vec2(1.0))).rgb;
  float edges = smoothstep(0.0, 0.18, photoUV.x)
              * (1.0 - smoothstep(0.82, 1.0, photoUV.x))
              * (1.0 - smoothstep(0.85, 1.0, photoUV.y));
  float horizon = smoothstep(-0.025, 0.07, latitude);
  vec3 twilight = mix(vec3(0.014, 0.019, 0.025), vec3(0.002, 0.006, 0.012),
                      smoothstep(-0.01, 0.38, latitude));
  vec3 sky = mix(twilight, photo, edges);
  float ridge = latitude-.17-.29*sin(longitude+.42)-.075*sin(3.*longitude);
  float band = exp(-ridge*ridge/.016);
  float filaments = .62+.22*sin(18.*longitude+9.*latitude)+.16*cos(32.*latitude-7.*longitude);
  vec2 angles = vec2(longitude,latitude);
  vec3 galaxy = vec3(.024,.017,.045)*band*filaments;
  galaxy += starLayer(angles,290.,.12+.33*band,17.)*.48;
  galaxy += starLayer(angles,124.,.10,61.)*.9;
  vec3 moonRay = vec3(0.,sin(.136),-cos(.136));
  float moonClearance = smoothstep(.031,.057,length(ray-moonRay));
  outputColor.rgb += galaxy*smoothstep(-.51,-.04,latitude)*moonClearance;
  outputColor.rgb += mix(vec3(0.0014, 0.0010, 0.0020), sky, horizon);
}
`

export default function MoonSky() {
  const camera = useThree(state => state.camera)
  const photo = useLoader(TextureLoader, moonPhoto)
  const effect = useMemo(() => {
    photo.colorSpace = SRGBColorSpace
    return new Effect('MoonSky', fragment, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map([
        ['skyPhoto', new Uniform(photo)],
        ['inverseProjection', new Uniform(camera.projectionMatrixInverse)],
        ['cameraRotation', new Uniform(camera.matrixWorld)]
      ])
    })
  }, [camera, photo])
  return <primitive object={effect}/>
}
