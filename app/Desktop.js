"use client"
import {useEffect,useState} from 'react'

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

const items = [['Home','computer'],['Projects','robot'],['Blog','browser'],['About','profile'],['Contact','contact']]
export default function Desktop({page='Home'}){
  return <main>
    <div className="room"><Clock/></div>
    <nav aria-label="Main">
      {items.map(([name,icon])=>
        <a key={name} href={name==='Home'?'/':'/'+name.toLowerCase()+'/'} aria-current={name===page?'page':undefined}>
          <img src={'/'+icon+'.png'} alt=""/>{name}
        </a>)}
    </nav>
    {page==='Home' ? <section>
      <div className="label">♥ DEVELOPER PORTFOLIO</div>
      <h1>0xmrjane</h1>
      <a href={github}>GitHub ↗</a>
    </section> : <article>
      <header>{page}<a aria-label="Close" href="/">×</a></header>
      <div>
        {page==='Projects' && projects.map(([name,slug])=><a key={slug} href={github+'/'+slug}>{name} ↗</a>)}
        {page==='Blog' && <><h2>A clock inside the wallpaper</h2><p>The clock on the shelf follows your device’s local time. A layer over the original digits scales with the room, keeping the time aligned when you resize the window.</p><a href={github+'/0xmrjane.github.io'}>View source ↗</a></>}
        {page==='About' && <><img src="/profile.png" width="84" alt="Mr. Jane"/><p>Hi, I’m Mr. Jane. I’ve worked in IT support for over seven years. My interests include web development, AI, large language models and DevOps.</p></>}
        {page==='Contact' && <><a href="mailto:dev@0xmrjane.com">dev@0xmrjane.com</a><a href={github}>GitHub ↗</a></>}
      </div>
    </article>}
  </main>
}
