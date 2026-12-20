import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const group=()=>new T.Group()
const v=(x,y,z=0)=>new T.Vector3(x,y,z)
const rose='#d72d54', blush='#ffa9ba', cream='#fff0de', gold='#edb25c'

// Parts that float together share one draw call per finish.
function batch(root){
  root.updateMatrixWorld(true)
  const batches=new Map()
  root.traverse(part=>{
    if(!part.isMesh)return
    const geometry=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()
    geometry.applyMatrix4(part.matrixWorld)
    for(const name of Object.keys(geometry.attributes))if(!['position','normal'].includes(name))geometry.deleteAttribute(name)
    const list=batches.get(part.material)||[]
    list.push(geometry)
    batches.set(part.material,list)
  })
  const result=group()
  for(const [material,parts] of batches){
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    mesh.castShadow=true
    result.add(mesh)
    parts.forEach(g=>g.dispose())
  }
  return result
}

export function paperStudio(){
  const materials=new Map(), shapes=new Set(), templates=new Map()
  function mesh(geo,color,gloss=false){
    shapes.add(geo)
    const key=color+gloss
    if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:gloss?.29:.77,metalness:gloss?.09:0,side:T.DoubleSide}))
    return new T.Mesh(geo,materials.get(key))
  }
  function place(parent,obj,x,y,z,scale=1,tilt=0){
    obj.position.set(x,y,z); obj.scale.multiplyScalar(scale); obj.rotation.z=tilt; parent.add(obj)
    return obj
  }
  function box(w,h,d,r,color){return mesh(new RoundedBoxGeometry(w,h,d,2,r),color)}
  function sheet(points,color,depth=.045){
    const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    return mesh(new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.016,bevelSegments:2}),color)
  }
  function tube(points,r,color){
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),20,r,7,false),color,true)
  }
  function heart(color){
    const points=[],indices=[],rings=26,steps=56
    for(let j=0;j<=rings;j++){
      const a=Math.PI*j/rings, k=Math.max(.001,Math.sin(a))
      for(let i=0;i<=steps;i++){
        const t=i/steps*Math.PI*2
        points.push(k*Math.sin(t)**3,k*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2)/16,.54*Math.cos(a))
        if(i<steps&&j<rings){
          const n=j*(steps+1)+i
          indices.push(n,n+1,n+steps+1,n+1,n+steps+2,n+steps+1)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3)); geo.setIndex(indices); geo.computeVertexNormals()
    return mesh(geo,color,true)
  }
  function bow(){
    const g=group()
    for(const sign of [-1,1]){
      g.add(tube([[0,0,0],[.25*sign,.28,.02],[.46*sign,.24,0],[.38*sign,.08,.02],[0,0,.04]],.055,rose))
      const ribbon=sheet([[0,0],[.13*sign,-.07],[.28*sign,-.33],[.14*sign,-.28],[.10*sign,-.36]],rose)
      g.add(ribbon)
    }
    return g
  }
  function gift(open){
    const g=group()
    if(open){
      for(const z of [-.33,.33])place(g,box(1,.8,.07,.03,blush),0,0,z)
      for(const x of [-.47,.47])place(g,box(.07,.8,.66,.03,'#f992a9'),x,0,0)
      place(g,box(.95,.06,.65,.02,'#ce6386'),0,-.34,0)
    }else place(g,box(1,.8,.72,.065,blush),0,0,0)
    place(g,box(.18,.81,.73,.025,rose),0,0,.005)
    const lid=group()
    lid.add(box(1.09,.22,.79,.055,'#ffbdc9'),box(.19,.23,.80,.018,rose))
    place(lid,bow(),0,.12,0)
    place(g,lid,open?.55:0,open?1.22:.45,0,1,open?-.42:0)
    if(open){
      place(g,heart(rose),-.12,.70,0,.35,.18)
      place(g,heart(blush),.29,.92,-.12,.21,-.20)
    }
    return g
  }
  function balloon(){
    const g=group()
    place(g,heart('#f46480'),0,.62,0,.83)
    for(const s of [-1,1])g.add(tube([[s*.73,.77,.20],[s*.58,.18,.28],[s*.24,-.52,.16],[s*.15,-.75,0]],.018,gold))
    place(g,gift(false),0,-.98,0,.55,.06)
    return g
  }
  function envelope(){
    const g=group()
    g.add(box(1.55,.9,.15,.06,'#f3b5bd'))
    place(g,sheet([[-.76,.38],[0,1.0],[.76,.38]],'#ffe1d8'),0,0,-.03)
    place(g,heart(rose),.12,.56,.12,.37,-.19)
    place(g,heart(blush),-.37,.71,.10,.21,.22)
    place(g,sheet([[-.76,.39],[0,-.03],[.76,.39],[.76,-.43],[-.76,-.43]],'#ffe7df'),0,0,.18)
    place(g,sheet([[-.74,-.43],[0,.05],[.74,-.43]],'#fff0e8'),0,0,.22)
    return g
  }
  function bouquet(){
    const g=group()
    place(g,sheet([[-.78,.48],[.82,.59],[.12,-.95],[-.08,-1.08]],'#f49aaa',.17),0,0,0)
    place(g,sheet([[-.78,.48],[.30,.15],[.06,-.95]],'#ffc1cc'),0,0,.2)
    const centers=[[-.44,.48],[.40,.56],[0,.79],[0,.40]]
    for(const [x,y] of centers){
      const bud=group()
      for(let i=0;i<20;i++){
        const layer=i/19, positions=[],indices=[]
        for(let j=0;j<=6;j++){
          const height=j/6
          for(let k=0;k<=12;k++){
            const across=k/6-1, arch=1-across*across
            const angle=i*2.40+across*(1.35-layer*.44)+height*.24
            const radius=.024+layer*.12+height*(.021+layer*.14)*(.68+.32*arch)
            positions.push(radius*Math.cos(angle),radius*Math.sin(angle),
              .07+height*(.32+.085*arch-.14*layer)-.045*height**4)
            if(k<12&&j<6){
              const n=j*13+k
              indices.push(n,n+13,n+1,n+1,n+13,n+14)
            }
          }
        }
        const geo=new T.BufferGeometry()
        geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
        const color=new T.Color('#a8183e').lerp(new T.Color('#f96779'),layer*.82)
        bud.add(mesh(geo,'#'+color.getHexString()))
        if(i%2===0){
          const edgePoints=[]
          for(let k=0;k<=12;k++){
            const vertex=(6*13+k)*3
            edgePoints.push(positions.slice(vertex,vertex+3))
          }
          bud.add(tube(edgePoints,.009,layer>.5?'#ff8b99':'#cc3554'))
        }
      }
      bud.rotation.x=-.34;bud.rotation.z=x*1.2
      place(g,bud,x,y,.25)
    }
    place(g,bow(),0,-.55,.27,.73)
    return g
  }
  function sparkle(){
    return sheet([[0,.5],[.085,.09],[.42,0],[.085,-.08],[0,-.5],[-.085,-.08],[-.42,0],[-.085,.09]],'#ffe09a')
  }
  function plane(){
    const g=group()
    g.add(sheet([[-.8,.30],[.71,.18],[-.23,-.18]],cream),sheet([[-.23,-.18],[.71,.18],[-.10,-.42]],'#efa2ab'))
    place(g,sheet([[-.10,-.29],[.71,.18],[.25,-.47]],'#ffddd7'),0,0,.04)
    return g
  }
  function extra(index){
    const g=group()
    if(index===0){
      const petal=mesh(new T.SphereGeometry(1,16,12),'#ffccd8')
      petal.scale.set(.24,.45,.07); g.add(petal)
    }else if(index===1){
      g.add(heart('#ef5266'),tube([[-.43,.5,0],[-.4,1.05,0],[0,1.27,0],[.42,1.04,0],[.43,.54,0]],.10,gold))
      g.add(tube([[.02,.05,.57],[.59,-.20,.62],[.75,-.12,.64]],.085,gold))
    }else if(index===2){
      for(const [x,y,c] of [[-.52,.17,'#ffbd44'],[.32,.65,'#ed5c77'],[.65,-.15,blush]]){
        place(g,heart(c),x,y,0,.53)
        g.add(tube([[x,y-.32,0],[x*.82,-.78,0],[0,-1.55,0]],.015,cream))
      }
    }else if(index===3){
      g.add(tube([[-.35,-.17,0],[-.35,.63,0],[.42,.83,0],[.42,.02,0]],.073,'#b56ec5'))
      for(const [x,y] of [[-.47,-.17],[.3,.02]]){
        const note=mesh(new T.SphereGeometry(1,16,10),'#bd7fd0',true); note.scale.set(.26,.18,.1); place(g,note,x,y,0)
      }
    }else{
      const path=Array.from({length:15},(_,i)=>[.22*Math.cos(i*.58),.7-i*.1,.22*Math.sin(i*.58)])
      g.add(tube(path,.055,gold))
    }
    return g
  }
  function notification(){
    const g=group()
    g.add(box(1.14,.84,.25,.13,rose))
    g.add(sheet([[-.33,-.34],[-.05,-.35],[-.17,-.59]],rose))
    place(g,heart(cream),0,.02,.16,.25);return g
  }
  function object(name,builder){
    if(!templates.has(name))templates.set(name,batch(builder()))
    return templates.get(name).clone()
  }
  function props(index){
    const g=group()
    const entries=[
      ['balloon',balloon,-4.6,2,.55,1.08,-.12],['envelope',envelope,-4.58,-.15,1.2,1.03,.19],
      ['bouquet',bouquet,4.65,.47,1,1.22,-.22],['gift',()=>gift(true),5.80,-2.97,2.1,1.32,-.12],
      ['notice',notification,2.94,2.96,.20,.77,-.16],['plane',plane,-6.72,.75,.1,.80,.23],
      ['heart',()=>heart(rose),6.38,2.23,.3,.39,-.25],['blush',()=>heart(blush),-6.52,2.65,-.48,.27,.21],
      ['heart',()=>heart(rose),3.76,-1.55,1.5,.24,.26],['blush',()=>heart(blush),6.90,-.31,1.2,.23,-.38],
      ['spark',sparkle,-3.55,3.68,-.32,.44,.12],['spark',sparkle,3.66,-2.67,1.35,.42,-.04],
      ['spark',sparkle,7.02,1.13,.1,.31,.14],['extra'+index,()=>extra(index),6.44,.86,1.38,index===2?.67:.49,-.19],
    ]
    if(index===0||index===3||index===4){
      for(let i=0;i<4;i++)entries.push(['extra'+index,()=>extra(index),[-6.5,-3.2,4.16,6.87][i],[1.5,.2,2.75,-1.48][i],.5,.36,i*.7])
    }
    if(index===4){
      for(let i=0;i<14;i++){
        const x=(i%2?1:-1)*(2.5+(i*1.61)%4.8),y=-2.7+(i*1.43)%6.2
        entries.push(['confetti',()=>box(.11,.21,.025,.008,gold),x,y,.64,.67+(i%3)*.15,i*.93])
      }
    }
    for(const [name,build,x,y,z,s,r] of entries){
      const p=place(g,object(name,build),x,y,z,s,r)
      p.userData={x,y,r};p.rotation.y=x>0?-.28:.22
      if(name==='gift')p.rotation.x=.22
    }
    return g
  }
  function cloudLayer(color,front){
    const s=new T.Shape()
    s.moveTo(-9,-5.6);s.lineTo(-9,-2.7)
    const offset=front?-.5:0
    const knots=[[-9,-2.7],[-7.2,-2.95],[-5.85,-3.40],[-4.55,-3.48],[-3.05,-4.12],[-1.6,-4.44],[.2,-4.65],[2.2,-4.37],[3.9,-3.96],[5.05,-3.86],[6.65,-3.09],[8.9,-2.51]]
    for(let i=1;i<knots.length;i++){
      const [x,y]=knots[i], [a,b]=knots[i-1]
      s.bezierCurveTo(a+.12,b+.76+offset,x-.22,y+.78+offset,x,y+offset)
    }
    s.lineTo(9,-6);s.closePath()
    const cloud=mesh(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:12}),color)
    cloud.receiveShadow=true; cloud.castShadow=true
    return cloud
  }
  return {props,cloudLayer,release(){
    shapes.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose())
    templates.forEach(t=>t.traverse(p=>p.geometry?.dispose()))
  }}
}
