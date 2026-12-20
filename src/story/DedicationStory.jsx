import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ChevronLeft, ChevronRight, Volume2, VolumeX} from 'lucide-react'
import {motion, useReducedMotion, useScroll, useSpring, useTransform} from 'framer-motion'
import springSnow from '../assets/spring-snow.mp3'
import {chapters} from './chapters'
import './story.css'

const images = import.meta.glob('../assets/escenas/*.webp', {eager:true, import:'default'})
const art = name => images[`../assets/escenas/${name}.webp`]


// Each prop has its own anchor and width in the landscape and portrait compositions.
const layouts = {
  amor: [
    [3,28,21,10,15,22], [7,9,41,8,7,39], [4,24,56,12,12,52],
    [5,66,12,7,79,16], [10,74,42,12,88,45], [2,87,69,18,88,72],
    [6,6,25,5,6,28], [6,90,18,6,93,27], [6,95,43,4,96,55],
    [6,80,59,3,81,62]
  ],
  dedicacion: [
    [3,31,19,11,18,21], [4,25,51,12,12,49], [5,30,69,6,19,63],
    [7,26,88,9,8,72], [10,75,43,14,86,44], [8,93,57,7,94,58],
    [7,95,38,6,93,34], [2,80,77,23,88,73], [6,5,35,5,5,33],
    [6,13,56,4,6,57], [6,64,9,7,73,13], [6,86,60,4,83,65]
  ],
  tiempo: [
    [3,24,21,10,13,22], [6,9,46,7,6,37], [4,25,57,12,12,52],
    [5,64,14,8,78,17], [10,74,65,13,88,59], [2,90,80,17,88,74],
    [6,90,32,8,90,36], [6,85,39,8,84,42], [6,93,40,7,95,44]
  ],
  siempre: [
    [3,22,23,12,14,22], [4,22,60,14,13,54], [5,34,55,5,20,61],
    [8,5,46,5,5,45], [9,17,53,4,9,48], [9,24,50,4,18,48],
    [5,68,14,7,78,16], [10,76,40,15,87,43], [9,85,13,6,91,23],
    [2,84,75,20,88,72], [6,10,12,5,8,13], [6,15,41,5,8,36],
    [6,94,32,5,95,33], [6,86,45,5,94,54]
  ],
  juntos: [
    [3,10,22,11,10,20], [5,38,22,6,28,24], [5,66,31,7,74,28],
    [4,24,56,12,11,49], [7,95,33,5,94,33], [7,32,85,7,12,67],
    [10,70,82,11,80,65], [2,87,74,19,90,74], [6,71,12,6,73,13],
    [6,94,47,5,94,47], [6,12,60,5,7,61], [6,18,45,3,6,41]
  ]
}

// Coordinates follow the same landscape / portrait anchors as the main props.
const ornaments = {
  amor: [
    ['nube-corazon-algodon',14,12,7,30,12], ['obj-17',84,38,5,90,37],
    ['obj-26',12,60,6,10,64]
  ],
  dedicacion: [
    ['nube-mediana-horizontal',12,17,10,31,13], ['obj-18',80,16,6,84,22],
    ['obj-19',40,9,4,53,10]
  ],
  tiempo: [
    ['nube-ancha-suave',76,16,10,65,10], ['obj-14',12,19,6,28,15],
    ['obj-13',13,60,5,10,65]
  ],
  siempre: [
    ['nube-mini-corazon-brillo',34,11,6,35,13], ['obj-45',83,58,7,88,62],
    ['obj-23',10,30,4,7,28]
  ],
  juntos: [
    ['nube-pequena-esponjosa',86,14,9,84,16], ['obj-52',82,51,6,89,55],
    ['obj-51',19,34,5,19,34]
  ]
}

const ornamentMotion = [
  {x:[-6,6,-6],y:[0,-3,0]},
  {y:[0,-6,0],rotate:[-5,4,-5]},
  {scale:[1,1.045,1],rotate:[3,-3,3]}
]

function Ornaments({chapter,active}) {
  const reduced=useReducedMotion()
  return ornaments[chapter.id].map(([name,x,y,w,mx,my],i)=>
    <div key={name} className="scene-ornament" style={{
      '--x':x+'%','--y':y+'%','--w':w+'%','--mx':mx+'%','--my':my+'%'
    }}>
      <motion.img src={art(name)} alt="" initial={false}
        animate={active&&!reduced?ornamentMotion[i]:{x:0,y:0,rotate:0,scale:1}}
        transition={active&&!reduced?{duration:[10,6,8][i],repeat:Infinity,ease:'easeInOut'}:{duration:0}}/>
    </div>)
}

