import {useEffect, useRef} from 'react'

const limit = (value, min, max) => Math.max(min, Math.min(max, value))
let sensorPermission

export default function useFloatingProps(active = true) {
  const root = useRef(null)
  useEffect(() => {
    if (!active || !root.current) return
    const stage = root.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const bodies = new Map()
    for (const [i, el] of Array.from(stage.querySelectorAll('[data-float]')).entries()) {
      const angle = (i + 1) * 2.4
      bodies.set(el, {el, x:0, y:0, vx:Math.cos(angle)*20, vy:Math.sin(angle)*20, pointer:null})
    }
    function measure() {
      for (const b of bodies.values()) {
        const w = Math.min(b.el.offsetWidth, stage.clientWidth)
        const h = Math.min(b.el.offsetHeight, stage.clientHeight)
        b.left = w/2 - b.el.offsetLeft
        b.right = stage.clientWidth - w/2 - b.el.offsetLeft
        b.top = h/2 - b.el.offsetTop
        b.bottom = stage.clientHeight - h/2 - b.el.offsetTop
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    for (const el of bodies.keys()) observer.observe(el)
    measure()
    let frame, last = performance.now()
    function update(now) {
      const dt = Math.min(.04, (now-last)/1000)
      last = now
      for (const b of bodies.values()) {
        if (b.pointer === null && !reduced.matches) {
          const damping = Math.exp(-dt*.8)
          const speed = Math.hypot(b.vx,b.vy) || 1
          const next = 20 + (speed-20)*damping
          b.vx *= next/speed
          b.vy *= next/speed
          b.x += b.vx*dt
          b.y += b.vy*dt
        }
        if (b.x < b.left || b.x > b.right) b.vx = b.x < b.left ? Math.abs(b.vx) : -Math.abs(b.vx)
        if (b.y < b.top || b.y > b.bottom) b.vy = b.y < b.top ? Math.abs(b.vy) : -Math.abs(b.vy)
        b.x = limit(b.x,b.left,b.right)
        b.y = limit(b.y,b.top,b.bottom)
        b.el.style.translate = b.x.toFixed(2)+'px '+b.y.toFixed(2)+'px'
      }
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    function down(e) {
      const b = bodies.get(e.target.closest('[data-float]'))
      if (!b || e.button !== 0 || b.pointer !== null) return
      const sensor = window.DeviceMotionEvent
      if (sensor?.requestPermission && !sensorPermission) {
        sensorPermission = sensor.requestPermission().catch(()=>'denied')
      }
      e.preventDefault()
      b.el.setPointerCapture(e.pointerId)
      Object.assign(b,{pointer:e.pointerId, px:e.clientX, py:e.clientY, time:e.timeStamp})
      b.el.dataset.held = 'true'
    }
    function move(e) {
      const b = bodies.get(e.target.closest('[data-float]'))
      if (!b || b.pointer !== e.pointerId) return
      const dx=e.clientX-b.px, dy=e.clientY-b.py, dt=Math.max(.012,(e.timeStamp-b.time)/1000)
      b.x+=dx
      b.y+=dy
      if (dx || dy) {
        b.vx=limit(dx/dt,-450,450)
        b.vy=limit(dy/dt,-450,450)
      }
      Object.assign(b,{px:e.clientX,py:e.clientY,time:e.timeStamp})
    }
    function release(e) {
      const b=bodies.get(e.target.closest('[data-float]'))
      if (!b || b.pointer!==e.pointerId) return
      b.pointer=null
      delete b.el.dataset.held
    }
    let previous
    function shake(e) {
      const raw=e.accelerationIncludingGravity
      const a=e.acceleration
      const dx=a?.x ?? (raw && previous ? raw.x-previous.x : 0)
      const dy=a?.y ?? (raw && previous ? raw.y-previous.y : 0)
      const dz=a?.z ?? (raw && previous ? raw.z-previous.z : 0)
      previous=raw
      if (reduced.matches || Math.hypot(dx,dy,dz)<2) return
      for (const b of bodies.values()) if (b.pointer===null) {
        b.vx=limit(b.vx+(dx+dz*.4)*5,-460,460)
        b.vy=limit(b.vy-(dy+dz*.6)*5,-460,460)
      }
    }
    const events={pointerdown:down,pointermove:move,pointerup:release,pointercancel:release,lostpointercapture:release}
    for (const [event,handler] of Object.entries(events)) stage.addEventListener(event,handler)
    window.addEventListener('devicemotion',shake)
    return ()=>{
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('devicemotion',shake)
      for (const [event,handler] of Object.entries(events)) stage.removeEventListener(event,handler)
      for (const el of bodies.keys()) {el.style.removeProperty('translate'); delete el.dataset.held}
    }
  },[active])
  return root
}
