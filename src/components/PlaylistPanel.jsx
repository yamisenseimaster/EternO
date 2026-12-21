import React, {useId} from 'react'
import {Disc3, Pause, Play, Shuffle, SkipForward, X} from 'lucide-react'
import './playlist-panel.css'

export default function PlaylistPanel({
  dialogRef, track, tracks, playing, onToggle, onNext, onSelect, beforeTracks, children, error,
}) {
  const titleId = useId()
  return <dialog ref={dialogRef} className="story-playlist" aria-labelledby={titleId}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const r = event.currentTarget.getBoundingClientRect()
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialogRef.current.close()
      }}>
      <div className="story-playlist-heading">
        <h2 id={titleId}>Nuestra música</h2>
        <button autoFocus aria-label="Cerrar lista" onClick={() => dialogRef.current.close()}><X size={20}/></button>
      </div>
      <div className="story-playlist-now">
        <Disc3 size={32} aria-hidden="true"/>
        <div aria-live="polite"><strong>{track?.title}</strong><span>{track?.artist}</span></div>
        <button aria-label={playing ? 'Pausar' : 'Reproducir'} onClick={onToggle}>
          {playing ? <Pause size={17}/> : <Play size={17}/>}
        </button>
        {onNext && <button aria-label="Siguiente canción" onClick={onNext}><SkipForward size={17}/></button>}
      </div>
      {onNext && <p className="story-playlist-mode"><Shuffle size={14} aria-hidden="true"/> Reproducción aleatoria</p>}
      {beforeTracks}
      <ul>
        {tracks.map(item => <li key={item.src}>
          <button aria-current={item === track ? 'true' : undefined} onClick={() => onSelect(item)}>
            <span><strong>{item.title}</strong><span>{item.artist}</span></span>
            {item === track ? <Disc3 size={18} aria-hidden="true"/> : <Play size={15} aria-hidden="true"/>}
          </button>
        </li>)}
      </ul>
      {children}
      {error && <p role="status">{error}</p>}
    </dialog>
}
