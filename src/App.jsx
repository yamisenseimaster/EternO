import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import FloralScene from './components/FloralScene'
import OverlayUI from './components/OverlayUI'
import '@fontsource-variable/cormorant-garamond/index.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import './index.css'

export default function App(){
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
