import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: "8px",
          padding: "10px 14px",
          color: "white",
          fontSize: "12px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          backdropFilter: "blur(8px)",
        }}
      >
        <p style={{ margin: 0, fontWeight: "600" }}>{label}</p>
        <p style={{ margin: 0, color: payload[0].color }}>
          CO₂: {payload[0].value} kg
        </p>
      </div>
    );
  }
  return null;
};

const PieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: "8px",
          padding: "10px 14px",
          color: "white",
          fontSize: "12px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          backdropFilter: "blur(8px)",
        }}
      >
        <p style={{ margin: 0, fontWeight: "600" }}>{data.name}</p>
        <p style={{ margin: 0 }}>
          {data.value} kg CO₂ ({data.percentage}%)
        </p>
      </div>
    );
  }
  return null;
};

const EmissionsTrend = () => {
  const data = [
    { name: "Jan", co2: 28.5 },
    { name: "Feb", co2: 26.2 },
    { name: "Mar", co2: 24.8 },
    { name: "Apr", co2: 22.1 },
    { name: "May", co2: 19.7 },
    { name: "Jun", co2: 18.3 },
  ];

  return (
    <div style={{ height: "250px", padding: "20px" }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.8)", fontSize: "12px" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.8)", fontSize: "12px" }}
            tickFormatter={(value) => `${value} kg`}
          />
          <Line
            type="monotone"
            dataKey="co2"
            stroke="#ef4444"
            strokeWidth={3}
            dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
            activeDot={{
              r: 6,
              stroke: "#ef4444",
              strokeWidth: 2,
              fill: "#ef4444",
            }}
          />
          <Tooltip content={<CustomTooltip />} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const EmissionsBreakdown = () => {
  const data = [
    { name: "Electricity", value: 15.2, percentage: 62, color: "#ef4444" },
    { name: "Natural Gas", value: 6.8, percentage: 28, color: "#f59e0b" },
    { name: "Transportation", value: 2.4, percentage: 10, color: "#8b5cf6" },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", height: "180px", marginBottom: "20px" }}>
        <div style={{ flex: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke={entry.color}
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div
          style={{
            width: "120px",
            paddingLeft: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {data.map((entry, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  backgroundColor: entry.color,
                  borderRadius: "2px",
                  marginRight: "8px",
                }}
              ></div>
              <div>
                <div
                  style={{
                    color: "white",
                    fontSize: "11px",
                    fontWeight: "500",
                  }}
                >
                  {entry.name}
                </div>
                <div
                  style={{ color: "rgba(255,255,255,0.6)", fontSize: "9px" }}
                >
                  {entry.percentage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Data */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          paddingTop: "16px",
        }}
      >
        <div>
          <div
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "11px",
              marginBottom: "4px",
            }}
          >
            Total Emissions
          </div>
          <div style={{ color: "white", fontSize: "18px", fontWeight: "600" }}>
            24.4{" "}
            <span style={{ fontSize: "12px", fontWeight: "400", opacity: 0.8 }}>
              kg
            </span>
          </div>
        </div>
        <div>
          <div
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "11px",
              marginBottom: "4px",
            }}
          >
            Top Contributor
          </div>
          <div
            style={{
              color: "#ef4444",
              fontSize: "14px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              height: "27px",
            }}
          >
            Electricity (62%)
          </div>
        </div>
        <div>
          <div
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "11px",
              marginBottom: "4px",
            }}
          >
            Carbon Intensity
          </div>
          <div style={{ color: "white", fontSize: "18px", fontWeight: "600" }}>
            0.42{" "}
            <span style={{ fontSize: "12px", fontWeight: "400", opacity: 0.8 }}>
              kg/kWh
            </span>
          </div>
        </div>
        <div>
          <div
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "11px",
              marginBottom: "4px",
            }}
          >
            Offset Goal
          </div>
          <div
            style={{ color: "#10b981", fontSize: "18px", fontWeight: "600" }}
          >
            15{" "}
            <span style={{ fontSize: "12px", fontWeight: "400", opacity: 0.8 }}>
              Trees
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const CarbonSavings = () => {
  const savings = [
    {
      action: "LED Lighting Upgrade",
      currentSaving: 2.1,
      potentialSaving: 3.8,
      color: "#10b981",
    },
    {
      action: "Smart Thermostat",
      currentSaving: 1.5,
      potentialSaving: 4.2,
      color: "#10b981",
    },
    {
      action: "Energy Efficient Appliances",
      currentSaving: 0,
      potentialSaving: 5.5,
      color: "#f59e0b",
    },
    {
      action: "Solar Panel Installation",
      currentSaving: 0,
      potentialSaving: 12.3,
      color: "#f59e0b",
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <h3
        style={{
          color: "white",
          fontSize: "16px",
          marginBottom: "16px",
          fontWeight: "600",
        }}
      >
        Carbon Savings Opportunities
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {savings.map((item, index) => (
          <div
            key={index}
            style={{
              backgroundColor: "rgba(30, 58, 95, 0.3)",
              borderRadius: "8px",
              padding: "16px",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "8px",
              }}
            >
              <div
                style={{ color: "white", fontSize: "14px", fontWeight: "500" }}
              >
                {item.action}
              </div>
              <div
                style={{
                  color: item.color,
                  fontSize: "10px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  backgroundColor: "rgba(255,255,255,0.1)",
                  padding: "2px 6px",
                  borderRadius: "4px",
                }}
              >
                {item.currentSaving > 0 ? "Active" : "Recommended"}
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
              }}
            >
              <div>
                <div
                  style={{ color: "rgba(255,255,255,0.6)", fontSize: "10px" }}
                >
                  Current Saving
                </div>
                <div
                  style={{
                    color: "white",
                    fontSize: "12px",
                    fontWeight: "500",
                  }}
                >
                  {item.currentSaving} kg CO₂
                </div>
              </div>
              <div>
                <div
                  style={{ color: "rgba(255,255,255,0.6)", fontSize: "10px" }}
                >
                  Potential Saving
                </div>
                <div
                  style={{
                    color: "white",
                    fontSize: "12px",
                    fontWeight: "500",
                  }}
                >
                  {item.potentialSaving} kg CO₂
                </div>
              </div>
            </div>
            {item.currentSaving > 0 && (
              <div style={{ marginTop: "8px" }}>
                <div
                  style={{
                    height: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    borderRadius: "2px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${
                        (item.currentSaving / item.potentialSaving) * 100
                      }%`,
                      backgroundColor: item.color,
                      borderRadius: "2px",
                    }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const EmissionMetrics = () => {
  const metrics = [
    {
      label: "Monthly CO₂ Emitted",
      value: "18.3 kg",
      change: "-12%",
      trend: "down",
      color: "#10b981",
    },
    {
      label: "CO₂ per kWh",
      value: "0.42 kg",
      change: "-8%",
      trend: "down",
      color: "#10b981",
    },
    {
      label: "Trees Equivalent",
      value: "0.8 trees",
      change: "+15%",
      trend: "up",
      color: "#f59e0b",
    },
    {
      label: "Car Miles Equivalent",
      value: "45 miles",
      change: "-5%",
      trend: "down",
      color: "#10b981",
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <h3
        style={{
          color: "white",
          fontSize: "16px",
          marginBottom: "16px",
          fontWeight: "600",
        }}
      >
        Emission Metrics
      </h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
        }}
      >
        {metrics.map((metric, index) => (
          <div
            key={index}
            style={{
              backgroundColor: "rgba(30, 58, 95, 0.3)",
              borderRadius: "8px",
              padding: "16px",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: "11px",
                marginBottom: "8px",
              }}
            >
              {metric.label}
            </div>
            <div
              style={{
                color: "white",
                fontSize: "20px",
                fontWeight: "600",
                marginBottom: "4px",
              }}
            >
              {metric.value}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <div
                style={{
                  color: metric.color,
                  fontSize: "10px",
                  fontWeight: "600",
                }}
              >
                {metric.change}
              </div>
              <div
                style={{
                  color: metric.color,
                  fontSize: "10px",
                }}
              >
                {metric.trend === "down" ? "↓" : "↑"}
              </div>
              <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "10px" }}>
                vs last month
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Emissions = () => {
  return (
    <div
      style={{
        padding: "32px",
        backgroundColor: "#0f172a",
        minHeight: "100vh",
      }}
    >
      <div style={{ marginBottom: "24px" }}>
        <h1
          style={{
            color: "white",
            fontSize: "28px",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          Carbon Emissions
        </h1>
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px" }}>
          Track and reduce your carbon footprint
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "20px",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(30, 58, 95, 0.4)",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.05)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "20px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2
              style={{
                color: "white",
                fontSize: "16px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              Emissions Trend
            </h2>
          </div>
          <EmissionsTrend />
        </div>

        <div
          style={{
            backgroundColor: "rgba(30, 58, 95, 0.4)",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <EmissionMetrics />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "20px",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(30, 58, 95, 0.4)",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.05)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "20px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2
              style={{
                color: "white",
                fontSize: "16px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              Emissions Breakdown
            </h2>
          </div>
          <EmissionsBreakdown />
        </div>

        <div
          style={{
            backgroundColor: "rgba(30, 58, 95, 0.4)",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <CarbonSavings />
        </div>
      </div>
    </div>
  );
};

export default Emissions;
