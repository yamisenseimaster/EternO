import React,{useEffect,useRef,useState} from 'react'
import {Flower2,Heart,Music2,Pause,Play,Plus,X} from 'lucide-react'
import springAudio from '../assets/spring-snow.mp3'
import './music-player.css'

const spring={title:'Spring Snow',artist:'10CM',src:springAudio,lyrics:true}
const clock=value=>Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0')
export default function MusicPlayer({onCaption,onEnter}){
  const audio=useRef(null),dialog=useRef(null),upload=useRef(null),urls=useRef([])
  const [tracks,setTracks]=useState([spring])
  const [track,setTrack]=useState(spring)
  const [entered,setEntered]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [time,setTime]=useState(0),[duration,setDuration]=useState(0)
  const [error,setError]=useState('')
  const request=useRef(0)
  useEffect(()=>{
    dialog.current.showModal()
    return ()=>urls.current.forEach(url=>URL.revokeObjectURL(url))
  },[])
  function sync(){
    const el=audio.current
    setTime(el.currentTime)
    onCaption(el.paused||!track.lyrics?null:el.currentTime)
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
      if(enterField){
        dialog.current.close()
        setEntered(true)
        if(!entered)onEnter()
      }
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
      onTimeUpdate={sync} onSeeked={sync} onPlay={()=>setPlaying(true)}
      onPause={()=>{setPlaying(false);onCaption(null)}} onEnded={()=>{setPlaying(false);onCaption(null)}}/>
    {entered && <button className="music-launch" aria-label="Abrir reproductor" onClick={()=>dialog.current.showModal()}><Music2/></button>}
    <dialog className="turntable" ref={dialog} aria-labelledby="player-title" onCancel={e=>{if(!entered)e.preventDefault()}}>
      <div className="player-heading"><span><Flower2 aria-hidden="true"/>Floralia</span>
        {entered&&<button aria-label="Volver al campo" onClick={()=>dialog.current.close()}><X size={18}/></button>}
      </div>
      <div className="player-body">
        <div className="record-art" aria-hidden="true">
          <div className={'vinyl '+(playing?'spinning':'')}><i/></div>
          <div className="record-sleeve"><span>Floralia</span></div>
        </div>
        <div className="player-info">
        <h2 id="player-title">{track.title}</h2><p>{track.artist}</p>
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
        <i className="track-cover" aria-hidden="true"/><span>{item.title}<small>{item.artist}</small></span><Play size={14}/></button>)}</div>
      {error&&<p role="alert">{error}</p>}
    </dialog>
  </>
}
