import {Check,ChevronUp,Flower2,Shuffle} from 'lucide-react'
import React,{useEffect,useRef,useState} from 'react'
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion'
import MusicPlayer from './MusicPlayer'
import SpringLyrics from './SpringLyrics'
import PoetaLyrics from './PoetaLyrics'
import ClipLyrics from './ClipLyrics'

const phrases = [
  'En un jardín lleno de millones de flores iguales, vos sos esa única luz blanca que ilumina toda mi oscuridad.',
  'Antes de conocerte todo era silencio y sombras; llegaste vos y le diste color y brillo a mi universo.',
  'Entre millones de personas en este mundo, mis ojos siempre van a encontrarte primero porque brillás distinto a todo.',
  'Sos esa flor única que florece incluso en la noche más fría, recordándome que el amor verdadero sí existe.',
  'No importa qué tan oscura se ponga la noche, mientras tenga tu luz nunca voy a volver a sentirme perdido.',
  'Sos diferente a todo lo que conocí; tan pura y tan brillante que hacés que cada día a tu lado parezca magia.',
  'Incluso si renaciera mil veces en distintos mundos, seguiría buscando tu luz entre la multitud para volverte a elegir.',
  'Para el mundo tal vez seas una persona más, pero para mí sos esa flor irrepetible que le da sentido a toda mi vida.',
  'Cuando estoy con vos siento que hasta las estrellas bajan a iluminarnos; sos el milagro más lindo de mi historia.',
  'Tu sonrisa es el único destello que necesito para que hasta mis días más grises se llenen de vida.',
  'Nuestras almas estaban destinadas a encontrarse, porque incluso en la oscuridad más profunda supe reconocerte.',
  'Prometo cuidar siempre esa luz tan especial que tenés y proteger tu sonrisa con todo lo que soy.',
  'No necesito un cielo lleno de estrellas cuando ya tengo la suerte de caminar al lado de quien ilumina mi vida.',
  'En medio de tanto ruido y tanta gente, vos sos mi refugio, mi calma y la flor más hermosa de mi corazón.',
  'Si el mundo entero se apagara hoy, me bastaría con mirarte para seguir viendo la luz más hermosa del universo.',
  'Sos esa casualidad única que transforma cualquier momento simple en un recuerdo eterno.',
  'Te amo porque no te parecés a nadie; sos auténtica, brillante e imposible de reemplazar en mi corazón.',
  'Cada vez que te miro, siento que encontré el tesoro más valioso en medio de un universo infinito.',
  'Con vos aprendí que basta una sola persona especial para iluminar toda una existencia.',
  'Sos mi flor favorita bajo las estrellas, mi mejor decisión y el amor que quiero elegir para siempre.'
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
    <div className="garden-controls">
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
    </div>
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
