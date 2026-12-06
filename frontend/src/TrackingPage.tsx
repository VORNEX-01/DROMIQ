import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Box, Check, Clock3, MapPin, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import './Tracking.css'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

type Event = { id: number; previous_status: string; new_status: string; note: string; location_label: string; created_at: string }
type Tracking = {
  tracking_number: string; status: string; origin_city: string; origin_country: string;
  destination_city: string; destination_country: string; estimated_delivery: string | null;
  delivered_at: string | null; created_at: string; events: Event[]
}

const statusLabel: Record<string, string> = {
  pending: 'Awaiting collection', confirmed: 'Shipment confirmed', picked_up: 'Picked up',
  in_transit: 'In transit', out_for_delivery: 'Out for delivery', delivered: 'Delivered',
  delayed: 'Delayed', cancelled: 'Cancelled',
}
const statusProgress: Record<string, number> = {
  pending: 12, confirmed: 22, picked_up: 38, in_transit: 65,
  out_for_delivery: 88, delivered: 100, delayed: 60, cancelled: 0,
}

export default function TrackingPage() {
  const { trackingNumber = '' } = useParams()
  const [shipment, setShipment] = useState<Tracking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true); setError('')
      try {
        const response = await fetch(`${API_URL}/api/track/${encodeURIComponent(trackingNumber)}/`)
        if (!response.ok) throw new Error(response.status === 404 ? 'We could not find a shipment with this tracking reference.' : 'Tracking is temporarily unavailable.')
        const data = await response.json() as Tracking
        if (!cancelled) setShipment(data)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to retrieve shipment details.')
      } finally { if (!cancelled) setLoading(false) }
    }
    load()
    return () => { cancelled = true }
  }, [trackingNumber])

  return <main className="tracking-page">
    <header className="tracking-header">
      <Link to="/" className="tracking-brand"><span className="tracking-brand-mark"><i /><i /><i /></span>DROMIQ<span>.</span></Link>
      <Link to="/" className="tracking-back"><ArrowLeft size={14} /> BACK TO DROMIQ</Link>
      <span className="tracking-secure"><ShieldCheck size={14} /> SECURE TRACKING</span>
    </header>
    <section className="tracking-content">
      <div className="tracking-intro"><span className="tracking-eyebrow"><i /> SHIPMENT VISIBILITY / 02</span><h1>Follow every<br /><em>mile.</em></h1><p>Shipment progress, from collection to final delivery.</p></div>
      {loading ? <div className="tracking-state"><span className="tracking-loader" /> RETRIEVING SHIPMENT RECORD</div> : error ? <div className="tracking-error-panel"><Box size={25} /><h2>Tracking unavailable.</h2><p>{error}</p><Link to="/" className="tracking-action">RETURN TO TRACKING <ArrowRight size={15} /></Link></div> : shipment && <div className="tracking-card">
        <div className="tracking-card-head"><div><span>TRACKING REFERENCE</span><strong>{shipment.tracking_number}</strong></div><span className={`tracking-status tracking-${shipment.status}`}><i />{statusLabel[shipment.status] ?? shipment.status}</span></div>
        <div className="tracking-route"><div className="tracking-city"><small>ORIGIN</small><strong>{shipment.origin_city}</strong><span>{shipment.origin_country}</span></div><div className="tracking-route-line"><i /><Truck size={17} /><i /></div><div className="tracking-city"><small>DESTINATION</small><strong>{shipment.destination_city}</strong><span>{shipment.destination_country}</span></div></div>
        <div className="tracking-progress"><div><span>DELIVERY PROGRESS</span><b>{statusProgress[shipment.status] ?? 0}%</b></div><div className="tracking-progress-track"><i style={{ width: `${statusProgress[shipment.status] ?? 0}%` }} /></div></div>
        <div className="tracking-eta"><div><Clock3 size={16} /><span><small>ESTIMATED DELIVERY</small><b>{shipment.delivered_at ? new Date(shipment.delivered_at).toLocaleString() : shipment.estimated_delivery ? new Date(shipment.estimated_delivery).toLocaleString() : 'Pending confirmation'}</b></span></div><div><PackageCheck size={16} /><span><small>SHIPMENT CREATED</small><b>{new Date(shipment.created_at).toLocaleDateString()}</b></span></div></div>
        <div className="tracking-timeline-head"><div><span>SHIPMENT HISTORY</span><h2>Movement log</h2></div><span>{shipment.events.length} EVENTS</span></div>
        <div className="tracking-timeline">{shipment.events.map((event, index) => <article className="timeline-event" key={event.id}><span className={index === 0 ? 'timeline-marker current' : 'timeline-marker'}>{index === 0 ? <MapPin size={12} /> : <Check size={12} />}</span><div><strong>{statusLabel[event.new_status] ?? event.new_status}</strong><p>{event.note || 'Shipment status updated.'}</p><small>{event.location_label || shipment.destination_city}  -  {new Date(event.created_at).toLocaleString()}</small></div><time>{new Date(event.created_at).toLocaleDateString()}</time></article>)}{!shipment.events.length && <div className="tracking-empty">No movement events have been recorded yet.</div>}</div>
        <div className="tracking-disclaimer"><ShieldCheck size={14} /> Tracking information is based on the latest recorded shipment events.</div>
      </div>}
      <div className="tracking-footnote"><span>DROMIQ / LOGISTICS INTELLIGENCE</span><span>&#169; 2026 DROMIQ</span></div>
    </section>
  </main>
}
