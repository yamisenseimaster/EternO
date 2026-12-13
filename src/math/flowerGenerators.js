import { Color, Vector3 } from 'three'
import { createNoise2D } from 'simplex-noise'

const { sin, cos, sqrt, PI, abs, pow } = Math
const TAU = 2 * PI
const golden = PI * (3 - sqrt(5))
const clamp = x => Math.max(0, Math.min(1, x))
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function randomSource(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}
const noise = createNoise2D(randomSource(731))
const palette = new Map()
function color(hex) {
  if (!palette.has(hex)) palette.set(hex, new Color(hex))
  return palette.get(hex).clone()
}
const mix = (a,b,t) => color(a).lerp(color(b),clamp(t))
const radial = (angle,r,h,w=0) => new Vector3(
  cos(angle)*r - sin(angle)*w, h, sin(angle)*r + cos(angle)*w
)

// Local Y is the axis of the corolla. Each whorl has a different opening.
export function tulip(u,v,i) {
  const outer = i < 3
  const x = 2*u-1
  const dome = sin(PI*u)
  const a = i*TAU/3 + (outer ? 0 : PI/3) + .13*v + .042*sin(i*11)
  const arc = (.34 + .96*pow(sin(PI*v*.87),.43)) * (outer ? 1 : .94)
  const shoulder = pow(sin(PI*v*.67),.44)
  const lip = smooth(.7,1,v)
  const radius = .024 + (outer ? .273 : .221)*shoulder
    - .026*lip + .026*dome*sin(PI*v) + .033*lip*sin(i*4+u*5)
  const height = (.745 + .036*sin(i*8) + (outer ? 0 : .061))*v
    - (.202*x*x + .007*cos(u*12+i) + .004*sin(23*u))*v**4
  return radial(a+x*arc, radius, height)
}

export function lily(u,v,i) {
  const x = 2*u-1
  const a = i*PI/3 + .09*sin(4*i)
  const back = smooth(.5,1,v)
  const span = pow(sin(PI*v),.78)
  const width = (.161 + .035*(i%2))*span*(1+.14*v)
  const r = (.79+.046*sin(i*7))*v - .102*back
  const fold = .059*x*x*span - .019*Math.exp(-x*x*65)*span
  const ruffle = .026*sin(26*v+i*3+x)*pow(abs(x),3)*span
  const h = .42*sin(2.41*v) - .365*back + fold + ruffle + .055*v*cos(i*4)
  return radial(a,r,h,x*width + .03*span*sin(v*5+i))
}

export function sunflower(u,v,i) {
  const x = u*2-1
  const a = i*golden
  const span = pow(sin(PI*v),.63)
  const radius = .203 + (.465+.045*cos(i*17))*v
  const width = .086*span*(1.18-.39*v)
  const pleat = (.028*x*x - .009*cos(3*PI*x))*span
  const h = .063*sin(v*PI) + pleat + .058*cos(i*9)*v - .072*v**4
  return radial(a,radius,h,width*x+.027*sin(i*5)*v*v)
}

export function gerbera(u,v,i) {
  const layer = Math.floor(i/28)
  const x = u*2-1
  const a = TAU*(i%28)/28 + layer*.106 + .017*sin(i*7)
  const length = .56 - .105*layer + .024*cos(i*3)
  const span = pow(sin(PI*v),.41)
  const width = (.052-.004*layer)*span*(.74+.43*v)
  const h = .042*sin(PI*v)+.049*layer*v-.072*v**3
    + .021*sin(i*9)*v + .016*span*(x*x-.4*cos(2*PI*x))
  return radial(a,.112+length*v,h,width*x+.016*v*v*sin(i))
}

export function rose(u,v,i) {
  const x=2*u-1, opening=i/25, curl=smooth(.62,1,v)
  const angle=i*golden+.72*(1-opening)*(1-v)+x*(1.14-.35*opening)*sin(PI*.67*v)
  const radius=.018+(.08+.42*opening)*v**.78+.075*curl*(1-x*x)
  const height=(.49-.13*opening)*v+.11*(1-opening)-.12*x*x*v**3-.07*curl*opening
  return radial(angle,radius,height)
}