function StoryMusic() {
  const audio=useRef(null)
  const [playing,setPlaying]=useState(false)
  useEffect(()=>{
    const player=audio.current
    player.volume=.22
    if(sessionStorage.getItem('story-music')!=='off') player.play().catch(()=>{})
    return ()=>player.pause()
  },[])
  function toggle(){
    const player=audio.current
    if(player.paused) {
      player.play().then(()=>sessionStorage.setItem('story-music','on')).catch(()=>{})
    } else {
      player.pause()
      sessionStorage.setItem('story-music','off')
    }
  }
  const label=playing?'Pausar música de fondo':'Reproducir música de fondo'
  return <>
    <audio ref={audio} src={springSnow} loop preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>
    <button className="story-sound" aria-label={label} title={label} onClick={toggle}>
      {playing?<Volume2 size={17}/>:<VolumeX size={17}/>}
    </button>
  </>
}

function SceneArt({chapter,index,active}) {
  function layer(name, mobile, className) {
    return <picture className={className}>
      <source media="(orientation: portrait)" srcSet={art(chapter.id+'-'+mobile)}/>
      <img src={art(chapter.id+'-'+name)} alt="" decoding="async" loading={index?'lazy':'eager'}/>
    </picture>
  }
  return <div className="scene-art" aria-hidden="true">
    {layer('fondo','movil','scene-wall')}
    <div className="scene-glow"/>
    <Ornaments chapter={chapter} active={active}/>
    <div className="scene-glints">{[0,1,2,3,4].map(i=>
      <i key={i} style={{left:([12,32,67,84,93][i]+index%3)+'%',top:[34,15,22,57,39][i]+'%',
        animationDelay:(-i*1.37)+'s'}}/>)}</div>
    <img className="scene-girl" src={art(chapter.id+'-chica')} alt="" loading={index?'lazy':'eager'}/>
    <picture className="scene-clouds">
      <img src={art(chapter.id+'-nubes')} alt="" decoding="async" loading={index?'lazy':'eager'}/>
    </picture>
    {layouts[chapter.id].map(([id,x,y,w,mx,my],i)=>
      <div key={i} className={'scene-prop prop-'+id} style={{
        '--x':x+'%', '--y':y+'%', '--w':w+'%', '--mx':mx+'%', '--my':my+'%',
        '--period':(4.8+i%4*.8)+'s', '--angle':(id===3?-8:id===7?-5:0)+'deg', '--delay':(-i*.79)+'s'
      }}><img src={art('obj-'+id)} alt="" loading={index?'lazy':'eager'}/></div>)}
  </div>
}

function Scene({chapter,index,progress,active,message,onEdit}) {
  const reduced=useReducedMotion()
  const cameraX=useSpring(0,{stiffness:95,damping:20})
  const cameraY=useSpring(0,{stiffness:95,damping:20})
  const dx=useTransform(cameraX,value=>value+'px')
  const dy=useTransform(cameraY,value=>value+'px')
  useEffect(()=>{
    if(!active || reduced){cameraX.set(0);cameraY.set(0)}
  },[active,reduced,cameraX,cameraY])
  const phase=useTransform(progress,value=>value-index)
  const opacity=useTransform(phase,[-1,-.88,0],[0,0,1])
  const visibility=useTransform(phase,value=>value>-1 && value<1?'visible':'hidden')
  const girlShift=useTransform(phase,[-1,0,1],['9%','0%','-11%'])
  const girlZoom=useTransform(phase,[-1,0,1],[.93,1,1.1])
  const wallShift=useTransform(phase,[-1,0,1],['3%','0%','-2%'])
  const propShift=useTransform(phase,[-1,0,1],['24px','0px','-24px'])
  const cloudShift=useTransform(phase,[-1,0,1],['12px','0px','-9px'])
  const copyOpacity=useTransform(phase,[-1,-.48,-.12,0,.22,.52],[0,0,1,1,1,0])
  const moving=reduced?{visibility:active?'visible':'hidden'}:{
    opacity,visibility,'--dx':dx,'--dy':dy,'--girl-shift':girlShift,'--girl-zoom':girlZoom,
    '--wall-shift':wallShift,'--prop-shift':propShift,'--cloud-shift':cloudShift
  }
  function move(event){
    if(event.pointerType!=='mouse' || reduced)return
    const scene=event.currentTarget
    cameraX.set((event.clientX/scene.clientWidth-.5)*20)
    cameraY.set((event.clientY/scene.clientHeight-.5)*14)
  }
  return <motion.article className={'romance-scene '+chapter.id} style={{background:chapter.dark,...moving}}
    aria-hidden={!active} data-active={active}
    onPointerMove={move} onPointerLeave={()=>{
      cameraX.set(0)
      cameraY.set(0)
    }}>
    <SceneArt chapter={chapter} index={index} active={active}/>
    <motion.div className="scene-copy" style={reduced?undefined:{opacity:copyOpacity}}>
      <h1>{chapter.label}</h1><p>{message||chapter.message}</p>
      <button className="scene-create" tabIndex={active?0:-1} onClick={onEdit}>
        {message?'Editar dedicatoria':'Crear • Start'}
      </button>
    </motion.div>
  </motion.article>
}

