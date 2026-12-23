"use client"
import Image from 'next/image'
import {useRef} from 'react'
import {profile as p} from '../../content/profile'

export default function ProjectPanel({index}:{index:number}){
 const preview=useRef<HTMLDialogElement>(null)
 const notes=useRef<HTMLDialogElement>(null)
 const project=p.projects[index]
 const title=p.sections[index+2]
 const info=[p.prep,p.vyntra,p.attendify][index]
 const notesId='case-notes-'+index
 const media=<Image src={info.src} alt={info.alt} width={info.width} height={info.height} unoptimized/>
 return <div className="project">
  <div>
   <h2>{title}</h2>
   <h3>{project.tag}</h3>
   <p>{project.description}</p>
   <div className="links"><a href={project.live}>{p.live} ↗</a><a href={project.code}>{p.code} ↗</a></div>
  </div>
  <div>
   <div className="row"><span>{p.sections[5]}</span>{project.tools}</div>
   <div className="row"><span>{p.part}</span>{project.contribution}</div>
   <button className="preview" aria-haspopup="dialog" onClick={()=>preview.current?.showModal()}>{media}<span>{info.open} ⤢</span></button>
   <button className="notes" aria-haspopup="dialog" onClick={()=>notes.current?.showModal()}>{p.notes} +</button>
  </div>
  <dialog ref={preview} aria-label={info.open} data-lenis-prevent="">
   <form method="dialog"><button>{p.close} ×</button></form>
   {media}
  </dialog>
  <dialog ref={notes} aria-labelledby={notesId} className="drawer" data-lenis-prevent="">
   <form method="dialog"><button>{p.close} ×</button></form>
   <h3 id={notesId}>{title} / {p.notes}</h3>
   {p.questions.map(q=><div className="row" key={q}><span>{q}</span>{p.todo}</div>)}
  </dialog>
 </div>
}
