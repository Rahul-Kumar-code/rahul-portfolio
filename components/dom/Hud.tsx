"use client"
import dynamic from 'next/dynamic'
import {useEffect,useRef} from 'react'
import {profile as p} from '../../content/profile'
import {scroll,stationAt} from '../../lib/scroll'

const Experience=dynamic(()=>import('../gl/Experience'),{ssr:false})

export default function Hud(){
 const route=useRef<HTMLSpanElement>(null), percent=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
  const sections=Array.from(document.querySelectorAll<HTMLElement>('main>section'))
  function paint(){
   const {station,progress}=scroll.getState()
   const index=Math.round(station)
   if(route.current)route.current.textContent=p.method+' '+p.paths[index]
   if(percent.current)percent.current.textContent=Math.round(progress*100)+'%'
   document.body.classList.toggle('dark',index===7)
  }
  function native(){
   if(document.body.classList.contains('journey'))return
   const max=Math.max(1,document.documentElement.scrollHeight-innerHeight)
   scroll.setState({progress:Math.min(1,Math.max(0,scrollY/max)),station:stationAt(scrollY,sections.map(s=>s.offsetTop),innerHeight)})
  }
  const unsubscribe=scroll.subscribe(paint)
  native()
  window.addEventListener('scroll',native,{passive:true})
  const observer=new ResizeObserver(native)
  observer.observe(document.body)
  return ()=>{window.removeEventListener('scroll',native);observer.disconnect();unsubscribe()}
 },[])
 return <><a className="skip" href="#main">{p.skip}</a>
 <header><a href="#hero" className="brand">{p.name}</a><nav>{p.nav.map(([label,url])=><a key={label} href={url} target={url.startsWith('https://')?'_blank':undefined} rel={url.startsWith('https://')?'noopener noreferrer':undefined}>{label}</a>)}</nav></header>
 <footer><span ref={route}>{p.method} /</span><span ref={percent}>0%</span><button disabled>{p.sound}</button></footer>
 <Experience/></>
}
