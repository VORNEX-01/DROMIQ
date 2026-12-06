import { useMemo } from 'react'
import './AnalyticsPage.css'
import { Activity, ArrowUpRight, Box, CheckCircle2, Clock3, Truck } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Props = { summary: { metrics: { total_shipments:number; active_shipments:number; delivered_shipments:number; delayed_shipments:number; available_drivers:number; available_vehicles:number; delivery_rate:number }; shipment_status:{status:string;total:number}[] } | null }

export default function AnalyticsPage({summary}:Props) {
 const m=summary?.metrics
 const data=useMemo(()=>summary?.shipment_status.map(x=>({status:x.status.replaceAll('_',' '),count:x.total}))??[],[summary])
 const metrics=[
  {label:'TOTAL SHIPMENTS',value:m?.total_shipments??'—',note:'All registered consignments',icon:Box},
  {label:'IN MOTION',value:m?.active_shipments??'—',note:'Currently active shipments',icon:Truck},
  {label:'DELIVERED',value:m?.delivered_shipments??'—',note:'Completed consignments',icon:CheckCircle2},
  {label:'DELAYED',value:m?.delayed_shipments??'—',note:'Require attention',icon:Clock3},
 ]
 return <div className="analytics-page">
  <div className="analytics-intro"><div><span className="dash-eyebrow"><i/> PERFORMANCE / NETWORK INTELLIGENCE</span><h2>Know the flow.<br/><em>Improve the next move.</em></h2><p>A consolidated view of shipment volume, delivery outcomes and fleet availability, based on current operational records.</p></div><div className="analytics-score"><span>DELIVERY RATE</span><strong>{m?.delivery_rate??0}<small>%</small></strong><div className="analytics-meter"><i style={{width:`${Math.max(0,Math.min(100,m?.delivery_rate??0))}%`}}/></div><small>Calculated from recorded shipments</small></div></div>
  <div className="dash-metric-grid analytics-metrics">{metrics.map((x,i)=>{const Icon=x.icon;return <article className="dash-metric" key={x.label}><div className="dash-metric-head"><span>0{i+1} / INDICATOR</span><Icon size={17}/></div><strong>{x.value}</strong><div className="dash-metric-foot"><span>{x.label}</span><small>{x.note}</small></div></article>})}</div>
  <div className="analytics-grid">
   <section className="dash-panel analytics-chart"><div className="panel-heading"><div><span>SHIPMENT BREAKDOWN</span><h3>Volume by status</h3></div><span className="panel-period">API DATA</span></div>{data.length?<div className="analytics-chart-body"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{top:15,right:20,bottom:8,left:0}}><CartesianGrid stroke="#344247" vertical={false}/><XAxis dataKey="status" tick={{fill:'#a5b0aa',fontSize:10}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#84928f',fontSize:10}} axisLine={false} tickLine={false} allowDecimals={false}/><Tooltip contentStyle={{background:'#1b292d',border:'1px solid #53636a',color:'#e9e5da',fontSize:11}}/><Bar dataKey="count" fill="#f16a42" maxBarSize={42}/></BarChart></ResponsiveContainer></div>:<div className="empty-chart"><Activity size={20}/>Status distribution will appear when shipment records are available.</div>}</section>
   <section className="dash-panel analytics-fleet"><div className="panel-heading"><div><span>FLEET CAPACITY</span><h3>Available resources</h3></div><Truck size={18}/></div><div className="analytics-resource"><span>AVAILABLE DRIVERS</span><strong>{m?.available_drivers??'—'}</strong></div><div className="analytics-resource"><span>AVAILABLE VEHICLES</span><strong>{m?.available_vehicles??'—'}</strong></div><div className="analytics-note"><ArrowUpRight size={15}/> Resource figures reflect the latest API response.</div></section>
  </div>
  <div className="analytics-footnote">DATA SOURCE / DROMIQ OPERATIONS API <span>DATABASE-DERIVED</span></div>
 </div>
}
