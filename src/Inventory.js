// ─── Inventory.js ─────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { getInventory } from './api';

const sb = { Critical:'badge-red', Low:'badge-yellow', Normal:'badge-green' };

export function Inventory() {
  const [whs,setWhs]=useState([]);
  const [sel,setSel]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{getInventory().then(r=>{const w=r.data.warehouses||[];setWhs(w);if(w.length)setSel(0);}).finally(()=>setLoading(false));}, []);
  if(loading)return<div className="loading"><div className="spinner"/><span>Loading inventory...</span></div>;
  const wh=whs[sel]||null;
  const crit=whs.reduce((a,w)=>a+w.items.filter(i=>i.status==='Critical').length,0);
  return (
    <div className="page">
      <div className="kpi-grid" style={{ gridTemplateColumns:'repeat(4,1fr)', marginBottom:20 }}>
        <div className="kpi-card" style={{ '--accent-color':'var(--blue2)' }}><div className="kpi-label">Warehouses</div><div className="kpi-value" style={{ color:'var(--blue2)' }}>{whs.length}</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--red)' }}><div className="kpi-label">Critical Stock</div><div className="kpi-value" style={{ color:'var(--red2)' }}>{crit}</div><div className="kpi-ml">RF Classifier alert</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--yellow)' }}><div className="kpi-label">ML Stockout Risk</div><div className="kpi-value" style={{ color:'var(--yellow2)' }}>{whs.reduce((a,w)=>a+w.items.filter(i=>i.ml_stockout_risk).length,0)}</div><div className="kpi-ml">RandomForest model</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--green)' }}><div className="kpi-label">Avg Utilization</div><div className="kpi-value" style={{ color:'var(--green2)' }}>{whs.length?Math.round(whs.reduce((a,w)=>a+w.utilization_pct,0)/whs.length):0}%</div></div>
      </div>
      <div className="grid-3-1">
        <div>
          {wh&&(
            <div className="card mb-20">
              <div style={{ display:'flex',justifyContent:'space-between',marginBottom:14 }}>
                <div className="card-title" style={{ marginBottom:0 }}>🏭 {wh.warehouse}</div>
                <div style={{ fontSize:12,color:'var(--text3)' }}>{wh.city}, {wh.state} · {wh.utilization_pct}% full</div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>Stock</th><th>Reorder</th><th>Days Supply</th><th>ML Risk</th><th>Order Qty</th><th>Status</th></tr></thead>
                  <tbody>
                    {wh.items.map((item,i)=>(
                      <tr key={i}>
                        <td style={{ fontWeight:600,color:'var(--text)' }}>{item.product}</td>
                        <td>{item.current_stock.toLocaleString('en-IN')} {item.unit}</td>
                        <td style={{ color:'var(--text3)' }}>{item.reorder_level.toLocaleString('en-IN')}</td>
                        <td style={{ color:item.days_of_supply<7?'var(--red2)':item.days_of_supply<14?'var(--yellow2)':'var(--green2)',fontFamily:'var(--font-mono)' }}>{item.days_of_supply}d</td>
                        <td>
                          <span className={`badge ${item.ml_stockout_risk?'badge-red':'badge-green'}`}>
                            {item.ml_stockout_risk?'🚨 Risky':'✅ Safe'} {((item.ml_risk_probability||0)*100).toFixed(0)}%
                          </span>
                        </td>
                        <td style={{ color:'var(--cyan2)',fontFamily:'var(--font-mono)',fontSize:12 }}>{(item.ml_recommended_order_qty||0).toLocaleString('en-IN')}</td>
                        <td><span className={`badge ${sb[item.status]}`}>{item.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <div className="card" style={{ alignSelf:'flex-start' }}>
          <div className="card-title">📍 Warehouses</div>
          {whs.map((w,i)=>(
            <div key={i} onClick={()=>setSel(i)} style={{ padding:'10px 12px',borderRadius:8,cursor:'pointer',marginBottom:5,background:sel===i?'var(--bg3)':'transparent',border:`1px solid ${sel===i?'var(--accent)':'var(--border)'}`,transition:'all 0.2s' }}>
              <div style={{ fontWeight:600,fontSize:12,color:sel===i?'var(--accent)':'var(--text)' }}>{w.warehouse}</div>
              <div style={{ fontSize:10,color:'var(--text3)',marginTop:2 }}>
                {w.city} · {w.utilization_pct}% · <span style={{ color:w.items.some(x=>x.ml_stockout_risk)?'var(--red2)':'var(--green2)' }}>{w.items.filter(x=>x.ml_stockout_risk).length} ML risk</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default Inventory;
