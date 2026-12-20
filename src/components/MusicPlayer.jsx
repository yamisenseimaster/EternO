import React,{useEffect,useRef,useState} from 'react'
import {Disc3,Flower2,Heart,Pause,Play,Plus,X} from 'lucide-react'
import {motion,useReducedMotion} from 'framer-motion'
import springAudio from '../assets/spring-snow.mp3'
import poetaAudio from '../assets/tu-poeta.mp3'
import sabesAudio from '../assets/sabes.mp3'
import irisAudio from '../assets/iris.mp3'
import esPorTiAudio from '../assets/es-por-ti.mp3'
import teQuieroTantoAudio from '../assets/te-quiero-tanto.mp3'
import './music-player.css'

const spring={title:'Spring Snow',artist:'10CM',src:springAudio,lyrics:'spring-snow'}
const poeta={title:'Tu Poeta',artist:'Alex Campos',src:poetaAudio,lyrics:'tu-poeta'}
const library=[
  spring,
  poeta,
  {title:'Sabes',artist:'Reik',src:sabesAudio,lyrics:'sabes'},
  {title:'Iris',artist:'Goo Goo Dolls',src:irisAudio,lyrics:'iris'},
  {title:'Es por ti',artist:'Juanes',src:esPorTiAudio,lyrics:'es-por-ti'},
  {title:'Te quiero tanto, tanto',artist:'Onda Vaselina (OV7)',src:teQuieroTantoAudio,lyrics:'te-quiero-tanto'}
]
const clock=value=>Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0')
export default function MusicPlayer({onCaption,onEnter,children}){
  const dedication=useRef(null)
  const audio=useRef(null),dialog=useRef(null),upload=useRef(null),urls=useRef([])
  const [tracks,setTracks]=useState(library)
  const [track,setTrack]=useState(spring)
  const [entered,setEntered]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [time,setTime]=useState(0),[duration,setDuration]=useState(0)
  const [error,setError]=useState('')
  const reduce=useReducedMotion()
  const request=useRef(0)
  useEffect(()=>{
    dedication.current.showModal()
    return ()=>urls.current.forEach(url=>URL.revokeObjectURL(url))
  },[])
  function sync(){
    const el=audio.current
    setTime(el.currentTime)
    onCaption(el.paused?null:{track:track.lyrics,time:el.currentTime})
  }
  async function select(next,enterField=true){
    const id=++request.current
    const el=audio.current
    setError('')
    if(next!==track){
      el.src=next.src
      setTrack(next)
      setTime(0)
      setDuration(0)
      onCaption(null)
    }
    try {
      await el.play()
      if(id!==request.current)return
      if(enterField) dialog.current.close()
    }catch{
      if(id===request.current)setError('No se pudo reproducir el archivo. Elegí otra canción.')
    }
  }
  function importSongs(event){
    const added=Array.from(event.target.files,file=>{
      const src=URL.createObjectURL(file)
      urls.current.push(src)
      return {title:file.name.replace(/\.[^.]+$/,''),artist:'Archivo local',src}
    })
    setTracks(previous=>[...previous,...added])
    event.target.value=''
  }
  return <>
    <dialog className="dedication" ref={dedication} aria-labelledby="dedication-title"
      aria-describedby="dedication-message" onClose={()=>dialog.current.showModal()}>
      <div className="dedication-seal" aria-hidden="true">
        <Heart size={14}/>
        <span>NA</span>
        <Flower2 size={16}/>
      </div>
      <h1 id="dedication-title">Para Natalia Almazan</h1>
      <p id="dedication-message">Sos el amor de mi vida. Hice este jardín para vos, para regalarte un pedacito de lo que siento cada vez que te miro.</p>
      <p className="dedication-signature">Con todo mi amor.</p>
      <div className="dedication-actions">
        <button onClick={()=>dedication.current.close()}>Abrir el jardín</button>
        <a className="story-invitation" href="#dedicatorias">Recorrer tus dedicatorias</a>
      </div>
    </dialog>
    <audio ref={audio} src={spring.src} preload="metadata" onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)}
      onTimeUpdate={sync} onSeeked={sync} onPlay={()=>{setPlaying(true);sync()}}
      onPause={()=>{setPlaying(false);onCaption(null)}} onEnded={()=>{setPlaying(false);onCaption(null)}}/>
    {entered && <motion.button className="music-launch" aria-label="Abrir reproductor"
      whileTap={reduce?undefined:{scale:.96}} onClick={()=>dialog.current.showModal()}>
      <motion.i className="mini-record" aria-hidden="true"
        initial={false} animate={{rotate:playing && !reduce?360:0}}
        transition={playing && !reduce?{duration:8,repeat:Infinity,ease:'linear'}:{duration:0}}/>
      <span>{playing?track.title:'Música'}</span></motion.button>}
    <dialog className="turntable" ref={dialog} aria-labelledby="player-title" onClose={()=>{if(!entered){setEntered(true);onEnter()}}}>
      <div className="player-heading"><span><Disc3 aria-hidden="true"/> Cancionero</span>
        <button aria-label="Volver al campo" onClick={()=>dialog.current.close()}><X size={18}/></button>
      </div>
      <div className="player-body">
        <div className="record-art" aria-hidden="true">
          <div className={'vinyl '+(playing?'spinning':'')}><i/></div>
          <div className="record-sleeve"><span>Para vos</span></div>
        </div>
        <div className="player-info">
        <motion.h2 key={track.src} id="player-title" initial={{opacity:reduce?1:0}} animate={{opacity:1}}>{track.title}</motion.h2><p>{track.artist}</p>
        <input aria-label="Posición de reproducción" type="range" min="0" max={duration||1} step=".1" style={{'--progress':(duration?time/duration*100:0)+'%'}}
          value={Math.min(time,duration||1)} disabled={!duration} onChange={e=>{audio.current.currentTime=Number(e.target.value);sync()}}/>
        <div className="player-times"><span>{clock(time)}</span><span>{clock(duration)}</span></div>
        <button className="transport" aria-label={playing?'Pausar':'Reproducir'} onClick={()=>playing?audio.current.pause():select(track,!entered)}>
          {playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pausar':'Reproducir'}</button>
      </div></div>
      <div className="love-divider" aria-hidden="true"><Heart size={12}/></div>
      <div className="library-head"><h3>Elegí una canción</h3>
        <button aria-label="Agregar canciones locales" title="Agregar canciones locales" onClick={()=>upload.current.click()}><Plus size={16}/> Agregar</button>
        <input type="file" hidden ref={upload} accept="audio/*" multiple onChange={importSongs}/></div>
      <div className="track-list">{tracks.map(item=><button key={item.src} aria-current={item===track?'true':undefined} onClick={()=>select(item)}>
        <Disc3 className="track-disc" aria-hidden="true"/><span>{item.title}<small>{item.artist}</small></span><Play size={14}/></button>)}</div>
      {children}
      {error&&<p role="alert">{error}</p>}
    </dialog>
  </>
}
