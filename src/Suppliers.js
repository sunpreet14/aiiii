import React, { useEffect, useState } from 'react';
import { getSuppliers, getSupplierRisk } from './api';

const sb = { Active:'badge-green','On Hold':'badge-red','Under Review':'badge-yellow' };

export default function Suppliers() {
  const [suppliers,setSuppliers]=useState([]);
  const [mlRisk,setMlRisk]=useState(null);
  const [loading,setLoading]=useState(true);
  const [view,setView]=useState('table');

  useEffect(()=>{
    Promise.all([getSuppliers(), getSupplierRisk()])
      .then(([s,r])=>{ setSuppliers(s.data.suppliers||[]); setMlRisk(r.data); })
      .finally(()=>setLoading(false));
  },[]);

  if(loading)return<div className="loading"><div className="spinner"/><span>Loading suppliers...</span></div>;

  const avgOtd=(suppliers.reduce((a,s)=>a+s.on_time_rate,0)/suppliers.length).toFixed(1);

  return (
    <div className="page">
      <div className="kpi-grid" style={{ gridTemplateColumns:'repeat(4,1fr)', marginBottom:20 }}>
        <div className="kpi-card" style={{ '--accent-color':'var(--blue2)' }}><div className="kpi-label">Total Suppliers</div><div className="kpi-value" style={{ color:'var(--blue2)' }}>{suppliers.length}</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--green)' }}><div className="kpi-label">Active</div><div className="kpi-value" style={{ color:'var(--green2)' }}>{suppliers.filter(s=>s.status==='Active').length}</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--red)' }}><div className="kpi-label">ML High Risk</div><div className="kpi-value" style={{ color:'var(--red2)' }}>{mlRisk?.high_risk_count||0}</div><div className="kpi-ml">RF Scorer model</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--accent)' }}><div className="kpi-label">Avg On-Time %</div><div className="kpi-value" style={{ color:'var(--accent)' }}>{avgOtd}%</div></div>
      </div>

      <div style={{ display:'flex',gap:8,marginBottom:16 }}>
        {['table','ml-risk'].map(v=>(
          <button key={v} onClick={()=>setView(v)} style={{ padding:'6px 16px',borderRadius:20,border:'1px solid var(--border)',background:view===v?'var(--accent)':'var(--card)',color:view===v?'white':'var(--text2)',cursor:'pointer',fontSize:12,fontWeight:600,transition:'all 0.2s',textTransform:'capitalize' }}>
            {v==='ml-risk'?'🤖 ML Risk Scores':v.charAt(0).toUpperCase()+v.slice(1)}
          </button>
        ))}
      </div>

      {view==='table' && (
        <div className="card">
          <div className="card-title">🏭 Supplier List</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Supplier</th><th>Category</th><th>City</th><th>Rating</th><th>On-Time %</th><th>Active Orders</th><th>Contract</th><th>Lead Time</th><th>Status</th></tr></thead>
              <tbody>
                {suppliers.map((s,i)=>(
                  <tr key={i}>
                    <td><div style={{ fontWeight:700,color:'var(--text)' }}>{s.name}</div><div style={{ fontSize:10,color:'var(--text3)',fontFamily:'var(--font-mono)' }}>{s.gst}</div></td>
                    <td><span className="badge badge-blue">{s.category}</span></td>
                    <td>{s.city}</td>
                    <td style={{ color:s.rating>=4.5?'var(--green2)':s.rating>=3.5?'var(--yellow2)':'var(--red2)',fontWeight:700 }}>{s.rating} ⭐</td>
                    <td>
                      <div style={{ display:'flex',alignItems:'center',gap:6 }}>
                        <div style={{ flex:1 }}><div className="progress-bar"><div className="progress-fill" style={{ width:`${s.on_time_rate}%`,background:s.on_time_rate>=90?'var(--green)':s.on_time_rate>=75?'var(--yellow)':'var(--red)' }}/></div></div>
                        <span style={{ fontSize:11,fontFamily:'var(--font-mono)',minWidth:36 }}>{s.on_time_rate}%</span>
                      </div>
                    </td>
                    <td style={{ color:'var(--blue2)',fontWeight:600 }}>{s.active_orders}</td>
                    <td style={{ color:'var(--green2)' }}>₹{s.contract_value_cr}Cr</td>
                    <td>{s.lead_time_days}d</td>
                    <td><span className={`badge ${sb[s.status]||'badge-gray'}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view==='ml-risk' && mlRisk && (
        <div className="card">
          <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:16 }}>
            <div className="card-title" style={{ marginBottom:0 }}>🤖 ML Supplier Risk Scores</div>
            <span className="ml-chip">{mlRisk.model}</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Supplier</th><th>Category</th><th>OTD Rate</th><th>Defect Rate</th><th>Invoice Acc.</th><th>ML Score</th><th>Risk Level</th><th>Recommendation</th></tr></thead>
              <tbody>
                {(mlRisk.suppliers||[]).map((s,i)=>(
                  <tr key={i}>
                    <td style={{ fontWeight:700,color:'var(--text)' }}>{s.supplier}</td>
                    <td><span className="badge badge-blue">{s.category}</span></td>
                    <td style={{ fontFamily:'var(--font-mono)',color:s.on_time_rate>0.9?'var(--green2)':s.on_time_rate>0.8?'var(--yellow2)':'var(--red2)' }}>{(s.on_time_rate*100).toFixed(1)}%</td>
                    <td style={{ fontFamily:'var(--font-mono)',color:s.defect_rate>0.05?'var(--red2)':'var(--green2)' }}>{(s.defect_rate*100).toFixed(2)}%</td>
                    <td style={{ fontFamily:'var(--font-mono)' }}>{(s.invoice_accuracy*100).toFixed(1)}%</td>
                    <td>
                      <div style={{ display:'flex',alignItems:'center',gap:6 }}>
                        <div style={{ width:50,background:'var(--bg3)',borderRadius:3,height:6 }}>
                          <div style={{ width:`${s.ml_performance_score*100}%`,height:'100%',borderRadius:3,background:s.ml_performance_score>0.88?'var(--green)':s.ml_performance_score>0.78?'var(--yellow)':'var(--red)' }}/>
                        </div>
                        <span style={{ fontFamily:'var(--font-mono)',fontSize:12,fontWeight:700,color:s.ml_performance_score>0.88?'var(--green2)':s.ml_performance_score>0.78?'var(--yellow2)':'var(--red2)' }}>
                          {s.ml_performance_score.toFixed(3)}
                        </span>
                      </div>
                    </td>
                    <td><span className={`badge ${s.risk_level==='HIGH'?'badge-red':s.risk_level==='MEDIUM'?'badge-yellow':'badge-green'}`}>{s.risk_level}</span></td>
                    <td style={{ fontSize:11,color:'var(--text2)',maxWidth:180 }}>{s.recommendation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
