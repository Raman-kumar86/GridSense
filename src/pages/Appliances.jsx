import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div style={{
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '8px',
        padding: '10px 14px',
        color: 'white',
        fontSize: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        backdropFilter: 'blur(8px)'
      }}>
        <p style={{ margin: 0, fontWeight: '600' }}>{data.name}</p>
        <p style={{ margin: 0, color: data.color }}>{data.value} kWh ({data.percentage}%)</p>
      </div>
    );
  }
  return null;
};

const ApplianceUsageChart = () => {
  const data = [
    { name: 'HVAC', value: 45, percentage: 35, color: '#ef4444' },
    { name: 'Water Heater', value: 32, percentage: 25, color: '#f59e0b' },
    { name: 'Refrigerator', value: 26, percentage: 20, color: '#10b981' },
    { name: 'Lighting', value: 16, percentage: 12, color: '#3b82f6' },
    { name: 'Other', value: 10, percentage: 8, color: '#8b5cf6' }
  ];

  return (
    <div style={{ height: '300px', padding: '20px' }}>
      <div style={{ display: 'flex', height: '100%' }}>
        <div style={{ flex: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke={entry.color} strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div style={{ width: '150px', paddingLeft: '20px' }}>
          {data.map((entry, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                backgroundColor: entry.color,
                borderRadius: '2px',
                marginRight: '8px'
              }}></div>
              <div>
                <div style={{ color: 'white', fontSize: '12px', fontWeight: '500' }}>{entry.name}</div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>{entry.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ApplianceList = () => {
  const appliances = [
    { name: 'Central AC', status: 'Running', power: 3.2, runtime: '4h 30m', efficiency: 'Good', color: '#10b981' },
    { name: 'Water Heater', status: 'Standby', power: 0.1, runtime: '2h 15m', efficiency: 'Excellent', color: '#10b981' },
    { name: 'Refrigerator', status: 'Cycling', power: 0.8, runtime: '24h', efficiency: 'Good', color: '#f59e0b' },
    { name: 'Washing Machine', status: 'Off', power: 0, runtime: '1h 20m', efficiency: 'Fair', color: '#f59e0b' },
    { name: 'Dishwasher', status: 'Running', power: 1.8, runtime: '1h 45m', efficiency: 'Good', color: '#10b981' },
    { name: 'Dryer', status: 'Off', power: 0, runtime: '0h 30m', efficiency: 'Poor', color: '#ef4444' }
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '16px', fontWeight: '600' }}>Active Appliances</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {appliances.map((appliance, index) => (
          <div key={index} style={{
            backgroundColor: 'rgba(30, 58, 95, 0.3)',
            borderRadius: '8px',
            padding: '16px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ color: 'white', fontSize: '14px', fontWeight: '500' }}>{appliance.name}</div>
              <div style={{
                color: appliance.color,
                fontSize: '11px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                {appliance.status}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Power</div>
                <div style={{ color: 'white', fontSize: '12px', fontWeight: '500' }}>{appliance.power} kW</div>
              </div>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Runtime</div>
                <div style={{ color: 'white', fontSize: '12px', fontWeight: '500' }}>{appliance.runtime}</div>
              </div>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Efficiency</div>
                <div style={{ color: appliance.color, fontSize: '12px', fontWeight: '500' }}>{appliance.efficiency}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const EfficiencyTips = () => {
  const tips = [
    { title: 'Thermostat Optimization', description: 'Set thermostat 2°F higher in summer to save 10% on cooling costs', impact: 'High', color: '#10b981' },
    { title: 'Off-Peak Usage', description: 'Run dishwasher and washing machine during off-peak hours', impact: 'Medium', color: '#f59e0b' },
    { title: 'Regular Maintenance', description: 'Clean AC filters monthly to maintain optimal efficiency', impact: 'High', color: '#10b981' }
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '16px', fontWeight: '600' }}>Efficiency Tips</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {tips.map((tip, index) => (
          <div key={index} style={{
            backgroundColor: 'rgba(30, 58, 95, 0.3)',
            borderRadius: '8px',
            padding: '16px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div style={{ color: 'white', fontSize: '14px', fontWeight: '500', flex: 1 }}>{tip.title}</div>
              <div style={{
                color: tip.color,
                fontSize: '10px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                {tip.impact}
              </div>
            </div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', lineHeight: '1.4' }}>
              {tip.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Appliances = () => {
  return (
    <div style={{ padding: '32px', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ color: 'white', fontSize: '28px', fontWeight: '600', marginBottom: '8px' }}>Appliances</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>Monitor and optimize your appliance usage</p>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '20px',
        marginBottom: '24px'
      }}>
        <div style={{
          backgroundColor: 'rgba(30, 58, 95, 0.4)',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.05)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px',
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h2 style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: 0 }}>Energy Usage by Appliance</h2>
          </div>
          <ApplianceUsageChart />
        </div>
        
        <div style={{
          backgroundColor: 'rgba(30, 58, 95, 0.4)',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <EfficiencyTips />
        </div>
      </div>
      
      <div style={{
        backgroundColor: 'rgba(30, 58, 95, 0.4)',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <ApplianceList />
      </div>
    </div>
  );
};

export default Appliances;