export function peony(u,v,i) {
  const x=2*u-1, opening=i/39
  const scallop=.033*cos(11*x+.8*sin(i))*v**3
  const angle=i*golden+x*(.55+.27*opening)*sin(PI*v*.73)
  return radial(angle,.024+(.15+.43*opening)*v**.88,
    (.49-.16*opening)*sin(1.9*v)+.12*(1-opening)-.087*x*x*v+scallop)
}

export function orchid(u,v,i) {
  const x=2*u-1, span=sin(PI*v)**.68
  // Two broad wings, three narrow sepals and the cupped lower lip.
  const angles=[.13,PI-.13,-PI/2,.8,PI-.8,PI/2]
  const lip=i===5, width=lip?.14:i<2?.29:.117
  return radial(angles[i],(lip?.31:i<2?.60:.48)*v,
    (lip?.25:.065)*sin(PI*v)+.086*x*x*span+(lip?.065:.014)*cos(x*5)*v,
    width*x*span)
}

export function poppy(u,v,i) {
  const x=2*u-1, angle=i*PI/2+.11*(i%2)
  const ripple=.03*sin(x*15+i+v*3)*v**2
  return radial(angle+x*1.05*sin(PI*.64*v),.028+.62*v,
    .29*sin(1.9*v)+.075*x*x*v+ripple+.027*(i%2))
}

export function lotus(u,v,i) {
  const ring=Math.floor(i/8), x=u*2-1
  const width=(.19-.033*ring)*sin(PI*v)**.84
  return radial(i*TAU/8+ring*.39,.05+(.61-.145*ring)*v,
    (.20+.12*ring)*v+.09*sin(PI*v)+.06*x*x*sin(PI*v),width*x)
}

const species = {
  rose:{surface:rose,count:26,tilt:.48,stem:1.06,colors:['#800e32','#ff8aa0']},
  peony:{surface:peony,count:40,tilt:.57,stem:1.06,colors:['#a44662','#ffe0d4']},
  orchid:{surface:orchid,count:6,tilt:1.21,stem:1.32,colors:['#743d96','#eed1ff']},
  poppy:{surface:poppy,count:4,tilt:.85,stem:1.22,colors:['#39142b','#ff6348']},
  lotus:{surface:lotus,count:24,tilt:.58,stem:1.08,colors:['#f4cfa5','#fb94b8']},
  tulip: { surface:tulip, count:6, tilt:.07, stem:.91 },
  lily: { surface:lily, count:6, tilt:1.06, stem:1.25 },
  sunflower: { surface:sunflower, count:30, tilt:1.27, stem:1.28 },
  gerbera: { surface:gerbera, count:84, tilt:1.22, stem:1.29 }
}
const axis = new Vector3(1,0,0)
function pigment(type,u,v,i,field) {
  const edge = abs(2*u-1)
  const grain = noise(38*u+i,5*v)
  const vein = sin(76*u + 2*sin(v*4+i) + grain*.7)
  const ribs = .92 + .095*grain + .062*vein
  let c
  if (type==='tulip') {
    c = field
      ? mix('#1f020a','#4a0418',v*2).lerp(color('#7a092b'),v**2)
      : mix('#fff4d6','#ffffff',v)
    const rim = smooth(.93,1,v) + smooth(.91,1,edge)*.54
    c.multiplyScalar((.32+.78*v+.57*rim)*(.81+.19*cos(i*2.1))*(1-.38*edge))
  } else if (species[type].colors) {
    const [base,tip]=species[type].colors
    c=mix(base,tip,.13+.79*v+.07*edge)
    if(type==='orchid' && i===5) c=mix('#f7cb53','#be3980',v)
    if(type==='poppy') c.multiplyScalar(.25+.75*smooth(.12,.46,v))
  } else if (type==='lily') {
    c = mix('#c8d936','#ff1e7a',smooth(.04,.32,v))
    c.lerp(color('#ffcce0'),smooth(.66,1,edge+.045*grain))
    const spot = noise(16*u+i*37,32*v)
    if (v>.17 && v<.68 && edge<.79) c.lerp(color('#390419'),smooth(.59,.73,spot))
  } else if (type==='sunflower') {
    c = mix('#f59e0b','#ffcc00',v+.16*grain).multiplyScalar(.62+.46*v)
  } else {
    c = mix('#e2e8f0','#f8fafc',v).multiplyScalar(.52+.48*v)
  }
  return c.multiplyScalar(ribs)
}

