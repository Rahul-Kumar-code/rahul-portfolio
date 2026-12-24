import ContactIcon from '../components/dom/ContactIcon'
import Skills from '../components/dom/Skills'
import ProjectPanel from '../components/dom/ProjectPanel'
import Hud from '../components/dom/Hud'
import {profile as p} from '../content/profile'
function Index({i}:{i:number}){
 return <div className="index">0{i} / {p.sections[i]}</div>
}
export default function Home(){
 return <><Hud/><main id="main" tabIndex={-1}>
 <section tabIndex={-1} id="hero"><div className="sheet">
 <div><Index i={0}/><h1>{p.name}</h1>
 <div className="intro"><p>{p.role}</p><p>{p.line}</p></div></div>
 <div className="route" aria-hidden="true">
 <div>{p.nodes.map(n=><span key={n}>{n}</span>)}</div>
 </div>
 <a className="scroll" href="#about">{p.scroll} ↓</a>
 </div></section>
 <section tabIndex={-1} id="about" aria-labelledby="about-title"><div className="sheet">
  <Index i={1}/>
  <h2 id="about-title">{p.bio.title}<span aria-hidden="true">.</span></h2>
  <p className="bio-lead">{p.bio.lead}</p>
  <p className="bio-copy">{p.bio.summary}</p>
  <dl>
   <div><dt>{p.bio.education}</dt><dd>{p.about}<small>{p.school} · {p.dates} · {p.grade}</small></dd></div>
   <div><dt>{p.focus}</dt><dd>{p.areas}</dd></div>
  </dl>
 </div></section>
 {p.projects.map((project,i)=><section tabIndex={-1} key={project.code} id={p.paths[i+2].split('/').pop()}><div className="sheet">
 <Index i={i+2}/><ProjectPanel index={i}/>
 </div></section>)}
 <section tabIndex={-1} id="stack"><div className="sheet"><Index i={5}/><h2>{p.sections[5]}</h2><Skills/></div></section>
 <section tabIndex={-1} id="log"><div className="sheet"><Index i={6}/><h2>{p.sections[6]}</h2>{p.log.map(([date,title,body,url])=><div className="row" key={title}><span>{date}</span><div><h3>{url?<a href={url}>{title} ↗</a>:title}</h3>{body}</div></div>)}</div></section>
 <section tabIndex={-1} id="contact"><div className="sheet"><Index i={7}/><h2>{p.talk}</h2><a className="email" href={'mailto:'+p.email}>{p.email}</a>
 <div className="links">{p.social.map(([icon,label,url])=><a key={label} href={url} download={url.endsWith('.pdf')}><ContactIcon name={icon}/><span>{label} ↗</span></a>)}</div><div className="status">{p.ok}</div></div></section>
 </main></>
}
