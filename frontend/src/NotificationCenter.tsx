import { useEffect, useState } from 'react'
import { Bell, CheckCheck, X } from 'lucide-react'
import './NotificationCenter.css'

type Notice = { id:number; title:string; message:string; category:string; is_read:boolean; created_at:string }
const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export default function NotificationCenter({ token }:{token:string}) {
  const [open,setOpen] = useState(false)
  const [items,setItems] = useState<Notice[]>([])
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')
  const unread = items.filter(item => !item.is_read).length

  useEffect(() => {
    let active = true
    fetch(API + '/api/notifications/', { headers:{ Authorization:'Bearer '+token } })
      .then(async response => { if(!response.ok) throw new Error('Unable to load notifications'); return response.json() })
      .then(data => { if(active) setItems(Array.isArray(data) ? data : data.results ?? []) })
      .catch(() => {})
    return () => { active = false }
  },[token])

  async function load() {
    setOpen(true); setLoading(true); setError('')
    try {
      const response = await fetch(API + '/api/notifications/', { headers:{ Authorization:'Bearer '+token } })
      const data = await response.json()
      if(!response.ok) throw new Error(data.detail ?? 'Unable to load notifications')
      setItems(Array.isArray(data) ? data : data.results ?? [])
    } catch(e) { setError(e instanceof Error ? e.message : 'Unable to load notifications') }
    finally { setLoading(false) }
  }

  async function mark(id:number) {
    try {
      const response = await fetch(API + '/api/notifications/'+id+'/', { method:'PATCH', headers:{ Authorization:'Bearer '+token, 'Content-Type':'application/json' }, body:JSON.stringify({is_read:true}) })
      if(!response.ok) throw new Error('Unable to update notification')
      setItems(current => current.map(item => item.id===id ? {...item,is_read:true} : item))
    } catch(e) { setError(e instanceof Error ? e.message : 'Unable to update notification') }
  }

  async function markAll() {
    for(const item of items.filter(item => !item.is_read)) await mark(item.id)
  }

  return <>
    <button className="icon-action nc-trigger" aria-label="Notifications" onClick={load}><Bell size={17}/>{unread>0&&<i/>}</button>
    {open&&<div className="nc-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
      <aside className="nc-drawer">
        <header><div><span>DROMIQ / SYSTEM MESSAGES</span><h2>Notifications <b>{unread}</b></h2></div><button onClick={()=>setOpen(false)}><X/></button></header>
        <div className="nc-toolbar"><span>{items.length} TOTAL MESSAGES</span><button onClick={markAll} disabled={!unread}><CheckCheck size={14}/> MARK ALL READ</button></div>
        {error&&<p className="nc-error">{error}</p>}
        {loading?<div className="nc-empty">LOADING INBOX...</div>:!items.length?<div className="nc-empty">No notifications have been generated yet.</div>:<div className="nc-list">{items.map(item=><article key={item.id} className={item.is_read?'nc-read':'nc-unread'}><i/><div><span>{item.category.toUpperCase()} · {new Date(item.created_at).toLocaleString()}</span><b>{item.title}</b><p>{item.message}</p>{!item.is_read&&<button onClick={()=>mark(item.id)}>MARK AS READ</button>}</div></article>)}</div>}
      </aside>
    </div>}
  </>
}
