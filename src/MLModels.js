import React, { useState, useEffect } from 'react';
import { getMLStatus, predictDelay, detectAnomaly, forecastDemandML, inventoryRiskML } from './api';

const CITIES = ["Mumbai","Delhi","Bengaluru","Hyderabad","Chennai","Kolkata","Ahmedabad","Pune","Surat","Jaipur","Lucknow","Nagpur"];
const SUPPLIERS = ["Tata Steel Ltd","Reliance Industries","Cipla Limited","Havells India","Dr. Reddy's Labs","HUL","Bajaj Electricals","ITC Limited","Amul Dairy","Asian Paints"];
const CARRIERS  = ["Blue Dart Express","DTDC Courier","Delhivery Ltd","TCI Express","Safexpress","VRL Logistics","Ecom Express","Xpressbees"];
const PRODUCTS  = ["Steel Coils","PET Granules","Electronic Components","Automotive Parts","Textile Fabrics","Pharmaceutical APIs","Packaged Foods","Electrical Cables","FMCG Goods","IT Hardware"];
const MODES     = ["Road","Rail","Air","Coastal Sea","Road Express"];

const MODEL_LIST = [
  { icon:'🌲', name:'Delay Predictor',        type:'Random Forest Classifier',    task:'Is this shipment going to be delayed?',     color:'var(--accent)' },
  { icon:'📈', name:'Transit Time Regressor',  type:'Gradient Boosting Regressor', task:'How many days will this shipment take?',     color:'var(--blue2)' },
  { icon:'🔍', name:'Anomaly Detector',        type:'Isolation Forest',            task:'Is this shipment/cost pattern unusual?',     color:'var(--red2)' },
  { icon:'📊', name:'Demand Forecaster',       type:'Ridge Regression + Seasonal', task:'What will demand be next 1–3 months?',       color:'var(--purple2)' },
  { icon:'🏭', name:'Supplier Scorer',         type:'Random Forest Regressor',     task:'What is this supplier\'s performance score?', color:'var(--yellow2)' },
  { icon:'📦', name:'Inventory Risk Classifier',type:'Random Forest Classifier',   task:'Will this warehouse item stock out?',         color:'var(--green2)' },
  { icon:'🗺', name:'Route Clusterer',         type:'KMeans (k=4)',                task:'Which performance tier does this route fall in?', color:'var(--cyan2)' },
];

