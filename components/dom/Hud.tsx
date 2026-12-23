"use client"
import {useEffect,useRef} from 'react'
import {profile as p} from '../../content/profile'
export default function Hud(){
 const route=useRef<HTMLSpanElement>(null), percent=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
  const sections=Array.from(document.querySelectorAll("main>section"))
  function update(){
   const index=sections.reduce((n,s,i)=>s.getBoundingClientRect().top<=innerHeight*.35?i:n,0)
   if(route.current)route.current.textContent=p.method+' '+p.paths[index]
   if(percent.current)percent.current.textContent=Math.round(Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight))))+'%'
   document.body.classList.toggle('dark',index===7)
  }
  update()
  window.addEventListener('scroll',update,{passive:true})
  const observer=new ResizeObserver(update)
  observer.observe(document.body)
  return ()=>{window.removeEventListener('scroll',update);observer.disconnect()}
 },[])
 return <><a className="skip" href="#main">{p.skip}</a>
 <header><a href="#hero" className="brand">{p.name}</a><nav>{p.nav.map(([label,url])=><a key={label} href={url} download={url.endsWith('.pdf')}>{label}</a>)}</nav></header>
 <footer><span ref={route}>{p.method} /</span><span ref={percent}>0%</span><button disabled>{p.sound}</button></footer></>
}
