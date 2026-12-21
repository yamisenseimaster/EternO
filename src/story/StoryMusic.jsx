import React, {useEffect, useRef, useState} from 'react'
import {Disc3, Music2, Pause, Play, Shuffle, SkipForward, X} from 'lucide-react'
import {library} from '../components/musicLibrary'
import SongLyrics from '../components/SongLyrics'

function shuffledTracks(last) {
  const tracks = [...library]
  for (let i = tracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = tracks[i]
    tracks[i] = tracks[j]
    tracks[j] = swap
  }
  if (tracks.length > 1 && tracks[0] === last) {
    const index = 1 + Math.floor(Math.random() * (tracks.length - 1))
    tracks[0] = tracks[index]
    tracks[index] = last
  }
  return tracks
}

export default function StoryMusic({chapterId}) {
  const audio = useRef(null)
  const dialog = useRef(null)
  const queue = useRef([])
  const current = useRef(null)
  const [track, setTrack] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [error, setError] = useState('')

  function play() {
    const player = audio.current
    const source = player.src
    setError('')
    player.play().catch(reason => {
      if (player.src === source && reason.name !== 'AbortError' && reason.name !== 'NotAllowedError') {
        setError('No se pudo reproducir esta canción. Podés elegir otra.')
      }
    })
  }

  function select(next, autoplay = true) {
    if (next !== current.current) {
      current.current = next
      queue.current = queue.current.filter(item => item !== next)
      audio.current.src = next.src
      setTime(0)
      setTrack(next)
    }
    if (autoplay) play()
  }

  function advance() {
    if (!queue.current.length) queue.current = shuffledTracks(current.current)
    select(queue.current.shift())
  }

  useEffect(() => {
    const player = audio.current
    player.volume = .22
    queue.current = shuffledTracks()
    select(queue.current.shift(), sessionStorage.getItem('story-music') !== 'off')
    return () => player.pause()
  }, [])

  function toggle() {
    if (audio.current.paused) {
      sessionStorage.setItem('story-music', 'on')
      play()
    } else {
      audio.current.pause()
      sessionStorage.setItem('story-music', 'off')
    }
  }

  function choose(next) {
    sessionStorage.setItem('story-music', 'on')
    select(next)
  }

  return <>
    <audio ref={audio} preload="metadata" onEnded={advance}
      onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}/>
    {playing && track?.lyrics && <div className="story-lyrics" data-chapter={chapterId}>
      <SongLyrics track={track.lyrics} time={time}/>
    </div>}
    <button className="story-sound" aria-label="Abrir lista de canciones" aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}>
      <Music2 size={17} aria-hidden="true"/>
    </button>
    <dialog ref={dialog} className="story-playlist" aria-labelledby="story-playlist-title"
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const r = event.currentTarget.getBoundingClientRect()
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.current.close()
      }}>
      <div className="story-playlist-heading">
        <h2 id="story-playlist-title">Nuestra música</h2>
        <button autoFocus aria-label="Cerrar lista" onClick={() => dialog.current.close()}><X size={20}/></button>
      </div>
      <div className="story-playlist-now">
        <Disc3 size={32} aria-hidden="true"/>
        <div aria-live="polite"><strong>{track?.title}</strong><span>{track?.artist}</span></div>
        <button aria-label={playing ? 'Pausar' : 'Reproducir'} onClick={toggle}>
          {playing ? <Pause size={17}/> : <Play size={17}/>}
        </button>
        <button aria-label="Siguiente canción" onClick={() => {
          sessionStorage.setItem('story-music', 'on')
          advance()
        }}><SkipForward size={17}/></button>
      </div>
      <p className="story-playlist-mode"><Shuffle size={14} aria-hidden="true"/> Reproducción aleatoria</p>
      <ul>
        {library.map(item => <li key={item.src}>
          <button aria-current={item === track ? 'true' : undefined} onClick={() => choose(item)}>
            <span><strong>{item.title}</strong><span>{item.artist}</span></span>
            {item === track ? <Disc3 size={18} aria-hidden="true"/> : <Play size={15} aria-hidden="true"/>}
          </button>
        </li>)}
      </ul>
      {error && <p role="status">{error}</p>}
    </dialog>
  </>
}
