"use client"
import {useEffect,useRef,useState} from 'react'

const github = 'https://github.com/0xmrjane'
const projects = [
  ['IT Helpdesk','it-helpdesk'],
  ['ZKBioTime Attendance','zk_biotime_attendance'],
  ['Context Scout','context-scout-plugin'],
  ['English Helper','english-helper-extention']
]

function Clock(){
  const [time,setTime] = useState('')
  useEffect(()=>{
    function sync(){setTime(new Date().toTimeString().slice(0,5))}
    sync()
    const timer = setInterval(sync,1000)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      clearInterval(timer)
      document.removeEventListener('visibilitychange',sync)
    }
  },[])
  return <time dateTime={time || undefined}>{time}</time>
}

export default function Home(){
  const dialog = useRef(null)
  return <main>
    <div className="room"><Clock/></div>
    <section>
      <div className="label"><svg width="24" height="21" viewBox="0 0 8 7" fill="currentColor" aria-hidden="true"><path d="M1 0h2v1h2V0h2v1h1v3H7v1H6v1H5v1H3V6H2V5H1V4H0V1h1z"/></svg> DEVELOPER PORTFOLIO</div>
      <h1>0xmrjane</h1>
      <nav>
        <button onClick={()=>dialog.current.showModal()}>Projects</button>
        <a href={github}>GitHub <span>↗</span></a>
      </nav>
    </section>
    <dialog ref={dialog}>
      <header>Projects<button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></header>
      {projects.map(([name,slug])=><a key={slug} href={github+'/'+slug}>{name}<span>↗</span></a>)}
    </dialog>
  </main>
}
