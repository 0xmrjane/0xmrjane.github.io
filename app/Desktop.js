"use client"
import {useEffect,useState,useRef} from 'react'

const github = 'https://github.com/0xmrjane'
const projects = [
  ['IT Helpdesk','it-helpdesk'],
  ['ZKBioTime Attendance','zk_biotime_attendance'],
  ['Context Scout','context-scout-plugin'],
  ['English Helper','english-helper-extention']
]

function Clock({tray}){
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
  return tray ? <b>{time}</b> : <time dateTime={time || undefined}>{time}</time>
}

const items = [['Home','computer'],['Projects','robot'],['Blog','browser'],['About','profile'],['Contact','contact']]
function Content({page,open}){
  return <div className="content">
    {page==='Home' && <>
      <img className="portrait" src="/profile.png" alt="Mr. Jane"/>
      <h1>Hi, I’m Mr. Jane!</h1>
      <p>I work in IT support and build tools for the web. I’m interested in AI, LLMs and DevOps.</p>
      <button onClick={()=>open('About')}>More about me →</button>
    </>}{page==='Projects' && projects.map(([name,slug])=><a key={slug} href={github+'/'+slug}>{name} ↗</a>)}
        {page==='Blog' && <><h2>A clock inside the wallpaper</h2><p>The clock on the shelf follows your device’s local time. A layer over the original digits scales with the room, keeping the time aligned when you resize the window.</p><a href={github+'/0xmrjane.github.io'}>View source ↗</a></>}
        {page==='About' && <><img src="/profile.png" width="84" alt="Mr. Jane"/><p>Hi, I’m Mr. Jane. I’ve worked in IT support for over seven years. My interests include web development, AI, large language models and DevOps.</p></>}
        {page==='Contact' && <><a href="mailto:dev@0xmrjane.com">dev@0xmrjane.com</a><a href={github}>GitHub ↗</a></>}
  </div>
}

const title = name => name==='Home'?'Introduction':name
const icon = name => <img src={'/'+items.find(([key])=>key===name)[1]+'.png'} alt=""/>
const clamp = value => Math.min(1,Math.max(0,value))

export default function Desktop({page='Home'}){
  const [order,setOrder]=useState(page==='Home'?['Blog','Projects','Home']:[page])
  const [states,setStates]=useState({})
  const [start,setStart]=useState(false)
  const drag=useRef(null)
  const active=order.findLast(name=>!states[name]?.hidden)
  function update(name,props){
    setStates(all=>({...all,[name]:{...all[name],...props}}))
  }
  function open(name){
    setStart(false)
    update(name,{hidden:false})
    setOrder(list=>[...list.filter(key=>key!==name),name])
  }
  function begin(e,name){
    if(e.button!==0 || e.target.closest('button') || states[name]?.full)return
    const box=e.currentTarget.parentNode.getBoundingClientRect()
    drag.current={id:e.pointerId,x:e.clientX-box.left,y:e.clientY-box.top}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e,name){
    const d=drag.current
    if(!d || d.id!==e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId))return
    const el=e.currentTarget.parentNode
    const area=el.parentNode
    update(name,{x:clamp((e.clientX-d.x)/Math.max(1,area.clientWidth-el.offsetWidth)),
                 y:clamp((e.clientY-d.y)/Math.max(1,area.clientHeight-el.offsetHeight))})
  }
  const shortcuts=items.map(([name])=><button key={name} onClick={()=>open(name)}>{icon(name)}{name}</button>)
  return <main onKeyDown={e=>{if(e.key==='Escape')setStart(false)}}>
    <div className="room"><Clock/></div>
    <section onPointerDown={()=>setStart(false)}>
      <nav aria-label="Desktop">{shortcuts}</nav>
      {items.filter(([name])=>order.includes(name)).map(([name])=>{
        const {hidden,full,x,y}=states[name]||{}
        const maximize=()=>update(name,{full:!full})
        const position=x===undefined?{}:{left:x*100+'%',top:y*100+'%',transform:'translate('+(-100*x)+'%,'+(-100*y)+'%)'}
        return <article key={name} hidden={hidden} aria-label={title(name)} data-name={name}
          className={(full?'full ':'')+(active===name?'active':'')} style={{...(full?{}:position),zIndex:order.indexOf(name)+1}}
          onPointerDown={()=>{if(active!==name)open(name)}}>
          <header onPointerDown={e=>begin(e,name)} onPointerMove={e=>move(e,name)}
            onLostPointerCapture={()=>drag.current=null} onDoubleClick={e=>{if(!e.target.closest('button'))maximize()}}>
            {icon(name)}<strong>{title(name)}</strong>
            <button aria-label="Minimize" onClick={()=>update(name,{hidden:true})}>−</button>
            <button aria-label={full?'Restore':'Maximize'} onClick={maximize}>{full?'❐':'□'}</button>
            <button aria-label="Close" onClick={()=>setOrder(list=>list.filter(key=>key!==name))}>×</button>
          </header>
          <Content page={name} open={open}/>
        </article>
      })}
    </section>
    {start && <aside><strong>0xmrjane</strong>{shortcuts}<a href={github}>GitHub ↗</a></aside>}
    <footer>
      <button aria-expanded={start} onClick={()=>setStart(!start)}><i/>Start</button>
      <div>{items.map(([name])=>order.includes(name)&&<button key={name} aria-label={title(name)} aria-pressed={active===name}
        onClick={()=>active===name?update(name,{hidden:true}):open(name)}>{icon(name)}<span>{title(name)}</span></button>)}</div>
      <Clock tray/>
    </footer>
  </main>
}

