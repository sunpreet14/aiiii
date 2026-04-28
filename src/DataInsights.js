import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { getDatasetInsights } from './api';

const TT = { contentStyle: { background:'#141e36', border:'1px solid #1a2a45', borderRadius:8, color:'#f1f5f9', fontSize:12 } };

export default function DataInsights() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDatasetInsights().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /><span>Loading dataset insights...</span></div>;

  if (!data?.loaded) {
    return (
      <div className="page">
        <div style={{ background:'linear-gradient(135deg,rgba(249,115,22,0.08),var(--card))', border:'1px solid rgba(249,115,22,0.2)', borderRadius:'var(--radius)', padding:32, maxWidth:600 }}>
          <div style={{ fontFamily:'var(--font-head)', fontSize:18, fontWeight:800, color:'var(--accent)', marginBottom:12 }}>
            📂 Dataset Not Generated Yet
          </div>
          <p style={{ color:'var(--text2)', lineHeight:1.8, marginBottom:16 }}>
            To generate the training datasets and train all 7 ML models, run these commands in your terminal:
          </p>
          {['cd supply-chain-v2','python dataset_generator.py','python ml_trainer.py','python -m uvicorn main:app --reload --port 8000'].map((cmd, i) => (
            <div key={i} style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, padding:'10px 16px', marginBottom:8, fontFamily:'var(--font-mono)', fontSize:13, color:'var(--cyan2)' }}>
              $ {cmd}
            </div>
          ))}
          <p style={{ color:'var(--text3)', fontSize:12, marginTop:12 }}>
            This will create 60,000+ rows of Indian supply chain training data and train all 7 ML models in ~30–60 seconds.
          </p>
        </div>
      </div>
    );
  }

  const { dataset_sizes, shipment_insights, inventory_insights, ml_model_status } = data;

  const modeDelayData = Object.entries(shipment_insights.delay_by_transport_mode || {}).map(([mode, rate]) => ({
    mode: mode.replace(' Express',''), delay: (rate * 100).toFixed(1)
  }));

  const monthlyDelayData = Object.entries(shipment_insights.delay_by_month || {}).map(([m, rate]) => ({
    month: ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(m)] || m,
    delay: (rate * 100).toFixed(1)
  }));

  const carrierData = Object.entries(shipment_insights.carrier_otd_pct || {}).map(([name, otd]) => ({
    name: name.replace(' Express','').replace(' Ltd','').replace(' Courier',''),
    otd: parseFloat(otd)
  })).sort((a, b) => b.otd - a.otd);

  const perf = ml_model_status?.metadata?.model_performance || {};

  return (
    <div className="page">
      {/* Dataset size cards */}
      <div className="kpi-grid" style={{ marginBottom:20 }}>
        <div className="kpi-card" style={{ '--accent-color':'var(--accent)' }}>
          <div className="kpi-label">Shipment Records</div>
          <div className="kpi-value" style={{ color:'var(--accent)' }}>{dataset_sizes.shipments?.toLocaleString('en-IN')}</div>
          <div className="kpi-sub">Indian shipment training data</div>
        </div>
        <div className="kpi-card" style={{ '--accent-color':'var(--blue2)' }}>
          <div className="kpi-label">Supplier KPI Records</div>
          <div className="kpi-value" style={{ color:'var(--blue2)' }}>{dataset_sizes.suppliers?.toLocaleString('en-IN')}</div>
          <div className="kpi-sub">20 suppliers × 12 months</div>
        </div>
        <div className="kpi-card" style={{ '--accent-color':'var(--purple2)' }}>
          <div className="kpi-label">Inventory Records</div>
          <div className="kpi-value" style={{ color:'var(--purple2)' }}>{dataset_sizes.inventory?.toLocaleString('en-IN')}</div>
          <div className="kpi-sub">10 warehouses × 52 weeks</div>
        </div>
        <div className="kpi-card" style={{ '--accent-color':'var(--cyan2)' }}>
          <div className="kpi-label">Demand Records</div>
          <div className="kpi-value" style={{ color:'var(--cyan2)' }}>{dataset_sizes.demand?.toLocaleString('en-IN')}</div>
          <div className="kpi-sub">20 products × 12 cities</div>
        </div>
      </div>

      {/* Shipment stats row */}
      <div className="grid-3" style={{ marginBottom:20 }}>
        <div className="card">
          <div className="card-title">📉 Overall Delay Rate</div>
          <div style={{ fontFamily:'var(--font-head)', fontSize:42, fontWeight:800, color:'var(--red2)', textAlign:'center', padding:'20px 0' }}>
            {shipment_insights.overall_delay_rate_pct}%
          </div>
          <div style={{ textAlign:'center', color:'var(--text3)', fontSize:12 }}>
            from {dataset_sizes.shipments?.toLocaleString('en-IN')} shipments
          </div>
          <div style={{ textAlign:'center', marginTop:8 }}>
            <span className="badge badge-red">Avg delay: {shipment_insights.avg_delay_days_when_delayed} days</span>
          </div>
        </div>
        <div className="card">
          <div className="card-title">💰 Avg Shipment Value</div>
          <div style={{ fontFamily:'var(--font-head)', fontSize:32, fontWeight:800, color:'var(--green2)', textAlign:'center', padding:'20px 0' }}>
            ₹{((shipment_insights.avg_shipment_value_inr||0)/100000).toFixed(1)}L
          </div>
          <div style={{ textAlign:'center', color:'var(--text3)', fontSize:12 }}>per shipment</div>
          <div style={{ textAlign:'center', marginTop:8 }}>
            <span className="badge badge-blue">Avg dist: {shipment_insights.avg_distance_km} km</span>
          </div>
        </div>
        <div className="card">
          <div className="card-title">📦 Inventory Stockout Risk</div>
          <div style={{ fontFamily:'var(--font-head)', fontSize:42, fontWeight:800, color:'var(--yellow2)', textAlign:'center', padding:'20px 0' }}>
            {inventory_insights.overall_stockout_risk_pct}%
          </div>
          <div style={{ textAlign:'center', color:'var(--text3)', fontSize:12 }}>of weekly snapshots</div>
          <div style={{ textAlign:'center', marginTop:8 }}>
            <span className="badge badge-yellow">Avg supply: {inventory_insights.avg_days_of_supply} days</span>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">🚚 Delay Rate by Transport Mode</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={modeDelayData} barSize={32}>
              <XAxis dataKey="mode" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip {...TT} formatter={v => [`${v}%`, 'Delay Rate']} />
              <Bar dataKey="delay" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">📅 Delay Rate by Month (Seasonality)</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyDelayData}>
              <XAxis dataKey="month" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip {...TT} formatter={v => [`${v}%`, 'Delay Rate']} />
              <Line type="monotone" dataKey="delay" stroke="var(--red2)" strokeWidth={2.5} dot={{ r:4, fill:'var(--red2)' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Carrier OTD + Top delay reasons + ML model results */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">🏆 Carrier On-Time % (from dataset)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={carrierData} layout="vertical" barSize={12}>
              <XAxis type="number" domain={[60,100]} tick={{ fill:'var(--text3)', fontSize:10 }} axisLine={false} tickLine={false} unit="%" />
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:11 }} axisLine={false} tickLine={false} width={95} />
              <Tooltip {...TT} formatter={v => [`${v}%`, 'OTD Rate']} />
              <Bar dataKey="otd" fill="var(--blue2)" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">⚠ Top Delay Reasons (from dataset)</div>
          {Object.entries(shipment_insights.top_delay_reasons || {}).map(([reason, count], i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
              <span style={{ fontSize:13, color:'var(--text2)' }}>{reason}</span>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:80, background:'var(--bg3)', borderRadius:3, height:5 }}>
                  <div style={{ width:`${(count / Math.max(...Object.values(shipment_insights.top_delay_reasons)))*100}%`, height:'100%', background:'var(--red2)', borderRadius:3 }} />
                </div>
                <span className="badge badge-red" style={{ fontFamily:'var(--font-mono)' }}>{count}</span>
              </div>
            </div>
          ))}
          <div style={{ marginTop:14 }}>
            <div className="card-title" style={{ marginBottom:10 }}>🤖 ML Model Performance</div>
            {Object.entries(perf).map(([k, v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'5px 0', borderBottom:'1px solid rgba(26,42,69,0.4)', fontSize:12 }}>
                <span style={{ color:'var(--text3)' }}>{k.replace(/_/g,' ')}</span>
                <span style={{ fontFamily:'var(--font-mono)', color:'var(--cyan2)', fontWeight:700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top routes */}
      <div className="card">
        <div className="card-title">🗺 Top Routes by Volume (computed from dataset)</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Origin</th><th>Destination</th><th>Shipments</th><th>Delay Rate</th><th>Risk Level</th></tr></thead>
            <tbody>
              {(shipment_insights.top_routes || []).map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight:600, color:'var(--text)' }}>{r.origin}</td>
                  <td style={{ color:'var(--text2)' }}>{r.destination}</td>
                  <td><span className="badge badge-blue">{r.count}</span></td>
                  <td><span className={`badge ${r.delay_rate > 0.2 ? 'badge-red' : r.delay_rate > 0.1 ? 'badge-yellow':'badge-green'}`}>{(r.delay_rate * 100).toFixed(1)}%</span></td>
                  <td><span className={`badge ${r.delay_rate > 0.2 ? 'badge-red' : r.delay_rate > 0.1 ? 'badge-yellow':'badge-green'}`}>{r.delay_rate > 0.2 ? 'High' : r.delay_rate > 0.1 ? 'Medium':'Low'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
