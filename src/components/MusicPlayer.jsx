import React,{useEffect,useRef,useState} from 'react'
import {Plus} from 'lucide-react'
import PlaylistPanel from './PlaylistPanel'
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
  async function select(next){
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
    <PlaylistPanel dialogRef={dialog} track={track} tracks={tracks} playing={playing}
      onToggle={()=>playing?audio.current.pause():select(track)} onSelect={select} error={error}
      beforeTracks={<>
        <div className="garden-seek">
          <input aria-label="Posición de reproducción" type="range" min="0" max={duration||1}
            step=".1" value={Math.min(time,duration||1)} disabled={!duration}
            onChange={e=>{audio.current.currentTime=Number(e.target.value);sync()}}/>
          <div><span>{clock(time)}</span><span>{clock(duration)}</span></div>
        </div>
        <button className="garden-add" aria-label="Agregar canciones locales" onClick={()=>upload.current.click()}><Plus size={16}/> Agregar</button>
        <input type="file" hidden ref={upload} accept="audio/*" multiple onChange={importSongs}/>
      </>}>
      {children}
    </PlaylistPanel>
  </>
}
