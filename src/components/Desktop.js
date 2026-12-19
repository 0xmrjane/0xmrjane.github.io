"use client"
import {useEffect,useState,useRef} from 'react'

import en from '../locales/en.json'
import th from '../locales/th.json'

const messages = {en, th}
const github = 'https://github.com/0xmrjane'
const projects = [
  ['project.it-helpdesk','it-helpdesk'],
  ['project.zk_biotime_attendance','zk_biotime_attendance'],
  ['project.context-scout-plugin','context-scout-plugin'],
  ['project.english-helper-extention','english-helper-extention']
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

const items = [['Home','computer.png'],['Projects','robot.png'],['Blog','blog-pixel.svg'],['About','profile.png'],['Contact','contact-pixel.svg']]
function Content({page,open,t}){
  return <div className="content">
    {page==='Home' && <>
      <img className="portrait" src="/profile.png" alt={t('portrait')}/>
      <h1>{t('introTitle')}</h1>
      <p>{t('introText')}</p>
      <button onClick={()=>open('About')}>{t('moreAbout')}</button>
    </>}{page==='Projects' && projects.map(([name,slug])=><a key={slug} href={github+'/'+slug}>{t(name)} ↗</a>)}
        {page==='Blog' && <><h2>{t('blogTitle')}</h2><p>{t('blogText')}</p><a href={github+'/0xmrjane.github.io'}>{t('viewSource')}</a></>}
        {page==='About' && <>
          <img className="portrait" src="/profile.png" alt={t('portrait')}/>
          <p>{t('aboutText')}</p>
          <p>{t('aboutWork')}</p>
          <button onClick={()=>open('Projects')}>{t('viewProjects')}</button>
        </>}
        {page==='Contact' && <><a href="mailto:dev@0xmrjane.com">dev@0xmrjane.com</a><a href={github}>{t('github')}</a></>}
  </div>
}


const icon = name => <img src={'/'+items.find(([key])=>key===name)[1]} alt=""/>
const clamp = value => Math.min(1,Math.max(0,value))

const layoutKey = 'portfolio.icons.v1'

function Shortcut({name,index,t,open,position,save}){
  const pointer=useRef(null)
  const [preview,setPreview]=useState(null)
  const pos=preview || position
  const style=pos ? {
    left:pos.x*100+'%', top:pos.y*100+'%',
    transform:'translate('+(-100*pos.x)+'%,'+(-100*pos.y)+'%)'
  } : {'--slot':index}

  function begin(e){
    if(!e.isPrimary || e.button!==0)return
    const box=e.currentTarget.getBoundingClientRect()
    pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:box.left,top:box.top}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e){
    const d=pointer.current
    if(!d || d.id!==e.pointerId)return
    const dx=e.clientX-d.x, dy=e.clientY-d.y
    if(!d.pos && Math.hypot(dx,dy)<6)return
    const el=e.currentTarget
    const area=el.parentNode.getBoundingClientRect()
    d.pos={
      x:clamp((d.left+dx-area.left)/Math.max(1,area.width-el.offsetWidth)),
      y:clamp((d.top+dy-area.top)/Math.max(1,area.height-el.offsetHeight))
    }
    setPreview(d.pos)
  }
  function finish(e){
    const d=pointer.current
    if(d?.id!==e.pointerId)return
    if(d.pos)save(name,d.pos)
    else open(name)
    setPreview(null)
    pointer.current=null
  }
  return <button style={style} className={preview?'moving':''}
    onPointerDown={begin} onPointerMove={move} onPointerUp={finish}
    onLostPointerCapture={()=>{pointer.current=null;setPreview(null)}}
    onClick={e=>{if(e.detail===0)open(name)}}
    onPointerCancel={()=>{pointer.current=null;setPreview(null)}}>
    {icon(name)}{t(name)}
  </button>
}

export default function Desktop({page='Home'}){
  const [lang,setLang]=useState('en')
  useEffect(()=>{
    try { if(localStorage.getItem('portfolio.lang')==='th') setLang('th') } catch {}
  },[])
  useEffect(()=>{ document.documentElement.lang=lang },[lang])
  function switchLanguage(){
    const next=lang==='en'?'th':'en'
    setLang(next)
    try { localStorage.setItem('portfolio.lang',next) } catch {}
  }
  const t = key => messages[lang][key] ?? en[key] ?? key
  const title = name => t(name==='Home'?'Introduction':name)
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
  const [positions,setPositions]=useState({})
  useEffect(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(layoutKey)||'{}')
      const valid={}
      for(const [name] of items){
        const p=saved[name]
        if(Number.isFinite(p?.x) && Number.isFinite(p?.y))valid[name]={x:clamp(p.x),y:clamp(p.y)}
      }
      setPositions(valid)
    } catch {}
  },[])
  function arrange(next){
    setPositions(next)
    try {localStorage.setItem(layoutKey,JSON.stringify(next))} catch {}
  }
  const shortcuts=items.map(([name])=><button key={name} onClick={()=>open(name)}>{icon(name)}{t(name)}</button>)
  return <main onKeyDown={e=>{if(e.key==='Escape')setStart(false)}}>
    <div className="room"><Clock/></div>
    <section onPointerDown={()=>setStart(false)}>
      <nav aria-label={t('Desktop')}>
        {items.map(([name],index)=><Shortcut key={name} name={name} index={index}
          t={t} open={open} position={positions[name]}
          save={(key,pos)=>arrange({...positions,[key]:pos})}/>)}
      </nav>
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
            <button aria-label={t('Minimize')} onClick={()=>update(name,{hidden:true})}>−</button>
            <button aria-label={t(full?'Restore':'Maximize')} onClick={maximize}>{full?'❐':'□'}</button>
            <button aria-label={t('Close')} onClick={()=>setOrder(list=>list.filter(key=>key!==name))}>×</button>
          </header>
          <Content page={name} open={open} t={t}/>
        </article>
      })}
    </section>
    {start && <aside><strong>0xmrjane</strong>{shortcuts}
      <button onClick={()=>{arrange({});setStart(false)}}>{t('resetIcons')}</button>
      <a href={github}>{t('github')}</a></aside>}
    <footer>
      <button aria-expanded={start} onClick={()=>setStart(!start)}><i/>{t('Start')}</button>
      <div>{items.map(([name])=>order.includes(name)&&<button key={name} aria-label={title(name)} aria-pressed={active===name}
        onClick={()=>active===name?update(name,{hidden:true}):open(name)}>{icon(name)}<span>{title(name)}</span></button>)}</div>
      <button className="language" onClick={switchLanguage}
        title={t('languageSwitch')}>
        {lang.toUpperCase()}
      </button>
      <Clock tray/>
    </footer>
  </main>
}
