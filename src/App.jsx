import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import FloralScene from './components/FloralScene'
import OverlayUI from './components/OverlayUI'
import '@fontsource-variable/cormorant-garamond/index.css'
import './index.css'

export default function App(){
  const [type,setType]=useState('tulip')
  const [studio,setStudio]=useState(false)
  const [message,setMessage]=useState('This is how I see you')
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