export default function DedicationStory(){
  const scroll=useRef(null), dialog=useRef(null)
  const {scrollYProgress}=useScroll({container:scroll})
  const progress=useTransform(scrollYProgress,value=>value*(chapters.length-1))
  const [page,setPage]=useState(0), [draft,setDraft]=useState('')
  const [messages,setMessages]=useState(()=>{
    try {return JSON.parse(localStorage.getItem('floralia-dedicatorias')) || {}} catch {return {}}
  })
  const chapter=chapters[page]
  function go(index){
    const scroller=scroll.current
    const target=Math.max(0,Math.min(index,chapters.length-1))
    scroller.scrollTo({top:target*scroller.clientHeight,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  useEffect(()=>{
    const before=document.title
    document.title='Para Natalia · Cinco dedicatorias'
    scroll.current.focus({preventScroll:true})
    return ()=>{document.title=before}
  },[])
  function key(event){
    const offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1}[event.key]
    if(offset){event.preventDefault();go(page+offset)}
    if(event.key==='Home'||event.key==='End'){event.preventDefault();go(event.key==='Home'?0:chapters.length-1)}
  }
  function save(event){
    event.preventDefault()
    const next={...messages,[chapter.id]:draft.trim()}
    setMessages(next)
    try {localStorage.setItem('floralia-dedicatorias',JSON.stringify(next))} catch {}
    dialog.current.close()
  }
  return <>
    <main ref={scroll} className="story-scroll" tabIndex={-1} aria-label="Dedicatorias para Natalia"
      onKeyDown={key} onScroll={e=>setPage(Math.min(chapters.length-1,Math.max(0,Math.round(e.currentTarget.scrollTop/e.currentTarget.clientHeight))))}>
      <div className="story-stage">
        {chapters.map((item,i)=><Scene key={item.id} chapter={item} index={i} progress={progress}
          active={i===page} message={messages[item.id]}
          onEdit={()=>{setDraft(messages[item.id]||'');dialog.current.showModal()}}/>)}
      </div>
      <div className="story-track" aria-hidden="true">
        {chapters.map(item=><div key={item.id}/>)}
      </div>
    </main>
    <StoryMusic/>
    <a className="story-return" href="#" aria-label="Volver a la bienvenida"><ArrowLeft size={18}/></a>
    <div className="story-controls" aria-label="Elegir dedicatoria" role="group">
      <button disabled={page===0} aria-label="Dedicatoria anterior" onClick={()=>go(page-1)}><ChevronLeft/></button>
      {chapters.map((item,i)=><button key={item.id} className="story-dot" aria-label={item.label} aria-current={page===i?'step':undefined} onClick={()=>go(i)}><i/></button>)}
      <button disabled={page===4} aria-label="Dedicatoria siguiente" onClick={()=>go(page+1)}><ChevronRight/></button>
    </div>
    <dialog ref={dialog} className="story-editor" aria-labelledby="edit-title">
      <form onSubmit={save}><h2 id="edit-title">{chapter.label}</h2>
        <label>Tu dedicatoria<textarea autoFocus maxLength={180} value={draft} placeholder={chapter.message} onChange={e=>setDraft(e.target.value)}/></label>
        <div><button type="button" onClick={()=>dialog.current.close()}>Cancelar</button><button>Guardar</button></div>
      </form>
    </dialog>
  </>
}

