import React,{useEffect,useRef,useState} from 'react'
import {Disc3,Heart,Pause,Play,Plus,X} from 'lucide-react'
import {motion,useReducedMotion} from 'framer-motion'
import {library,spring} from './musicLibrary'
import './music-player.css'

const clock=value=>Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0')
export default function MusicPlayer({onCaption,children}){
  const audio=useRef(null),dialog=useRef(null),upload=useRef(null),urls=useRef([])
  const [tracks,setTracks]=useState(library)
  const [track,setTrack]=useState(spring)
  const [playing,setPlaying]=useState(false)
  const [time,setTime]=useState(0),[duration,setDuration]=useState(0)
  const [error,setError]=useState('')
  const reduce=useReducedMotion()
  const request=useRef(0)
  useEffect(()=>{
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
    <audio ref={audio} src={spring.src} preload="metadata" onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)}
      onTimeUpdate={sync} onSeeked={sync} onPlay={()=>{setPlaying(true);sync()}}
      onPause={()=>{setPlaying(false);onCaption(null)}} onEnded={()=>{setPlaying(false);onCaption(null)}}/>
    <motion.button className="music-launch" aria-label="Abrir reproductor"
      whileTap={reduce?undefined:{scale:.96}} onClick={()=>dialog.current.showModal()}>
      <motion.i className="mini-record" aria-hidden="true"
        initial={false} animate={{rotate:playing && !reduce?360:0}}
        transition={playing && !reduce?{duration:8,repeat:Infinity,ease:'linear'}:{duration:0}}/>
      <span>{playing?track.title:'Música'}</span></motion.button>
    <dialog className="turntable" ref={dialog} aria-labelledby="player-title">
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
        <button className="transport" aria-label={playing?'Pausar':'Reproducir'} onClick={()=>playing?audio.current.pause():select(track,false)}>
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
