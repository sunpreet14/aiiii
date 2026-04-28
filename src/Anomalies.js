import React, { useEffect, useState } from 'react';
import { getAnomalies, getBatchAnomalies, getAlerts } from './api';

const sevColor = { HIGH:'var(--red2)', MEDIUM:'var(--yellow2)', LOW:'var(--blue2)' };

export default function Anomalies() {
  const [anomalies, setAnomalies] = useState([]);
  const [batch,     setBatch]     = useState(null);
  const [alerts,    setAlerts]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [batchLoad, setBatchLoad] = useState(false);

  useEffect(() => {
    Promise.all([getAnomalies(), getAlerts()])
      .then(([a, al]) => { setAnomalies(a.data.anomalies || []); setAlerts(al.data.alerts || []); })
      .finally(() => setLoading(false));
  }, []);

  const runBatch = async () => {
    setBatchLoad(true);
    try { const r = await getBatchAnomalies(); setBatch(r.data); } catch {}
    setBatchLoad(false);
  };

  if (loading) return <div className="loading"><div className="spinner" /><span>Running anomaly detection...</span></div>;

  const high   = anomalies.filter(a => a.severity === 'HIGH').length;
  const totalLoss = anomalies.reduce((s, a) => s + a.potential_loss_inr, 0);

  const alertBg  = { CRITICAL:'alert-critical', WARNING:'alert-warning', INFO:'alert-info', SUCCESS:'alert-success' };
  const alertDot = { CRITICAL:'var(--red)', WARNING:'var(--yellow)', INFO:'var(--blue)', SUCCESS:'var(--green)' };

  return (
    <div className="page">
      <div className="kpi-grid" style={{ gridTemplateColumns:'repeat(4,1fr)', marginBottom:20 }}>
        <div className="kpi-card" style={{ '--accent-color':'var(--red)' }}>
          <div className="kpi-label">High Priority</div>
          <div className="kpi-value" style={{ color:'var(--red2)' }}>{high}</div>
          <div className="kpi-sub">Immediate action needed</div>
          <div className="kpi-ml">IsolationForest model</div>
        </div>
        <div className="kpi-card" style={{ '--accent-color':'var(--yellow)' }}>
          <div className="kpi-label">Total Anomalies</div>
          <div className="kpi-value" style={{ color:'var(--yellow2)' }}>{anomalies.length}</div>
        </div>
        <div className="kpi-card" style={{ '--accent-color':'var(--red)' }}>
          <div className="kpi-label">Potential Loss</div>
          <div className="kpi-value" style={{ color:'var(--red2)', fontSize:20 }}>₹{(totalLoss/100000).toFixed(1)}L</div>
        </div>
        <div className="kpi-card" style={{ '--accent-color':'var(--cyan2)' }}>
          <div className="kpi-label">Avg Confidence</div>
          <div className="kpi-value" style={{ color:'var(--cyan2)' }}>
            {anomalies.length ? `${(anomalies.reduce((s,a)=>s+a.confidence,0)/anomalies.length*100).toFixed(0)}%` : '—'}
          </div>
          <div className="kpi-ml">ML model confidence</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Rule anomalies */}
        <div>
          <div className="card-title" style={{ marginBottom:10 }}>🔍 AI-Detected Anomalies</div>
          {anomalies.map((a, i) => (
            <div key={i} className={`anomaly-card ${a.severity.toLowerCase()}`}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                <div className="anomaly-type">{a.type}</div>
                <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                  <span className="ml-chip">{a.ml_model}</span>
                  <span className="badge" style={{ background:`${sevColor[a.severity]}22`, color:sevColor[a.severity] }}>{a.severity}</span>
                </div>
              </div>
              <div className="anomaly-desc">{a.description}</div>
              <div className="anomaly-rec">💡 {a.ai_recommendation}</div>
              <div className="anomaly-footer">
                {a.shipment && <span>📦 {a.shipment}</span>}
                <span>🕐 {a.detected_at}</span>
                <span style={{ color:'var(--red2)' }}>⚠ Loss: ₹{Number(a.potential_loss_inr).toLocaleString('en-IN')}</span>
                {a.anomaly_score !== undefined && (
                  <span style={{ fontFamily:'var(--font-mono)', color:'var(--text3)', fontSize:10 }}>
                    score: {a.anomaly_score}
                  </span>
                )}
              </div>
            </div>
          ))}

          {/* Batch ML button */}
          <button onClick={runBatch} disabled={batchLoad} style={{ width:'100%', background:'linear-gradient(135deg,var(--red),rgba(239,68,68,0.7))', border:'none', borderRadius:'var(--radius2)', padding:'11px', color:'white', fontWeight:700, fontSize:13, cursor:'pointer', opacity:batchLoad?0.6:1, fontFamily:'var(--font-head)', marginTop:8 }}>
            {batchLoad ? '⏳ Running Isolation Forest...' : '🔍 Run Batch Anomaly Detection (20 shipments)'}
          </button>

          {batch && (
            <div className="card" style={{ marginTop:14 }}>
              <div className="card-title">🤖 Batch Detection Results</div>
              <div style={{ display:'flex', gap:16, marginBottom:12, flexWrap:'wrap' }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-head)', fontSize:22, fontWeight:800, color:'var(--text)' }}>{batch.total_checked}</div>
                  <div style={{ fontSize:11, color:'var(--text3)' }}>Checked</div>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-head)', fontSize:22, fontWeight:800, color:'var(--red2)' }}>{batch.anomalies_found}</div>
                  <div style={{ fontSize:11, color:'var(--text3)' }}>Anomalies</div>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-head)', fontSize:22, fontWeight:800, color:'var(--accent)' }}>{batch.anomaly_rate_pct}%</div>
                  <div style={{ fontSize:11, color:'var(--text3)' }}>Anomaly Rate</div>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Shipment</th><th>Value (₹)</th><th>Transit Days</th><th>Anomaly</th><th>Score</th></tr></thead>
                  <tbody>
                    {(batch.results || []).map((r, i) => (
                      <tr key={i}>
                        <td className="mono" style={{ color:r.is_anomaly?'var(--red2)':'var(--text2)' }}>{r.shipment_id}</td>
                        <td>{(r.value_inr/100000).toFixed(1)}L</td>
                        <td>{r.actual_transit_days}d</td>
                        <td>{r.is_anomaly ? <span className="badge badge-red">🚨 Yes</span> : <span className="badge badge-green">✅ Normal</span>}</td>
                        <td className="mono" style={{ fontSize:11, color:'var(--text3)' }}>{r.anomaly_score?.toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Alerts */}
        <div>
          <div className="card-title" style={{ marginBottom:10 }}>🔔 System Alerts</div>
          {alerts.map((a, i) => (
            <div key={i} className={`alert-item ${alertBg[a.type]||'alert-info'}`}>
              <div className="alert-dot" style={{ background:alertDot[a.type]||'var(--blue)' }} />
              <div style={{ flex:1 }}>
                <div className="alert-msg">{a.message}</div>
                <div className="alert-meta">
                  <span className="badge badge-gray" style={{ marginRight:5 }}>{a.module}</span>
                  {a.timestamp}
                  {!a.is_read && <span style={{ color:'var(--accent)', fontWeight:700, marginLeft:6 }}>NEW</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
