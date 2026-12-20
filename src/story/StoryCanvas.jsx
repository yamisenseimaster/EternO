import React,{useEffect,useRef} from 'react'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {FontLoader} from 'three/addons/loaders/FontLoader.js'
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import typeface from 'three/examples/fonts/helvetiker_bold.typeface.json'
import {chapters} from './chapters'
import {paperStudio} from './paperObjects'

const font=new FontLoader().parse(typeface)

function wordMesh(chapter){
  const geometry=new TextGeometry(chapter.word,{font,size:1,depth:.08,curveSegments:6,bevelEnabled:true,bevelThickness:.012,bevelSize:.009,bevelSegments:3})
  geometry.center()
  geometry.computeBoundingBox()
  const size=geometry.boundingBox.getSize(new T.Vector3())
  // Offset the back of the extrusion so its bevel catches light even head-on.
  const positions=geometry.attributes.position
  for(let i=0;i<positions.count;i++){
    const z=positions.getZ(i)
    positions.setXY(i,positions.getX(i)+z*.26,positions.getY(i)+z*.40)
  }
  const face=new T.MeshStandardMaterial({color:chapter.type,roughness:.69})
  const edge=face.clone()
  edge.color.lerp(new T.Color(chapter.dark),.38)
  const mesh=new T.Mesh(geometry,[face,edge])
  mesh.scale.set(14.8/size.x,4.45/size.y,3.6)
  mesh.castShadow=true
  mesh.receiveShadow=true
  return mesh
}

function releaseModel(root){
  root?.traverse(part=>{
    if(!part.isMesh)return
    part.geometry.dispose()
    part.material.map?.dispose()
    part.material.dispose()
  })
}

export default function StoryCanvas({progress,reduced,onReady,onFailure}){
  const surface=useRef(null)
  useEffect(()=>{
    const canvas=surface.current
    let renderer
    try { renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'}) }
    catch { onFailure(); return }
    renderer.setClearColor(0,0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65))
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.VSMShadowMap
    const scene=new T.Scene()
    const camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,55)
    camera.position.z=22
    const room=new RoomEnvironment(), generator=new T.PMREMGenerator(renderer)
    const reflections=generator.fromScene(room,.06)
    scene.environment=reflections.texture
    scene.environmentIntensity=.33
    room.dispose(); generator.dispose()
    scene.add(new T.HemisphereLight(0xfff7ee,0xf7d5d4,1.2))
    const key=new T.DirectionalLight(0xfffaf4,1.30)
    key.position.set(-3,5,16);key.castShadow=true
    Object.assign(key.shadow.camera,{left:-12,right:12,top:9,bottom:-9,far:42})
    key.shadow.mapSize.set(1024,1024); key.shadow.normalBias=.026
    key.shadow.radius=4;key.shadow.blurSamples=6
    scene.add(key)
    const rim=new T.DirectionalLight(0xffdfec,1.25)
    rim.position.set(4,4,-1);scene.add(rim)
    const shadow=new T.Mesh(new T.PlaneGeometry(42,24),new T.ShadowMaterial({opacity:.13}))
    shadow.position.z=-1.88;shadow.receiveShadow=true;scene.add(shadow)
    const studio=paperStudio(),loader=new GLTFLoader()
    let active=true, moving=true
    const layers=chapters.map((chapter,index)=>{
      const root=new T.Group(),actor=new T.Group(),clouds=new T.Group()
      const title=wordMesh(chapter),props=studio.props(index)
      const low=studio.cloudLayer(chapter.cloud,false),high=studio.cloudLayer(chapter.cloudLight,true)
      low.position.z=.1; high.position.set(.28,-.08,.42)
      clouds.add(low,high)
      root.add(title,props,actor,clouds);scene.add(root)
      return {root,title,actor,clouds,props,started:false,model:null}
    })
    function loadPortrait(index){
      const layer=layers[index]
      if(!layer||layer.started)return
      layer.started=true
      loader.load(chapters[index].model,({scene:model})=>{
        if(!active){releaseModel(model);return}
        const height=[7.9,8.1,8.72,8.40,8.0][index]
        model.scale.setScalar(height);model.position.y=height/2-4.68
        model.traverse(part=>{if(part.isMesh){part.castShadow=true;part.material.envMapIntensity=.1}})
        layer.actor.add(model); layer.model=model;moving=true
        onReady(index)
      },undefined,()=>{if(active)onFailure(index)})
    }
    const resize=new ResizeObserver(()=>{
      const {width,height}=canvas.getBoundingClientRect()
      renderer.setSize(Math.max(1,width),Math.max(1,height),false)
      moving=true
    })
    resize.observe(canvas)
    const pointer=new T.Vector2(), gaze=new T.Vector2()
    function aim(e){
      if(e.pointerType==='touch')return
      const rect=canvas.getBoundingClientRect()
      pointer.set((e.clientX-rect.left)/rect.width-.5,.5-(e.clientY-rect.top)/rect.height)
    }
    function reset(){pointer.set(0,0)}
    canvas.addEventListener('pointermove',aim);canvas.addEventListener('pointerleave',reset)
    let previous=-1
    renderer.setAnimationLoop(ms=>{
      if(document.hidden)return
      const p=reduced?Math.round(progress.current):progress.current
      if(reduced&&p===previous&&!moving)return
      moving=false;previous=p
      const center=Math.round(p)
      loadPortrait(center);loadPortrait(center+1);loadPortrait(center-1)
      const time=reduced?0:ms*.001
      gaze.lerp(pointer,.08)
      for(let i=0;i<layers.length;i++){
        const {root,title,actor,props,clouds}=layers[i],d=i-p
        root.visible=Math.abs(d)<1
        if(!root.visible)continue
        title.position.set(0,.86+d*10.8,-1.15)
        actor.position.set(d*16,0,.86)
        actor.rotation.y=reduced?0:gaze.x*.055
        actor.rotation.z=reduced?0:-.055*Math.sin(d*Math.PI)
        props.position.x=d*17.5
        clouds.position.y=-Math.abs(d)*4
        clouds.position.x=d*15
        props.children.forEach((o,j)=>{
          const phase=time*(.65+j%3*.13)+j*1.7
          o.position.y=o.userData.y+(reduced?0:Math.sin(phase)*.10)
          o.position.x=o.userData.x+(reduced?0:gaze.x*.13*(1+o.position.z))
          o.rotation.z=o.userData.r+(reduced?0:Math.sin(phase*.83)*.055)
        })
      }
      renderer.render(scene,camera)
    })
    return ()=>{
      active=false;renderer.setAnimationLoop(null);resize.disconnect()
      canvas.removeEventListener('pointermove',aim);canvas.removeEventListener('pointerleave',reset)
      for(const layer of layers){
        releaseModel(layer.model);layer.title.geometry.dispose();layer.title.material.forEach(material=>material.dispose())
      }
      studio.release();shadow.geometry.dispose();shadow.material.dispose();reflections.dispose()
      key.shadow.dispose();renderer.dispose()
    }
  },[progress,reduced,onReady,onFailure])
  return <canvas ref={surface} className="story-canvas" aria-hidden="true"/>
}