function layer() {
  return { positions:[], colors:[], uvs:[], growthOrder:[] }
}
function vertex(buffer,p,c,u,v,growth) {
  buffer.positions.push(p.x,p.y,p.z)
  buffer.colors.push(c.r,c.g,c.b)
  buffer.uvs.push(u,v)
  buffer.growthOrder.push(growth)
}
function pack(buffer) {
  return Object.fromEntries(Object.entries(buffer).map(([k,a])=>[k,new Float32Array(a)]))
}

// Derivatives stay within the domain even at a pointed tip.
function frame(surface,u,v) {
  const du = surface(clamp(u+.001),v).sub(surface(clamp(u-.001),v))
  const dv = surface(u,clamp(v+.001)).sub(surface(u,clamp(v-.001))).normalize()
  return { normal:du.cross(dv).normalize(), tangent:dv }
}

export function generateFlower(type='tulip',{field=false,seed=42,detail=1}={}) {
  const {surface,count,tilt,stem} = species[type]
  const rand = randomSource(seed)
  const pts = layer(), hair = layer(), streaks = layer()
  const surfSamples = []
  const density = field ? 810 : Math.round(52000*detail)
  const bend = field ? .11 : .046
  const center = t => new Vector3(bend*(sin(PI*t)-.36*sin(TAU*t)),stem*t,.033*sin(PI*t))
  const stemSurface = (u,v) => radial(TAU*u,.015+.007*(1-v),0).add(center(v))
  const head = p => p.applyAxisAngle(axis,tilt).add(center(1))
  const top = type==='tulip' ? 1.76 : 2.07
  function sample(fn,u,v,c,part) {
    const p = fn(u,v)
    const g = clamp(.02+.92*p.y/top+.035*rand())
    if(field && part!=='petal') c.multiplyScalar(.075)
    vertex(pts,p,c.multiplyScalar(.84+.25*rand()),u,v,g)
    surfSamples.push({fn,u,v,p,c,g,part})
  }
  for (let j=0;j<density*.09;j++) {
    const u=rand(),v=rand()
    sample(stemSurface,u,v,mix('#173322','#99b761',.26+.21*sin(TAU*u)+v*.19),'stem')
  }
  for (let i=0;i<3;i++) {
    const a = .23+i*golden
    const start = .09+.18*i
    const leaf = (u,v) => {
      const x = 2*u-1
      const span = pow(sin(PI*v),.82)
      const r = (.42+.08*cos(i*6))*pow(v,1.43)
      const y = (.68-.11*i)*sin(1.56*v)+.057*x*x*span
      return radial(a+.27*v,r,y,.106*x*span).add(center(start))
    }
    for (let j=0;j<density*.051;j++) {
      const u=rand(),v=rand()
      const vein = .31*Math.exp(-900*(u-.5)**2)+.09*sin(u*53)
      sample(leaf,u,v,mix('#0d251c','#779e54',.14+.38*v+vein),'leaf')
    }
  }
  for (let i=0;i<count;i++) {
    const petal = (u,v) => head(surface(u,v,i))
    const n = Math.ceil(density*((type==='sunflower'||type==='gerbera')?.57:.76)/count)
    for (let j=0;j<n;j++) {
      const u = rand(),v = rand()
      sample(petal,u,v,pigment(type,u,v,i,field),'petal')
    }
  }
  if (type==='sunflower'||type==='gerbera') {
    const sun = type==='sunflower'
    const n = Math.round(density*.21)
    const radius = sun ? .273 : .153
    for (let j=0;j<n;j++) {
      const r = sqrt((j+.5)/n), a = golden*j
      const p = radial(a,r*radius,.06+.058*(1-r*r)+.018*rand())
      const c = sun ? mix('#2b1608','#d98218',(.12+.84*r**5)*rand()**2)
        : mix('#a3e635','#ffcf39',r)
      const tip = p.clone().multiplyScalar(1.025)
      tip.y += .019
      const g = .02+.92*head(p).y/top
      vertex(pts,p,c,r,j/n,g)
      if (j%3===0) {
        vertex(hair,p,c,r,0,g)
        vertex(hair,head(tip),c,r,1,g)
      }
    }
  }
  if (type==='lily') {
    for(let i=0;i<6;i++) {
      const a = i*PI/3
      const h = .5+.087*sin(4*i)
      const filament = (u,v)=>head(radial(a,.186*v*v,h*v)
        .add(radial(TAU*u,.007,0)))
      const anther = (u,v)=>head(radial(a,.186+.024*cos(TAU*u)*sin(PI*v),
        h+.023*sin(TAU*u)*sin(PI*v),.132*(v-.5)))
      for(let j=0;j<750*detail;j++) {
        sample(filament,rand(),rand(),color('#f9eb96'),'stem')
        sample(anther,rand(),rand(),mix('#a73b03','#ffb41a',rand()),'pollen')
      }
    }
  }
  const fibers = field ? 65 : Math.round((type==='gerbera'?34000:21500)*detail)
  for(let j=0;j<fibers;j++) {
    const {fn,u,v,p,c,g,part} = surfSamples[Math.floor(rand()*surfSamples.length)]
    const {normal,tangent} = frame(fn,u,v)
    const petal = part==='petal'
    const edge = petal ? smooth(.76,1,Math.max(abs(2*u-1),v)) : 0
    const length = (.009+.037*rand()**2)*(1+edge)*(petal?1:.53)
    const tint = !field && petal ? color(type==='sunflower'?'#ffd044':'#ffffff') : c
    const mid = p.clone().addScaledVector(normal,.6*length).addScaledVector(tangent,.14*length)
    const end = p.clone().addScaledVector(normal,length).addScaledVector(tangent,.78*length)
    vertex(hair,p,tint,0,0,g)
    vertex(hair,mid,tint,0,.5,g)
    vertex(hair,mid,tint,0,.5,g)
    vertex(hair,end,tint,0,1,g)
  }
  const trails = field ? 22 : Math.round((type==='gerbera'?4900:2900)*detail)
  // Select a nearby second sample in the same thin horizontal slice.
  const bins = new Map()
  for(const s of surfSamples) {
    const key = Math.floor(s.p.y*140)
    if (!bins.has(key)) bins.set(key,[])
    bins.get(key).push(s)
  }
  for(let j=0;j<trails;j++) {
    const s = surfSamples[Math.floor(rand()*surfSamples.length)]
    const row = bins.get(Math.floor(s.p.y*140))
    let end
    for(let k=0;k<8;k++) {
      const q = row[Math.floor(rand()*row.length)].p
      if(abs(q.z-s.p.z)<.047 && abs(q.x-s.p.x)<.19 && abs(q.x-s.p.x)>.02) {
        end=q
        break
      }
    }
    if(!end) end=s.p.clone().add(new Vector3((rand()-.5)*.37,.004*rand(),0))
    vertex(streaks,s.p,s.c,0,0,s.g)
    vertex(streaks,end,s.c,1,1,s.g)
  }
  return {PTS:pack(pts),HAIR:pack(hair),STREAKS:pack(streaks)}
}
