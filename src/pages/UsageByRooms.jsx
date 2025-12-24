import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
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
        <p style={{ margin: 0, fontWeight: '600' }}>{label}</p>
        <p style={{ margin: 0, color: '#10b981' }}>Usage: {payload[0].value} kWh</p>
      </div>
    );
  }
  return null;
};

const RoomUsageChart = () => {
  const data = [
    { name: 'Living Room', usage: 125, cost: 15 },
    { name: 'Kitchen', usage: 98, cost: 12 },
    { name: 'Bedroom 1', usage: 45, cost: 5.5 },
    { name: 'Bedroom 2', usage: 38, cost: 4.6 },
    { name: 'Bathroom', usage: 32, cost: 3.9 },
    { name: 'Home Office', usage: 67, cost: 8.2 }
  ];

  return (
    <div style={{ height: '300px', padding: '20px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: '12px' }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: '12px' }}
            tickFormatter={(value) => `${value} kWh`}
          />
          <Bar 
            dataKey="usage" 
            fill="#10b981" 
            radius={[4, 4, 0, 0]}
          />
          <Tooltip content={<CustomTooltip />} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const RoomCards = () => {
  const rooms = [
    { 
      name: 'Living Room', 
      usage: 125, 
      cost: 15, 
      devices: 8, 
      mainDevices: ['TV', 'AC', 'Lights'], 
      color: '#ef4444',
      efficiency: 'Fair'
    },
    { 
      name: 'Kitchen', 
      usage: 98, 
      cost: 12, 
      devices: 12, 
      mainDevices: ['Refrigerator', 'Microwave', 'Dishwasher'], 
      color: '#f59e0b',
      efficiency: 'Good'
    },
    { 
      name: 'Home Office', 
      usage: 67, 
      cost: 8.2, 
      devices: 6, 
      mainDevices: ['Computer', 'Monitor', 'Printer'], 
      color: '#10b981',
      efficiency: 'Excellent'
    },
    { 
      name: 'Bedroom 1', 
      usage: 45, 
      cost: 5.5, 
      devices: 5, 
      mainDevices: ['AC', 'Lights', 'Charger'], 
      color: '#3b82f6',
      efficiency: 'Good'
    }
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '20px', fontWeight: '600' }}>Room Details</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
        {rooms.map((room, index) => (
          <div key={index} style={{
            backgroundColor: 'rgba(30, 58, 95, 0.3)',
            borderRadius: '8px',
            padding: '16px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ color: 'white', fontSize: '14px', fontWeight: '600' }}>{room.name}</div>
              <div style={{
                color: room.color,
                fontSize: '10px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                {room.efficiency}
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Usage</div>
                <div style={{ color: 'white', fontSize: '16px', fontWeight: '600' }}>{room.usage} kWh</div>
              </div>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Cost</div>
                <div style={{ color: 'white', fontSize: '16px', fontWeight: '600' }}>₹{room.cost}</div>
              </div>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Devices</div>
                <div style={{ color: 'white', fontSize: '14px', fontWeight: '500' }}>{room.devices}</div>
              </div>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Avg/Day</div>
                <div style={{ color: 'white', fontSize: '14px', fontWeight: '500' }}>{Math.round(room.usage/30)} kWh</div>
              </div>
            </div>
            
            <div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px', marginBottom: '4px' }}>Main Devices</div>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {room.mainDevices.map((device, deviceIndex) => (
                  <div key={deviceIndex} style={{
                    color: 'rgba(255,255,255,0.8)',
                    fontSize: '10px',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    padding: '2px 6px',
                    borderRadius: '3px'
                  }}>
                    {device}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const UsageInsights = () => {
  const insights = [
    { title: 'Peak Usage Time', description: 'Living room usage peaks between 6-10 PM', icon: '🕕', color: '#ef4444' },
    { title: 'Energy Saving Tip', description: 'Turn off lights in unoccupied rooms to save 15% energy', icon: '💡', color: '#10b981' },
    { title: 'Efficiency Alert', description: 'Kitchen efficiency can be improved by 20%', icon: '⚠️', color: '#f59e0b' }
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '16px', fontWeight: '600' }}>Usage Insights</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {insights.map((insight, index) => (
          <div key={index} style={{
            backgroundColor: 'rgba(30, 58, 95, 0.3)',
            borderRadius: '8px',
            padding: '16px',
            border: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px'
          }}>
            <div style={{ fontSize: '20px' }}>{insight.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: 'white', fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                {insight.title}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', lineHeight: '1.4' }}>
                {insight.description}
              </div>
            </div>
            <div style={{
              color: insight.color,
              fontSize: '10px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              padding: '2px 6px',
              borderRadius: '4px',
              alignSelf: 'flex-start'
            }}>
              {index === 0 ? 'Alert' : index === 1 ? 'Tip' : 'Warning'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const UsageByRooms = () => {
  return (
    <div style={{ padding: '32px', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ color: 'white', fontSize: '28px', fontWeight: '600', marginBottom: '8px' }}>Usage by Rooms</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>Track energy consumption across different rooms</p>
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
            <h2 style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: 0 }}>Room Energy Usage</h2>
          </div>
          <RoomUsageChart />
        </div>
        
        <div style={{
          backgroundColor: 'rgba(30, 58, 95, 0.4)',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <UsageInsights />
        </div>
      </div>
      
      <div style={{
        backgroundColor: 'rgba(30, 58, 95, 0.4)',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <RoomCards />
      </div>
    </div>
  );
};

export default UsageByRooms;