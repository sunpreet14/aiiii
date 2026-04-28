import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Dashboard    from './Dashboard';
import Shipments    from './Shipments';
import Inventory    from './Inventory';
import Suppliers    from './Suppliers';
import Analytics    from './Analytics';
import MLModels     from './MLModels';
import Anomalies    from './Anomalies';
import AIAssistant  from './AIAssistant';
import Orders       from './Orders';
import DataInsights from './DataInsights';
import { getAlerts, getMLStatus } from './api';

const NAV = [
  { path: '/',            label: 'Dashboard',       icon: '⊞', section: null },
  { path: '/shipments',   label: 'Shipments',        icon: '🚚', section: 'OPERATIONS' },
  { path: '/orders',      label: 'Purchase Orders',  icon: '📋', section: null },
  { path: '/inventory',   label: 'Inventory',        icon: '📦', section: null },
  { path: '/suppliers',   label: 'Suppliers',        icon: '🏭', section: null },
  { path: '/analytics',   label: 'Analytics',        icon: '📊', section: 'AI & ML' },
  { path: '/ml-models',   label: 'ML Models',        icon: '🤖', section: null, ml: true },
  { path: '/anomalies',   label: 'Anomaly Detection',icon: '🔍', section: null, ml: true },
  { path: '/data-insights',label: 'Dataset Insights',icon: '🗂', section: null, ml: true },
  { path: '/ai',          label: 'AI Assistant',     icon: '💬', section: null },
];

const PAGE_META = {
  '/':             { title: 'Dashboard',          subtitle: 'Real-time supply chain overview — India Operations' },
  '/shipments':    { title: 'Shipments',           subtitle: 'Track active shipments with ML delay predictions' },
  '/orders':       { title: 'Purchase Orders',     subtitle: 'Procurement orders with GST & payment tracking' },
  '/inventory':    { title: 'Inventory',           subtitle: 'Warehouse stock levels with ML stockout risk' },
  '/suppliers':    { title: 'Suppliers',           subtitle: 'Supplier performance scoring with Random Forest ML' },
  '/analytics':    { title: 'Analytics & Forecast',subtitle: 'Demand forecasting · Risk analysis · Carrier performance' },
  '/ml-models':    { title: 'ML Models',           subtitle: '7 trained models: RF · GBM · IsolationForest · KMeans · Ridge' },
  '/anomalies':    { title: 'Anomaly Detection',   subtitle: 'Isolation Forest anomaly detection on live shipments' },
  '/data-insights':{ title: 'Dataset Insights',    subtitle: 'Statistics & insights from 60,000+ row training dataset' },
  '/ai':           { title: 'AI Assistant',        subtitle: 'Chat powered by rule-based + Hugging Face engine' },
};

function Sidebar({ alertCount, mlLoaded }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const now       = new Date();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>🇮🇳 SupplyAI v2</h1>
        <div className="version">v2.0.0 · ML Edition</div>
        <div className="subtitle">India Supply Chain Platform</div>
      </div>

      {NAV.map((item) => (
        <React.Fragment key={item.path}>
          {item.section && <div className="nav-section">{item.section}</div>}
          <div
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span>{item.label}</span>
            {item.ml && mlLoaded && <span className="nav-ml-tag">ML</span>}
            {item.path === '/anomalies' && alertCount > 0 &&
              <span className="nav-badge">{alertCount}</span>}
          </div>
        </React.Fragment>
      ))}

      <div className="sidebar-bottom">
        <p><span className="status-dot" />System <strong style={{ color: 'var(--green)' }}>ONLINE</strong></p>
        <p style={{ marginTop: 4, fontFamily: 'var(--font-mono)', fontSize: 10 }}>
          {mlLoaded ? '🤖 7 ML Models Active' : '⚙️ ML: Run trainer first'}
        </p>
        <p style={{ marginTop: 3, fontSize: 10 }}>
          {now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
      </div>
    </aside>
  );
}

function Topbar({ title, subtitle, alertCount, mlLoaded }) {
  const [time, setTime] = useState(new Date());
  const navigate = useNavigate();
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);

  return (
    <div className="topbar">
      <div className="topbar-left">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="topbar-right">
        <span className={`ml-status-pill`}>
          {mlLoaded ? '✓ 7 ML Models' : '⚙ ML: train first'}
        </span>
        {alertCount > 0 && (
          <span className="alert-pill" onClick={() => navigate('/anomalies')}>
            ⚠ {alertCount} Alerts
          </span>
        )}
        <span className="topbar-time">
          {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} IST
        </span>
      </div>
    </div>
  );
}

function AppInner() {
  const location  = useLocation();
  const [alertCount, setAlertCount] = useState(0);
  const [mlLoaded,   setMlLoaded]   = useState(false);
  const meta = PAGE_META[location.pathname] || { title: 'SupplyAI v2', subtitle: '' };

  useEffect(() => {
    getAlerts().then(r => setAlertCount(r.data.unread || 0)).catch(() => {});
    getMLStatus().then(r => setMlLoaded(r.data.models_loaded || false)).catch(() => {});
  }, []);

  return (
    <div className="app">
      <Sidebar alertCount={alertCount} mlLoaded={mlLoaded} />
      <div className="main">
        <Topbar title={meta.title} subtitle={meta.subtitle} alertCount={alertCount} mlLoaded={mlLoaded} />
        <Routes>
          <Route path="/"             element={<Dashboard />} />
          <Route path="/shipments"    element={<Shipments />} />
          <Route path="/orders"       element={<Orders />} />
          <Route path="/inventory"    element={<Inventory />} />
          <Route path="/suppliers"    element={<Suppliers />} />
          <Route path="/analytics"    element={<Analytics />} />
          <Route path="/ml-models"    element={<MLModels />} />
          <Route path="/anomalies"    element={<Anomalies />} />
          <Route path="/data-insights"element={<DataInsights />} />
          <Route path="/ai"           element={<AIAssistant />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return <BrowserRouter><AppInner /></BrowserRouter>;
}
