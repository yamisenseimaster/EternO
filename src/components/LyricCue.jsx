import React from 'react'

// Vertical bars mark the part of a caption that carries the emphasis.
export default function LyricCue({cue}) {
  const [,,...lines] = cue
  return <div className="song-lines lyric-cue">
    {lines.map((line,i)=><div className="lyric-line" key={i}>
      {line.split('|').map((part,j)=>j%2
        ? <span className="song-emphasis" key={j}>{part}</span>
        : part)}
    </div>)}
  </div>
}
