import React from 'react'
import useFloatingProps from './useFloatingProps'
import desktopFrame from '../assets/modelos/fondo-mejorado.png'
import mobileFrame from '../assets/modelos/fondo-mejorado-mobile.png'

const images = import.meta.glob('../assets/bienvenida/{[0-9]*,nube-*}.webp', { eager: true, import: 'default' })

// Each composition gives the horizontal center, vertical center and width in percent.
const scenery = [
  ['nube-pequena-esponjosa', [19, 47, 15], [24, 25, 28]],
  ['nube-mediana-horizontal', [81, 47, 19], [76, 26, 37]],
  ['nube-corazon-algodon', [10, 40, 10], [15, 23, 18]],
  ['nube-mini-corazon-brillo', [30, 31, 4], [65, 23, 11]],
  ['43', [89, 38, 9], [85, 24, 18]],
  ['nube-corazon-brillo', [75, 63, 7], [55, 80, 16]],
  ['53', [9, 70, 8], [12, 82, 12]],
  ['nube-ancha-suave', [19, 77, 30], [25, 87, 47]],
  ['nube-cumulo-alta', [88, 73, 21], [81, 82, 33]],
  ['nube-cumulo-redonda', [76, 81, 22], [70, 88, 43]],
  ['54', [19, 43, 17], [23, 22, 28]],
  ['42', [83, 44, 15], [76, 24, 33]],
  ['41', [26, 64, 12], [22, 76, 21], 'front'],
  ['4', [17, 78, 12], [30, 86, 22], 'front'],
  ['2', [83, 73, 15], [78, 83, 24], 'front'],
]

export default function WelcomeSky() {
  const stage = useFloatingProps()
  return <div ref={stage} className="welcome-sky" aria-hidden="true">
    <picture className="welcome-frame">
      <source media="(max-width: 760px) and (orientation: portrait)" srcSet={mobileFrame}/>
      <img src={desktopFrame} alt="" draggable="false"/>
    </picture>
    {scenery.map(([name, desktop, mobile, layer], index) => (
      <div className="welcome-prop" key={name} data-float={name === '53' ? undefined : ''} data-layer={layer} style={{
        '--x': desktop[0] + '%', '--y': desktop[1] + '%', '--w': desktop[2] + '%',
        '--mx': mobile[0] + '%', '--my': mobile[1] + '%', '--mw': mobile[2] + '%',
        '--phase': -index * 1.7 + 's', '--cycle': (9 + index % 5) + 's',
      }}>
        <img src={images[`../assets/bienvenida/${name}.webp`]} alt="" draggable="false"/>
      </div>
    ))}
  </div>
}
