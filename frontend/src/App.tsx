import { useEffect, useMemo, useState } from 'react'



import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'



import L from 'leaflet'



import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'



import {



  ArrowDownRight, ArrowRight, ArrowUpRight, Box, Check, ChevronDown,



  Clock3, Globe2, Layers3, Menu, PackageCheck, Search, ShieldCheck, Truck,



  Warehouse, X, Zap,



} from 'lucide-react'



import 'leaflet/dist/leaflet.css'



import './App.css'
import './IndustrialTheme.css'
import ExpandedSectionsComponent from './ExpandedSections'
type ShipmentStatus = 'in_transit' | 'out_for_delivery' | 'delivered' | 'delayed' | 'pending'







const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'







const demoShipments = [



  { id: 'PRC-8F2A91C4D0', city: 'Rotterdam', country: 'NL', status: 'in_transit' as ShipmentStatus, eta: 'Today, 14:30', from: 'Amsterdam', progress: 68, coordinates: [51.9244, 4.4777] as [number, number] },



  { id: 'PRC-4D7B20A61E', city: 'Antwerp', country: 'BE', status: 'out_for_delivery' as ShipmentStatus, eta: 'Today, 16:10', from: 'Eindhoven', progress: 84, coordinates: [51.2194, 4.4025] as [number, number] },



  { id: 'PRC-1C9E53B802', city: 'Hamburg', country: 'DE', status: 'delivered' as ShipmentStatus, eta: 'Delivered 09:42', from: 'Utrecht', progress: 100, coordinates: [53.5511, 9.9937] as [number, number] },



]







const routePoints: [number, number][] = [



  [52.3676, 4.9041], [52.0907, 5.1214], [51.4416, 5.4697],



  [51.2194, 4.4025], [51.9244, 4.4777], [52.2297, 6.8978],



]







const pinIcon = (tone: string, active = false) => L.divIcon({



  className: 'parcel-map-pin-wrap',



  html: `<span class="parcel-map-pin ${tone} ${active ? 'active' : ''}"><i></i></span>`,



  iconSize: [24, 24],



  iconAnchor: [12, 12],



})







function MapFit() {



  const map = useMap()



  useEffect(() => {



    map.fitBounds(routePoints, { padding: [38, 38] })



  }, [map])



  return null



}







function LiveMap() {



  return (



    <div className="map-stage">



      <div className="map-grid" />



      <MapContainer center={[52.15, 5.2]} zoom={6} zoomControl={false} scrollWheelZoom={false} className="live-map">



        <TileLayer



          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'



          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"



        />



        <MapFit />



        <Polyline positions={routePoints} pathOptions={{ color: '#d9ff43', weight: 2.5, opacity: 0.9, dashArray: '7 9' }} />



        <Marker position={[52.3676, 4.9041]} icon={pinIcon('lime', true)}><Tooltip direction="top">AMS - Origin hub</Tooltip></Marker>



        <Marker position={[51.9244, 4.4777]} icon={pinIcon('orange')}><Tooltip direction="top">RTM - In transit</Tooltip></Marker>



        <Marker position={[51.2194, 4.4025]} icon={pinIcon('lime')}><Tooltip direction="top">ANR - Out for delivery</Tooltip></Marker>



        <Marker position={[53.5511, 9.9937]} icon={pinIcon('muted')}><Tooltip direction="top">HAM - Delivered</Tooltip></Marker>



        <Marker position={[52.0907, 5.1214]} icon={pinIcon('muted')} />



        <Marker position={[51.4416, 5.4697]} icon={pinIcon('muted')} />



      </MapContainer>



      <div className="map-vignette" />



      <div className="map-label map-label-top"><span className="pulse-dot" /> DEMO NETWORK <b>SAMPLE</b></div>



      <div className="map-coordinates">52.3676 N / 4.9041 E</div>



      <div className="map-legend">



        <span><i className="legend-lime" /> On schedule</span>



        <span><i className="legend-orange" /> In transit</span>



        <span><i className="legend-muted" /> Completed</span>



      </div>



      <div className="map-route-card">



        <div className="route-card-top"><span>SAMPLE ROUTE / 024</span><ArrowUpRight size={15} /></div>



        <strong>Amsterdam <span>&rarr;</span> Rotterdam</strong>



        <div className="route-card-bottom"><span><Truck size={13} /> 42 min sample ETA</span><span className="route-live">SIMULATED</span></div>



      </div>



      <div className="map-scale"><span>0</span><i /><span>50 KM</span></div>



    </div>



  )



}







function StatusPill({ status }: { status: ShipmentStatus }) {



  const labels: Record<ShipmentStatus, string> = {



    in_transit: 'In transit', out_for_delivery: 'Out for delivery', delivered: 'Delivered', delayed: 'Delayed', pending: 'Pending',



  }



  return <span className={`status-pill status-${status}`}><i />{labels[status]}</span>



}







