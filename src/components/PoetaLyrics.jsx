import React from 'react'

// Cue boundaries measured from the supplied video, in seconds.
const cues = [
  [.80, 2.60, 'Me conoces bien,'],
  [2.60, 4.67, 'Siempre te amaré'],
  [4.67, 8.13, 'Aunque estemos lejos', 'yo aquí estaré'],
  [8.13, 11.87, 'Seré tu poeta, tu razón de ser'],
  [11.87, 15.40, 'Tú serás mi reina,', 'mi única mujer'],
  [15.40, 19.20, 'Tú serás mi aliento,', 'serás mi edén'],
  [19.20, 23.13, 'Mi eterno romance, confidente fiel'],
  [23.13, 26.47, 'Niña consentida,', 'amor de mi ser'],
  [26.47, 30.33, 'Agua de este río que yo beberé'],
  [35.73, 41.67, 'Tu poeta y tu verano'],
  [43.00, 49.27, 'El silencio de mi voz diciendo “te amo”'],
  [50.40, 56.20, 'Mi princesa, mi primavera'],
  [57.60, 63.40, 'Mi ternura y mi amor por vez primera']
]

export default function PoetaLyrics({time}) {
  const cue = cues.find(([start, end]) => time >= start && time < end)
  if (!cue) return null

  const [start, , first, second] = cue
  return <div className="song-lines" key={start}>
    <div>{first}</div>
    {second && <div>{second}</div>}
  </div>
}
