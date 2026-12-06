import { useEffect, useMemo, useState } from 'react'

import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom'

import {

  Activity, ArrowLeft, ArrowRight, ArrowUpRight, Box,

  ChevronDown, CircleHelp, Globe2, LayoutDashboard,

  LogOut, MapPinned, Menu, PackageCheck, Settings2, ShieldCheck,

  Truck, Users, Warehouse, X,

} from 'lucide-react'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import './Dashboard.css'
import AnalyticsPage from './AnalyticsPage'
import ShipmentManagement from './ShipmentManagement'
import ResourceManagement from './ResourceManagement'
import NotificationCenter from './NotificationCenter'
import './IndustrialTheme.css'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

const TOKEN_KEY = 'dromiq_access_token'

const REFRESH_KEY = 'dromiq_refresh_token'

type User = { id: number; username: string; email: string; display_name: string; role: string; is_superuser: boolean }

type Shipment = {
  id:number; tracking_number:string; customer:number; customer_name?:string; sender_name:string; sender_phone:string; recipient_name:string; recipient_phone:string; origin_address:string; origin_city:string; origin_country:string; destination_address:string; destination_city:string; destination_country:string; weight_kg:string|number; status:string; created_at:string; estimated_delivery:string|null; events?:{id:number;previous_status:string;new_status:string;note:string;location_label:string;created_at:string}[]
}

type Summary = {

  metrics: { total_shipments: number; active_shipments: number; delivered_shipments: number; delayed_shipments: number; available_drivers: number; available_vehicles: number; delivery_rate: number }

  shipment_status: { status: string; total: number }[]

  recent_shipments: Shipment[]

}

type ResourceRow = Record<string, string | number | boolean | null>

async function api<T>(path: string, token: string): Promise<T> {

  const response = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } })

  if (response.status === 401) throw new Error('Your session has expired. Please sign in again.')

  if (!response.ok) throw new Error(`Request failed (${response.status}).`)

  return response.json() as Promise<T>

}

function readToken() { return localStorage.getItem(TOKEN_KEY) }

export function LoginPage() {

  const navigate = useNavigate()

  const [username, setUsername] = useState('')

  const [password, setPassword] = useState('')

  const [error, setError] = useState('')

  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent) {

    event.preventDefault()

    setLoading(true); setError('')

    try {

      const response = await fetch(`${API_URL}/api/auth/token/`, {

        method: 'POST', headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({ username, password }),

      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.detail ?? 'Invalid username or password.')

      localStorage.setItem(TOKEN_KEY, data.access)

      localStorage.setItem(REFRESH_KEY, data.refresh)

      navigate('/dashboard', { replace: true })

    } catch (err) {

      setError(err instanceof Error ? err.message : 'Unable to sign in.')

    } finally { setLoading(false) }

  }

  return <main className="login-screen">

    <div className="login-aside">

      <Link to="/" className="dash-brand"><span className="dash-brand-mark"><i /><i /><i /></span>DROMIQ<span className="lime">.</span></Link>

      <div className="login-aside-copy"><span className="dash-eyebrow"><i /> OPERATIONS CONTROL</span><h1>Keep every<br /><em>move in view.</em></h1><p>A single operating picture for shipments, routes and the people moving them.</p></div>

      <div className="login-aside-foot"><span>DROMIQ OPERATIONS PLATFORM</span><span>52.3676 N / 4.9041 E</span></div>

    </div>

    <div className="login-main">

      <Link to="/" className="back-home"><ArrowLeft size={15} /> BACK TO WEBSITE</Link>

      <form className="login-form" onSubmit={submit}>

        <div className="login-icon"><ShieldCheck size={22} /></div>

        <span className="dash-eyebrow">SECURE ACCESS / 01</span>

        <h2>Welcome back.</h2><p>Sign in to your operations workspace.</p>

        <label htmlFor="username">USERNAME</label>

        <input id="username" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required placeholder="Your username" />

        <label htmlFor="password">PASSWORD</label>

        <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required placeholder="Your password" />

        {error && <div className="login-error">{error}</div>}

        <button className="login-submit" type="submit" disabled={loading}>{loading ? 'AUTHENTICATING...' : 'SIGN IN TO DROMIQ'} <ArrowRight size={16} /></button>

        <div className="login-security"><ShieldCheck size={14} /> Protected by token-based authentication</div>

      </form>

      <div className="login-copyright">&#169; 2026 DROMIQ LOGISTICS</div>

    </div>

  </main>

}

