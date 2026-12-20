import React,{lazy,Suspense,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import FloralScene from './components/FloralScene'
import OverlayUI from './components/OverlayUI'
import '@fontsource-variable/cormorant-garamond/index.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import './index.css'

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
    : <Garden/>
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
    <FloralScene {...scene}/>
    <OverlayUI {...scene} {...{setType,setOverview,message,setMessage}} setStudio={switchStudio} restart={()=>setReplay(n=>n+1)}/>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
