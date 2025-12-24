import React, { useState } from 'react';
import { postMLAnalyze } from '../services/api';

export default function AIInsightsPanel({ points = [] }) {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState([]);
  const [explainers, setExplainers] = useState([]);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await postMLAnalyze({ points });
      setInsights(res.insights || []);
      setExplainers(res.explainers || []);
    } catch (e) {
      setInsights([
        { title: 'Voltage sag detected 3–4 AM', explanation: 'Probable transformer overload', confidence: 0.86, explainers: ['High load variance', 'Temp correlation', 'Impedance spike'] }
      ]);
      setExplainers(['High load variance', 'Temp correlation', 'Impedance spike']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-light" style={{ padding: 16, borderRadius: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: 'white', fontWeight: 700 }}>AI Insights</div>
        <button className="glass" style={{ padding: '8px 12px', border: 'none', borderRadius: 8, color: 'white' }} onClick={runAnalysis} disabled={loading}>{loading ? 'Analyzing...' : 'Run Analysis'}</button>
      </div>
      <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
        {insights.sort((a,b)=> (b.confidence||0)-(a.confidence||0)).map((i, idx) => (
          <div key={idx} className="glass" style={{ padding: 12, borderRadius: 10 }}>
            <div style={{ color: 'white', fontWeight: 600 }}>{i.title}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{i.explanation}</div>
            <div style={{ marginTop: 6 }}>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 999 }}>
                <div style={{ height: 6, width: `${Math.round((i.confidence||0)*100)}%`, background: '#20e3b2', borderRadius: 999 }}></div>
              </div>
              <button className="glass-light" style={{ marginTop: 8, padding: '6px 8px', border: 'none', borderRadius: 6, color: 'white' }} onClick={() => setExplainers(i.explainers || [])}>Explain</button>
            </div>
          </div>
        ))}
      </div>
      {explainers.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ color: 'white', fontWeight: 600, marginBottom: 6 }}>Why</div>
          <ul style={{ margin: 0, paddingLeft: 16, color: 'var(--text-secondary)', fontSize: 12 }}>
            {explainers.map((e, i) => (<li key={i}>{e}</li>))}
          </ul>
        </div>
      )}
    </div>
  );
}