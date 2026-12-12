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