export function DashboardLayout() {

  const navigate = useNavigate()

  const location = useLocation()

  const [user, setUser] = useState<User | null>(null)

  const [summary, setSummary] = useState<Summary | null>(null)

  const [shipments, setShipments] = useState<Shipment[]>([])

  const [resources, setResources] = useState<ResourceRow[]>([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [mobileNav, setMobileNav] = useState(false)

  const token = readToken()

  const section = location.pathname.split('/')[2] || 'overview'

  useEffect(() => {

    if (!token) { navigate('/dashboard/login', { replace: true }); return }

    let cancelled = false

    async function load() {

      setLoading(true); setError('')

      try {

        const [me, dashboard] = await Promise.all([

          api<User>('/api/auth/me/', token!),

          api<Summary>('/api/dashboard/summary/', token!),

        ])

        if (cancelled) return

        setUser(me); setSummary(dashboard)

        if (section === 'shipments') {

          const result = await api<{ results?: Shipment[] } | Shipment[]>('/api/shipments/', token!)

          if (!cancelled) setShipments(Array.isArray(result) ? result : result.results ?? [])

        } else if (['customers', 'drivers', 'vehicles', 'routes'].includes(section)) {

          const result = await api<{ results?: ResourceRow[] } | ResourceRow[]>(`/api/${section}/`, token!)

          if (!cancelled) setResources(Array.isArray(result) ? result : result.results ?? [])

        }

      } catch (err) {

        if (!cancelled) {

          const message = err instanceof Error ? err.message : 'Unable to load workspace.'

          setError(message)

          if (message.includes('session has expired')) { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(REFRESH_KEY); navigate('/dashboard/login', { replace: true }) }

        }

      } finally { if (!cancelled) setLoading(false) }

    }

    load()

    return () => { cancelled = true }

  }, [token, section, navigate])

  async function refreshShipments() {
    if (!token) return
    try {
      const result = await api<{ results?: Shipment[] } | Shipment[]>('/api/shipments/', token)
      setShipments(Array.isArray(result) ? result : result.results ?? [])
      const freshSummary = await api<Summary>('/api/dashboard/summary/', token)
      setSummary(freshSummary)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to refresh shipment records.') }
  }

  async function refreshResources() {
    if (!token || !['customers', 'drivers', 'vehicles', 'routes'].includes(section)) return
    try {
      const result = await api<{ results?: ResourceRow[] } | ResourceRow[]>('/api/' + section + '/', token)
      setResources(Array.isArray(result) ? result : result.results ?? [])
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to refresh resource records.') }
  }
  function signOut() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(REFRESH_KEY); navigate('/dashboard/login', { replace: true }) }

  const nav = [

    { label: 'WORKSPACE', items: [{ id: 'overview', name: 'Overview', icon: LayoutDashboard }, { id: 'analytics', name: 'Analytics', icon: Activity }, { id: 'shipments', name: 'Shipments', icon: Box }, { id: 'routes', name: 'Routes', icon: MapPinned }] },

    { label: 'RESOURCES', items: [{ id: 'customers', name: 'Customers', icon: Users }, { id: 'drivers', name: 'Drivers', icon: Truck }, { id: 'vehicles', name: 'Vehicles', icon: Warehouse }] },

  ]

  const title = ({ overview: 'Overview', analytics: 'Analytics', shipments: 'Shipments', routes: 'Routes', customers: 'Customers', drivers: 'Drivers', vehicles: 'Vehicles' } as Record<string, string>)[section] ?? 'Overview'

  const filteredShipments = useMemo(() => shipments.filter(item => [item.tracking_number, item.recipient_name, item.destination_city, item.status].join(' ').toLowerCase().includes(search.toLowerCase())), [shipments, search])

  if (!token) return <Navigate to="/dashboard/login" replace />

  return <div className="dashboard-shell">

    <aside className={mobileNav ? 'dash-sidebar sidebar-open' : 'dash-sidebar'}>

      <div className="dash-sidebar-head"><Link to="/" className="dash-brand"><span className="dash-brand-mark"><i /><i /><i /></span>DROMIQ<span className="lime">.</span></Link><button className="sidebar-close" onClick={() => setMobileNav(false)}><X size={18} /></button></div>

      <div className="workspace-switch"><span className="workspace-symbol">P</span><span><b>Dromiq Logistics</b><small>Operations workspace</small></span><ChevronDown size={14} /></div>

      {nav.map(group => <div className="dash-nav-group" key={group.label}><span className="dash-nav-label">{group.label}</span>{group.items.map(item => { const Icon = item.icon; return <NavLink key={item.id} to={item.id === 'overview' ? '/dashboard' : `/dashboard/${item.id}`} end={item.id === 'overview'} onClick={() => setMobileNav(false)} className={({ isActive }) => isActive ? 'dash-nav-link active' : 'dash-nav-link'}><Icon size={17} />{item.name}{item.id === 'shipments' && summary && <small>{summary.metrics.active_shipments}</small>}</NavLink> })}</div>)}

      <div className="sidebar-bottom"><a href="/admin/" target="_blank" rel="noreferrer"><Settings2 size={16} /> Django admin <ArrowUpRight size={13} /></a><button onClick={signOut}><LogOut size={16} /> Sign out</button><div className="sidebar-user"><span>{user?.display_name?.slice(0, 1).toUpperCase() ?? 'P'}</span><div><b>{user?.display_name ?? 'Operations user'}</b><small>{user?.role ?? 'Staff'}</small></div><ChevronDown size={13} /></div></div>

    </aside>

    {mobileNav && <button className="sidebar-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}

    <div className="dash-main">

      <header className="dash-topbar"><button className="dash-mobile-toggle" onClick={() => setMobileNav(true)}><Menu size={19} /></button><div className="dash-breadcrumb">WORKSPACE <span>/</span> <b>{title.toUpperCase()}</b></div><a className="dash-nav-link" href="/dashboard/analytics">ANALYTICS <ArrowUpRight size={13}/></a><div className="dash-top-actions"><span className="system-status"><i /> API CONNECTED</span><button className="icon-action" aria-label="Help"><CircleHelp size={17} /></button><NotificationCenter token={token!} /><span className="top-avatar">{user?.display_name?.slice(0, 1).toUpperCase() ?? 'P'}</span></div></header>

      <div className="dash-content">

        <div className="dash-page-heading"><div><span className="dash-eyebrow"><i /> OPERATIONS / 0{nav.flatMap(g => g.items).findIndex(i => i.id === section) + 1 || '1'}</span><h1>{title}<span>.</span></h1><p>{section === 'overview' ? 'Your network, at a glance. Here is what is moving today.' : `Manage and monitor your ${title.toLowerCase()} across the network.`}</p></div></div>

        {error && <div className="dash-error">{error}</div>}

        {loading ? <div className="dash-loading"><span /> LOADING WORKSPACE DATA</div> : section === 'overview' ? <Overview summary={summary} /> : section === 'analytics' ? <AnalyticsPage summary={summary} /> : section === 'shipments' ? <ShipmentManagement rows={filteredShipments} search={search} setSearch={setSearch} token={token!} onRefresh={refreshShipments} /> : ['customers', 'drivers', 'vehicles', 'routes'].includes(section) ? <ResourceManagement section={section} rows={resources} token={token!} onRefresh={refreshResources} /> : <Overview summary={summary} />}

      </div>

      <footer className="dash-footer"><span>DROMIQ OPERATIONS PLATFORM</span><span>API CONNECTED <i /></span><span>&#169; 2026 DROMIQ</span></footer>

    </div>

  </div>

}

function Overview({ summary }: { summary: Summary | null }) {

  const metrics = summary?.metrics

  const chartData = summary?.shipment_status.map(row => ({ name: row.status.replaceAll('_', ' '), shipments: row.total })) ?? []

  const cards = [

    { label: 'Total shipments', value: metrics?.total_shipments ?? 'N/A', icon: Box, note: 'All recorded consignments' },

    { label: 'Active shipments', value: metrics?.active_shipments ?? 'N/A', icon: Activity, note: 'Currently moving through network' },

    { label: 'Delivered', value: metrics?.delivered_shipments ?? 'N/A', icon: PackageCheck, note: `${metrics?.delivery_rate ?? 0}% delivery rate` },

    { label: 'Delayed', value: metrics?.delayed_shipments ?? 'N/A', icon: ClockIcon, note: 'Require operational attention' },

  ]

  return <div className="overview-content">

    <div className="dash-metric-grid">{cards.map((card, index) => { const Icon = card.icon; return <article className="dash-metric" key={card.label}><div className="dash-metric-head"><span>0{index + 1} / PERFORMANCE</span><Icon size={17} /></div><strong>{card.value}</strong><div className="dash-metric-foot"><span>{card.label}</span><small>{card.note}</small></div></article> })}</div>

    <div className="overview-grid">

      <section className="dash-panel chart-panel"><div className="panel-heading"><div><span>NETWORK ACTIVITY</span><h3>Shipment distribution</h3></div><span className="panel-period">ALL TIME <ChevronDown size={12} /></span></div>{chartData.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 12, right: 8, bottom: 0, left: -18 }}><CartesianGrid stroke="#2b3028" vertical={false} /><XAxis dataKey="name" tick={{ fill: '#858d7e', fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: '#858d7e', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} /><Tooltip contentStyle={{ background: '#1b2019', border: '1px solid #444b3e', borderRadius: 0, color: '#edf0e5', fontSize: 11 }} cursor={{ fill: '#ffffff08' }} /><Bar dataKey="shipments" fill="#d9ff43" maxBarSize={34} /></BarChart></ResponsiveContainer></div> : <div className="empty-chart"><Activity size={20} /> Shipment data will appear here once records are created.</div>}</section>

      <section className="dash-panel resource-panel"><div className="panel-heading"><div><span>FLEET AVAILABILITY</span><h3>Resources ready</h3></div><Truck size={17} /></div><div className="resource-stat"><span>Available drivers</span><b>{metrics?.available_drivers ?? 'N/A'}</b></div><div className="resource-stat"><span>Available vehicles</span><b>{metrics?.available_vehicles ?? 'N/A'}</b></div><div className="resource-note"><Globe2 size={14} /> Connected to live operations data</div></section>

    </div>

    <section className="dash-panel recent-panel"><div className="panel-heading"><div><span>LATEST ACTIVITY</span><h3>Recent shipments</h3></div><Link to="/dashboard/shipments">VIEW ALL <ArrowUpRight size={13} /></Link></div><div className="table-scroll"><table className="dash-table"><thead><tr><th>TRACKING ID</th><th>RECIPIENT</th><th>DESTINATION</th><th>STATUS</th><th>CREATED</th></tr></thead><tbody>{summary?.recent_shipments.map(row => <tr key={row.id}><td className="mono lime-text">{row.tracking_number}</td><td>{row.recipient_name}</td><td>{row.destination_city}</td><td><StatusTag status={row.status} /></td><td>{new Date(row.created_at).toLocaleDateString()}</td></tr>)}</tbody></table>{!summary?.recent_shipments.length && <div className="empty-table">No shipment records yet.</div>}</div></section>

  </div>

}

function ClockIcon({ size = 17 }: { size?: number }) { return <Activity size={size} /> }

function StatusTag({ status }: { status: string }) {

  return <span className={`dash-status status-${status}`}><i />{status.replaceAll('_', ' ')}</span>

}
