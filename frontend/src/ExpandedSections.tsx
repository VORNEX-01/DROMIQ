import { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronRight, CircleDot, Clock3, Layers3, MapPinned, Package, ShieldCheck, X } from 'lucide-react'

const capabilities = [
  { id: '01', title: 'Control the handoff', text: 'Keep collection, sorting, transit and final-mile milestones connected in one operational record.', detail: 'A shipment is more than a tracking number. DROMIQ keeps its operational history connected: ownership, status changes, route assignment, delivery milestones and exception notes. Teams can see what happened, when it happened and what needs attention next.' },
  { id: '02', title: 'See the whole route', text: 'Bring hubs, drivers, vehicles and delivery stops into a single route picture.', detail: 'Route planning links drivers and vehicles to scheduled work. Stops can be sequenced, assigned and monitored, while shipment records retain the relationship to the route that moved them.' },
  { id: '03', title: 'Make exceptions visible', text: 'Surface delays and operational changes before they become blind spots.', detail: 'Status history gives each shipment an auditable sequence of events. Operational teams can distinguish pending work, active movement, delivery exceptions and completed consignments.' },
]

export default function ExpandedSections() {
  const [active, setActive] = useState<(typeof capabilities)[number] | null>(null)
  const [faq, setFaq] = useState(0)
  return <>
    <section className="manifesto-section">
      <div className="manifesto-top"><span>02 / THE OPERATING IDEA</span><span>DESIGNED FOR MOVEMENT <ArrowDownRight size={14}/></span></div>
      <div className="manifesto-grid">
        <h2>Logistics is a chain.<br/><em>Visibility is the link.</em></h2>
        <div className="manifesto-copy"><p>Every handoff creates information. DROMIQ brings those moments together, giving operators and customers a clearer view of what is moving, where it is going and what happens next.</p><a href="/dashboard/login">ENTER OPERATIONS <ArrowUpRight size={15}/></a></div>
      </div>
      <div className="manifesto-stamp"><span>DROMIQ</span><b>MOVE WITH<br/>INTENTION.</b><small>LOGISTICS PLATFORM / 2026</small></div>
    </section>
    <section className="capability-section">
      <div className="expanded-heading"><div><span className="section-kicker">03 / BUILT FOR THE REAL WORLD</span><h2>One network.<br/><em>Three disciplines.</em></h2></div><p>Operational clarity from the first scan to the final mile. Explore the principles behind the platform.</p></div>
      <div className="capability-list">{capabilities.map((item, index) => <button key={item.id} className="capability-row" onClick={() => setActive(item)}><span className="capability-index">{item.id}</span><span className="capability-icon">{index === 0 ? <Package/> : index === 1 ? <MapPinned/> : <ShieldCheck/>}</span><span className="capability-text"><b>{item.title}</b><small>{item.text}</small></span><ArrowUpRight className="capability-arrow"/></button>)}</div>
    </section>
    <section className="process-section">
      <div className="process-heading"><span className="section-kicker">04 / FROM BOOKING TO DELIVERY</span><h2>Every mile has<br/><em>a record.</em></h2><p>A connected workflow keeps the operational picture intact as a parcel moves through the network.</p></div>
      <div className="process-track">
        {[['01','BOOK','Shipment created and assigned a unique tracking reference.'],['02','COLLECT','Collection details and sender information are recorded.'],['03','MOVE','Route, driver and vehicle assignments connect the journey.'],['04','DELIVER','Final status and delivery events complete the record.']].map((step,i)=><article className="process-step" key={step[0]}><span>{step[0]} <i/></span><b>{step[1]}</b><p>{step[2]}</p>{i!==3 && <ChevronRight className="process-chevron"/>}</article>)}
      </div>
    </section>
    <section className="faq-section">
      <div><span className="section-kicker">05 / PLATFORM NOTES</span><h2>Clear by<br/><em>design.</em></h2><p>Some practical details about the DROMIQ operating model.</p></div>
      <div className="faq-list">{[['Who is DROMIQ built for?','For logistics operators and teams coordinating shipments, customers, routes, drivers and vehicles across a connected network.'],['Can customers track a parcel without signing in?','Yes. Public tracking uses a shipment reference and returns a limited view of shipment status and recorded movement events.'],['What does the operations workspace include?','A role-aware workspace for shipment oversight, customer records, fleet resources, route management and operational metrics.'],['Is the network map live?','The public demonstration map uses illustrative route data. Live operational records are served by the application API when connected to a configured environment.']].map(([q,a],i)=><button className={faq===i?'faq-item open':'faq-item'} key={q} onClick={()=>setFaq(faq===i?-1:i)}><span><b>0{i+1}</b>{q}</span><span className="faq-answer">{faq===i?a:''}</span><i>{faq===i?<X size={16}/>:<ArrowDownRight size={16}/>}</i></button>)}</div>
    </section>
    <section className="closing-section"><div className="closing-orbit"><CircleDot/><span>DROMIQ / 2026</span></div><div><span className="section-kicker">06 / TAKE THE WHEEL</span><h2>Make every<br/><em>move count.</em></h2><p>Step into the operations workspace and bring the network into focus.</p><a href="/dashboard/login">OPEN OPERATIONS <ArrowRight size={16}/></a></div><div className="closing-side"><span><Clock3 size={15}/> ONE CONNECTED VIEW</span><span><Layers3 size={15}/> BUILT TO SCALE</span><span><Check size={15}/> EVERY HANDOFF ACCOUNTED FOR</span></div></section>
    {active && <div className="parcel-modal-backdrop" role="presentation" onClick={() => setActive(null)}><section className="parcel-modal" role="dialog" aria-modal="true" aria-labelledby="parcel-modal-title" onClick={e=>e.stopPropagation()}><button className="parcel-modal-close" onClick={()=>setActive(null)} aria-label="Close"><X/></button><span className="section-kicker">PLATFORM CAPABILITY / {active.id}</span><h2 id="parcel-modal-title">{active.title}</h2><p>{active.detail}</p><div className="modal-foot"><span>DROMIQ / OPERATIONS SYSTEM</span><button onClick={()=>setActive(null)}>CLOSE <X size={14}/></button></div></section></div>}
  </>
}
