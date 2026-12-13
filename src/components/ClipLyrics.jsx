import React from 'react'
import LyricCue from './LyricCue'

// On-screen Spanish captions, measured relative to each supplied clip.
const captions = {
  sabes: [
    [0, 5.72, 'te la |dedico|:'],
    [6.35, 9.15, 'cuando |llegaste tú|'],
    [9.38, 12.24, 'te metiste en |mi ser|'],
    [12.80, 15.72, 'encendiste |la luz|'],
    [16.32, 18.65, 'me llenaste de |fe|'],
    [19.28, 22.20, 'tanto tiempo |busqué|'],
    [22.80, 23.80, 'pero |al fin|'],
    [23.95, 25.24, 'te |encontré|'],
    [25.84, 27.36, 'tan |perfecta|'],
    [27.80, 30.20, 'como te |imaginé|'],
    [32.90, 34.23, 'como |aguja|'],
    [34.38, 36.00, 'en un |pajar|'],
    [36.25, 37.19, 'te |busqué|'],
    [37.32, 38.78, 'sin |cesar|'],
    [39.44, 40.79, 'como |huella|'],
    [41.20, 42.28, 'en |el mar|'],
    [42.77, 44.22, 'tan |difícil|'],
    [44.38, 45.22, 'de |hallar|'],
    [45.88, 47.78, 'tanto |tiempo|'],
    [47.91, 49.09, '|busqué|'],
    [49.28, 50.28, 'pero |al fin|'],
    [50.78, 51.79, 'te |encontré|'],
    [52.42, 56.19, 'tan |perfecta|…'],
    [56.85, 59.63, 'como te |imaginé|']
  ],
  iris: [
    [0, 1.74, 'Y renunciaría', 'a la |eternidad|'],
    [1.93, 3.32, 'por |tocarte|'],
    [3.92, 6.20, 'Porque yo sé', 'que |me sientes|,'],
    [6.29, 7.85, 'de alguna', '|manera|'],
    [8.77, 10.80, 'Tú eres lo más', 'cercano al |paraíso|'],
    [11.30, 13.23, 'de lo que', '|jamás estaré|'],
    [13.44, 17.25, 'Y no quiero irme a', '|casa| justo ahora'],
    [18.86, 21.73, 'Y este |momento| es', 'lo único que pruebo'],
    [23.32, 26.20, 'Y todo lo que puedo', 'respirar es |tu vida|'],
    [27.91, 31.26, 'Y tarde o temprano', 'esto se |terminará|'],
    [31.92, 35.27, 'Simplemente no quiero', '|extrañarte| esta noche'],
    [36.92, 40.74, 'Y no quiero que', 'el mundo |me vea|'],
    [41.36, 45.24, 'Porque sé que', 'no lo |entenderán|'],
    [46.38, 49.77, 'Cuando todo está', 'hecho para |romperse|'],
    [50.88, 54.77, 'Solo quiero que', 'sepas |quién soy|']
  ],
  'es-por-ti': [
    [0, 3.21, '|Tus ojos| me llevan lentamente'],
    [3.30, 3.91, 'Al |sol|'],
    [4.27, 6.23, 'Y tu boca me habla del |amor|'],
    [6.39, 7.25, 'Y el |corazón|'],
    [7.75, 11.23, 'Tu |piel| tiene el color'],
    [11.28, 14.72, 'De un |rojo atardecer|'],
    [14.94, 18.29, 'Y es |por ti|'],
    [18.80, 22.17, 'Que late |mi corazón|'],
    [22.34, 25.72, 'Y es |por ti|'],
    [25.92, 29.26, 'Que brillan |mis ojos| hoy']
  ],
  'te-quiero-tanto': [
    [0, 2.77, 'Si |tal vez|'],
    [2.88, 6.18, 'Pudieras |comprender|'],
    [6.29, 9.20, 'Que |no sé|'],
    [9.30, 12.19, 'Cómo |expresarme| bien'],
    [12.31, 15.24, 'Si |tal vez|'],
    [15.40, 18.24, 'Pudiera |hacerte ver|'],
    [18.41, 20.76, 'Que no hay |otra mujer|'],
    [20.90, 24.23, 'Mejor que |tú para mí|']
  ]
}

export default function ClipLyrics({track, time}) {
  const cue = captions[track]?.find(([start, end]) => time >= start && time < end)
  if (!cue) return null

  return <LyricCue key={track + cue[0]} cue={cue}/>
}
