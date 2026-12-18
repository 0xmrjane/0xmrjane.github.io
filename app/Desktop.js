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
const thai = {
  "Home": "หน้าแรก",
  "Introduction": "แนะนำตัว",
  "Projects": "ผลงาน",
  "Blog": "บล็อก",
  "About": "เกี่ยวกับผม",
  "Contact": "ติดต่อ",
  "Start": "เริ่ม",
  "Minimize": "ย่อหน้าต่าง",
  "Maximize": "ขยายเต็มจอ",
  "Restore": "คืนขนาดเดิม",
  "Close": "ปิด",
  "Desktop": "เดสก์ท็อป",
  "Hi, I’m Mr. Jane!": "สวัสดีครับ ผม Mr. Jane",
  "I work in IT support and build tools for the web. I’m interested in AI, LLMs and DevOps.": "ผมทำงานด้านไอทีซัพพอร์ตและพัฒนาเครื่องมือบนเว็บ สนใจ AI, LLM และ DevOps",
  "More about me →": "รู้จักผมเพิ่มเติม →",
  "A clock inside the wallpaper": "นาฬิกาบนภาพพื้นหลัง",
  "The clock on the shelf follows your device’s local time. A layer over the original digits scales with the room, keeping the time aligned when you resize the window.": "นาฬิกาบนชั้นวางแสดงเวลาท้องถิ่นของอุปกรณ์คุณ ตัวเลขที่วางทับภาพเดิมจะปรับขนาดตามภาพห้อง จึงอยู่ตรงหน้าปัดแม้ปรับขนาดหน้าต่าง",
  "View source ↗": "ดูซอร์สโค้ด ↗",
  "Hi, I’m Mr. Jane. I’ve worked in IT support for over seven years. My interests include web development, AI, large language models and DevOps.": "สวัสดีครับ ผม Mr. Jane ทำงานด้านไอทีซัพพอร์ตมากว่า 7 ปี สนใจการพัฒนาเว็บ AI โมเดลภาษาขนาดใหญ่ และ DevOps"
}
function Content({page,open,t}){
  return <div className="content">
    {page==='Home' && <>
      <img className="portrait" src="/profile.png" alt="Mr. Jane"/>
      <h1>{t("Hi, I’m Mr. Jane!")}</h1>
      <p>{t("I work in IT support and build tools for the web. I’m interested in AI, LLMs and DevOps.")}</p>
      <button onClick={()=>open('About')}>{t("More about me →")}</button>
    </>}{page==='Projects' && projects.map(([name,slug])=><a key={slug} href={github+'/'+slug}>{name} ↗</a>)}
        {page==='Blog' && <><h2>{t("A clock inside the wallpaper")}</h2><p>{t("The clock on the shelf follows your device’s local time. A layer over the original digits scales with the room, keeping the time aligned when you resize the window.")}</p><a href={github+'/0xmrjane.github.io'}>{t("View source ↗")}</a></>}
        {page==='About' && <><img src="/profile.png" width="84" alt="Mr. Jane"/><p>{t("Hi, I’m Mr. Jane. I’ve worked in IT support for over seven years. My interests include web development, AI, large language models and DevOps.")}</p></>}
        {page==='Contact' && <><a href="mailto:dev@0xmrjane.com">dev@0xmrjane.com</a><a href={github}>GitHub ↗</a></>}
  </div>
}


const icon = name => <img src={'/'+items.find(([key])=>key===name)[1]+'.png'} alt=""/>
const clamp = value => Math.min(1,Math.max(0,value))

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
  const t = key => lang==='th' ? thai[key] ?? key : key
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
  const shortcuts=items.map(([name])=><button key={name} onClick={()=>open(name)}>{icon(name)}{t(name)}</button>)
  return <main onKeyDown={e=>{if(e.key==='Escape')setStart(false)}}>
    <div className="room"><Clock/></div>
    <section onPointerDown={()=>setStart(false)}>
      <nav aria-label={t('Desktop')}>{shortcuts}</nav>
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
    {start && <aside><strong>0xmrjane</strong>{shortcuts}<a href={github}>GitHub ↗</a></aside>}
    <footer>
      <button aria-expanded={start} onClick={()=>setStart(!start)}><i/>{t('Start')}</button>
      <div>{items.map(([name])=>order.includes(name)&&<button key={name} aria-label={title(name)} aria-pressed={active===name}
        onClick={()=>active===name?update(name,{hidden:true}):open(name)}>{icon(name)}<span>{title(name)}</span></button>)}</div>
      <button className="language" onClick={switchLanguage}
        title={lang==='en'?'เปลี่ยนเป็นภาษาไทย':'Switch to English'}>
        {lang.toUpperCase()}
      </button>
      <Clock tray/>
    </footer>
  </main>
}

