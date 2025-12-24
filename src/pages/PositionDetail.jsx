import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getTelemetry } from '../services/api';
import AIInsightsPanel from '../components/AIInsightsPanel.jsx';
import ReportGenerator from '../components/ReportGenerator.jsx';

export default function PositionDetail() {
  const { id } = useParams();
  const [points, setPoints] = useState([]);

  useEffect(() => {
    getTelemetry(id).then((res)=> setPoints(res.points||[])).catch(()=> setPoints([]));
  }, [id]);

  return (
    <div style={{ padding: '32px', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ color: 'white', fontSize: 24, fontWeight: 700 }}>Position {id}</h1>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <AIInsightsPanel points={points} />
        <ReportGenerator />
      </div>
    </div>
  );
}