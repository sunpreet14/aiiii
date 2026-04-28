// ─── Analytics.js ─────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getDemandForecast, getRiskAnalysis, getPerformance, getRouteAnalysis } from './api';

const TT = { contentStyle:{ background:'#141e36', border:'1px solid #1a2a45', borderRadius:8, color:'#f1f5f9', fontSize:12 } };
const riskColors = { HIGH:'var(--red2)', MEDIUM:'var(--yellow2)', LOW:'var(--green2)' };

export function Analytics() {
  const [forecast,setForecast]=useState(null);
  const [risk,setRisk]=useState(null);
  const [perf,setPerf]=useState(null);
  const [routes,setRoutes]=useState(null);
  const [loading,setLoading]=useState(true);
  const [activeProd,setActiveProd]=useState(null);

  useEffect(()=>{
    Promise.all([getDemandForecast(),getRiskAnalysis(),getPerformance(),getRouteAnalysis()])
      .then(([f,r,p,rt])=>{ setForecast(f.data); setRisk(r.data); setPerf(p.data); setRoutes(rt.data); setActiveProd(Object.keys(f.data.forecasts)[0]); })
      .finally(()=>setLoading(false));
  },[]);

  if(loading)return<div className="loading"><div className="spinner"/><span>Running analytics...</span></div>;

  const allMonths=[...(forecast?.months||[]),...(forecast?.future_months||[])];
  const fcastData=activeProd?allMonths.map((m,i)=>{
    const prod=forecast.forecasts[activeProd];
    const isHist=i<(forecast.months?.length||0);
    return { month:m, historical:isHist?prod.historical[i]:null, forecast:!isHist?prod.forecast[i-(forecast.months?.length||0)]:null };
  }):[];

  const otdTrend=perf?.monthly_otd_trend;
  const trendData=otdTrend?.months?.map((m,i)=>({ month:m, otd:otdTrend.values[i] }))||[];

  return (
    <div className="page">
      {/* Demand Forecast */}
      <div className="card mb-20">
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14 }}>
          <div className="card-title" style={{ marginBottom:0 }}>
            📈 Demand Forecast
            <span className="ml-chip" style={{ marginLeft:8 }}>Ridge Regression</span>
          </div>
          <div style={{ fontSize:11,color:'var(--text3)' }}>
            Accuracy: <strong style={{ color:'var(--green2)' }}>{forecast?.model_accuracy}%</strong> · Rows: <strong>{forecast?.training_rows?.toLocaleString('en-IN')}</strong>
          </div>
        </div>
        <div style={{ display:'flex',gap:8,marginBottom:14,flexWrap:'wrap' }}>
          {Object.keys(forecast?.forecasts||{}).map(p=>(
            <button key={p} onClick={()=>setActiveProd(p)} style={{ padding:'4px 12px',borderRadius:20,border:'1px solid var(--border)',background:activeProd===p?'var(--accent)':'var(--bg3)',color:activeProd===p?'white':'var(--text2)',cursor:'pointer',fontSize:11,transition:'all 0.2s' }}>{p}</button>
          ))}
        </div>
        <div className="grid-2" style={{ marginBottom:0 }}>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={fcastData}>
              <XAxis dataKey="month" tick={{ fill:'var(--text3)',fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'var(--text3)',fontSize:11 }} axisLine={false} tickLine={false}/>
              <Tooltip {...TT}/>
              <Legend formatter={v=><span style={{ color:'var(--text2)',fontSize:11 }}>{v}</span>}/>
              <Line type="monotone" dataKey="historical" stroke="var(--blue2)" strokeWidth={2} dot={{ r:3 }} name="Historical" connectNulls={false}/>
              <Line type="monotone" dataKey="forecast" stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 5" dot={{ r:3 }} name="AI Forecast" connectNulls={false}/>
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display:'flex',flexDirection:'column',gap:6,justifyContent:'center' }}>
            {Object.entries(forecast?.forecasts||{}).map(([prod,data])=>(
              <div key={prod} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'7px 11px',background:'var(--bg3)',borderRadius:8 }}>
                <span style={{ fontSize:12 }}>{prod}</span>
                <div style={{ display:'flex',gap:10,alignItems:'center' }}>
                  <span style={{ fontSize:12,color:data.trend.includes('↑')?'var(--green2)':data.trend.includes('↓')?'var(--red2)':'var(--text3)' }}>{data.trend}</span>
                  <span style={{ fontSize:10,color:'var(--text3)',fontFamily:'var(--font-mono)' }}>{(data.confidence*100).toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk + Carrier */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display:'flex',justifyContent:'space-between',marginBottom:14 }}>
            <div className="card-title" style={{ marginBottom:0 }}>⚠ Risk Analysis {risk?.ml_powered && <span className="ml-chip" style={{ marginLeft:8 }}>ML Powered</span>}</div>
            <span className={`badge ${risk?.risk_level==='HIGH'?'badge-red':'badge-yellow'}`}>{risk?.risk_level} · Score {risk?.overall_risk_score}</span>
          </div>
          {risk?.risk_factors?.map((r,i)=>(
            <div key={i} style={{ marginBottom:10 }}>
              <div style={{ display:'flex',justifyContent:'space-between',marginBottom:3 }}>
                <span style={{ fontSize:12,color:'var(--text)' }}>{r.factor}</span>
                <span style={{ fontSize:10,color:riskColors[r.impact],fontWeight:700 }}>{r.impact}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width:`${r.risk_score}%`,background:riskColors[r.impact] }}/>
              </div>
              <div style={{ fontSize:11,color:'var(--text3)',marginTop:2 }}>💡 {r.mitigation}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title">🚚 Carrier OTD Performance</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={perf?.carrier_performance?.slice(0,8)||[]} layout="vertical" barSize={11}>
              <XAxis type="number" domain={[60,100]} tick={{ fill:'var(--text3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis type="category" dataKey="carrier" tick={{ fill:'var(--text2)',fontSize:10 }} axisLine={false} tickLine={false} width={100}/>
              <Tooltip {...TT} formatter={v=>[`${v}%`,'On-Time']}/>
              <Bar dataKey="on_time_pct" fill="var(--blue2)" radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* OTD trend */}
      <div className="card mb-20">
        <div className="card-title">📊 Monthly On-Time Delivery Trend</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={trendData}>
            <XAxis dataKey="month" tick={{ fill:'var(--text3)',fontSize:11 }} axisLine={false} tickLine={false}/>
            <YAxis domain={[70,100]} tick={{ fill:'var(--text3)',fontSize:11 }} axisLine={false} tickLine={false}/>
            <Tooltip {...TT} formatter={v=>[`${v}%`,'On-Time Delivery']}/>
            <Line type="monotone" dataKey="otd" stroke="var(--green2)" strokeWidth={2.5} dot={{ r:4,fill:'var(--green2)' }}/>
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* KMeans route analysis */}
      {routes && (
        <div className="card">
          <div style={{ display:'flex',gap:10,alignItems:'center',marginBottom:14 }}>
            <div className="card-title" style={{ marginBottom:0 }}>🗺 Route Cluster Analysis</div>
            <span className="ml-chip">KMeans k=4 + RandomForest</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Route</th><th>Delay Rate</th><th>Avg Transit</th><th>ML Delay Prob</th><th>Cluster</th><th>Carrier</th><th>Savings (₹L)</th></tr></thead>
              <tbody>
                {(routes.routes||[]).map((r,i)=>(
                  <tr key={i}>
                    <td style={{ fontWeight:600,color:'var(--text)' }}>{r.route}</td>
                    <td><span className={`badge ${r.delay_rate_pct>20?'badge-red':r.delay_rate_pct>10?'badge-yellow':'badge-green'}`}>{r.delay_rate_pct}%</span></td>
                    <td style={{ fontFamily:'var(--font-mono)' }}>{r.avg_transit_days}d</td>
                    <td>
                      <span style={{ fontFamily:'var(--font-mono)',color:r.ml_delay_probability>0.3?'var(--red2)':'var(--green2)',fontSize:12 }}>
                        {(r.ml_delay_probability*100).toFixed(1)}%
                      </span>
                    </td>
                    <td><span className={`badge ${r.ml_cluster==='Excellent'||r.ml_cluster==='Good'?'badge-green':r.ml_cluster==='Average'?'badge-yellow':'badge-red'}`}>{r.ml_cluster}</span></td>
                    <td style={{ fontSize:12 }}>{r.recommended_carrier}</td>
                    <td style={{ color:'var(--green2)',fontFamily:'var(--font-mono)' }}>{r.est_cost_saving_lakhs}L</td>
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
export default Analytics;
