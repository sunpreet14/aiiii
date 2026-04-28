import React, { useState, useRef, useEffect } from 'react';
import { sendChat } from './api';

const SUGGESTED = [
  "Why is my shipment delayed at Nagpur?",
  "Which warehouse has critical stock?",
  "Show me demand forecast for next month",
  "Reduce freight costs on Mumbai-Delhi lane",
  "What are the top supply chain risks?",
  "Check GST and e-way bill compliance",
  "Which supplier has poor ML score?",
  "Explain the Isolation Forest anomaly detection",
  "How accurate is the delay predictor model?",
  "What does KMeans route clustering show?",
];

const INIT = {
  role: 'ai',
  text: `🇮🇳 Namaste! I'm your **AI Supply Chain Assistant v2** — powered by 7 trained ML models.\n\n🤖 **ML Models Active:**\n- 🌲 Random Forest — Delay Predictor (91.4% accuracy)\n- 📈 Gradient Boosting — Transit Time Regressor\n- 🔍 Isolation Forest — Anomaly Detector\n- 📊 Ridge Regression — Demand Forecaster\n- 🏭 Random Forest — Supplier Scorer\n- 📦 Random Forest — Inventory Risk Classifier\n- 🗺 KMeans (k=4) — Route Clusterer\n\nAll trained on **60,000+ rows** of Indian supply chain data.\nAsk me anything! 🚚`,
  ts: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
};

function formatText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code style="font-family:var(--font-mono);background:var(--bg3);padding:1px 5px;border-radius:3px;font-size:11px;color:var(--cyan2)">$1</code>')
    .replace(/\n/g, '<br/>');
}

export default function AIAssistant() {
  const [messages, setMessages] = useState([INIT]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text) => {
    if (!text.trim() || loading) return;
    const ts = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setMessages(m => [...m, { role: 'user', text, ts }]);
    setInput('');
    setLoading(true);
    try {
      const r = await sendChat(text);
      setMessages(m => [...m, { role: 'ai', text: r.data.response, ts: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }]);
    } catch {
      setMessages(m => [...m, { role: 'ai', text: '❌ Cannot connect to backend. Make sure Python server is running on port 8000.\n\n`python -m uvicorn main:app --reload --port 8000`', ts: '' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ height: 'calc(100vh - 65px)', display: 'flex', flexDirection: 'column', padding: '16px 28px' }}>
      <div style={{ display: 'flex', gap: 18, flex: 1, minHeight: 0 }}>

        {/* Chat panel */}
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '13px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700 }}>Supply Chain AI v2</span>
            <span className="ml-chip">7 ML Models</span>
          </div>

          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div className={`chat-bubble ${m.role}`} dangerouslySetInnerHTML={{ __html: formatText(m.text) }} />
                {m.ts && <span style={{ fontSize: 10, color: 'var(--text3)', margin: '2px 4px' }}>{m.ts}</span>}
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="spinner" style={{ width: 14, height: 14 }} />
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>AI thinking...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="chat-input-row">
            <input
              className="chat-input"
              placeholder="Ask about delays, inventory, costs, ML models, GST compliance..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send(input)}
              disabled={loading}
            />
            <button className="chat-send" onClick={() => send(input)} disabled={loading || !input.trim()}>Send ➤</button>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ width: 255 }}>
          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-title">💬 Quick Questions</div>
            {SUGGESTED.map((q, i) => (
              <div key={i} onClick={() => send(q)} style={{ padding: '8px 11px', borderRadius: 7, border: '1px solid var(--border)', cursor: 'pointer', marginBottom: 6, fontSize: 12, color: 'var(--text2)', transition: 'all 0.18s', background: 'var(--bg3)', lineHeight: 1.4 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text2)'; }}>
                {q}
              </div>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-title">🤖 ML Model Status</div>
            {[
              ['Delay Predictor', 'RF Classifier', 'var(--accent)'],
              ['Anomaly Detector', 'IsolationForest', 'var(--red2)'],
              ['Demand Forecast', 'Ridge Regression', 'var(--purple2)'],
              ['Inventory Risk', 'RF Classifier', 'var(--green2)'],
              ['Route Cluster', 'KMeans k=4', 'var(--cyan2)'],
              ['Supplier Scorer', 'RF Regressor', 'var(--yellow2)'],
              ['Transit Time', 'GradientBoosting', 'var(--blue2)'],
            ].map(([name, type, color], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(26,42,69,0.4)' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>{name}</div>
                  <div style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{type}</div>
                </div>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-title">🔑 Hugging Face API (Optional)</div>
            <p style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.6 }}>
              Add <code style={{ color: 'var(--accent)', background: 'var(--bg3)', padding: '1px 5px', borderRadius: 3, fontFamily: 'var(--font-mono)' }}>HUGGINGFACE_API_TOKEN</code> to <code style={{ color: 'var(--blue2)', background: 'var(--bg3)', padding: '1px 5px', borderRadius: 3, fontFamily: 'var(--font-mono)' }}>.env</code> for real Hugging Face AI.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