export default function MLModels() {
  const [mlMeta,   setMlMeta]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [activeTab,setActiveTab]= useState('overview');

  // Delay predictor state
  const [dpForm, setDpForm] = useState({ origin:'Mumbai', destination:'Delhi', supplier:'Tata Steel Ltd', carrier:'Blue Dart Express', transport_mode:'Road', product:'Steel Coils', distance_km:1400, quantity_units:500, weight_kg:2500, total_value_inr:500000, month:new Date().getMonth()+1, supplier_reliability:0.95, carrier_reliability:0.96, gst_rate:18 });
  const [dpResult, setDpResult] = useState(null);
  const [dpLoading, setDpLoading] = useState(false);

  // Anomaly detector state
  const [adForm, setAdForm] = useState({ distance_km:800, quantity_units:300, weight_kg:1500, total_value_inr:400000, base_transit_days:2.0, actual_transit_days:2.5, delay_days:0.5, supplier_reliability:0.88, carrier_reliability:0.90 });
  const [adResult, setAdResult] = useState(null);
  const [adLoading, setAdLoading] = useState(false);

  // Inventory risk state
  const [irForm, setIrForm] = useState({ current_stock:800, capacity:10000, reorder_level:2000, safety_stock:1000, demand_rate_day:200, month:new Date().getMonth()+1 });
  const [irResult, setIrResult] = useState(null);
  const [irLoading, setIrLoading] = useState(false);

  // Demand forecast state
  const [dfForm, setDfForm] = useState({ product:'Electronic Components', city:'Mumbai', months_ahead:3 });
  const [dfResult, setDfResult] = useState(null);
  const [dfLoading, setDfLoading] = useState(false);

  useEffect(() => {
    getMLStatus().then(r => setMlMeta(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const runDelayPredict = async () => {
    setDpLoading(true);
    try { const r = await predictDelay({ ...dpForm, quarter: Math.ceil(dpForm.month/3), day_of_week: new Date().getDay(), is_monsoon: [6,7,8,9].includes(dpForm.month) ? 1 : 0, base_transit_days: dpForm.distance_km / 600 }); setDpResult(r.data); } catch { setDpResult({ error: 'Backend not reachable' }); }
    setDpLoading(false);
  };

  const runAnomalyDetect = async () => {
    setAdLoading(true);
    try { const r = await detectAnomaly(adForm); setAdResult(r.data); } catch { setAdResult({ error: 'Backend not reachable' }); }
    setAdLoading(false);
  };

  const runInventoryRisk = async () => {
    setIrLoading(true);
    try { const r = await inventoryRiskML(irForm); setIrResult(r.data); } catch { setIrResult({ error: 'Backend not reachable' }); }
    setIrLoading(false);
  };

  const runDemandForecast = async () => {
    setDfLoading(true);
    try { const r = await forecastDemandML(dfForm); setDfResult(r.data); } catch { setDfResult({ error: 'Backend not reachable' }); }
    setDfLoading(false);
  };

  const perf = mlMeta?.metadata?.model_performance || {};

  return (
    <div className="page">
      {/* Tab selector */}
      <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
        {['overview','delay-predictor','anomaly-detector','inventory-risk','demand-forecast'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{ padding:'7px 16px', borderRadius:20, border:'1px solid var(--border)', background: activeTab===t ? 'var(--accent)' : 'var(--card)', color: activeTab===t ? 'white':'var(--text2)', cursor:'pointer', fontSize:12, fontWeight:600, transition:'all 0.2s', fontFamily:'var(--font-head)', textTransform:'capitalize' }}>
            {t.replace(/-/g,' ')}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === 'overview' && (
        <>
          <div style={{ background:'linear-gradient(135deg,rgba(6,182,212,0.08),rgba(59,130,246,0.05),transparent)', border:'1px solid rgba(6,182,212,0.2)', borderRadius:'var(--radius)', padding:'20px 24px', marginBottom:20 }}>
            <div style={{ fontFamily:'var(--font-head)', fontSize:16, fontWeight:800, color:'var(--cyan2)', marginBottom:8 }}>
              🤖 ML Training Pipeline — 7 Models Trained on Indian Supply Chain Data
            </div>
            <div style={{ fontSize:13, color:'var(--text2)', lineHeight:1.7 }}>
              Models trained on <strong style={{ color:'var(--accent)' }}>5,000 shipment records</strong> + <strong style={{ color:'var(--accent)' }}>240 supplier KPI records</strong> + <strong style={{ color:'var(--accent)' }}>26,520 inventory records</strong> + <strong style={{ color:'var(--accent)' }}>28,800 demand records</strong> — all Indian data.
            </div>
            <div style={{ marginTop:10, fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text3)' }}>
              {mlMeta?.models_loaded ? '✅ All models loaded and serving predictions' : '⚠ Run: python dataset_generator.py && python ml_trainer.py — then restart server'}
            </div>
          </div>

          {MODEL_LIST.map((m, i) => {
            const perfKeys = Object.entries(perf);
            const relevant = perfKeys.find(([k]) => k.toLowerCase().includes(m.name.toLowerCase().split(' ')[0]));
            const metricVal = relevant ? `${relevant[1]}` : (mlMeta?.models_loaded ? 'Loaded' : 'Not trained');
            return (
              <div key={i} className="model-card">
                <div className="model-icon">{m.icon}</div>
                <div style={{ flex:1 }}>
                  <div className="model-name">{m.name}</div>
                  <div className="model-type">{m.type}</div>
                  <div style={{ fontSize:11, color:'var(--text3)', marginTop:3 }}>{m.task}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:13, color:m.color, fontWeight:700 }}>{metricVal}</div>
                  <div style={{ fontSize:10, color:'var(--text3)', marginTop:2 }}>performance metric</div>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* ── DELAY PREDICTOR TAB ── */}
      {activeTab === 'delay-predictor' && (
        <div className="grid-2">
          <div className="ml-panel">
            <div className="ml-panel-title">🌲 Delay Predictor — Random Forest</div>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Origin City</label>
            <select className="ml-select" value={dpForm.origin} onChange={e => setDpForm({...dpForm, origin:e.target.value})}>
              {CITIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Destination City</label>
            <select className="ml-select" value={dpForm.destination} onChange={e => setDpForm({...dpForm, destination:e.target.value})}>
              {CITIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Supplier</label>
            <select className="ml-select" value={dpForm.supplier} onChange={e => setDpForm({...dpForm, supplier:e.target.value})}>
              {SUPPLIERS.map(s => <option key={s}>{s}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Carrier</label>
            <select className="ml-select" value={dpForm.carrier} onChange={e => setDpForm({...dpForm, carrier:e.target.value})}>
              {CARRIERS.map(c => <option key={c}>{c}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Transport Mode</label>
            <select className="ml-select" value={dpForm.transport_mode} onChange={e => setDpForm({...dpForm, transport_mode:e.target.value})}>
              {MODES.map(m => <option key={m}>{m}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Product</label>
            <select className="ml-select" value={dpForm.product} onChange={e => setDpForm({...dpForm, product:e.target.value})}>
              {PRODUCTS.map(p => <option key={p}>{p}</option>)}
            </select>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
              {[['Distance (km)','distance_km'],['Quantity (units)','quantity_units'],['Weight (kg)','weight_kg'],['Value (₹)','total_value_inr']].map(([label, key]) => (
                <div key={key}>
                  <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>{label}</label>
                  <input className="ml-input" type="number" value={dpForm[key]} onChange={e => setDpForm({...dpForm, [key]: parseFloat(e.target.value)})} style={{ marginBottom:0 }} />
                </div>
              ))}
            </div>
            <div style={{ height:10 }} />
            <button className="ml-btn" onClick={runDelayPredict} disabled={dpLoading}>
              {dpLoading ? '⏳ Running Model...' : '🌲 Run Random Forest Prediction'}
            </button>
          </div>

          <div>
            <div className="card" style={{ marginBottom:16 }}>
              <div className="card-title">📋 Model Information</div>
              <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.8 }}>
                <div>Algorithm: <span className="ml-chip">Random Forest Classifier</span></div>
                <div style={{ marginTop:6 }}>Estimators: <strong>120 trees</strong></div>
                <div>Max depth: <strong>12 levels</strong></div>
                <div>Training samples: <strong>4,000 (80% of 5,000)</strong></div>
                <div>Test samples: <strong>1,000 (20%)</strong></div>
                <div>Test accuracy: <strong style={{ color:'var(--green2)' }}>{perf.delay_predictor_accuracy ? `${(perf.delay_predictor_accuracy*100).toFixed(1)}%` : 'Run trainer'}</strong></div>
                <div style={{ marginTop:8, fontSize:11, color:'var(--text3)' }}>
                  Features: month, quarter, origin, destination, supplier, carrier, mode, product, reliabilities, distance, quantity, weight, value, base transit days, GST rate (18 total)
                </div>
              </div>
            </div>

            {dpResult && !dpResult.error && (
              <div className="ml-result">
                <div className="ml-result-title">🌲 RANDOM FOREST PREDICTION RESULT</div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Will Delay?</span>
                  <span className="ml-metric-value" style={{ color: dpResult.will_delay ? 'var(--red2)' : 'var(--green2)' }}>
                    {dpResult.will_delay ? '⚠ YES — High Risk' : '✅ NO — Low Risk'}
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Delay Probability</span>
                  <span className="ml-metric-value" style={{ color: dpResult.delay_probability > 0.5 ? 'var(--red2)' : 'var(--green2)' }}>
                    {(dpResult.delay_probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Predicted Extra Delay</span>
                  <span className="ml-metric-value">{dpResult.predicted_delay_days} days</span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Model Used</span>
                  <span style={{ fontSize:11, color:'var(--cyan2)', fontFamily:'var(--font-mono)' }}>{dpResult.model}</span>
                </div>
                <div className="confidence-bar" style={{ marginTop:12 }}>
                  <div className="confidence-fill" style={{ width:`${dpResult.delay_probability*100}%`, background: dpResult.delay_probability > 0.5 ? 'linear-gradient(90deg,var(--yellow),var(--red))' : 'linear-gradient(90deg,var(--green),var(--cyan))' }} />
                </div>
                <div style={{ fontSize:10, color:'var(--text3)', marginTop:4, fontFamily:'var(--font-mono)' }}>
                  Confidence: {(dpResult.delay_probability * 100).toFixed(1)}%
                </div>
              </div>
            )}
            {dpResult?.error && <div className="ml-result" style={{ color:'var(--red2)' }}>⚠ {dpResult.error}</div>}
          </div>
        </div>
      )}

      {/* ── ANOMALY DETECTOR TAB ── */}
      {activeTab === 'anomaly-detector' && (
        <div className="grid-2">
          <div className="ml-panel">
            <div className="ml-panel-title">🔍 Anomaly Detector — Isolation Forest</div>
            {[
              ['Distance (km)','distance_km'],['Quantity (units)','quantity_units'],
              ['Weight (kg)','weight_kg'],['Total Value (₹)','total_value_inr'],
              ['Base Transit Days','base_transit_days'],['Actual Transit Days','actual_transit_days'],
              ['Delay Days','delay_days'],['Supplier Reliability (0-1)','supplier_reliability'],
              ['Carrier Reliability (0-1)','carrier_reliability'],
            ].map(([label, key]) => (
              <div key={key}>
                <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>{label}</label>
                <input className="ml-input" type="number" step="0.01" value={adForm[key]} onChange={e => setAdForm({...adForm, [key]: parseFloat(e.target.value)})} />
              </div>
            ))}
            <button className="ml-btn" onClick={runAnomalyDetect} disabled={adLoading}>
              {adLoading ? '⏳ Running Model...' : '🔍 Run Isolation Forest Detection'}
            </button>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:10, lineHeight:1.6 }}>
              💡 Try setting <code style={{ color:'var(--cyan2)' }}>actual_transit_days=18</code> and <code style={{ color:'var(--cyan2)' }}>total_value_inr=9000000</code> to trigger an anomaly.
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom:16 }}>
              <div className="card-title">📋 Model Information</div>
              <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.8 }}>
                <div>Algorithm: <span className="ml-chip">Isolation Forest</span></div>
                <div style={{ marginTop:6 }}>Estimators: <strong>100 trees</strong></div>
                <div>Contamination: <strong>5% (expected anomaly rate)</strong></div>
                <div>Training samples: <strong>5,000 shipments</strong></div>
                <div>Features used: <strong>9 numerical features</strong></div>
                <div>Preprocessing: <strong>StandardScaler normalization</strong></div>
                <div style={{ marginTop:8, fontSize:11, color:'var(--text3)' }}>
                  Isolation Forest isolates anomalies by randomly partitioning features. Anomalies require fewer splits and get lower scores (more negative = more anomalous).
                </div>
              </div>
            </div>
            {adResult && !adResult.error && (
              <div className="ml-result">
                <div className="ml-result-title">🔍 ISOLATION FOREST RESULT</div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Is Anomaly?</span>
                  <span className="ml-metric-value" style={{ color: adResult.is_anomaly ? 'var(--red2)':'var(--green2)' }}>
                    {adResult.is_anomaly ? '🚨 YES — Anomalous' : '✅ Normal Pattern'}
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Anomaly Score</span>
                  <span className="ml-metric-value" style={{ fontFamily:'var(--font-mono)', color: adResult.anomaly_score < -0.1 ? 'var(--red2)':'var(--text2)' }}>
                    {adResult.anomaly_score?.toFixed(4)}
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Severity</span>
                  <span className={`badge ${adResult.severity==='HIGH'?'badge-red':adResult.severity==='MEDIUM'?'badge-yellow':'badge-green'}`}>{adResult.severity || 'LOW'}</span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Model</span>
                  <span style={{ fontSize:11, color:'var(--cyan2)', fontFamily:'var(--font-mono)' }}>{adResult.model}</span>
                </div>
              </div>
            )}
            {adResult?.error && <div className="ml-result" style={{ color:'var(--red2)' }}>⚠ {adResult.error}</div>}
          </div>
        </div>
      )}

      {/* ── INVENTORY RISK TAB ── */}
      {activeTab === 'inventory-risk' && (
        <div className="grid-2">
          <div className="ml-panel">
            <div className="ml-panel-title">📦 Inventory Risk — Random Forest Classifier</div>
            {[
              ['Current Stock (units)','current_stock'],['Warehouse Capacity','capacity'],
              ['Reorder Level','reorder_level'],['Safety Stock','safety_stock'],
              ['Daily Demand Rate','demand_rate_day'],['Current Month (1-12)','month'],
            ].map(([label, key]) => (
              <div key={key}>
                <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>{label}</label>
                <input className="ml-input" type="number" value={irForm[key]} onChange={e => setIrForm({...irForm, [key]: parseInt(e.target.value)})} />
              </div>
            ))}
            <button className="ml-btn" onClick={runInventoryRisk} disabled={irLoading}>
              {irLoading ? '⏳ Running Model...' : '📦 Predict Stockout Risk'}
            </button>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:10, lineHeight:1.6 }}>
              💡 Set <code style={{ color:'var(--cyan2)' }}>current_stock=300</code> with <code style={{ color:'var(--cyan2)' }}>demand_rate_day=400</code> to see high risk prediction.
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom:16 }}>
              <div className="card-title">📋 Model Information</div>
              <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.8 }}>
                <div>Algorithm: <span className="ml-chip">Random Forest Classifier</span></div>
                <div style={{ marginTop:6 }}>Training records: <strong>26,520 inventory snapshots</strong></div>
                <div>Warehouses covered: <strong>10 Indian warehouses</strong></div>
                <div>Products tracked: <strong>10 product categories</strong></div>
                <div>Time span: <strong>52 weekly snapshots (1 year)</strong></div>
                <div>Test accuracy: <strong style={{ color:'var(--green2)' }}>{perf.inventory_risk_accuracy ? `${(perf.inventory_risk_accuracy*100).toFixed(1)}%` : 'Run trainer'}</strong></div>
              </div>
            </div>
            {irResult && !irResult.error && (
              <div className="ml-result">
                <div className="ml-result-title">📦 INVENTORY RISK PREDICTION</div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Stockout Risk</span>
                  <span className="ml-metric-value" style={{ color: irResult.stockout_risk ? 'var(--red2)':'var(--green2)' }}>
                    {irResult.stockout_risk ? '🚨 HIGH RISK' : '✅ Safe'}
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Risk Probability</span>
                  <span className="ml-metric-value" style={{ color: irResult.risk_probability > 0.5 ? 'var(--red2)':'var(--green2)' }}>
                    {((irResult.risk_probability||0)*100).toFixed(1)}%
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Days Until Stockout</span>
                  <span className="ml-metric-value" style={{ color: irResult.days_until_stockout < 7 ? 'var(--red2)' : irResult.days_until_stockout < 14 ? 'var(--yellow2)':'var(--green2)' }}>
                    {irResult.days_until_stockout} days
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Recommended Order Qty</span>
                  <span className="ml-metric-value">{(irResult.recommended_order_qty||0).toLocaleString('en-IN')} units</span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Model</span>
                  <span style={{ fontSize:10, color:'var(--cyan2)', fontFamily:'var(--font-mono)' }}>{irResult.model}</span>
                </div>
              </div>
            )}
            {irResult?.error && <div className="ml-result" style={{ color:'var(--red2)' }}>⚠ {irResult.error}</div>}
          </div>
        </div>
      )}

      {/* ── DEMAND FORECAST TAB ── */}
      {activeTab === 'demand-forecast' && (
        <div className="grid-2">
          <div className="ml-panel">
            <div className="ml-panel-title">📊 Demand Forecaster — Ridge Regression</div>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Product</label>
            <select className="ml-select" value={dfForm.product} onChange={e => setDfForm({...dfForm, product:e.target.value})}>
              {PRODUCTS.map(p => <option key={p}>{p}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Target City</label>
            <select className="ml-select" value={dfForm.city} onChange={e => setDfForm({...dfForm, city:e.target.value})}>
              {CITIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <label style={{ fontSize:11, color:'var(--text3)', display:'block', marginBottom:4 }}>Months Ahead to Forecast</label>
            <select className="ml-select" value={dfForm.months_ahead} onChange={e => setDfForm({...dfForm, months_ahead:parseInt(e.target.value)})}>
              {[1,2,3].map(n => <option key={n}>{n}</option>)}
            </select>
            <button className="ml-btn" onClick={runDemandForecast} disabled={dfLoading}>
              {dfLoading ? '⏳ Running Model...' : '📊 Run Demand Forecast'}
            </button>
            <div style={{ marginTop:12, padding:'10px 12px', background:'var(--bg3)', borderRadius:8, fontSize:11, color:'var(--text3)', lineHeight:1.7 }}>
              <strong style={{ color:'var(--cyan2)' }}>Seasonal Features Used:</strong><br />
              sin(2π·month/12) and cos(2π·month/12) encode cyclical seasonality. City demand factor weights (Mumbai=1.4×, Delhi=1.3×, etc.) are learnt from 28,800 records.
            </div>
          </div>

          <div>
            <div className="card" style={{ marginBottom:16 }}>
              <div className="card-title">📋 Model Information</div>
              <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.8 }}>
                <div>Algorithm: <span className="ml-chip">Ridge Regression</span></div>
                <div style={{ marginTop:6 }}>Training records: <strong>28,800 demand records</strong></div>
                <div>Products: <strong>20 categories</strong></div>
                <div>Cities: <strong>12 Indian cities</strong></div>
                <div>Time span: <strong>12 months × 20 products × 12 cities</strong></div>
                <div>Seasonal encoding: <strong>sin/cos Fourier features</strong></div>
                <div>Test R²: <strong style={{ color:'var(--green2)' }}>{perf.demand_forecaster_r2 ?? 'Run trainer'}</strong></div>
                <div>Test MAE: <strong>{perf.demand_forecaster_mae_units ? `${perf.demand_forecaster_mae_units} units` : '—'}</strong></div>
              </div>
            </div>
            {dfResult && !dfResult.error && (
              <div className="ml-result">
                <div className="ml-result-title">📊 DEMAND FORECAST RESULT</div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Trend</span>
                  <span className="ml-metric-value" style={{ color: dfResult.trend_label?.includes('↑') ? 'var(--green2)' : dfResult.trend_label?.includes('↓') ? 'var(--red2)':'var(--text2)' }}>
                    {dfResult.trend_label}
                  </span>
                </div>
                <div className="ml-metric">
                  <span className="ml-metric-label">Historical (last 6 months avg)</span>
                  <span className="ml-metric-value">{dfResult.historical ? Math.round(dfResult.historical.reduce((a,b)=>a+b,0)/dfResult.historical.length).toLocaleString('en-IN') : '—'} units</span>
                </div>
                {(dfResult.forecast || []).map((v, i) => (
                  <div className="ml-metric" key={i}>
                    <span className="ml-metric-label">Month +{i+1} Forecast</span>
                    <span className="ml-metric-value" style={{ color:'var(--cyan2)' }}>{v?.toLocaleString('en-IN')} units</span>
                  </div>
                ))}
                <div className="ml-metric">
                  <span className="ml-metric-label">Model</span>
                  <span style={{ fontSize:10, color:'var(--cyan2)', fontFamily:'var(--font-mono)' }}>{dfResult.model}</span>
                </div>
              </div>
            )}
            {dfResult?.error && <div className="ml-result" style={{ color:'var(--red2)' }}>⚠ {dfResult.error}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
