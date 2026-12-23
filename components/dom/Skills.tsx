"use client"
import {useState} from 'react'
import {profile as p} from '../../content/profile'
import {scroll} from '../../lib/scroll'

export default function Skills(){
 const [selected,setSelected]=useState('')
 const copy=p.stackCopy
 const matches=p.projectSkills.map(skills=>skills.includes(selected))
 function choose(skill:string,layer:number){
  setSelected(skill)
  scroll.setState({layer})
 }
 return <div className="skills" onKeyDown={e=>{if(e.key==='Escape')choose('',-1)}}>
  {p.skills.map(([name,list],i)=><div className="row" key={name}>
   <span>{name}</span>
   <div className="skill-list">{list.split(', ').map(skill=>
    <button type="button" key={skill} aria-pressed={selected===skill}
     onPointerEnter={e=>{if(e.pointerType==='mouse')choose(skill,i)}}
     onFocus={()=>choose(skill,i)} onClick={()=>choose(skill,i)}>{skill}</button>)}</div>
  </div>)}
  <div className="matches">
   <div aria-live="polite">{!selected?copy.hint:selected+' / '+(matches.some(Boolean)?copy.used:copy.empty)}</div>
   <div>{p.projects.map((project,i)=><a key={project.code} href={'#'+p.paths[i+2].split('/').pop()}
    data-match={selected?(matches[i]?'yes':'no'):undefined}>{p.sections[i+2]} ↗</a>)}
   {selected&&<button onClick={()=>choose('',-1)}>{copy.clear} ×</button>}</div>
  </div>
 </div>
}
