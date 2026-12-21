import React,{lazy,Suspense,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Flower2, Heart, Mail} from 'lucide-react'
import OverlayUI from './components/OverlayUI'
import WelcomeSky from './components/WelcomeSky'
import '@fontsource-variable/cormorant-garamond/index.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import './index.css'

const FloralScene=lazy(()=>import('./components/FloralScene'))
const DedicationStory=lazy(()=>import('./story/DedicationStory'))

export default function App(){
  const [hash,setHash]=useState(()=>window.location.hash)
  useEffect(()=>{
    const sync=()=>setHash(window.location.hash)
    window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[])
  return hash==='#dedicatorias'
    ? <Suspense fallback={<main className="story-loading">Abriendo las dedicatorias…</main>}><DedicationStory/></Suspense>
    : hash==='#jardin'? <Garden/> : <Welcome/>
}

function Welcome(){
  return <main className="welcome" aria-labelledby="welcome-title">
    <WelcomeSky/>
    <div className="welcome-stars" aria-hidden="true">
      {[[9,35],[24,30],[39,24],[65,26],[86,31],[6,54],[14,63],[29,47],[33,76],[67,77],[73,56],[91,56],[95,65],[48,81],[64,86],[91,77]].map(([x,y],i)=>
        <i key={x} style={{left:x+'%',top:y+'%',width:(5+i%4*2)+'px',animationDelay:-i*.71+'s'}}/>)}
    </div>
    <div className="welcome-letter">
      <span className="welcome-seal" aria-hidden="true"><Heart size={25}/></span>
      <div className="welcome-anniversary">Nuestro primer mes</div>
      <h1 id="welcome-title">Para Natalia Almazan</h1>
      <p>Sos el amor de mi vida. Hice este jardín para vos, para regalarte un pedacito de lo que siento cada vez que te miro.</p>
      <p className="welcome-signature">Con todo mi amor.</p>
      <div className="welcome-actions">
        <a href="#jardin"><Flower2 size={17} aria-hidden="true"/> Abrir el jardín</a>
        <a href="#dedicatorias"><Mail size={17} aria-hidden="true"/> Recorrer tus dedicatorias</a>
      </div>
    </div>
  </main>
}

function Garden(){
  const [type,setType]=useState('tulip')
  const [studio,setStudio]=useState(false)
  const [message,setMessage]=useState('')
  const [replay,setReplay]=useState(0)
  const [overview,setOverview]=useState(false)
  const scene={type,studio,replay,overview}
  function switchStudio(value){
    setOverview(!value)
    setStudio(value)
  }
  return <main>
    <Suspense fallback={null}><FloralScene {...scene}/></Suspense>
    <OverlayUI {...scene} {...{setType,setOverview,message,setMessage}} setStudio={switchStudio} restart={()=>setReplay(n=>n+1)}/>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
