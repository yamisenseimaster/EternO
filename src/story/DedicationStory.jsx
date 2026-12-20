import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ChevronLeft, ChevronRight} from 'lucide-react'
import {chapters} from './chapters'
import './story.css'

const images = import.meta.glob('../assets/escenas/*.webp', {eager:true, import:'default'})
const art = name => images[`../assets/escenas/${name}.webp`]

// Positions are percentages of the stage. The last pair places each prop on portrait screens.
const balloon = [3,26,21,12,-10,12,24]
const letter = [4,22,56,12,-14,10,48]
const roses = [10,75,43,12,10,91,47]
const plane = [7,9,42,8,-8,7,36]
const bubble = [5,67,13,7,12,82,22]
const heart = [50,90,19,6,10,94,32]
const gift = [2,86,73,17,8,87,72]
const props = [
  [balloon,letter,plane,bubble,roses,heart,gift],
  [balloon,letter,[5,32,47,6,-9,19,59],roses,heart,[8,87,54,8,12,93,59],[7,15,67,8,-7,9,66],gift],
  [balloon,letter,[6,9,32,6,-12,6,35],bubble,roses,[3,88,40,12,13,95,56],gift],
  [[9,19,22,7,-12,10,24],letter,[45,28,29,11,-15,15,37],bubble,roses,[9,88,33,8,15,92,35],gift],
  [balloon,letter,[55,19,40,7,-8,9,35],bubble,heart,[7,92,42,7,-14,94,40],[10,72,68,11,13,88,60],gift],
]

function SceneArt({chapter, index}) {
  function layer(name, mobile, className) {
    return <picture className={className}>
      <source media="(orientation: portrait)" srcSet={art(chapter.id+'-'+mobile)}/>
      <img src={art(chapter.id+'-'+name)} alt="" decoding="async" loading={index?'lazy':'eager'}/>
    </picture>
  }
  return <div className="scene-art" aria-hidden="true">
    {layer('fondo','movil','scene-wall')}
    <div className="scene-glow"/>
    <img className="scene-girl" src={art(chapter.id+'-chica')} alt="" loading={index?'lazy':'eager'}/>
    {layer('nubes','nubes-movil','scene-clouds')}
    {props[index].map(([id,x,y,w,angle,mx,my],i)=>
      <div key={i} className={'scene-prop'+(id===2?' gift':'')} style={{
        '--x':x+'%', '--y':y+'%', '--w':w+'%', '--mx':mx+'%', '--my':my+'%',
        '--angle':angle+'deg','--delay':(-i*0.81)+'s'
      }}><img src={art('obj-'+id)} alt="" loading={index?'lazy':'eager'}/></div>)}
  </div>
}

export default function DedicationStory(){
  const scroll=useRef(null), dialog=useRef(null)
  const [page,setPage]=useState(0), [draft,setDraft]=useState('')
  const [messages,setMessages]=useState(()=>{
    try {return JSON.parse(localStorage.getItem('floralia-dedicatorias')) || {}} catch {return {}}
  })
  const chapter=chapters[page]
  function go(index){
    const target=scroll.current.children[Math.max(0, Math.min(index,chapters.length-1))]
    target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  useEffect(()=>{
    const before=document.title
    document.title='Para Natalia · Cinco dedicatorias'
    scroll.current.focus({preventScroll:true})
    return ()=>{document.title=before}
  },[])
  function move(event){
    if(event.pointerType!=='mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const stage=event.currentTarget
    stage.style.setProperty('--dx',(event.clientX/stage.clientWidth-.5)*12+'px')
    stage.style.setProperty('--dy',(event.clientY/stage.clientHeight-.5)*9+'px')
  }
  function key(event){
    const offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1}[event.key]
    if(offset){event.preventDefault();go(page+offset)}
    if(event.key==='Home'||event.key==='End'){event.preventDefault();go(event.key==='Home'?0:chapters.length-1)}
  }
  function save(event){
    event.preventDefault()
    const next={...messages,[chapter.id]:draft.trim()}
    setMessages(next)
    try {localStorage.setItem('floralia-dedicatorias',JSON.stringify(next))} catch {}
    dialog.current.close()
  }
  return <>
    <main ref={scroll} className="story-scroll" tabIndex={-1} aria-label="Dedicatorias para Natalia"
      onKeyDown={key} onScroll={e=>setPage(Math.min(chapters.length-1,Math.max(0,Math.round(e.currentTarget.scrollTop/e.currentTarget.clientHeight))))}>
      {chapters.map((item,i)=><article key={item.id} className={'romance-scene '+item.id} style={{background:item.dark}}
        onPointerMove={move} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--dx');e.currentTarget.style.removeProperty('--dy')}}>
        <SceneArt chapter={item} index={i}/>
        <div className="scene-copy">
          <h1>{item.label}</h1><p>{messages[item.id]||item.message}</p>
          <button className="scene-create" onClick={()=>{setPage(i);setDraft(messages[item.id]||'');dialog.current.showModal()}}>
            {messages[item.id]?'Editar dedicatoria':'Crear • Start'}
          </button>
        </div>
      </article>)}
    </main>
    <a className="story-return" href="#" aria-label="Volver a la bienvenida"><ArrowLeft size={18}/></a>
    <div className="story-controls" aria-label="Elegir dedicatoria" role="group">
      <button disabled={page===0} aria-label="Dedicatoria anterior" onClick={()=>go(page-1)}><ChevronLeft/></button>
      {chapters.map((item,i)=><button key={item.id} className="story-dot" aria-label={item.label} aria-current={page===i?'step':undefined} onClick={()=>go(i)}><i/></button>)}
      <button disabled={page===4} aria-label="Dedicatoria siguiente" onClick={()=>go(page+1)}><ChevronRight/></button>
    </div>
    <dialog ref={dialog} className="story-editor" aria-labelledby="edit-title">
      <form onSubmit={save}><h2 id="edit-title">{chapter.label}</h2>
        <label>Tu dedicatoria<textarea autoFocus maxLength={180} value={draft} placeholder={chapter.message} onChange={e=>setDraft(e.target.value)}/></label>
        <div><button type="button" onClick={()=>dialog.current.close()}>Cancelar</button><button>Guardar</button></div>
      </form>
    </dialog>
  </>
}

