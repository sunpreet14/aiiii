import React, { useEffect, useState } from 'react';
import { getOrders } from './api';

const sb = { 'Pending':'badge-yellow','Confirmed':'badge-blue','In Production':'badge-purple','Dispatched':'badge-orange','Delivered':'badge-green','Cancelled':'badge-red' };

export default function Orders() {
  const [orders,setOrders]=useState([]);
  const [loading,setLoading]=useState(true);
  const [filter,setFilter]=useState('All');
  useEffect(()=>{getOrders(25).then(r=>setOrders(r.data.orders||[])).finally(()=>setLoading(false));}, []);
  if(loading)return<div className="loading"><div className="spinner"/><span>Loading orders...</span></div>;
  const statuses=['All','Pending','Confirmed','In Production','Dispatched','Delivered','Cancelled'];
  const filtered=filter==='All'?orders:orders.filter(o=>o.status===filter);
  const totalVal=orders.reduce((s,o)=>s+o.total_value_inr,0);
  const pendingVal=orders.filter(o=>['Pending','Confirmed','In Production'].includes(o.status)).reduce((s,o)=>s+o.total_value_inr,0);
  return (
    <div className="page">
      <div className="kpi-grid" style={{ gridTemplateColumns:'repeat(4,1fr)',marginBottom:20 }}>
        <div className="kpi-card" style={{ '--accent-color':'var(--blue2)' }}><div className="kpi-label">Total Orders</div><div className="kpi-value" style={{ color:'var(--blue2)' }}>{orders.length}</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--accent)' }}><div className="kpi-label">Total Value</div><div className="kpi-value" style={{ color:'var(--accent)',fontSize:20 }}>₹{(totalVal/10000000).toFixed(1)}Cr</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--yellow)' }}><div className="kpi-label">Pending Value</div><div className="kpi-value" style={{ color:'var(--yellow2)',fontSize:20 }}>₹{(pendingVal/10000000).toFixed(1)}Cr</div></div>
        <div className="kpi-card" style={{ '--accent-color':'var(--green)' }}><div className="kpi-label">Delivered</div><div className="kpi-value" style={{ color:'var(--green2)' }}>{orders.filter(o=>o.status==='Delivered').length}</div></div>
      </div>
      <div style={{ display:'flex',gap:8,marginBottom:18,flexWrap:'wrap' }}>
        {statuses.map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{ padding:'5px 14px',borderRadius:20,border:'1px solid var(--border)',background:filter===s?'var(--accent)':'var(--card)',color:filter===s?'white':'var(--text2)',cursor:'pointer',fontSize:12,fontWeight:600,transition:'all 0.2s' }}>{s}</button>
        ))}
      </div>
      <div className="card">
        <div className="card-title">📋 Purchase Orders ({filtered.length})</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>PO Number</th><th>Supplier</th><th>Product</th><th>Qty</th><th>Unit Price</th><th>Total Value</th><th>City</th><th>Order Date</th><th>Expected</th><th>GST</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map((o,i)=>(
                <tr key={i}>
                  <td style={{ color:'var(--accent)',fontWeight:600 }} className="mono">{o.po_number}</td>
                  <td style={{ maxWidth:130,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontWeight:600,color:'var(--text)' }}>{o.supplier}</td>
                  <td>{o.product}</td>
                  <td style={{ color:'var(--blue2)',fontFamily:'var(--font-mono)' }}>{o.quantity.toLocaleString('en-IN')}</td>
                  <td>₹{Number(o.unit_price_inr).toLocaleString('en-IN',{maximumFractionDigits:0})}</td>
                  <td style={{ color:'var(--green2)',fontWeight:600 }}>₹{Number(o.total_value_inr).toLocaleString('en-IN',{maximumFractionDigits:0})}</td>
                  <td>{o.delivery_city}</td>
                  <td style={{ fontSize:11,color:'var(--text3)' }} className="mono">{o.order_date}</td>
                  <td style={{ fontSize:11,color:'var(--text3)' }} className="mono">{o.expected_date}</td>
                  <td><span className="badge badge-purple">{o.gst_rate}%</span></td>
                  <td style={{ fontSize:11,color:'var(--text3)' }}>{o.payment_terms}</td>
                  <td><span className={`badge ${sb[o.status]||'badge-gray'}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
