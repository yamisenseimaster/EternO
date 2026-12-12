import React, {useEffect,useRef,useState} from 'react'
import {AnimatePresence,motion} from 'framer-motion'
import {Music2, Pause} from 'lucide-react'
import SpringLyrics from './SpringLyrics'
import springAudio from '../assets/spring-snow.mp3'
import {Check, ChevronUp, EyeOff, Focus, Maximize, Minimize, Orbit, PencilLine, RotateCcw, Scan, Sprout, X} from 'lucide-react'

const names={tulip:'Tulipán blanco',lily:'Lirio oriental',sunflower:'Girasol dorado',gerbera:'Gerbera blanca',bouquet:'Ramo mixto'}
function Tulip(){
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round">
    <path d="M6 4q4 1 6 5 2-4 6-5v5a6 6 0 0 1-12 0ZM9 5.5 12 2l3 3.5M12 15v7m0-1q-6 0-8-5 6 0 8 5Zm0 0q6 0 8-5-6 0-8 5Z"/>
  </svg>
}
function Button({label,children,...props}){
  return <button aria-label={label} title={label} {...props}>{children}</button>
}
export default function OverlayUI({type,setType,studio,setStudio,message,setMessage,replay,restart,overview,setOverview}){
  const [panel,open]=useState('')
  const [hidden,hide]=useState(false)
  const [idle,setIdle]=useState(false)
  const [full,setFull]=useState(false)
  const bar=useRef()
  const player=useRef()
  const [playing,setPlaying]=useState(false)
  const [songTime,setSongTime]=useState(0)
  const [audioError,setAudioError]=useState(false)
  async function toggleSong(){
    const audio=player.current
    if(!audio.paused){audio.pause();return}
    setAudioError(false)
    try {await audio.play()} catch {setAudioError(true)}
  }
  useEffect(()=>{
    let timeout
    function wake(){
      setIdle(false)
      clearTimeout(timeout)
      if(!panel) timeout=setTimeout(()=>setIdle(true),9000)
    }
    function close(e){
      wake()
      if(!bar.current?.contains(e.target)) open('')
      if(hidden) hide(false)
    }
    function key(e){
      wake()
      if(e.key==='Escape'){open('');hide(false)}
    }
    const resize=()=>setFull(Boolean(document.fullscreenElement))
    wake()
    window.addEventListener('pointermove',wake)
    window.addEventListener('pointerdown',close)
    window.addEventListener('keydown',key)
    document.addEventListener('fullscreenchange',resize)
    return ()=>{
      clearTimeout(timeout)
      window.removeEventListener('pointermove',wake)
      window.removeEventListener('pointerdown',close)
      window.removeEventListener('keydown',key)
      document.removeEventListener('fullscreenchange',resize)
    }
  },[panel,hidden])
  const toggle=name=>open(panel===name?'':name)
  return <div className={'overlay '+(idle?'idle ':'')+(hidden?'clean':'')}>
    <audio ref={player} src={springAudio} preload="metadata"
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onTimeUpdate={e=>setSongTime(e.currentTarget.currentTime)}
      onEnded={()=>{setPlaying(false);setSongTime(0)}}
      onError={()=>{setAudioError(true);setPlaying(false)}}/>
    <header className="chrome absolute inset-x-0 top-0 flex items-center justify-between">
      <div className="brand flex items-center gap-2">
        <svg width="34" height="34" viewBox="-18 -18 36 36" fill="none" stroke="currentColor">
          {Array.from({length:9},(_,i)=><ellipse key={i} cy="-8" ry="8" rx="3.8" transform={'rotate('+i*40+')'}/>)}
        </svg>Floralia
      </div>
      <div className="actions flex gap-2">
        <Button label={playing?'Pausar canción':'Reproducir Spring Snow'} onClick={toggleSong}>
          {playing?<Pause/>:<Music2/>}
        </Button>
        <Button label={overview?'Volver a la flor':'Ver todo'} aria-pressed={overview}
          onClick={()=>setOverview(!overview)}>{overview?<Focus/>:<Scan/>}</Button>
        <Button label="Ocultar controles · tocá para volver" onClick={()=>hide(true)}><EyeOff/></Button>
        {document.fullscreenEnabled && <Button label={full?'Salir de pantalla completa':'Pantalla completa'}
          onClick={()=>full?document.exitFullscreen():document.documentElement.requestFullscreen()}>
          {full?<Minimize/>:<Maximize/>}
        </Button>}
      </div>
    </header>
    <div className={'caption '+(studio?'studio ':'')+(type==='tulip'?'':'wide')+(overview?' overview':'')}>
      {audioError && <small role="alert">No se pudo reproducir la canción.</small>}
      <div hidden={playing}>
      <motion.h1 key={type+replay}
        initial={{opacity:0,filter:'blur(10px)',y:12}}
        animate={{opacity:1,filter:'blur(0px)',y:0}}
        transition={{delay:1.8,duration:2.2,ease:[.16,1,.3,1]}}
        style={{fontSize:message.length>42?'clamp(21px,3.6vmin,38px)':undefined}}>
        {message}
      </motion.h1>
      </div>
      {playing && <SpringLyrics time={songTime}/>}
    </div>
    <div ref={bar} className="chrome dock">
      <AnimatePresence>
        {panel && <motion.section key={panel} className="glass"
          initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={{opacity:0,y:7}}>
          {panel==='flower'?Object.entries(names).map(([id,name])=>
            <button key={id} aria-pressed={type===id} onClick={()=>{setType(id);open('')}}>
              <span className={'sample '+id}/>{name}{type===id&&<Check className="ml-auto"/>}
            </button>):<form onSubmit={e=>{e.preventDefault();open('')}}>
              <div className="flex justify-between items-center">
                <label htmlFor="message">Tu mensaje</label>
                <Button type="button" label="Cerrar" onClick={()=>open('')}><X/></Button>
              </div>
              <input id="message" autoFocus maxLength={80} value={message} onChange={e=>setMessage(e.target.value)}/>
            </form>}
        </motion.section>}
      </AnimatePresence>
      <nav className="glass flex items-center">
        <Button label="Elegir flor" aria-expanded={panel==='flower'} onClick={()=>toggle('flower')}>
          <Tulip/>{names[type]}<ChevronUp size={14}/>
        </Button>
        <i/>
        <Button label={studio?'Volver al campo':'Estudio 360°'} aria-pressed={studio} onClick={()=>{open('');setStudio(!studio)}}>
          {studio?<Sprout/>:<Orbit/>}<span>{studio?'Campo':'Estudio 360°'}</span>
        </Button>
        <i/>
        <Button label="Editar mensaje" onClick={()=>toggle('message')}><PencilLine/></Button>
        <Button label="Repetir crecimiento" onClick={()=>{open('');restart()}}><RotateCcw/></Button>
      </nav>
    </div>
  </div>
}
