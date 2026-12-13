import {Check,ChevronUp,Flower2,Shuffle} from 'lucide-react'
import React,{useEffect,useRef,useState} from 'react'
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion'
import MusicPlayer from './MusicPlayer'
import SpringLyrics from './SpringLyrics'
import PoetaLyrics from './PoetaLyrics'
import ClipLyrics from './ClipLyrics'

const phrases = [
  'De todo este jardín, te elegiría a vos.',
  'Te amo hasta en los días en que me faltan las palabras.',
  'Me gusta quién soy cuando estoy con vos.',
  'Conozco tu risa y aun así siempre me sorprende.',
  'Si pudiera guardarme un instante, sería tu abrazo.',
  'Qué suerte la mía, coincidir con vos.',
  'Te pienso hasta cuando vengo a contarte una pavada.',
  'Me alcanza con verte para que el día cambie.',
  'Quiero aprenderme todas tus formas de sonreír.',
  'A tu lado, hasta el silencio me hace bien.',
  'Te amo en los días de fiesta y en los martes de lluvia.',
  'Siempre me queda un beso más para vos.',
  'Hay canciones que empiezan y ya tienen tu nombre.',
  'Mi lugar favorito es cerquita tuyo.',
  'Haría este jardín mil veces por verte sonreír.',
  'Me enamora la forma en que mirás el mundo.',
  'Todavía me dan ganas de conquistarte.',
  'Si me das la mano, vamos despacio.',
  'Lo más lindo de volver es encontrarte.',
  'Mañana te voy a elegir otra vez.'
]
const names={tulip:'Tulipán blanco',lily:'Lirio oriental',sunflower:'Girasol dorado',gerbera:'Gerbera blanca',rose:'Rosa',peony:'Peonía',orchid:'Orquídea',poppy:'Amapola',lotus:'Loto',bouquet:'Ramo mixto'}

const flowerTints={tulip:'#fff5dd',lily:'#ff9fbe',sunflower:'#ffd26f',gerbera:'#e6eadf',rose:'#eb6885',peony:'#ffb6c8',orchid:'#dbabec',poppy:'#fa866d',lotus:'#f0bfd5',bouquet:'#bdcba8'}

function nextFlower(current){
  const choices=Object.keys(names).filter(id=>id!==current)
  return choices[Math.floor(Math.random()*choices.length)]
}

function FlowerPicker({type,setType}){
  const [open,setOpen]=useState(false)
  const [shuffle,setShuffle]=useState(false)
  useEffect(()=>{
    if(!shuffle) return
    const timer=setTimeout(()=>setType(nextFlower(type)),15000)
    return ()=>clearTimeout(timer)
  },[shuffle,type,setType])
  const root=useRef(null), trigger=useRef(null)
  const reduce=useReducedMotion()
  useEffect(()=>{
    if(!open) return
    const dismiss=e=>{if(!root.current?.contains(e.target)) setOpen(false)}
    const escape=e=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('keydown',escape)
    }
  },[open])
  return <div className="flower-picker" ref={root} onBlur={e=>{
    if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))setOpen(false)
  }}>
    <button ref={trigger} className="flower-trigger" aria-expanded={open} aria-controls="flower-palette"
      aria-label={'Elegir flor: '+names[type]} onClick={()=>setOpen(value=>!value)}>
      {shuffle?<Shuffle size={18}/>:<Flower2 size={20} color={flowerTints[type]}/>}{names[type]}<ChevronUp className="picker-chevron" size={15}/>
    </button>
    {open && <motion.div id="flower-palette" className="flower-palette" role="group" aria-label="Elegir flor"
      initial={{opacity:reduce?1:0,y:reduce?0:6}} animate={{opacity:1,y:0}} transition={{duration:.17}}>
      <h2>Elegí tu flor</h2>
      <div className="flower-options">{Object.entries(names).map(([id,name])=>
        <button key={id} aria-pressed={type===id} onClick={()=>{setShuffle(false);setType(id);setOpen(false);trigger.current?.focus()}}>
          <i aria-hidden="true" style={{background:flowerTints[id]}}/>{name}{id===type && <Check size={14}/>}
        </button>
      )}</div>
      <button className="flower-shuffle" aria-pressed={shuffle} onClick={()=>{
        if(!shuffle) setType(nextFlower(type))
        setShuffle(!shuffle)
        setOpen(false)
        trigger.current?.focus()
      }}><Shuffle size={16}/>Modo aleatorio{shuffle && <Check size={14}/>}</button>
    </motion.div>}
  </div>
}

export default function OverlayUI({type,setType,studio,setStudio,message,setMessage,restart,overview}){
  const [songCaption,setSongCaption]=useState(null)
  const [index,setIndex]=useState(0)
  const [inGarden,setInGarden]=useState(false)
  const quiet=songCaption===null
  const reduce=useReducedMotion()
  const dedication=index===0 && message.trim() ? message : phrases[index]
  useEffect(()=>{
    if(!quiet || !inGarden) return
    const timer=setInterval(()=>setIndex(i=>(i+1)%phrases.length),7000)
    return ()=>clearInterval(timer)
  },[quiet,inGarden])
  return <div className="overlay">
    <MusicPlayer onCaption={setSongCaption} onEnter={()=>{setInGarden(true);restart()}}>
      <details className="garden-settings">
        <summary>Opciones del jardín</summary>
        <label>Tu dedicatoria<input maxLength={80} placeholder={phrases[0]} value={message}
          onChange={e=>{setMessage(e.target.value);setIndex(0)}}/></label>
        <div><button onClick={()=>setStudio(!studio)}>{studio?'Volver al campo':'Estudio 360°'}</button>
          <button onClick={restart}>Repetir crecimiento</button></div>
      </details>
    </MusicPlayer>
    {inGarden && <FlowerPicker type={type} setType={setType}/>}
    <div className={'caption '+(studio?'studio ':'')+(type==='tulip'?'':'wide')+(overview?' overview':'')}>
      {quiet && <AnimatePresence mode="wait" initial={false}>
        <motion.h1 key={index} initial={{opacity:0,y:reduce?0:5}} animate={{opacity:1,y:0}}
          exit={{opacity:0,y:reduce?0:-3}} transition={{duration:reduce?0:.55}}>{dedication}</motion.h1>
      </AnimatePresence>}
      {songCaption?.track==='spring-snow' && <SpringLyrics time={songCaption.time}/>}
      {songCaption?.track==='tu-poeta' && <PoetaLyrics time={songCaption.time}/>}
      {songCaption && <ClipLyrics {...songCaption}/>}
    </div>
  </div>
}
