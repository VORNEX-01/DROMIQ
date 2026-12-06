import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, Globe2, Menu, Package, Route, ShieldCheck, Truck, Warehouse, X, Zap } from 'lucide-react'
import './MarketingPages.css'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

const pageData = {
  solutions: { index: '02', eyebrow: 'A connected operating layer', title: 'Move goods.<br/>Not complexity.', intro: 'One coordinated workspace for the people, freight and decisions behind every delivery.' },
  network: { index: '03', eyebrow: 'Built for connected commerce', title: 'A network with<br/>no blind spots.', intro: 'Bring regional carriers, hubs and delivery milestones into one operational picture.' },
  company: { index: '04', eyebrow: 'The DROMIQ point of view', title: 'Logistics should<br/>feel effortless.', intro: 'We turn fragmented shipment operations into a clear, accountable flow of work.' },
  contact: { index: '05', eyebrow: 'Start a conversation', title: "Let's move your<br/>operation forward.", intro: 'Tell us what you ship, where it moves and what needs to work better.' },
}
type PageKey = keyof typeof pageData

function Brand() {
  return <Link className="mp-brand" to="/"><span className="mp-mark"><i/><i/><i/></span>DROMIQ<span>.</span></Link>
}
function Header() {
  const [open,setOpen] = useState(false)
  return <header className="mp-header"><Brand/><nav className={open?'mp-nav open':'mp-nav'}><NavLink to="/network" onClick={()=>setOpen(false)}>Network</NavLink><NavLink to="/solutions" onClick={()=>setOpen(false)}>Solutions</NavLink><NavLink to="/company" onClick={()=>setOpen(false)}>Company</NavLink><NavLink to="/contact" onClick={()=>setOpen(false)}>Contact</NavLink></nav><div className="mp-head-actions"><Link to="/dashboard/login" className="mp-signin">CLIENT PORTAL <ArrowUpRight size={14}/></Link><Link to="/contact" className="mp-header-cta">LET'S TALK <ArrowRight size={15}/></Link><button className="mp-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button></div></header>
}
function Footer() {
  return <footer className="mp-footer"><div><Brand/><p>Logistics, with the whole picture in view.</p></div><div className="mp-footer-links"><Link to="/solutions">Solutions</Link><Link to="/network">Network</Link><Link to="/company">Company</Link><Link to="/contact">Contact</Link><Link to="/dashboard/login">Operations portal</Link></div><small>© 2026 DROMIQ SYSTEMS · DESIGNED FOR MOVEMENT</small></footer>
}
function InquiryModal({close}:{close:()=>void}) {
  const [sent,setSent] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [form,setForm] = useState({email:'',company:'',need:'tracking',message:''})
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const response = await fetch(API_URL+'/api/inquiries/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
      const data = await response.json().catch(()=>({}))
      if(!response.ok) {
        const detail = typeof data.detail==='string' ? data.detail : Object.values(data).flat().join(' ')
        throw new Error(detail || 'Your request could not be submitted. Please try again.')
      }
      setSent(true)
    } catch(err) {
      setError(err instanceof Error ? err.message : 'Your request could not be submitted. Please try again.')
    } finally { setBusy(false) }
  }
  return <div className="mp-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section className="mp-modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-title"><button className="mp-modal-close" onClick={close} aria-label="Close"><X/></button>{sent?<><span className="mp-modal-icon"><Check/></span><p className="mp-kicker">REQUEST RECEIVED</p><h2 id="inquiry-title">Thanks for reaching out.</h2><p>Your enquiry has been saved. The DROMIQ team can now follow up using the email you provided.</p><button className="mp-button" onClick={close}>CLOSE <ArrowRight size={16}/></button></>:<><p className="mp-kicker">LET'S TALK OPERATIONS</p><h2 id="inquiry-title">What are you moving?</h2><p className="mp-modal-copy">Share a few details and start a focused conversation with the DROMIQ team.</p><form onSubmit={submit}><label>WORK EMAIL<input type="email" required maxLength={254} value={form.email} onChange={e=>setForm(v=>({...v,email:e.target.value}))} placeholder="you@company.com"/></label><label>COMPANY<input required maxLength={180} value={form.company} onChange={e=>setForm(v=>({...v,company:e.target.value}))} placeholder="Company name"/></label><label>WHAT DO YOU NEED?<select value={form.need} onChange={e=>setForm(v=>({...v,need:e.target.value}))}><option value="tracking">Shipment visibility</option><option value="fleet">Fleet and route operations</option><option value="integration">Platform integration</option><option value="other">Something else</option></select></label><label>ANYTHING WE SHOULD KNOW?<textarea maxLength={1000} rows={3} value={form.message} onChange={e=>setForm(v=>({...v,message:e.target.value}))} placeholder="A short note about your operation (optional)"/></label>{error&&<p className="mp-form-error" role="alert">{error}</p>}<button className="mp-button" type="submit" disabled={busy}>{busy?'SENDING...':'SEND AN ENQUIRY'} <ArrowRight size={16}/></button></form></>}</section></div>
}
const solutions = [
  {n:'01',icon:Package,title:'Shipment control',desc:'Create, monitor and update consignments with a clear event history and a single source of truth.'},
  {n:'02',icon:Route,title:'Route coordination',desc:'Coordinate stops, drivers and vehicles while keeping operational changes visible to the team.'},
  {n:'03',icon:Warehouse,title:'Hub operations',desc:'Keep handoffs, warehouse activity and shipment status connected across the fulfilment journey.'},
  {n:'04',icon:ShieldCheck,title:'Customer visibility',desc:'Give customers a clean tracking experience without exposing internal operational data.'},
  {n:'05',icon:Zap,title:'Operational intelligence',desc:'Turn shipment activity into useful signals for exceptions, delivery performance and planning.'},
  {n:'06',icon:Globe2,title:'Partner network',desc:'Work across locations and service partners with consistent shipment references and milestones.'},
]
export default function MarketingPage() {
  const key = useLocation().pathname.replace('/','') as PageKey
  const page = pageData[key] ?? pageData.solutions
  const [modal,setModal] = useState(false)
  const [detail,setDetail] = useState<(typeof solutions)[number] | null>(null)
  return <div className="mp-shell"><div className="demo-announcement" role="note"><span className="demo-announcement-dot" /> DEMO VERSION <i /> This is a demo of the main DROMIQ platform.</div><Header/><main>
    <section className="mp-hero"><div className="mp-hero-copy"><p className="mp-kicker"><span/> DROMIQ / {page.index} · {page.eyebrow}</p><h1 dangerouslySetInnerHTML={{__html:page.title}}/><p className="mp-intro">{page.intro}</p><div className="mp-hero-actions"><button className="mp-button" onClick={()=>setModal(true)}>DISCUSS YOUR OPERATION <ArrowRight size={16}/></button><Link to="/dashboard/login" className="mp-text-link">EXPLORE THE PLATFORM <ArrowUpRight size={15}/></Link></div><div className="mp-hero-foot"><span>BUILT FOR REAL-WORLD MOVEMENT</span><span>52°22' N / 4°54' E</span></div></div><div className="mp-hero-art"><div className="mp-art-grid"/><div className="mp-art-ring ring-a"/><div className="mp-art-ring ring-b"/><div className="mp-art-cross cross-a"/><div className="mp-art-cross cross-b"/><div className="mp-art-core"><span>PC / 01</span><Truck size={54} strokeWidth={1}/><b>MOVE<br/>WITH<br/>CLARITY.</b></div><div className="mp-art-label label-a">DEMO NETWORK <strong>SAMPLE DATA</strong></div><div className="mp-art-label label-b">MODULES SHOWN <strong>06 / 06</strong></div><span className="mp-art-coordinate">NORTH EUROPE · 2026</span></div></section>
    <section className="mp-marquee"><span>SHIPMENT VISIBILITY</span><i/><span>FLEET COORDINATION</span><i/><span>CONNECTED OPERATIONS</span><i/><span>DELIVERY INTELLIGENCE</span></section>
    <section className="mp-intro-section"><div><p className="mp-kicker"><span/> THE OPERATING SYSTEM</p><h2>From scattered updates<br/>to <em>one clear picture.</em></h2></div><div className="mp-intro-aside"><p>Logistics is a chain of decisions. DROMIQ connects the people, places and events behind each one — so teams can act with context instead of chasing updates.</p><button className="mp-inline-link" onClick={()=>setModal(true)}>PLAN YOUR WORKFLOW <ArrowUpRight size={15}/></button></div></section>
    <section className="mp-capabilities"><div className="mp-section-top"><p className="mp-kicker"><span/> CAPABILITIES / 06 MODULES</p><span>01 — 06</span></div><div className="mp-cap-grid">{solutions.map(item=>{const Icon=item.icon;return <article className="mp-cap-card" key={item.n} role="button" tabIndex={0} onClick={()=>setDetail(item)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" ")setDetail(item)}}><div className="mp-cap-meta"><span>{item.n} / MODULE</span><Icon size={21}/></div><h3>{item.title}</h3><p>{item.desc}</p><ArrowDownRight className="mp-cap-arrow" size={20}/></article>})}</div></section>
    <section className="mp-feature"><div className="mp-feature-visual"><div className="mp-feature-map"><div className="mp-map-line line-one"/><div className="mp-map-line line-two"/><div className="mp-map-line line-three"/><span className="mp-map-node node-one">AMS</span><span className="mp-map-node node-two">RTM</span><span className="mp-map-node node-three">ANT</span><span className="mp-map-node node-four">HAM</span></div><div className="mp-feature-stamp">DEMO NETWORK<br/><b>01 / 04</b></div></div><div className="mp-feature-copy"><p className="mp-kicker"><span/> A BETTER VIEW OF EVERY MOVE</p><h2>Every handoff.<br/><em>Accounted for.</em></h2><p>Track the journey from collection to delivery with structured milestones, shipment events and a timeline that makes the next action obvious.</p><ul><li><Check size={15}/> Shared shipment references</li><li><Check size={15}/> Status history and exception visibility</li><li><Check size={15}/> Role-aware customer and operations access</li></ul><Link className="mp-text-link" to="/dashboard/login">OPEN OPERATIONS PORTAL <ArrowUpRight size={15}/></Link></div></section>
    <section className="mp-process"><div className="mp-process-head"><p className="mp-kicker"><span/> HOW IT WORKS</p><h2>A more deliberate<br/><em>way to deliver.</em></h2></div><div className="mp-process-steps"><article><b>01</b><h3>Register</h3><p>Create a shipment with sender, recipient and destination details.</p></article><article><b>02</b><h3>Coordinate</h3><p>Assign resources and keep the route and handoffs visible.</p></article><article><b>03</b><h3>Track</h3><p>Record milestones and let customers follow recorded shipment progress.</p></article><article><b>04</b><h3>Improve</h3><p>Review delivery performance and learn from operational patterns.</p></article></div></section>
    <section className="mp-cta-band"><div><p className="mp-kicker"><span/> YOUR NEXT MOVE STARTS HERE</p><h2>Make every movement<br/>count.</h2></div><button className="mp-button mp-button-light" onClick={()=>setModal(true)}>START A CONVERSATION <ArrowRight size={16}/></button></section>
  </main><Footer/>{modal&&<InquiryModal close={()=>setModal(false)}/>} {detail&&<div className="mp-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setDetail(null)}}><section className="mp-modal" role="dialog" aria-modal="true"><button className="mp-modal-close" onClick={()=>setDetail(null)} aria-label="Close"><X/></button><p className="mp-kicker"><span/> MODULE / {detail.n}</p><h2>{detail.title}</h2><p className="mp-modal-copy">{detail.desc}</p><ul className="mp-modal-list"><li>Structured workflows and clear ownership</li><li>Operational history with searchable records</li><li>Role-aware access and connected shipment data</li></ul><button className="mp-button" onClick={()=>{setDetail(null);setModal(true)}}>DISCUSS THIS MODULE <ArrowRight size={16}/></button></section></div>}</div>
}
