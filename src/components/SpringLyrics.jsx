import React from 'react'

// Seconds from the start of the supplied video. Words on each line accumulate.
const refrain = (start) => [
  [[start,'Porque'],[start+.22,'Me'],[start+.45,'Estoy']],
  [[start+1,'ENAMORANDO']],
  [[start+2.25,'Lentamente'],[start+3.65,'De'],[start+4,'Ti']]
]
const cues = [
  [1.1,7.9,refrain(1.1)],
  [8.45,11.9,[[[8.45,'Eres'],[8.64,'Como'],[8.83,'La']],[[10.35,'PRIMAVERA']]]],
  [12.2,14.75,[[[12.2,'Que'],[12.43,'He'],[12.58,'Esperado'],[12.98,'Tanto']],[[13.48,'TIEMPO']]]],
  [14.95,20.95,refrain(14.95)],
  [21.25,25.2,[[[21.25,'Incluso'],[21.47,'Si'],[21.6,'Olvidemos'],[21.86,'Algo']]]],
  [25.65,30.8,[[[25.65,'Sabré'],[26,'Que'],[26.26,'Toda'],[26.53,'Mi'],[26.75,'Vida']],[[27.8,'ERES TÚ...']]]]
]

export default function SpringLyrics({time}) {
  const cue=cues.find(([start,end])=>time>=start && time<end)
  if(!cue) return null
  return <div className="song-lines" key={cue[0]}>
    {cue[2].map((line,index)=><div key={index} className={index===1?'song-emphasis':''}>
      {line.map(([start,word])=><span key={start} className={time>=start?'lyric-word revealed':'lyric-word'} style={{visibility:time>=start?'visible':'hidden'}}>{word} </span>)}
    </div>)}
  </div>
}
