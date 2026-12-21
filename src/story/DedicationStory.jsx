import useFloatingProps from '../components/useFloatingProps'
import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ChevronLeft, ChevronRight} from 'lucide-react'
import {motion, useReducedMotion, useScroll, useTransform} from 'framer-motion'
import StoryMusic from './StoryMusic'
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
    ['obj-26',12,60,6,10,64], ['nube-ancha-suave',76,25,12,80,31],
    ['nube-pequena-esponjosa',35,52,7,21,43], ['obj-24',17,34,5,24,26], ['obj-44',64,62,6,79,56]
  ],
  dedicacion: [
    ['nube-mediana-horizontal',12,17,10,31,13], ['obj-18',80,16,6,84,22],
    ['obj-19',40,9,4,53,10], ['nube-corazon-algodon',69,29,8,72,33],
    ['nube-pequena-esponjosa',20,65,9,18,58], ['obj-21',11,44,5,21,39], ['obj-47',86,49,5,79,49]
  ],
  tiempo: [
    ['nube-ancha-suave',76,16,10,65,10], ['obj-14',12,19,6,28,15],
    ['obj-13',13,60,5,10,65], ['nube-mediana-horizontal',17,34,11,25,31],
    ['nube-mini-corazon-brillo',82,52,7,76,52], ['obj-22',31,45,5,17,43], ['obj-29',68,39,6,83,29]
  ],
  siempre: [
    ['nube-mini-corazon-brillo',34,11,6,35,13], ['obj-45',83,58,7,88,62],
    ['obj-23',10,30,4,7,28], ['nube-pequena-esponjosa',75,23,10,74,29],
    ['nube-mediana-horizontal',13,67,10,20,62], ['obj-50',30,36,6,25,34], ['obj-24',92,52,5,82,50]
  ],
  juntos: [
    ['nube-pequena-esponjosa',86,14,9,84,16], ['obj-52',82,51,6,89,55],
    ['obj-51',19,34,5,19,34], ['nube-corazon-algodon',21,20,8,25,16],
    ['nube-ancha-suave',73,46,12,79,50], ['obj-55',31,42,6,25,41], ['obj-11',81,31,5,85,27]
  ]
}

const ornamentMotion = [
  {x:[-6,6,-6],y:[0,-3,0]},
  {y:[0,-6,0]},
  {scale:[1,1.045,1]}
]

function Ornaments({chapter,active}) {
  const reduced=useReducedMotion()
  return ornaments[chapter.id].map(([name,x,y,w,mx,my],i)=>
    <div data-float="" key={name} className={'scene-ornament'+(name.startsWith('obj-')?' ornament-front':'')} style={{
      '--x':x+'%','--y':y+'%','--w':w+'%','--mx':mx+'%','--my':my+'%'
    }}>
      <motion.img src={art(name)} alt="" initial={false}
        animate={active&&!reduced?ornamentMotion[i%ornamentMotion.length]:{x:0,y:0,scale:1}}
        transition={active&&!reduced?{duration:7+i%4,repeat:Infinity,ease:'easeInOut'}:{duration:0}}/>
    </div>)
}

const stars=[
  [4,16],[12,34],[21,8],[32,15],[41,6],[57,11],[67,22],[77,8],[88,15],[95,25],
  [7,49],[19,43],[26,32],[72,38],[84,57],[93,39],[5,66],[16,58],[77,64],[94,69],
  [36,23],[59,4],[86,32],[24,65],[6,8],[27,21],[48,7],[62,17],[82,5],[96,47],
  [14,51],[33,57],[70,49],[89,74],[74,87],[60,76],[38,83],[20,77],[8,88],[91,91]
]
function SceneArt({chapter,index,active}) {
  const stage = useFloatingProps(active)
  function layer(name, mobile, className) {
    return <picture className={className}>
      <source media="(orientation: portrait)" srcSet={art(chapter.id+'-'+mobile)}/>
      <img src={art(chapter.id+'-'+name)} alt="" decoding="async" loading={index?'lazy':'eager'}/>
    </picture>
  }
  return <div ref={stage} className="scene-art" aria-hidden="true">
    {layer('fondo','movil','scene-wall')}
    <div className="scene-glow"/>
    <Ornaments chapter={chapter} active={active}/>
    <div className="scene-glints">{stars.map(([x,y],i)=>
      <i key={i} style={{left:(x+index%3)+'%',top:y+'%',width:(i%4===0?12:4+i%5)+'px',
        '--period':(4.5+i%5*.65)+'s',animationDelay:(-i*1.37)+'s'}}/>)}</div>
    <img className="scene-girl" src={art(chapter.id+'-chica')} alt="" loading={index?'lazy':'eager'}/>
    <picture className="scene-clouds">
      <img src={art(chapter.id+'-nubes')} alt="" decoding="async" loading={index?'lazy':'eager'}/>
    </picture>
    {layouts[chapter.id].map(([id,x,y,w,mx,my],i)=>
      <div data-float="" key={i} className={'scene-prop prop-'+id} style={{
        '--x':x+'%', '--y':y+'%', '--w':w+'%', '--mx':mx+'%', '--my':my+'%',
        '--period':(4.8+i%4*.8)+'s', '--delay':(-i*.79)+'s'
      }}><img src={art('obj-'+id)} alt="" loading={index?'lazy':'eager'}/></div>)}
  </div>
}

function Scene({chapter,index,progress,active,message,onEdit}) {
  const reduced=useReducedMotion()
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
    opacity,visibility,'--girl-shift':girlShift,'--girl-zoom':girlZoom,
    '--wall-shift':wallShift,'--prop-shift':propShift,'--cloud-shift':cloudShift
  }
  return <motion.article className={'romance-scene '+chapter.id} style={{background:chapter.dark,...moving}}
    aria-hidden={!active} data-active={active}>
    <SceneArt chapter={chapter} index={index} active={active}/>
    <motion.div className="scene-copy" style={reduced?undefined:{opacity:copyOpacity}}>
      <div className="letter-heading"><svg viewBox="0 0 32 30" aria-hidden="true">
        <path pathLength="1" d="M16 26C13 23 3 17 3 10C3 3 12 1 16 8C21 1 29 4 29 10C29 17 20 24 16 26Z"/>
      </svg><span>Para Natalia · Nuestro primer mes</span></div>
      <h1>{chapter.title}</h1><p>{message||chapter.message}</p>
      <button className="scene-create" tabIndex={active?0:-1} onClick={onEdit}>
        {message?'Editar dedicatoria':'Escribirte una carta'}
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
    <StoryMusic chapterId={chapter.id}/>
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