function App() {



  const [trackingNumber, setTrackingNumber] = useState('')



  const [trackingError, setTrackingError] = useState('')



  const [mobileMenu, setMobileMenu] = useState(false)



  const [activeShipment, setActiveShipment] = useState(demoShipments[0])



  const [trackingLoading, setTrackingLoading] = useState(false)







  const stats = useMemo(() => [



    { label: 'Shipments monitored', value: '12,840', delta: '+12.8%', icon: Box },



    { label: 'On-time delivery', value: '98.6%', delta: '+2.4%', icon: PackageCheck },



    { label: 'Active routes', value: '246', delta: '+8.2%', icon: Truck },



  ], [])







  async function handleTrack(event: React.FormEvent<HTMLFormElement>) {



    event.preventDefault()



    const value = trackingNumber.trim().toUpperCase()



    if (!value) {



      setTrackingError('Enter a tracking number to continue.')



      return



    }



    setTrackingLoading(true)



    setTrackingError('')



    try {



      const response = await fetch(`${API_URL}/api/track/${encodeURIComponent(value)}/`)



      if (!response.ok) throw new Error('No shipment found with that tracking number.')



      window.location.href = `/track/${encodeURIComponent(value)}`



    } catch (error) {



      setTrackingError(error instanceof Error ? error.message : 'Unable to retrieve shipment details.')



    } finally {



      setTrackingLoading(false)



    }



  }







  return (



    <main className="site-shell">\n\n      <div className="demo-announcement" role="note"><span className="demo-announcement-dot" /> DEMO VERSION <i /> This is a demo of the main DROMIQ platform.</div>



      <header className="topbar">



        <a className="brand" href="#" aria-label="DROMIQ home">



          <span className="brand-mark"><span /><span /><span /></span>



          <span>DROMIQ<span className="brand-period">.</span></span>



        </a>



        <nav className={mobileMenu ? 'nav-links nav-open' : 'nav-links'}>



          <Link className="nav-active" to="/network">Network</Link>



          <Link to="/solutions">Solutions</Link>



          <a href="#performance">Performance</a>



          <Link to="/company">Company</Link>



          <Link to="/contact">Contact</Link>



        </nav>



        <div className="topbar-actions">



          <a className="login-link" href="/dashboard/login">Sign in <ArrowUpRight size={14} /></a>



          <a className="nav-cta" href="#track">Track a shipment <ArrowRight size={15} /></a>



          <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X /> : <Menu />}</button>



        </div>



      </header>







      <section className="hero" id="network">



        <div className="hero-copy">



          <div className="eyebrow"><span className="eyebrow-line" /> GLOBAL MOVEMENT / TOTAL VISIBILITY <span className="eyebrow-index">01 / 04</span></div>



          <h1>The world moves.<br /><span>Stay in control.</span></h1>



          <p className="hero-description">A connected logistics network built for businesses that can't afford to stand still. Every shipment accounted for. Every route in focus.</p>



          <form className="tracking-form" id="track" onSubmit={handleTrack}>



            <label htmlFor="tracking-id">TRACK YOUR SHIPMENT</label>



            <div className="tracking-input-wrap">



              <Search size={17} />



              <input id="tracking-id" value={trackingNumber} onChange={(event) => setTrackingNumber(event.target.value)} placeholder="Enter tracking number" autoComplete="off" />



              <button type="submit" disabled={trackingLoading}>{trackingLoading ? 'Checking...' : <ArrowRight size={18} />}</button>



            </div>



            {trackingError && <p className="tracking-error">{trackingError}</p>}



            <span className="tracking-hint">Try a demo ID: PRC-8F2A91C4D0</span>



          </form>



          <div className="hero-trust"><ShieldCheck size={15} /><span>End-to-end visibility</span><i /> <Globe2 size={15} /><span>Cross-border ready</span></div>



          <div className="hero-index"><span>01</span><i /><span>BUILT FOR THE LONG HAUL</span></div>



        </div>



        <div className="hero-visual"><LiveMap /></div>



      </section>







      <section className="ticker" aria-label="Network coverage">



        <div className="ticker-label"><span className="pulse-dot" /> NETWORK STATUS</div>



        <div className="ticker-track"><span>AMSTERDAM <b>&rarr;</b></span><i /> <span>ROTTERDAM <b>&rarr;</b></span><i /> <span>ANTWERP <b>&rarr;</b></span><i /> <span>HAMBURG <b>&rarr;</b></span><i /> <span>BRUSSELS <b>&rarr;</b></span><i /> <span>PARIS <b>&rarr;</b></span></div>



        <div className="ticker-status"><span>DEMO DATA / SIMULATED</span><Check size={13} /></div>



      </section>







      <section className="performance-section" id="performance">



        <div className="section-heading">



          <div><div className="eyebrow"><span className="eyebrow-line" /> THE NETWORK AT A GLANCE</div><h2>Precision in every <em>mile.</em></h2></div>



          <p>Illustrative network metrics. One operating picture, from first scan to final signature.</p>



        </div>



        <div className="metrics-grid">



          {stats.map((stat, index) => {



            const Icon = stat.icon



            return <motion.article className="metric-card" key={stat.label} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>



              <div className="metric-top"><span>0{index + 1} / METRIC</span><Icon size={18} /></div>



              <strong>{stat.value}</strong>



              <div className="metric-bottom"><span>{stat.label}</span><b><ArrowUpRight size={13} /> {stat.delta}</b></div>



            </motion.article>



          })}



        </div>



      </section>







      <section className="shipment-section" id="services">



        <div className="section-heading">



          <div><div className="eyebrow"><span className="eyebrow-line" /> FIELD OPERATIONS</div><h2>Nothing out of <em>sight.</em></h2></div>



          <a className="text-link" href="/dashboard/">Explore operations <ArrowUpRight size={15} /></a>



        </div>



        <div className="shipment-layout">



          <div className="shipment-list">



            <div className="list-heading"><span>RECENT SHIPMENTS</span><span>03 RECORDS <ChevronDown size={13} /></span></div>



            {demoShipments.map((shipment) => <button className={activeShipment.id === shipment.id ? 'shipment-row selected' : 'shipment-row'} key={shipment.id} onClick={() => setActiveShipment(shipment)}>



              <span className="shipment-icon"><Box size={17} /></span>



              <span className="shipment-main"><b>{shipment.id}</b><small>{shipment.from} <ArrowRight size={11} /> {shipment.city}</small></span>



              <span className="shipment-meta"><StatusPill status={shipment.status} /><small>{shipment.eta}</small></span>



              <ArrowUpRight className="shipment-open" size={15} />



            </button>)}



            <a className="all-shipments" href="/dashboard/shipments">VIEW ALL SHIPMENTS <ArrowRight size={14} /></a>



          </div>



          <div className="shipment-detail">



            <div className="detail-top"><span>SHIPMENT OVERVIEW</span><span className="detail-id">{activeShipment.id}</span></div>



            <div className="detail-route"><div><small>ORIGIN</small><b>{activeShipment.from}</b><span>Netherlands</span></div><div className="detail-route-line"><i /><ArrowRight size={16} /><i /></div><div><small>DESTINATION</small><b>{activeShipment.city}</b><span>{activeShipment.country}</span></div></div>



            <div className="progress-label"><span>DELIVERY PROGRESS</span><b>{activeShipment.progress}%</b></div>



            <div className="progress-track"><span style={{ width: `${activeShipment.progress}%` }} /></div>



            <div className="detail-footer"><span><Clock3 size={14} /> {activeShipment.eta}</span><span><Layers3 size={14} /> Standard freight</span></div>



          </div>



        </div>



      </section>







      <section className="services-strip" id="about">



        <div className="services-intro"><div className="eyebrow"><span className="eyebrow-line" /> BUILT AROUND YOUR BUSINESS</div><h2>Less friction.<br /><em>More movement.</em></h2><p>Logistics infrastructure that scales with your ambition, not your workload.</p></div>



        <article><span className="service-number">01</span><Warehouse size={22} /><h3>Freight management</h3><p>One clear view of every consignment, handoff and milestone.</p><ArrowDownRight size={17} /></article>



        <article><span className="service-number">02</span><Globe2 size={22} /><h3>Cross-border delivery</h3><p>Connected regional partners. Consistent standards across borders.</p><ArrowDownRight size={17} /></article>



        <article><span className="service-number">03</span><Zap size={22} /><h3>Real-time intelligence</h3><p>Operational data that turns exceptions into informed decisions.</p><ArrowDownRight size={17} /></article>



      </section>








      <ExpandedSectionsComponent />

      <footer className="footer" id="contact">



        <div className="footer-brand"><a className="brand" href="#"><span className="brand-mark"><span /><span /><span /></span><span>DROMIQ<span className="brand-period">.</span></span></a><p>Built to keep business moving.</p></div>



        <div className="footer-meta"><span>LOGISTICS, WITHOUT THE BLIND SPOTS.</span><span>&#169; 2026 DROMIQ LOGISTICS</span><a href="/api/docs/" target="_blank" rel="noreferrer">API REFERENCE <ArrowUpRight size={12} /></a></div>



      </footer>



    </main>



  )



}







export default App
