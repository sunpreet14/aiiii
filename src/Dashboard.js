import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getDashboard, getAlerts } from './api';

const COLORS = ['#3b82f6','#22c55e','#f97316','#ef4444','#a855f7','#eab308'];
const TT = { contentStyle: { background: '#141e36', border: '1px solid #1a2a45', borderRadius: 8, color: '#f1f5f9', fontSize: 12 } };

function KPICard({ label, value, sub, color, icon, mlNote }) {
  return (
    <div className="kpi-card" style={{ '--accent-color': color }}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={{ color }}>{value}</div>
      {sub    && <div className="kpi-sub">{sub}</div>}
      {mlNote && <div className="kpi-ml">{mlNote}</div>}
      <div style={{ position: 'absolute', top: 14, right: 14, fontSize: 22, opacity: 0.1 }}>{icon}</div>
    </div>
  );
}

export default function Dashboard() {
  const [data,   setData]   = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getAlerts()])
      .then(([d, a]) => { setData(d.data); setAlerts(a.data.alerts?.slice(0, 6) || []); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /><span>Loading dashboard...</span></div>;
  if (!data)   return <div className="page"><p style={{ color: 'var(--red2)' }}>⚠ Backend not reachable. Start the Python server on port 8000.</p></div>;

  const { kpis, trend, status_breakdown, top_routes } = data;
  const trendData = trend.dates.map((d, i) => ({ date: d, shipments: trend.shipments_last_7_days[i] }));
  const pieData   = Object.entries(status_breakdown).map(([name, value]) => ({ name, value }));

  const alertStyle = { CRITICAL: 'alert-critical', WARNING: 'alert-warning', INFO: 'alert-info', SUCCESS: 'alert-success' };
  const dotColor   = { CRITICAL: 'var(--red)', WARNING: 'var(--yellow)', INFO: 'var(--blue)', SUCCESS: 'var(--green)' };

  return (
    <div className="page">
      {/* KPIs */}
      <div className="kpi-grid">
        <KPICard label="Active Shipments"   value={kpis.active_shipments}  sub="Across 24 Indian cities"       color="var(--blue2)"   icon="🚚" />
        <KPICard label="On-Time Delivery"   value={`${kpis.on_time_delivery}%`} sub={`${kpis.delayed_shipments} delayed`} color="var(--green2)" icon="✅" mlNote="RF model monitoring" />
        <KPICard label="Monthly Value"      value={`₹${kpis.monthly_value_cr}Cr`} sub="This month"              color="var(--accent)"  icon="💰" />
        <KPICard label="ML Accuracy"        value={`${kpis.ml_accuracy_pct}%`}  sub="Delay prediction model"    color="var(--cyan2)"   icon="🤖" mlNote="Random Forest Classifier" />
        <KPICard label="Total Shipments"    value={kpis.total_shipments.toLocaleString()} sub="YTD"              color="var(--text2)"   icon="📦" />
        <KPICard label="Anomalies Detected" value={kpis.anomalies_detected} sub="This week (Isolation Forest)"  color="var(--red2)"    icon="🔍" mlNote="IsolationForest model" />
        <KPICard label="Inventory Turnover" value={`${kpis.inventory_turnover}x`} sub="Annual rate"             color="var(--purple2)" icon="🔄" />
        <KPICard label="AI Cost Savings"    value={`₹${kpis.cost_saved_lakhs}L`}  sub="ML-identified this month" color="var(--green2)"  icon="💡" mlNote="KMeans route optimiser" />
      </div>

      {/* Charts row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">📈 Shipment Volume — Last 7 Days</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trendData} barSize={26}>
              <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} />
              <Bar dataKey="shipments" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">🥧 Shipment Status Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={82} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...TT} />
              <Legend formatter={v => <span style={{ color: 'var(--text2)', fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Routes + Alerts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">🗺 Top Logistics Routes</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Route</th><th>Shipments</th><th>Avg Days</th><th>Delay %</th></tr></thead>
              <tbody>
                {top_routes.map((r, i) => (
                  <tr key={i}>
                    <td className="fw-bold" style={{ color: 'var(--text)' }}>{r.route}</td>
                    <td><span className="badge badge-blue">{r.shipments}</span></td>
                    <td>{r.avg_days}d</td>
                    <td>
                      <span className={`badge ${r.delay_pct > 15 ? 'badge-red' : r.delay_pct > 8 ? 'badge-yellow' : 'badge-green'}`}>
                        {r.delay_pct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">🔔 Recent Alerts</div>
          {alerts.map((a, i) => (
            <div key={i} className={`alert-item ${alertStyle[a.type] || 'alert-info'}`}>
              <div className="alert-dot" style={{ background: dotColor[a.type] || 'var(--blue)' }} />
              <div>
                <div className="alert-msg">{a.message}</div>
                <div className="alert-meta">
                  <span className="badge badge-gray" style={{ marginRight: 5 }}>{a.module}</span>
                  {a.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
