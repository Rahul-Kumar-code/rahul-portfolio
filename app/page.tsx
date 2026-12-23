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
 <svg viewBox="0 0 1200 132" preserveAspectRatio="none">
 {[0,6,12,18,24].map(y=><path key={y} transform={'translate(0 '+y+')'} d="M0 90 H210 C285 90 290 16 365 16 H485 C560 16 565 90 640 90 H800 C875 90 880 16 955 16 H1200"/>)}
 </svg>
 <div>{p.nodes.map(n=><span key={n}>{n}</span>)}</div>
 </div>
 <a className="scroll" href="#about">{p.scroll} ↓</a>
 </div></section>
 <section tabIndex={-1} id="about"><div className="sheet"><Index i={1}/><h2>{p.about}</h2><p>{p.school} · {p.dates} · {p.grade}</p><div className="row"><span>{p.focus}</span>{p.areas}</div></div></section>
 {p.projects.map((project,i)=><section tabIndex={-1} key={project.code} id={p.paths[i+2].split('/').pop()}><div className="sheet">
 <Index i={i+2}/>{i===0||i===1?<ProjectPanel index={i}/>:<div className="project">
 <div><h2>{p.sections[i+2]}</h2><h3>{project.tag}</h3><p>{project.description}</p>
 <div className="links"><a href={project.live}>{p.live} ↗</a><a href={project.code}>{p.code} ↗</a></div></div>
 <div><div className="row"><span>{p.sections[5]}</span>{project.tools}</div>
 <div className="row"><span>{p.part}</span>{p.todo}</div>
 <div className="row"><span>{p.media}</span>{p.todo}</div>
 <details><summary>{p.notes}</summary>{p.questions.map(q=><div className="row" key={q}><span>{q}</span>{p.todo}</div>)}</details></div></div>}
 </div></section>)}
 <section tabIndex={-1} id="stack"><div className="sheet"><Index i={5}/><h2>{p.sections[5]}</h2>{p.skills.map(([layer,list])=><div className="row" key={layer}><span>{layer}</span>{list}</div>)}</div></section>
 <section tabIndex={-1} id="log"><div className="sheet"><Index i={6}/><h2>{p.sections[6]}</h2>{p.log.map(([date,title,body,url])=><div className="row" key={title}><span>{date}</span><div><h3>{url?<a href={url}>{title} ↗</a>:title}</h3>{body}</div></div>)}</div></section>
 <section tabIndex={-1} id="contact"><div className="sheet"><Index i={7}/><h2>{p.talk}</h2><a className="email" href={'mailto:'+p.email}>{p.email}</a>
 <div className="links">{p.social.map(([label,url])=><a key={label} href={url} download={url.endsWith('.pdf')}>{label} ↗</a>)}</div><div className="status">{p.ok}</div></div></section>
 </main></>
}
