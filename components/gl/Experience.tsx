"use client"
import {useEffect,useRef,useState} from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {clock,scroll,stationAt} from '../../lib/scroll'
import Scene from './Scene'

export default function Experience(){
 const [active,setActive]=useState(false)
 const debug=useRef<HTMLOutputElement>(null)
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const probe=document.createElement('canvas').getContext('webgl2')
  if(!probe)return
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  const sync=()=>setActive(!media.matches)
  sync()
  media.addEventListener('change',sync)
  return ()=>media.removeEventListener('change',sync)
 },[])
 useEffect(()=>{
  if(!active)return
  gsap.registerPlugin(ScrollTrigger)
  document.body.classList.add('journey')
  const sections=Array.from(document.querySelectorAll<HTMLElement>('main>section'))
  // Group momentum events from one wheel stroke. Fine input remains continuous.
  let previousTime=-Infinity, direction=0, paged=false
  const lenis:Lenis=new Lenis({
   autoRaf:false,autoResize:false,lerp:0.14,
   virtualScroll(input){
    const {event,deltaY,deltaX}=input
    if(!(event instanceof WheelEvent)||event.ctrlKey||event.shiftKey||
       !event.cancelable||Math.abs(deltaX)>=Math.abs(deltaY))return true
    const sign=Math.sign(deltaY)
    const fresh=event.timeStamp-previousTime>135||direction!==sign
    previousTime=event.timeStamp
    direction=sign
    if(fresh) paged=event.deltaMode!==0||Math.abs(deltaY)>=80
    if(!paged){
     input.deltaY*=1.6
     return true
    }
    if(!fresh){
     event.preventDefault()
     return false
    }
    // A long article or open drawer gets intermediate reading positions.
    const from=lenis.targetScroll
    const stops=tops.flatMap((top,i)=>{
     const end=(tops[i+1]??document.documentElement.scrollHeight)-innerHeight
     const step=Math.max(120,innerHeight*(innerWidth<=760 ? .46 : .75))
     const points=[top]
     for(let y=top+step;y<end-40;y+=step)points.push(y)
     if(end-top>20)points.push(end)
     return points
    })
    const target=(sign>0?stops:stops.reverse()).find(y=>sign*(y-from)>2)
    if(target!==undefined)input.deltaY=target-from
    return true
   }
  })
  let tops=sections.map(s=>s.offsetTop)
  let width=innerWidth,height=innerHeight,lastY=scrollY
  function publish({progress,end}:ScrollTrigger){
   if(width!==innerWidth||height!==innerHeight)return
   lastY=progress*end
   const station=stationAt(progress*end,tops,innerHeight)
   const distance=Math.max(1,tops[7]-tops[6]-innerHeight)
   const logPosition=Math.min(1,Math.max(0,(lastY-tops[6])/distance))
   scroll.setState({progress,station,logPosition})
   if(debug.current)debug.current.value=progress.toFixed(4)+' / '+station.toFixed(3)
  }
  const trigger=ScrollTrigger.create({start:0,end:'max',onUpdate:publish,onRefresh:publish})
  function resize(){
   // Preserve the reading hold or the fraction of the transition on reflow.
   const changed=width!==innerWidth||height!==innerHeight
   const i=tops.reduce((index,y,j)=>y<=lastY+0.5?j:index,0)
   const before=tops[i]
   const span=(tops[i+1]??before+height)-before
   const hold=Math.max(0,span-height)
   const offset=Math.max(0,lastY-before)
   tops=sections.map(s=>s.offsetTop)
   const next=tops[i+1]??tops[i]+innerHeight
   const newHold=Math.max(0,next-tops[i]-innerHeight)
   const adjusted=offset<=hold
    ? tops[i]+newHold*offset/Math.max(1,hold)
    : next-(span-offset)*innerHeight/height
   width=innerWidth
   height=innerHeight
   lenis.resize()
   if(changed)lenis.scrollTo(Math.round(adjusted),{immediate:true,force:true})
   ScrollTrigger.refresh()
  }
  const observer=new ResizeObserver(resize)
  window.addEventListener('resize',resize)
  observer.observe(document.body)
  sections.forEach(s=>observer.observe(s))
  lenis.on('scroll',ScrollTrigger.update)
  let rendered=false
  function tick(seconds:number){
   lenis.raf(seconds*1000)
   if(!clock.advance)return
   clock.advance(seconds)
   // Swap the poster only after the canvas has drawn its first frame.
   if(!rendered){
    document.body.classList.add('scene-ready')
    rendered=true
   }
  }
  gsap.ticker.add(tick)
  function jump(){
   const target=sections.find(s=>'#'+s.id===location.hash)
   if(target)lenis.scrollTo(target,{immediate:true,force:true})
  }
  function click(e:MouseEvent){
   if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return
   const href=(e.target as Element).closest('a')?.getAttribute('href')
   const target=sections.find(s=>'#'+s.id===href)
   if(!target)return
   e.preventDefault()
   if(location.hash!==href)history.pushState(null,'',href)
   jump()
   target.focus({preventScroll:true})
  }
  resize()
  jump()
  window.addEventListener('hashchange',jump)
  document.addEventListener('click',click)
  return ()=>{
   window.removeEventListener('hashchange',jump)
   document.removeEventListener('click',click)
   window.removeEventListener('resize',resize)
   observer.disconnect()
   gsap.ticker.remove(tick)
   trigger.kill()
   lenis.destroy()
   document.body.classList.remove('journey','scene-ready')
  }
 },[active])
 if(!active)return null
 return <><div className="world" aria-hidden="true"><Scene onLoss={()=>setActive(false)}/></div>
 {process.env.NODE_ENV==='development'&&<output aria-hidden="true" className="debug" ref={debug}/>}</>
}

