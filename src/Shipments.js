// ─── Shipments.js ──────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { getShipments, getShipmentDetail } from './api';

const statusBadge = { 'In Transit':'badge-blue','At Warehouse':'badge-purple','Customs Clearance':'badge-yellow','Delivered':'badge-green','Delayed':'badge-red','Out for Delivery':'badge-orange' };

function Detail({ id, onClose }) {
  const [d, setD] = useState(null);
  useEffect(() => { getShipmentDetail(id).then(r => setD(r.data)); }, [id]);
  if (!d) return (
    <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.8)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center' }}>
      <div className="loading"><div className="spinner"/><span>Loading...</span></div>
    </div>
  );
  const ml = d.ml_delay_prediction;
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.8)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }} onClick={onClose}>
      <div style={{ background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:28,maxWidth:720,width:'100%',maxHeight:'82vh',overflowY:'auto' }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:'flex',justifyContent:'space-between',marginBottom:20 }}>
          <div>
            <div style={{ fontFamily:'var(--font-head)',fontSize:18,fontWeight:800 }}>{d.id}</div>
            <div style={{ color:'var(--text3)',fontSize:12,fontFamily:'var(--font-mono)' }}>{d.tracking_id} · {d.invoice_no}</div>
          </div>
          <button onClick={onClose} style={{ background:'var(--bg3)',border:'1px solid var(--border)',color:'var(--text)',borderRadius:8,padding:'6px 14px',cursor:'pointer' }}>✕ Close</button>
        </div>
        {ml && (
          <div style={{ background: ml.will_delay ? 'rgba(239,68,68,0.08)':'rgba(34,197,94,0.08)', border:`1px solid ${ml.will_delay?'rgba(239,68,68,0.25)':'rgba(34,197,94,0.25)'}`, borderRadius:10, padding:'12px 16px', marginBottom:16, display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:20 }}>{ml.will_delay ? '⚠️' : '✅'}</span>
            <div>
              <div style={{ fontFamily:'var(--font-head)',fontWeight:700,color:ml.will_delay?'var(--red2)':'var(--green2)' }}>
                ML Prediction: {ml.will_delay ? `${(ml.delay_probability*100).toFixed(1)}% delay probability` : `Only ${(ml.delay_probability*100).toFixed(1)}% chance of delay`}
              </div>
              <div style={{ fontSize:11,color:'var(--text3)',fontFamily:'var(--font-mono)',marginTop:2 }}>{ml.model}</div>
            </div>
          </div>
        )}
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16 }}>
          {[['Product',d.product],['Supplier',d.supplier],['Origin',`${d.origin.city}, ${d.origin.state}`],['Destination',`${d.destination.city}, ${d.destination.state}`],['Status',<span className={`badge ${statusBadge[d.status]||'badge-gray'}`}>{d.status}</span>],['Carrier',d.carrier],['Mode',d.transport_mode],['Value',`₹${Number(d.value_inr).toLocaleString('en-IN')}`],['Weight',`${d.weight_kg} kg`],['Qty',`${d.quantity_units} units`],['Dispatch',d.dispatch_date],['E-Way Bill',<span style={{ fontFamily:'var(--font-mono)',fontSize:11 }}>{d.eway_bill}</span>]].map(([k,v],i)=>(
            <div key={i} style={{ background:'var(--bg3)',borderRadius:8,padding:'9px 13px' }}>
              <div style={{ fontSize:10,color:'var(--text3)',marginBottom:2 }}>{k}</div>
              <div style={{ fontWeight:600,color:'var(--text)' }}>{v}</div>
            </div>
          ))}
        </div>
        <div className="card-title">📍 Tracking Checkpoints</div>
        {d.checkpoints.map((cp,i)=>(
          <div key={i} style={{ display:'flex',gap:10,alignItems:'flex-start',marginBottom:8 }}>
            <div style={{ width:8,height:8,borderRadius:'50%',background:cp.status==='Reached'?'var(--green)':'var(--accent)',marginTop:5,flexShrink:0 }}/>
            <div>
              <span style={{ fontWeight:600,color:'var(--text)' }}>{cp.location}</span>
              <span style={{ color:'var(--text3)',fontSize:12,marginLeft:8,fontFamily:'var(--font-mono)' }}>{cp.timestamp}</span>
              <div style={{ fontSize:12,color:'var(--text2)' }}>{cp.remarks}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Shipments() {
  const [shipments,setShipments]=useState([]);
  const [loading,setLoading]=useState(true);
  const [filter,setFilter]=useState('All');
  const [selected,setSelected]=useState(null);
  useEffect(()=>{getShipments(30).then(r=>setShipments(r.data.shipments||[])).finally(()=>setLoading(false));}, []);
  if(loading) return <div className="loading"><div className="spinner"/><span>Loading shipments...</span></div>;
  const statuses=['All','In Transit','Delayed','At Warehouse','Out for Delivery','Delivered'];
  const filtered=filter==='All'?shipments:shipments.filter(s=>s.status===filter);
  return (
    <div className="page">
      {selected && <Detail id={selected} onClose={()=>setSelected(null)}/>}
      <div style={{ display:'flex',gap:8,marginBottom:18,flexWrap:'wrap' }}>
        {statuses.map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{ padding:'5px 14px',borderRadius:20,border:'1px solid var(--border)',background:filter===s?'var(--accent)':'var(--card)',color:filter===s?'white':'var(--text2)',cursor:'pointer',fontSize:12,fontWeight:600,transition:'all 0.2s' }}>
            {s} {s!=='All'&&`(${shipments.filter(x=>x.status===s).length})`}
          </button>
        ))}
      </div>
      <div className="card">
        <div className="card-title">📦 Shipments ({filtered.length}) — Click for ML delay prediction</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Product</th><th>Supplier</th><th>Route</th><th>Carrier</th><th>Status</th><th>Expected</th><th>Value (₹)</th><th>ML Delay Risk</th></tr></thead>
            <tbody>
              {filtered.map((s,i)=>(
                <tr key={i} style={{ cursor:'pointer' }} onClick={()=>setSelected(s.id)}>
                  <td style={{ color:'var(--accent)',fontWeight:600 }} className="mono">{s.id}</td>
                  <td>{s.product}</td>
                  <td style={{ maxWidth:130,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{s.supplier}</td>
                  <td style={{ whiteSpace:'nowrap',fontSize:12 }}>{s.origin} → {s.destination}</td>
                  <td style={{ fontSize:12 }}>{s.carrier}</td>
                  <td><span className={`badge ${statusBadge[s.status]||'badge-gray'}`}>{s.status}</span></td>
                  <td style={{ fontSize:11,color:'var(--text3)' }} className="mono">{s.expected_delivery}</td>
                  <td style={{ color:'var(--green2)' }}>₹{Number(s.value_inr).toLocaleString('en-IN',{maximumFractionDigits:0})}</td>
                  <td>
                    <div style={{ display:'flex',alignItems:'center',gap:6 }}>
                      <div style={{ width:40,background:'var(--bg3)',borderRadius:3,height:5 }}>
                        <div style={{ width:`${(s.ml_delay_probability||0)*100}%`,height:'100%',borderRadius:3,background:s.ml_delay_probability>0.5?'var(--red2)':s.ml_delay_probability>0.25?'var(--yellow2)':'var(--green2)' }}/>
                      </div>
                      <span style={{ fontSize:11,fontFamily:'var(--font-mono)',color:s.ml_delay_probability>0.5?'var(--red2)':s.ml_delay_probability>0.25?'var(--yellow2)':'var(--green2)' }}>
                        {((s.ml_delay_probability||0)*100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default Shipments;
