import React from 'react'
import SpringLyrics from './SpringLyrics'
import PoetaLyrics from './PoetaLyrics'
import ClipLyrics from './ClipLyrics'

export default function SongLyrics({track, time}) {
  if (track === 'spring-snow') return <SpringLyrics time={time}/>
  if (track === 'tu-poeta') return <PoetaLyrics time={time}/>
  return <ClipLyrics track={track} time={time}/>
}
